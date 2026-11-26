/**
 * BOOKING INTEGRITY — Server-Side Handler
 * 
 * Wraps repository operations for bookings with:
 * - Validation enforcement
 * - Status transition checking
 * - Database conflict error handling
 * - Unified booking creation via admin_booking RPC
 */

import { Repository } from "./repository";
import { validateBookingData, validateStatusUpdate, type BookingValidation } from "./booking-validation";
import { conflictErr, validationErr, internalErr, type ActionResult, type ResultError } from "./validation/admin";
import { mapFromPublicContract } from "./contract/mapping";
import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Enhanced booking handler with integrity enforcement.
 * Uses admin_booking RPC for unified booking creation.
 */
export class BookingHandler {
  constructor(private repo: Repository) {}

  /**
   * Create a new booking with validation using the admin_booking RPC.
   * This ensures the same booking creation logic as public bookings.
   */
    async create(data: unknown): Promise<ActionResult<any>> {
    // Validate booking data
    const validation = validateBookingData(data);
    if (!validation.success) {
      return validationErr(validation.error);
    }

    try {
      // Use admin_booking RPC for unified booking creation
      const result = await this.createBookingViaRPC(validation.data);
      return { success: true, data: result };
    } catch (error: any) {
      return this.handleDatabaseError(error, "create");
    }
  }

  /**
   * Create booking via the live admin_booking(booking_data jsonb) RPC contract.
   *
   * The RPC reads exactly these jsonb keys:
   *   customer_id, service_id, booking_date, start_time, end_time, guests,
   *   special_requests, internal_notes, status (default 'confirmed'),
   *   guest_name, guest_phone, guest_email
   * It generates booking_number server-side and does NOT accept staff_id,
   * created_by, or booking_number. When customer_id is provided AND status is
   * 'confirmed' it creates a confirmed booking linked to that customer;
   * otherwise it creates a pending booking with the guest contact snapshot
   * (customer_id = NULL).
   */
  private async createBookingViaRPC(data: BookingValidation) {
    // Get the supabase client from the repository
    const supabase = (this.repo as any).supabase as SupabaseClient<any>;

    // PARAMETER ALIGNMENT: must match the canonical admin_booking() signature
    // (supabase/migrations/20260824120001_lifecycle_reconciliation.sql):
    //   p_customer_id uuid, p_service_id uuid, p_booking_date date,
    //   p_start_time time, p_end_time time, p_full_name text, p_phone text,
    //   p_email text, p_guesses integer, p_special_requests text,
    //   p_staff_id uuid, p_created_by uuid, p_booking_number text
    //
    // The RPC never creates a customer at submission: if no customer_id is
    // supplied the booking stays pending with customer_id = NULL and guest
    // identity is stored on the row (established at confirmation via
    // confirm_booking()). status is always 'pending' server-side — the RPC
    // does not accept a status argument.
    const { data: result, error } = await supabase.rpc("admin_booking", {
      p_customer_id: data.customerId || null,
      p_service_category_id: data.serviceCategoryId,
      p_booking_date: data.bookingDate,
      p_start_time: data.startTime,
      p_end_time: data.endTime,
      p_full_name: data.guest_name || null,
      p_phone: data.guest_phone || null,
      p_email: data.guest_email || null,
      p_guests: data.guests ?? 1,
      p_special_requests: data.specialRequests || null,
      p_profile_id: data.profileId || null,
      p_created_by: null, // set server-side by the RPC if needed
      p_booking_number: null, // server-generated if not supplied
    });

    if (error) {
      throw error;
    }

    // The RPC returns a row: booking_id, booking_number, customer_id, status
    return result;
  }

  /**
   * Authoritative confirmation boundary.
   * Invokes the canonical confirm_booking() RPC which atomically creates-or-links
   * the customer (source='booking'), sets bookings.customer_id, and sets status
   * to 'confirmed'. Any failure rolls the whole transaction back.
   */
  async confirm(id: string | number, changedBy?: string): Promise<ActionResult<any>> {
    const supabase = (this.repo as any).supabase as SupabaseClient<any>;

    // Read the actual previous status for an accurate audit trail instead of
    // hardcoding "pending".
    let previousStatus: string | null = null;
    try {
      const current = await this.repo.findById("bookings", String(id));
      previousStatus = current?.status ?? null;
    } catch {
      /* fall through; RPC will raise if not found/not pending */
    }

    const { data, error } = await supabase.rpc("confirm_booking", {
      p_booking_id: String(id),
    });

    if (error) {
      console.error("[confirm_booking] RPC error:", error);
      return validationErr(
        error.message?.startsWith("Booking not found")
          ? "Booking not found or is not pending."
          : "Failed to confirm booking. Please try again."
      );
    }

    // Record the status change in booking_history for auditability.
    try {
      await this.repo.create("booking-history", {
        booking_id: String(id),
        changed_by: changedBy ?? "system",
        previous_status: previousStatus ?? "pending",
        new_status: "confirmed",
        remarks: "Confirmed via confirm_booking (customer established)",
      });
    } catch {
      // history write is best-effort; confirmation itself already succeeded
    }

    return { success: true, data: data?.[0] ?? data };
  }

  /**
   * Authoritative status transition for NON-confirmation transitions
   * (completed / cancelled / no_show). Confirmation must go through confirm().
   * Validates only the status transition — not the full booking object — so the
   * generic create/edit validator is never weakened.
   */
    async updateStatus(id: string | number, status: string, changedBy?: string): Promise<ActionResult<any>> {
    if (!status) {
      return validationErr("Status is required");
    }

    // ensure confirmation goes through confirm()
    if (status === "confirmed") {
      return this.confirm(id, changedBy);
    }

    let current: any;
    try {
      current = await this.repo.findById("bookings", String(id));
        } catch {
      return validationErr("Could not load booking for transition validation");
    }
    if (!current) {
      return validationErr("Booking not found");
    }

    const statusValidation = validateStatusUpdate(current.status, status);
    if (!statusValidation.valid) {
      return validationErr(statusValidation.error!);
    }

    try {
      const updated = await this.repo.update("bookings", String(id), { status });
      try {
        await this.repo.create("booking-history", {
          booking_id: String(id),
          changed_by: changedBy ?? "system",
          previous_status: current.status,
          new_status: status,
        });
      } catch {
        /* best-effort history write */
      }
      return { success: true, data: updated };
    } catch (error: any) {
      return this.handleDatabaseError(error, "update");
    }
  }

  /**
   * Update an existing booking with validation and status transition enforcement.
   * This is the GENERIC (full-object) edit path used by the edit form. Fast
   * status actions must use confirm()/updateStatus() instead; do not send a
   * bare { status } payload here.
   */
  async update(
    id: string | number,
    data: unknown,
    changedBy?: string
  ): Promise<ActionResult<any>> {
    // Validate booking data
    const validation = validateBookingData(data);
    if (!validation.success) {
      return validationErr(validation.error);
    }

    // If status is being changed, validate the transition
    if (validation.data.status) {
      try {
        // Fetch current booking to check current status
        const current = await this.repo.findById("bookings", String(id));
        if (!current) {
          return validationErr("Booking not found");
        }

        // Confirmation must go through the atomic confirm_booking() RPC,
        // not a direct column update via Repository.update().
        if (validation.data.status === "confirmed") {
          return this.confirm(id, changedBy);
        }

        // Validate status transition
        const statusValidation = validateStatusUpdate(
          current.status,
          validation.data.status
        );
        if (!statusValidation.valid) {
          return validationErr(statusValidation.error!);
        }
      } catch (error: any) {
        return internalErr("Failed to validate status transition");
      }
    }

    try {
      // CONTRACT BRIDGE: validation.data uses the public API camelCase contract
      // (customerId, serviceId, staffId, bookingDate, startTime, endTime,
      // specialRequests) but Repository.update -> sanitizePayload allowlists
      // snake_case DB columns. Inverse-map via the canonical mapping layer so
      // those edits persist instead of being silently dropped by the allowlist.
      // Snake_case schema keys (guest_name/guest_phone/guest_email, guests,
      // status) pass through the mapper unchanged.
      const dbPayload = mapFromPublicContract("bookings", validation.data);
      const updated = await this.repo.update("bookings", String(id), dbPayload);
      return { success: true, data: updated };
    } catch (error: any) {
      return this.handleDatabaseError(error, "update");
    }
  }

  /**
   * Handle database errors with special handling for booking conflicts.
   */
    private handleDatabaseError(error: any, operation: "create" | "update"): ResultError {
    const errorMessage = error?.message?.toLowerCase() || "";
    const errorCode = error?.code || "";

        // PostgreSQL exclusion constraint violation (service/venue-level)
    if (errorMessage.includes("bookings_no_overlap_per_service")) {
      return conflictErr(
        "Booking conflicts with an existing booking for this service at the same time. Please choose another time slot."
      );
    }

    // PostgreSQL exclusion constraint violation (staff-level)
    if (errorMessage.includes("bookings_no_overlap_per_staff")) {
      return conflictErr(
        "Booking conflicts with an existing booking for this staff member at the same time."
      );
    }

    // Any other exclusion-constraint violation (23P01) treated as a time conflict
    if (errorCode === "23P01") {
      return conflictErr(
        "Booking conflicts with an existing booking at the same time. Please choose another time slot."
      );
    }

    // PostgreSQL check constraint violation (status)
    if (errorCode === "23514" || errorMessage.includes("bookings_status_check")) {
      return validationErr("Invalid booking status.");
    }

    // Foreign key violations
    if (errorCode === "23503" || errorMessage.includes("foreign key")) {
      if (errorMessage.includes("customer")) {
        return validationErr("Invalid customer ID.");
      }
      if (errorMessage.includes("service")) {
        return validationErr("Invalid service ID.");
      }
      if (errorMessage.includes("staff")) {
        return validationErr("Invalid staff ID.");
      }
      return validationErr("Invalid reference in booking data.");
    }

    // Generic database errors
    console.error(`Booking ${operation} error:`, error);
    return internalErr(`Failed to ${operation} booking. Please try again.`);
  }
}

/**
 * Check if a resource is a booking resource that needs special handling.
 */
export function isBookingResource(resource: string): boolean {
  return resource === "bookings";
}
// ============================================================
// REPOSITORY CLASS
// ============================================================
// Core data access layer for CRUD operations on resources

import type { SupabaseClient } from "@supabase/supabase-js";
import {
  validateResource,
  validateOrderBy,
  validateSearchField,
  validateSearchTerm,
  ValidationError,
  constraintValidationMessage,
  uniqueConstraintMessage,
} from "@/lib/validation/admin";
import {
  resolveTableName,
  sanitizePayload,
  selectableColumns,
  noteMissingColumn,
  filterResponse,
  filterResponseArray,
} from "./repository-helpers";
import type { FindAllOptions, PaginatedResult } from "./repository-types";

export type { FindAllOptions, PaginatedResult } from "./repository-types";

export class Repository {
  private supabase: SupabaseClient<any>;

  constructor(supabase: SupabaseClient<any>) {
    this.supabase = supabase;
  }

  /**
   * Build the shared list query: allowlisted columns + filters + search + sort.
   * Does NOT apply pagination — callers decide between .range() slicing
   * (findAll) or fetching the full matching set (findAllMatching).
   */
  private buildListQuery(table: string, options?: FindAllOptions): any {
    if (!validateResource(table)) {
      throw new Error("Invalid resource");
    }

    const resolvedTable = resolveTableName(table);
    const selectColumns = selectableColumns(resolvedTable);

    let query: any = this.supabase.from(resolvedTable).select(selectColumns, { count: "exact" });

    if (options?.filters) {
      for (const [key, value] of Object.entries(options.filters)) {
        const isStructured =
          typeof value === "object" && value !== null &&
          (("operator" in (value as any)) || ("value" in (value as any)));
        const raw = isStructured ? (value as any).value : value;
        if (raw !== undefined && raw !== null && raw !== "") {
          const operator = isStructured ? (value as any).operator : undefined;
          if (operator && operator !== "eq") {
            query = query.filter(operator, key, raw);
          } else {
            query = query.eq(key, raw);
          }
        }
      }
    }

    if (options?.search && options?.searchFields?.length) {
      const searchTerm = options.search;
      const searchValidation = validateSearchTerm(searchTerm);
      if (!searchValidation.valid) {
        throw new Error("Search term too long");
      }

      const conditions = options.searchFields
        .filter((field) => validateSearchField(table, field))
        .map((field) => `${field}.ilike.%${searchTerm}%`)
        .join(",");
      if (conditions) {
        query = query.or(conditions);
      }
    }

    if (options?.orderBy?.column) {
      const column = options.orderBy.column;
      if (!validateOrderBy(table, column)) {
        throw new Error("Invalid sort column");
      }
      query = query.order(column, { ascending: options.orderBy.ascending ?? false });
    }

    return query;
  }

  async findAll(table: string, options?: FindAllOptions): Promise<PaginatedResult<any>> {
    const limit = Math.min(100, Math.max(1, options?.limit ?? 10));
    const offset = Math.max(0, options?.offset ?? 0);
    const page = Math.floor(offset / limit) + 1;

    const { data, error, count } = await this.buildListQuery(table, options).range(
      offset,
      offset + limit - 1
    );

    if (error) {
      noteMissingColumn(resolveTableName(table), error.message);
      throw new Error(error.message);
    }

    const total = count ?? 0;
    const totalPages = Math.ceil(total / limit);

    let enrichedData = filterResponseArray(resolveTableName(table), data ?? []);

    // Enrich bookings with customer identity fallback
    if (table === "bookings" && enrichedData.length > 0) {
      enrichedData = await this.enrichBookingsWithCustomerIdentity(enrichedData);
    }

    return {
      data: enrichedData,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  /**
   * Enrich bookings with customer identity fields using COALESCE logic:
   * - If customer_id exists, fetch from customers table
   * - Otherwise, use guest_* snapshot fields
   */
  private async enrichBookingsWithCustomerIdentity(bookings: any[]): Promise<any[]> {
    const customerIds = Array.from(new Set(
      bookings
        .map(b => b.customerId)
        .filter(id => id != null)
    ));

    let customersById: Map<string, any> = new Map();
    if (customerIds.length > 0) {
      const { data: customers, error } = await this.supabase
        .from("customers")
        .select("id, full_name, phone, email")
        .in("id", customerIds);

      if (!error && customers) {
        customersById = new Map(customers.map(c => [c.id, c]));
      }
    }

    return bookings.map(booking => {
      const customer = booking.customerId ? customersById.get(booking.customerId) : null;

      return {
        ...booking,
        customerName: customer?.full_name ?? booking.guestName ?? "—",
        customerPhone: customer?.phone ?? booking.guestPhone ?? "—",
        customerEmail: customer?.email ?? booking.guestEmail ?? "",
      };
    });
  }

  async findAllMatching(table: string, options?: FindAllOptions): Promise<any[]> {
    const { data, error } = await this.buildListQuery(table, options);

    if (error) {
      noteMissingColumn(resolveTableName(table), error.message);
      throw new Error(error.message);
    }

    return filterResponseArray(resolveTableName(table), data ?? []);
  }

  async findById(table: string, id: string): Promise<any | null> {
    if (!validateResource(table)) {
      throw new Error("Invalid resource");
    }

    const resolvedTable = resolveTableName(table);
    const selectColumns = selectableColumns(resolvedTable);

    const { data, error } = await this.supabase
      .from(resolvedTable)
      .select(selectColumns)
      .eq("id", id)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return null;
      }
      noteMissingColumn(resolvedTable, error.message);
      throw new Error(error.message);
    }

    return filterResponse(resolvedTable, data);
  }

  async create(table: string, payload: any, serverFields: string[] = []): Promise<any> {
    if (!validateResource(table)) {
      throw new Error("Invalid resource");
    }

    const resolvedTable = resolveTableName(table);
    const sanitized = sanitizePayload(resolvedTable, payload, serverFields);

    const selectColumns = selectableColumns(resolvedTable);

    const { data, error } = await this.supabase
      .from(resolvedTable)
      .insert(sanitized)
      .select(selectColumns)
      .single();

    if (error) {
      if ((error as any).code === '23514') {
        throw new ValidationError(constraintValidationMessage(error.message));
      }
      if ((error as any).code === '23505') {
        throw new ValidationError(uniqueConstraintMessage(error.message));
      }
      throw new Error(error.message);
    }

    return filterResponse(resolvedTable, data);
  }

  async update(table: string, id: string, payload: any, serverFields: string[] = []): Promise<any> {
    if (!validateResource(table)) {
      throw new Error("Invalid resource");
    }

    const resolvedTable = resolveTableName(table);
    const sanitized = sanitizePayload(resolvedTable, payload, serverFields);

    if (Object.keys(sanitized).length === 0) {
      return this.findById(table, id);
    }

    const selectColumns = selectableColumns(resolvedTable);

    const { data, error } = await this.supabase
      .from(resolvedTable)
      .update(sanitized)
      .eq("id", id)
      .select(selectColumns)
      .single();

    if (error) {
      if ((error as any).code === '23514') {
        throw new ValidationError(constraintValidationMessage(error.message));
      }
      if ((error as any).code === '23505') {
        throw new ValidationError(uniqueConstraintMessage(error.message));
      }
      throw new Error(error.message);
    }

    return filterResponse(resolvedTable, data);
  }

  async delete(table: string, id: string): Promise<void> {
    if (!validateResource(table)) {
      throw new Error("Invalid resource");
    }

    const resolvedTable = resolveTableName(table);

    const { error } = await this.supabase
      .from(resolvedTable)
      .delete()
      .eq("id", id);

    if (error) {
      const wrapped = new Error(error.message) as Error & {
        code?: string;
        details?: string | null;
        hint?: string | null;
      };
      wrapped.code = error.code;
      wrapped.details = error.details;
      wrapped.hint = error.hint;
      throw wrapped;
    }
  }

  async batchDelete(table: string, ids: string[]): Promise<number> {
    if (!ids.length) return 0;

    const resolvedTable = resolveTableName(table);

    const { error } = await this.supabase
      .from(resolvedTable)
      .delete()
      .in("id", ids);

    if (error) {
      throw new Error(error.message);
    }

    return ids.length;
  }

  async count(table: string, filters?: Record<string, any>): Promise<number> {
    if (!validateResource(table)) {
      throw new Error("Invalid resource");
    }

    const resolvedTable = resolveTableName(table);
    let query: any = this.supabase.from(resolvedTable).select("*", { count: "exact", head: true });

    if (filters) {
      for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== null && value !== "") {
          query = query.eq(key, value);
        }
      }
    }

    const { count, error } = await query;

    if (error) {
      throw new Error(error.message);
    }

    return count ?? 0;
  }
}

/** @format */
/**
 * Customer Detail API
 * GET  /api/admin/customers/[id] - Get a single customer
 * PATCH /api/admin/customers/[id] - Update a customer
 * DELETE /api/admin/customers/[id] - Delete a customer
 */

import { NextRequest, NextResponse } from "next/server";
import { withAdminAuth } from "@/lib/auth/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { Repository } from "@/lib/repository";
import {
  ADMIN_RESOURCES,
  validateRecordId,
  validationError,
} from "@/lib/validation/admin";

const RESOURCE = "customers";

export const GET = withAdminAuth(async (req, { params }, auth) => {
  try {
    if (!ADMIN_RESOURCES.has(RESOURCE)) {
      return NextResponse.json({ error: "Resource not configured" }, { status: 403 });
    }

    const id = (params as { id: string }).id;
    if (!validateRecordId(id)) {
      return NextResponse.json({ error: "Invalid customer ID" }, { status: 400 });
    }

    const supabase = await getSupabaseServer();
    const repository = new Repository(supabase);

    const customer = await repository.findById(RESOURCE, id);
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    return NextResponse.json({ data: customer }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
});

export const PATCH = withAdminAuth(async (req, { params }, auth) => {
  try {
    if (!ADMIN_RESOURCES.has(RESOURCE)) {
      return NextResponse.json({ error: "Resource not configured" }, { status: 403 });
    }

    const id = (params as { id: string }).id;
    if (!validateRecordId(id)) {
      return NextResponse.json({ error: "Invalid customer ID" }, { status: 400 });
    }

    let body: Record<string, any>;
    try {
      body = await req.json();
    } catch {
      return validationError("Invalid request body");
    }

    if (Object.keys(body).length === 0) {
      return validationError("No fields to update");
    }

    // Validate unknown fields - reject anything not in WRITABLE_FIELDS
    const { WRITABLE_FIELDS } = await import("@/lib/repository-config");
    const allowedFields = WRITABLE_FIELDS[RESOURCE] ?? [];
    const providedFields = Object.keys(body);
    const unknownFields = providedFields.filter((f) => !allowedFields.includes(f));
    if (unknownFields.length > 0) {
      return validationError(`Unknown fields: ${unknownFields.join(", ")}`);
    }

    // Validate field formats
    if (body.email !== undefined && body.email !== null && body.email !== "") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(String(body.email))) {
        return validationError("Invalid email address");
      }
    }

    if (body.phone !== undefined && body.phone !== null && body.phone !== "") {
      if (String(body.phone).length < 5) {
        return validationError("Phone number is too short");
      }
    }

    const supabase = await getSupabaseServer();
    const repository = new Repository(supabase);

    // Server-manage audit fields - never trust client values
    const serverFields = ["updated_by"];
    const payload: Record<string, any> = { ...body };
    payload.updated_by = auth.profile.id;

    const updated = await repository.update(RESOURCE, id, payload, serverFields);

    return NextResponse.json({ data: updated }, { status: 200 });
  } catch (error: any) {
    if (error.name === "ValidationError") {
      return validationError(error.message);
    }
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
});

export const DELETE = withAdminAuth(async (req, { params }, auth) => {
  try {
    if (!ADMIN_RESOURCES.has(RESOURCE)) {
      return NextResponse.json({ error: "Resource not configured" }, { status: 403 });
    }

    const id = (params as { id: string }).id;
    if (!validateRecordId(id)) {
      return NextResponse.json({ error: "Invalid customer ID" }, { status: 400 });
    }

    const supabase = await getSupabaseServer();
    const repository = new Repository(supabase);

    const existing = await repository.findById(RESOURCE, id);
    if (!existing) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    await repository.delete(RESOURCE, id);

    return NextResponse.json({ data: { id, deleted: true } }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
});

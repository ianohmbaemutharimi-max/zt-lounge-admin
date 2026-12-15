/** @format */
/**
 * Gallery Detail API
 * GET  /api/admin/gallery/[id] - Get a single gallery item
 * PATCH /api/admin/gallery/[id] - Update a gallery item
 * DELETE /api/admin/gallery/[id] - Delete a gallery item
 */

import { NextRequest, NextResponse } from "next/server";
import { withAuthGuard } from "@/lib/auth/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { Repository } from "@/lib/repository";
import { resolveImageUrls } from "@/lib/media/resolver";
import {
  ADMIN_RESOURCES,
  validateRecordId,
  validateUUID,
  validationError,
} from "@/lib/validation/admin";

const RESOURCE = "gallery";

export const GET = withAuthGuard("gallery", "read", async (req, { params }, auth) => {
  try {
    if (!ADMIN_RESOURCES.has(RESOURCE)) {
      return NextResponse.json({ error: "Resource not configured" }, { status: 403 });
    }

    const id = (params as { id: string }).id;
    if (!validateRecordId(id)) {
      return NextResponse.json({ error: "Invalid gallery item ID" }, { status: 400 });
    }

    const supabase = await getSupabaseServer();
    const repository = new Repository(supabase);

    const item = await repository.findById(RESOURCE, id);
    if (!item) {
      return NextResponse.json({ error: "Gallery item not found" }, { status: 404 });
    }

    // Resolve media URL for gallery items
    const resolved = await resolveImageUrls(supabase, [item]);
    const resolvedItem = resolved[0];

    return NextResponse.json({ data: resolvedItem }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
});

export const PATCH = withAuthGuard("gallery", "update", async (req, { params }, auth) => {
  try {
    if (!ADMIN_RESOURCES.has(RESOURCE)) {
      return NextResponse.json({ error: "Resource not configured" }, { status: 403 });
    }

    const id = (params as { id: string }).id;
    if (!validateRecordId(id)) {
      return NextResponse.json({ error: "Invalid gallery item ID" }, { status: 400 });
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
    if (body.media_id !== undefined && body.media_id !== null && body.media_id !== "") {
      if (!validateUUID(String(body.media_id))) {
        return validationError("Invalid media_id: must be a valid UUID");
      }
    }

    if (body.page_id !== undefined && body.page_id !== null && body.page_id !== "") {
      if (!validateUUID(String(body.page_id))) {
        return validationError("Invalid page_id: must be a valid UUID");
      }
    }

    if (body.display_order !== undefined && body.display_order !== null && body.display_order !== "") {
      const orderNum = Number(body.display_order);
      if (isNaN(orderNum) || orderNum < 0) {
        return validationError("Invalid display_order: must be a non-negative number");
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

export const DELETE = withAuthGuard("gallery", "delete", async (req, { params }, auth) => {
  try {
    if (!ADMIN_RESOURCES.has(RESOURCE)) {
      return NextResponse.json({ error: "Resource not configured" }, { status: 403 });
    }

    const id = (params as { id: string }).id;
    if (!validateRecordId(id)) {
      return NextResponse.json({ error: "Invalid gallery item ID" }, { status: 400 });
    }

    const supabase = await getSupabaseServer();
    const repository = new Repository(supabase);

    const existing = await repository.findById(RESOURCE, id);
    if (!existing) {
      return NextResponse.json({ error: "Gallery item not found" }, { status: 404 });
    }

    await repository.delete(RESOURCE, id);

    return NextResponse.json({ data: { id, deleted: true } }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
});

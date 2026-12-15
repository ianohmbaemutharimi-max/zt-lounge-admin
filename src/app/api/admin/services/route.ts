/** @format */
/** Services API
 * GET  /api/admin/services - List all services with pagination, search, filter
 * POST /api/admin/services - Create a new service
 * GET  /api/admin/services/[id] - Get a single service
 * PATCH /api/admin/services/[id] - Update a service
 * DELETE /api/admin/services/[id] - Delete a service
 */

import { NextRequest, NextResponse } from "next/server";
import { withAuthGuard } from "@/lib/auth/server";
import { getSupabaseServer } from "@/lib/supabase/server";
import { Repository } from "@/lib/repository";
import {
  ADMIN_RESOURCES,
  validateUUID,
  validatePagination,
  validationError,
} from "@/lib/validation/admin";

const RESOURCE = "services";

function parsePagination(req: NextRequest) {
  const page = parseInt(req.nextUrl.searchParams.get("page") ?? "1", 10);
  const limit = parseInt(req.nextUrl.searchParams.get("limit") ?? "50", 10);
  const offset = parseInt(req.nextUrl.searchParams.get("offset") ?? "0", 10);
  return validatePagination(page, limit, offset);
}

function parseFilters(req: NextRequest) {
  const filters: Record<string, any> = {};
  const searchParams = req.nextUrl.searchParams;
  for (const [key, value] of searchParams.entries()) {
    if (
      key.startsWith("filter_") &&
      value !== undefined &&
      value !== null &&
      value !== ""
    ) {
      const field = key.slice("filter_".length);
      filters[field] = value;
    }
  }
  return filters;
}

function parseSearch(req: NextRequest) {
  return req.nextUrl.searchParams.get("search") ?? undefined;
}

function parseSearchFields(req: NextRequest): string[] | undefined {
  const raw = req.nextUrl.searchParams.get("search_fields");
  if (!raw) return undefined;
  return raw.split(",").map((s) => s.trim()).filter(Boolean);
}

function parseOrderBy(req: NextRequest) {
  const column = req.nextUrl.searchParams.get("sort_by");
  const direction = req.nextUrl.searchParams.get("sort_dir") ?? "desc";
  if (!column) return undefined;
  return { column, ascending: direction.toLowerCase() === "asc" };
}

export const GET = withAuthGuard("services", "read", async (req, _ctx, auth) => {
  try {
    if (!ADMIN_RESOURCES.has(RESOURCE)) {
      return NextResponse.json(
        { error: "Resource not configured" },
        { status: 403 }
      );
    }

    const pagination = parsePagination(req);
    const filters = parseFilters(req);
    const search = parseSearch(req);
    const searchFields = parseSearchFields(req);
    const orderBy = parseOrderBy(req);

    const supabase = await getSupabaseServer();
    const repository = new Repository(supabase);

    const result = await repository.findAll(RESOURCE, {
      limit: pagination.limit,
      offset: pagination.offset,
      filters,
      search,
      searchFields,
      orderBy,
    });

    return NextResponse.json({
      data: result.data,
      meta: {
        page: result.pagination.page,
        limit: result.pagination.limit,
        totalCount: result.pagination.total,
        totalPages: result.pagination.totalPages,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
});

export const POST = withAuthGuard("services", "create", async (req, _ctx, auth) => {
  try {
    if (!ADMIN_RESOURCES.has(RESOURCE)) {
      return NextResponse.json({ error: "Resource not configured" }, { status: 403 });
    }

    let body: Record<string, any>;
    try {
      body = await req.json();
    } catch {
      return validationError("Invalid request body");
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
    if (body.service_card_type_id !== undefined && body.service_card_type_id !== null && body.service_card_type_id !== "") {
      if (!validateUUID(String(body.service_card_type_id))) {
        return validationError("Invalid service_card_type_id: must be a valid UUID");
      }
    }

    if (body.category_id !== undefined && body.category_id !== null && body.category_id !== "") {
      if (!validateUUID(String(body.category_id))) {
        return validationError("Invalid category_id: must be a valid UUID");
      }
    }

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

    if (body.price !== undefined && body.price !== null && body.price !== "") {
      const priceNum = Number(body.price);
      if (isNaN(priceNum) || priceNum < 0) {
        return validationError("Invalid price: must be a non-negative number");
      }
    }

    if (body.duration_minutes !== undefined && body.duration_minutes !== null && body.duration_minutes !== "") {
      const durationNum = Number(body.duration_minutes);
      if (isNaN(durationNum) || durationNum < 0) {
        return validationError("Invalid duration_minutes: must be a non-negative number");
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

    // Server-manage ownership and audit fields - never trust client values
    const serverFields = ["created_by"];
    const payload: Record<string, any> = { ...body };
    payload.created_by = auth.profile.id;

    const created = await repository.create(RESOURCE, payload, serverFields);

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (error: any) {
    if (error.name === "ValidationError") {
      return validationError(error.message);
    }
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
});
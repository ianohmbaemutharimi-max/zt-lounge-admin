/** @format */
/**
 * Customers API
 * GET  /api/admin/customers - List all customers with pagination, search, filter
 * POST /api/admin/customers - Create a new customer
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
  validatePagination,
  validationError,
} from "@/lib/validation/admin";

const RESOURCE = "customers";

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

export const GET = withAdminAuth(async (req, _ctx, auth) => {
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

export const POST = withAdminAuth(async (req, _ctx, auth) => {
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

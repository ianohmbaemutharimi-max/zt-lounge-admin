import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { requirePermission } from "../auth/guard";
import type { AuthenticatedSession } from "../auth/guard";
import type { PERMISSIONS } from "../auth/roles";

// Lock fields that should never be accepted in updates
export const LOCKED_FIELDS = [
  "slug",
  "route", 
  "renderer",
  "data_source_settings"
] as const;

export type LockedField = typeof LOCKED_FIELDS[number];

/**
 * Standardized error response format
 * Never leaks stack traces or internal details
 */
export interface ApiError {
  error: {
    code: string;
    message: string;
  };
}

/**
 * Create a standardized error response
 */
export function createApiError(
  code: string, 
  message: string, 
  status: number = 400
): NextResponse {
  return NextResponse.json(
    { error: { code, message } },
    { status }
  );
}

/**
 * Database error handling
 * Converts various database errors to standardized API errors
 */
export function handleDatabaseError(error: any): ApiError {
  console.error("Database error:", error);
  
  if (error.code === "23505") {
    return {
      error: {
        code: "DUPLICATE_ENTRY",
        message: "An entry with these values already exists"
      }
    };
  }
  
  if (error.code === "23503") {
    return {
      error: {
        code: "FOREIGN_KEY_VIOLATION",
        message: "Referenced record not found"
      }
    };
  }
  
  if (error.code === "23502") {
    return {
      error: {
        code: "NOT_NULL_VIOLATION",
        message: "Required field is missing"
      }
    };
  }
  
  // Generic database error
  return {
    error: {
      code: "DATABASE_ERROR",
      message: "Database operation failed"
    }
  };
}

/**
 * Strip locked fields from input data
 */
export function stripLockedFields<T extends Record<string, any>>(
  data: T,
  lockedFields: readonly string[] = LOCKED_FIELDS
): T {
  const result = { ...data };
  
  lockedFields.forEach(field => {
    delete result[field];
  });
  
  return result;
}

/**
 * Validate input against Zod schema and strip locked fields
 */
export function validateAndSanitizeInput<T extends Record<string, any>>(
  data: unknown,
  schema: z.ZodType<T>,
  resource: keyof typeof PERMISSIONS
): T {
  // Validate against schema
  const validated = schema.safeParse(data);
  
  if (!validated.success) {
    throw createApiError(
      "INVALID_INPUT",
      `Validation failed: ${validated.error.issues[0]?.message || "Invalid data"}`
    );
  }
  
  // Strip locked fields for update operations
  const sanitizedData = stripLockedFields(validated.data);
  
  return sanitizedData;
}

/**
 * Check if database operation returned any rows
 * Used for insert/update operations to verify they affected data
 */
export function validateWriteResult(
  result: any,
  operation: "insert" | "update" | "delete"
): void {
  if (!result || (Array.isArray(result) && result.length === 0)) {
    throw createApiError(
      "OPERATION_FAILED",
      `${operation} operation did not affect any records`
    );
  }
}

/**
 * Unified admin route handler with built-in security features
 * 
 * @param handler - The actual route handler function
 * @param options - Configuration for the handler
 * 
 * Features:
 * - Authentication and authorization using permission matrix
 * - Input validation with Zod schemas
 * - Locked field stripping
 * - Database error handling
 * - Consistent error responses
 * - No stack trace leaks
 */
export function withAdminRoute<T extends Record<string, any>>({
  resource,
  action,
  schema,
  allowLockedFields = false,
}: {
  resource: keyof typeof PERMISSIONS;
  action: "select" | "insert" | "update" | "delete";
  schema?: z.ZodType<any>;
  allowLockedFields?: boolean;
}) {
  return (
    handler: (
      req: NextRequest,
      context: T,
      session: AuthenticatedSession,
      sanitizedData?: any
    ) => Promise<NextResponse>
  ) => {
    return async (req: NextRequest, context: T): Promise<NextResponse> => {
      try {
        // 1. Authentication and authorization
        const session = await requirePermission(req, resource, action);
        
        // 2. Parse and validate input body (for POST/PUT/PATCH)
        let bodyData: any = undefined;
        if (req.method !== "GET" && req.method !== "DELETE") {
          const rawData = await req.json();
          
          if (schema) {
            bodyData = validateAndSanitizeInput(rawData, schema, resource);
          } else if (!allowLockedFields) {
            // If no schema provided, still strip locked fields
            bodyData = stripLockedFields(rawData);
          } else {
            bodyData = rawData;
          }
        }
        
        // 3. Call the handler with all necessary context
        return await handler(req, context, session, bodyData);
        
      } catch (error) {
        // Handle different types of errors
        
        if (error instanceof Error) {
          // Auth errors (already formatted by requirePermission)
          if (error.message.includes("Access denied") || error.message.includes("Unauthorized")) {
            return NextResponse.json(
              { error: { code: "AUTH_ERROR", message: error.message } },
              { status: error.message.includes("Access denied") ? 403 : 401 }
            );
          }
          
          // Validation errors (already formatted by validateAndSanitizeInput)
          if (error.message.includes("Validation failed")) {
            return NextResponse.json(
              { error: { code: "VALIDATION_ERROR", message: error.message } },
              { status: 400 }
            );
          }
          
          // Operation errors (already formatted by validateWriteResult)
          if (error.message.includes("OPERATION_FAILED")) {
            return NextResponse.json(
              { error: { code: "OPERATION_ERROR", message: error.message } },
              { status: 400 }
            );
          }
        }
        
        // Generic error - never leak internal details
        console.error("Admin route handler error:", error);
        return createApiError("INTERNAL_ERROR", "An unexpected error occurred", 500);
      }
    };
  };
}

/**
 * Helper for creating GET handlers with proper typing
 */
export function createGetHandler(
  resource: keyof typeof PERMISSIONS,
  handler: (
    req: NextRequest,
    context: Record<string, any>,
    session: AuthenticatedSession
  ) => Promise<NextResponse>
) {
  return withAdminRoute({ resource, action: "select" })(handler);
}

/**
 * Helper for creating POST handlers with proper typing
 */
export function createPostHandler(
  resource: keyof typeof PERMISSIONS,
  schema: z.ZodType<any>,
  handler: (
    req: NextRequest,
    context: Record<string, any>,
    session: AuthenticatedSession,
    data: any
  ) => Promise<NextResponse>
) {
  return withAdminRoute({ resource, action: "insert", schema })(handler);
}

/**
 * Helper for creating PUT/PATCH handlers with proper typing
 */
export function createUpdateHandler(
  resource: keyof typeof PERMISSIONS,
  schema: z.ZodType<any>,
  handler: (
    req: NextRequest,
    context: Record<string, any>,
    session: AuthenticatedSession,
    data: any
  ) => Promise<NextResponse>
) {
  return withAdminRoute({ resource, action: "update", schema })(handler);
}

/**
 * Helper for creating DELETE handlers with proper typing
 */
export function createDeleteHandler(
  resource: keyof typeof PERMISSIONS,
  handler: (
    req: NextRequest,
    context: Record<string, any>,
    session: AuthenticatedSession
  ) => Promise<NextResponse>
) {
  return withAdminRoute({ resource, action: "delete" })(handler);
}

/**
 * Safe database operation wrapper
 * Re-export from db.ts for convenience
 */
export { safeDbOperation } from "./db";
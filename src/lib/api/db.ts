import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";
import { handleDatabaseError, validateWriteResult } from "./handler";

/**
 * Centralized database access for admin operations
 * This is the ONLY place that should touch the Supabase client for admin writes
 */

// Admin-specific Supabase client with service role key for privileged operations
export function createAdminSupabaseClient(): SupabaseClient<Database> {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!, // Service role key for admin operations
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}

// Read-only Supabase client for admin queries (no auth bypass)
export function createReadOnlySupabaseClient(): SupabaseClient<Database> {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}

/**
 * Generic database query wrapper with error handling
 * All database operations should go through this function
 */
export async function dbQuery<T>(
  operation: () => Promise<any>,
  operationType: "select" | "insert" | "update" | "delete"
): Promise<T> {
  try {
    const result = await operation();
    
    // Validate that write operations affected data
    if (operationType !== "select" && result) {
      validateWriteResult(result, operationType);
    }
    
    return result;
  } catch (error) {
    // Convert database errors to standardized format
    const formattedError = handleDatabaseError(error);
    throw new Error(JSON.stringify(formattedError));
  }
}

/**
 * Select operation wrapper
 */
export async function dbSelect<T>(
  query: () => Promise<T>
): Promise<T> {
  return await dbQuery(query, "select");
}

/**
 * Insert operation wrapper
 */
export async function dbInsert<T>(
  query: () => Promise<T>
): Promise<T> {
  return await dbQuery(query, "insert");
}

/**
 * Update operation wrapper
 */
export async function dbUpdate<T>(
  query: () => Promise<T>
): Promise<T> {
  return await dbQuery(query, "update");
}

/**
 * Delete operation wrapper
 */
export async function dbDelete<T>(
  query: () => Promise<T>
): Promise<T> {
  return await dbQuery(query, "delete");
}

/**
 * Transaction wrapper for multiple operations
 */
export async function dbTransaction<T>(
  operations: () => Promise<T>
): Promise<T> {
  try {
    return await operations();
  } catch (error) {
    const formattedError = handleDatabaseError(error);
    throw new Error(JSON.stringify(formattedError));
  }
}

/**
 * Safe database wrapper that returns consistent error format
 * Used in route handlers to ensure proper error responses
 */
export async function safeDbOperation<T>(
  operation: () => Promise<any>,
  operationType: "select" | "insert" | "update" | "delete" = "select"
): Promise<{ data: T | null; error: null } | { data: null; error: { code: string; message: string } }> {
  try {
    const data = await dbQuery(operation, operationType);
    return { data: data as T, error: null };
  } catch (error) {
    if (error instanceof Error) {
      try {
        const parsedError = JSON.parse(error.message);
        return { data: null, error: parsedError.error };
      } catch {
        // If error message is not JSON, return generic error
        return {
          data: null,
          error: {
            code: "DATABASE_ERROR",
            message: "Database operation failed"
          }
        };
      }
    }
    
    return {
      data: null,
      error: {
        code: "UNKNOWN_ERROR",
        message: "An unexpected error occurred"
      }
    };
  }
}

/**
 * Server-side Supabase client for route handlers
 * Uses cookies from request for session-based auth
 */
export async function createServerSupabaseClient(request?: Request) {
  if (request) {
    return createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.headers.get("cookie")?.split("; ").map(cookie => {
              const [name, value] = cookie.split("=");
              return { name, value };
            }) || [];
          },
          setAll() {
            // Cookies are handled by the middleware
          },
        },
      }
    );
  }
  
  return createReadOnlySupabaseClient();
}
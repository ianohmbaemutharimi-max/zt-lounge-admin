import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getServerSession } from "./server";
import { 
  type Role, 
  hasPermission, 
  type PERMISSIONS 
} from "./roles";
import type { SessionContext } from "./server";

/**
 * Typed session context with consistent shape
 * This replaces the various auth.session.profile.id patterns
 */
export interface AuthenticatedSession {
  userId: string;
  profileId: string;
  role: Role;
  isActive: boolean;
  email?: string | null;
  fullName: string;
  supabase: SessionContext["supabase"];
}

/**
 * Unified requireAuth function that returns a typed session object
 * Replaces getServerSession with consistent typing
 */
export async function requireAuth(req?: NextRequest): Promise<AuthenticatedSession> {
  const result = await getServerSession(req);
  
  if (!result.ok) {
    throw new Error(result.error);
  }
  
  const session = result.session;
  
  return {
    userId: session.user.id,
    profileId: session.profile.id,
    role: session.user.role as Role,
    isActive: true, // Already checked in server.ts
    email: session.user.email,
    fullName: session.profile.full_name,
    supabase: session.supabase,
  };
}

/**
 * Require specific roles with permission checking
 * Uses the centralized permission matrix from roles.ts
 */
export async function requireRole(
  req: NextRequest, 
  allowedRoles: Role[]
): Promise<AuthenticatedSession> {
  const session = await requireAuth(req);
  
  if (!allowedRoles.includes(session.role)) {
    throw new Error(`Access denied. Required role: ${allowedRoles.join(", ")}`);
  }
  
  return session;
}

/**
 * Require permission for a specific resource and action
 * Uses the centralized permission matrix from roles.ts
 */
export async function requirePermission(
  req: NextRequest, 
  resource: keyof typeof PERMISSIONS, 
  action: "select" | "insert" | "update" | "delete"
): Promise<AuthenticatedSession> {
  const session = await requireAuth(req);
  
  if (!hasPermission(session.role, resource, action)) {
    const allowedRoles = PERMISSIONS[resource]?.[action] || [];
    throw new Error(
      `Access denied. Role '${session.role}' cannot ${action} ${resource}. Allowed roles: ${allowedRoles.join(", ")}`
    );
  }
  
  return session;
}

/**
 * Higher-order function for API route protection
 * Replaces the multiple withXAuth functions with a single unified approach
 */
export function withAdminRoute<T extends Record<string, any>>({
  resource,
  action,
  schema,
}: {
  resource: keyof typeof PERMISSIONS;
  action: "select" | "insert" | "update" | "delete";
  schema?: any; // Zod schema type would be imported here
}) {
  return async (
    handler: (
      req: NextRequest,
      context: T,
      session: AuthenticatedSession
    ) => Promise<NextResponse>
  ) => {
    return async (req: NextRequest, context: T): Promise<NextResponse> => {
      try {
        // Check permission using the centralized matrix
        const session = await requirePermission(req, resource, action);
        
        // Validate input if schema provided
        if (schema) {
          const body = await req.json();
          const validated = schema.safeParse(body);
          if (!validated.success) {
            return NextResponse.json(
              { 
                error: "Validation failed",
                details: validated.error.errors 
              },
              { status: 400 }
            );
          }
        }
        
        // Call the handler with the typed session
        return await handler(req, context, session);
        
      } catch (error) {
        // Handle auth errors
        if (error instanceof Error) {
          if (error.message.includes("Access denied")) {
            return NextResponse.json(
              { error: error.message },
              { status: 403 }
            );
          }
          if (error.message.includes("Unauthorized")) {
            return NextResponse.json(
              { error: "Unauthorized" },
              { status: 401 }
            );
          }
        }
        
        // Generic error
        return NextResponse.json(
          { error: "Internal server error" },
          { status: 500 }
        );
      }
    };
  };
}

/**
 * Middleware guard for admin pages
 * Ensures user has basic admin access before accessing dashboard pages
 */
export async function guardAdminPage(req: NextRequest): Promise<AuthenticatedSession> {
  return await requireRole(req, ["super_admin", "admin"]);
}

/**
 * Middleware guard for super admin pages
 * Ensures user has super admin access
 */
export async function guardSuperAdminPage(req: NextRequest): Promise<AuthenticatedSession> {
  return await requireRole(req, ["super_admin"]);
}

/**
 * Middleware guard for content management pages
 * Ensures user has content access
 */
export async function guardContentPage(req: NextRequest): Promise<AuthenticatedSession> {
  return await requireRole(req, ["super_admin", "admin", "content_manager"]);
}

/**
 * Check if user is authenticated (throws if not)
 * Simple version for components that just need to know if user is logged in
 */
export async function ensureAuthenticated(req?: NextRequest): Promise<AuthenticatedSession> {
  return await requireAuth(req);
}

/**
 * Get current session without throwing (returns null if not authenticated)
 * Useful for components that need to handle both authenticated and unauthenticated states
 */
export async function getCurrentSession(req?: NextRequest): Promise<AuthenticatedSession | null> {
  try {
    return await requireAuth(req);
  } catch {
    return null;
  }
}
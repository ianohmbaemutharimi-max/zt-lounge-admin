# ZT Lounge Admin - Authentication & Administration Structure

**Date:** 2026-12-12  
**Branch:** fix/admin-hardening  
**Status:** MAPPING COMPLETE

---

## AUTHENTICATION & AUTHORIZATION COMPONENTS

### Core Auth Files
- **`src/lib/auth/server.ts`** - Server-side session handling, role resolution via `current_app_role()`
- **`src/lib/auth/guard.ts`** - Auth guards (requireAuth, requireRole) - TO BE REFACTORED
- **`src/proxy.ts`** - Middleware for session validation and role checking
- **`src/lib/auth/roles.ts`** - TO BE CREATED: Role type, role list, permission matrix

### Session Management
- **`src/lib/auth/client.ts`** - Client-side auth utilities
- **`src/contexts/SessionContext.tsx`** - React context for session state - TO BE CONSOLIDATED
- **`src/hooks/useAuth.ts`** - Custom hook for auth operations

### Validation
- **`src/lib/validation/admin.ts`** - Admin validation schemas and rules
- **`src/lib/validation/validation-config.ts`** - Validation configuration
- **`src/lib/validation/validation-errors.ts`** - Error definitions
- **`src/lib/validation/validation-rules.ts`** - Validation rules

---

## ADMINISTRATION API ROUTES

### Current API Route Structure
```
src/app/api/admin/
├── [resource]/
│   ├── route.ts          # Generic admin route
│   └── [id]/
│       └── route.ts      # Individual resource route
├── profiles/
│   └── route.ts          # User profiles management
├── team-invitations/
│   ├── route.ts          # Team invitations
│   └── [id]/
│       └── route.ts      # Individual invitation
├── business-settings/
│   └── route.ts          # Business settings
├── team-directory/
│   └── route.ts          # Team directory
├── customers/
│   ├── route.ts          # Customer management
│   └── [id]/
│       └── route.ts      # Individual customer
├── sections/
│   ├── route.ts          # Section management
│   └── [id]/
│       └── route.ts      # Individual section
├── gallery/
│   ├── route.ts          # Gallery management
│   └── [id]/
│       └── route.ts      # Individual gallery item
├── services/
│   ├── route.ts          # Service management
│   └── [id]/
│       └── route.ts      # Individual service
├── testimonials/
│   ├── route.ts          # Testimonial management
│   └── [id]/
│       └── route.ts      # Individual testimonial
├── website-pages/
│   ├── route.ts          # Website page management
│   └── [id]/
│       └── route.ts      # Individual website page
├── upload/
│   └── route.ts          # File upload
├── roles/
│   └── route.ts          # Role management
└── google-reviews/
    ├── route.ts          # Google reviews management
    └── [id]/
        └── route.ts      # Individual review
```

### API Route Analysis

| Route | Path | Methods | Current Auth | Role Check | Validation | Error Handling | Target Tables |
|-------|------|---------|--------------|------------|------------|----------------|---------------|
| Generic | `/api/admin/[resource]` | GET, POST, PUT, PATCH, DELETE | `withAdminAuth` | Resource-based | Zod schema | Generic error | Dynamic resources |
| Profiles | `/api/admin/profiles` | GET, POST | `withSuperAdminAuth` | Super admin only | Profile schema | Custom error | profiles |
| Team Invitations | `/api/admin/team-invitations` | GET, POST | `withSuperAdminAuth` | Super admin only | Invitation schema | Custom error | invitations, profiles |
| Business Settings | `/api/admin/business-settings` | GET, PUT | `withAdminAuth` | Admin+ | Settings schema | Custom error | business_settings |
| Team Directory | `/api/admin/team-directory` | GET | `withAdminAuth` | Admin+ | None | Generic error | profiles, roles |
| Customers | `/api/admin/customers` | GET, POST | `withAdminAuth` | Admin+ | Customer schema | Custom error | customers |
| Sections | `/api/admin/sections` | GET, POST, PUT, PATCH, DELETE | `withAdminAuth` | Admin+ | Section schema | Custom error | sections |
| Gallery | `/api/admin/gallery` | GET, POST, PUT, PATCH, DELETE | `withAdminAuth` | Admin+ | Gallery schema | Custom error | gallery |
| Services | `/api/admin/services` | GET, POST, PUT, PATCH, DELETE | `withAdminAuth` | Admin+ | Service schema | Custom error | services |
| Testimonials | `/api/admin/testimonials` | GET, POST, PUT, PATCH, DELETE | `withAdminAuth` | Admin+ | Testimonial schema | Custom error | testimonials |
| Website Pages | `/api/admin/website-pages` | GET, POST, PUT, PATCH, DELETE | `withAdminAuth` | Admin+ | Page schema | Custom error | website_pages |
| Upload | `/api/admin/upload` | POST | `withAdminAuth` | Admin+ | File schema | Custom error | media |
| Roles | `/api/admin/roles` | GET, POST | `withSuperAdminAuth` | Super admin only | Role schema | Custom error | roles |
| Google Reviews | `/api/admin/google-reviews` | GET, PUT, PATCH | `withAdminAuth` | Admin+ | Review schema | Custom error | google_reviews |

### Issues Found in Current Routes:
1. **Inconsistent Auth Patterns**: Mix of `withAdminAuth`, `withSuperAdminAuth`, and `withContentManagerAuth`
2. **No Locked Field Stripping**: Some routes don't strip locked fields (slug, route, renderer)
3. **No Input Validation**: Some routes lack Zod validation
4. **Inconsistent Error Handling**: Mix of custom and generic error responses
5. **No Role Matrix**: Hard-coded role checks instead of centralized permission matrix

---

## ADMINISTRATION UI COMPONENTS

### Admin Dashboard Pages
- **`src/app/dashboard/page.tsx`** - Main dashboard overview
- **`src/app/dashboard/team/page.tsx`** - Team management
- **`src/app/dashboard/settings/page.tsx`** - Business settings
- **`src/app/dashboard/activity-logs/page.tsx`** - MISSING: Activity logs viewer
- **`src/app/dashboard/profiles/page.tsx`** - MISSING: Profile management

### Admin Features
- **`src/features/team/invite-dialog.tsx`** - Team invitation dialog
- **`src/features/settings/settings-view.tsx`** - Settings management
- **`src/features/members/members-view.tsx`** - Member management
- **`src/features/customers/customers-view.tsx`** - Customer management
- **`src/features/content/content-manager.tsx`** - Content manager (BYPASSES API)
- **`src/features/services/catalog-manager.tsx`** - Service catalog
- **`src/features/gallery/gallery-view.tsx`** - Gallery management
- **`src/features/testimonials/testimonials-view.tsx`** - Testimonial management
- **`src/features/website-pages/website-cms.tsx`** - Website page CMS

### UI Components
- **`src/components/ui/`** - Shared UI components (button, input, card, etc.)
- **`src/components/header.tsx`** - Application header
- **`src/components/page-layout.tsx`** - Page layout component

---

## ADMINISTRATION NAVIGATION

### Navigation Structure
- **`src/lib/constants/nav.ts`** - Navigation constants and menu items
- **`src/components/header.tsx`** - Header with admin navigation
- **`src/app/dashboard/layout.tsx`** - Dashboard layout

### Admin Menu Items
- Team Management
- Business Settings
- Activity Logs (MISSING)
- Customer Management
- Content Management
- Service Management
- Gallery Management
- Testimonial Management
- Website Pages

---

## MIDDLEWARE AND ROUTE PROTECTION

### Current Middleware
- **`src/proxy.ts`** - Session validation and role checking for admin routes
- **`src/lib/auth/server.ts`** - Server-side auth utilities

### Middleware Issues:
1. **No Default Deny**: Admin routes should be denied by default
2. **No Inactive User Check**: Doesn't check `is_active` status
3. **No Origin Validation**: No CSRF protection for mutating requests
4. **No Rate Limiting**: No rate limiting on auth endpoints

---

## DATABASE ACCESS PATTERNS

### Current Database Access
- **`src/lib/db.ts`** - Database utilities (TO BE CREATED as single source)
- **Direct Supabase calls in content-manager.tsx** - SECURITY ISSUE: Bypasses API layer

### Issues Found:
1. **Content Manager Bypass**: `src/features/content/content-manager.tsx` calls `getSupabaseBrowser()` directly
2. **Multiple Database Clients**: Different patterns across components
3. **No Centralized Error Handling**: Database errors handled inconsistently

---

## CIRCULAR IMPORT ANALYSIS

### Dependencies to Check
- Use `dependency-cruiser` or `madge` to find circular imports
- Focus on auth-related modules and admin routes

---

## REFACTORING TARGETS

### Files to Consolidate/Remove:
1. **`src/contexts/SessionContext.tsx`** - Replace with single SessionContext in guard.ts
2. **Multiple auth patterns** - Replace with unified `withAdminRoute` handler
3. **Direct database calls** - Route through API layer
4. **Hard-coded role strings** - Replace with centralized role matrix

### Files to Create:
1. **`src/lib/auth/roles.ts`** - Role type and permission matrix
2. **`src/lib/auth/guard.ts`** - Unified auth guards
3. **`src/lib/api/handler.ts`** - Admin route handler with auth, validation, error handling
4. **`src/lib/api/db.ts`** - Single database access point for admin operations
5. **`src/lib/validation/schemas/`** - Organized validation schemas

---

## NEXT STEPS

1. **Create `src/lib/auth/roles.ts`** with permission matrix
2. **Create `src/lib/auth/guard.ts`** with unified auth guards
3. **Create `src/lib/api/handler.ts`** with admin route wrapper
4. **Create `src/lib/api/db.ts`** with centralized database access
5. **Migrate all API routes** to use `withAdminRoute`
6. **Fix content manager bypass** by routing through API
7. **Implement middleware** with proper security checks

---

**END OF STRUCTURE MAP**
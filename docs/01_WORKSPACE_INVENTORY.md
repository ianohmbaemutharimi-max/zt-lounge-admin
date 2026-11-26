# 01_WORKSPACE_INVENTORY.md

ZT Lounge Admin — Workspace and Dashboard Inventory

Audit Start Time: 2026-11-26
Workspace Root: C:\Users\ADMIN\Desktop\zt-lounge-system
Primary Project: zt-lounge-admin/
Supabase Project: jczwilrysvnhcjzjztbi (ref: jczwilrysvnhcjzjztbi, status: ACTIVE_HEALTHY, region: eu-west-1)

## Framework and Application Architecture
- Next.js 14 with App Router
- Package dependencies: @supabase/ssr, @supabase/auth-helpers-nextjs, @supabase/supabase-js, @tanstack/react-query
- Tailwind CSS v4.1.17

## Authentication & Authorization
- src/lib/auth/server.ts — central auth utilities
- Roles: super_admin, admin
- requireAdmin(), requireSuperAdmin()
- withAdminAuth / withContentManagerAuth / withSuperAdminAuth

## Dashboard Layout
- src/app/dashboard/layout.tsx — root layout requiring requireAdmin()
- Sidebar + Topbar navigation + main content area

## API Route Authorization
- src/app/api/admin/[resource]/route.ts — generic CRUD gateway
- 41 resources in ADMIN_RESOURCES
- service_charges is DEDICATED_ROUTE_ONLY

## Key Files Inspected
- src/app/dashboard/layout.tsx
- src/app/api/admin/[resource]/route.ts
- src/lib/auth/server.ts
- src/lib/repository.ts
- src/lib/validation/admin.ts
- src/lib/contract/mapping.ts
- src/lib/resource-config.ts
- src/lib/page-scope.ts
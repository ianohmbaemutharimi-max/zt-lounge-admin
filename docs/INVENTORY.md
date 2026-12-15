# ZT Lounge Admin — Phase 1: Inventory

**Date:** 2026-12-12  
**Auditor:** AI Assistant (Cline)  
**Status:** COMPLETE  
**Branch:** migration/remove-drizzle  
**Repository:** c:\Users\ADMIN\Desktop\zt-lounge-system\zt-lounge-admin

## 1. Stack

Next.js 16.2.6 (Turbopack), React 19.2.6, TypeScript 5.9.3, Tailwind CSS 4.1.17, shadcn-ui (custom), Lucide React, Supabase (PostgreSQL 17), Supabase Auth (invite-only), TanStack React Query, React Hook Form + Zod, Zustand, Sonner, Recharts, Resend, qrcode, @anthropic-ai/sdk, sharp, Playwright, ESLint 9.39.4, pnpm.

## 2. Folder Structure (src/)

app/: layout.tsx, page.tsx, globals.css, auth/, chat/, dashboard/, login/, reviews/, unauthorized/, api/
components/: ui.tsx, sidebar.tsx, header.tsx, page-layout.tsx, providers.tsx, RoleGuard.tsx, data-table.tsx, toast-container.tsx, notification-bell.tsx, contact-inbox-nav.tsx, BrandLogo.tsx, brand-monogram.tsx, LogoutButton.tsx, ui/
contexts/: AuthContext.tsx
features/: 20 directories (bookings, branding, cms, content, customers, dashboard, external-inbox, gallery, google-business-profile, google-reviews, home, media, members, memberships, messages, pages, promotions, sections, services, settings, team, testimonials)
hooks/: use-notification-subscription.ts, use-toast.ts
integrations/: google-business-profile
lib/: api.ts, auth/server.ts, booking-handler.ts, repository.ts, resource-config.ts, repository-config.ts, supabase/server.ts, supabase/client.ts, validation/admin.ts, proxy.ts
types/: supabase.ts, media.ts, lucide-react.d.ts

## 3. Entry Points

| Entry Point | File | Purpose |
|-------------|------|---------|
| Root page | src/app/page.tsx | Redirects authenticated → /dashboard, unauthenticated → /login |
| Root layout | src/app/layout.tsx | HTML shell, Providers, AuthProvider, ToastContainer, branding metadata |
| Dashboard layout | src/app/dashboard/layout.tsx | Admin shell for /dashboard/* |
| Login page | src/app/login/page.tsx | Standalone login layout |
| Middleware/proxy | src/proxy.ts | Session refresh, /login and /dashboard/* route protection |
| API generic | src/app/api/admin/[resource]/route.ts | Generic CRUD with role-based auth |
| API dedicated | src/app/api/admin/{bookings,profiles,services,gallery,...}/route.ts | Dedicated routes with custom logic |

## 4. Scripts (package.json)

dev: next dev -p 3000 | build: next build | start: next start -p 3000 | lint: eslint . | typecheck: tsc --noEmit | test:e2e: playwright test | lighthouse: lighthouse --config-path=lighthouserc.js http://localhost:3000

Note: scripts/ directory only contains monitor-progress.bat. The .mjs scripts referenced in package.json (verify-booking-update-contract, phase1-*) do NOT exist as files.

## 5. Environment Variables

| Variable | Scope | Example | Status |
|----------|-------|---------|--------|
| NEXT_PUBLIC_APP_URL | Public | http://localhost:3000 | Set in .env.local |
| NEXT_PUBLIC_SUPABASE_URL | Public | https://jczwilrysvnhcjzjztbi.supabase.co | REAL value in .env.local line 20 |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Public | eyJ... | REAL value in .env.local line 21 |
| SUPABASE_SERVICE_ROLE_KEY | Server-only | eyJ... | REAL value in .env.local line 24 |
| NEXT_PUBLIC_WHATSAPP_NUMBER | Public | 254700000000 | Placeholder |
| E2E_SUPER_ADMIN_EMAIL | Test | e2e-super-admin@test.local | .env.local line 39 |
| E2E_SUPER_ADMIN_PASSWORD | Test | E2E_TEST_PASSWORD_CHANGE_ME | .env.local line 40 |
| GOOGLE_CLIENT_ID | Server-only | (empty) | .env.local line 68 |
| GOOGLE_CLIENT_SECRET | Server-only | (empty) | .env.local line 69 |
| GOOGLE_REDIRECT_URI | Server-only | (empty) | .env.local line 70 |
| GOOGLE_ACCOUNT_ID | Server-only | (empty) | .env.local line 77 |
| GOOGLE_LOCATION_ID | Server-only | (empty) | .env.local line 78 |

Security: .env.local contains REAL Supabase anon key and service role key. .env* is gitignored (.gitignore line 9) so not committed. .env.example uses placeholders.

## 6. Supabase Migrations

Active migrations (supabase/migrations/): 58 files from 20260813 through 20261203210614_invite_only_profiles_hardening.sql.
Retired migrations (supabase/migrations_retired/): 3 files.

Key schema facts:
- services table: price column DROPPED (migration 20261027090000). Price now in service_charges.
- gallery table: dropped then recreated (migrations 20261027100000, 20261027110000).
- gallery_teasers: referenced in KNOWN DATABASE FACTS but not confirmed in migrations — UNVERIFIED.
- create_card RPC: does NOT exist (per KNOWN DATABASE FACTS).
- RPCs: create_booking, admin_booking, confirm_booking, cancel_booking (per KNOWN DATABASE FACTS).
- service_card_types table exists with slug 'pkg' for package cards.
- Nine old migration tables moved to archive schema (per KNOWN DATABASE FACTS).

## 7. How to Run

npm install | cp .env.example .env.local (fill real values) | npm run dev (http://localhost:3000) | npm run typecheck | npm run lint | npm run build | npm run test:e2e

## 8. Other Repositories in Monorepo

zt-lounge-web/ — Public website (separate Next.js app). ZT_LOUNGE_PHASE_2_VERIFICATION.md, ZT_LOUNGE_PHASE_3_FINDINGS.md, ZT_LOUNGE_PHASE_3_PROGRESS.md — Phase notes at monorepo root.

## 9. Existing Documentation

README.md — Project overview (invite-only, two-role model).
docs/audits/ADMIN_SHELL_ARCHITECTURE_AUDIT.md — Admin shell architecture audit.
docs/audits/PHASE_4_2_CLEANUP_INVENTORY.md — Cleanup inventory report.
docs/audits/PHASE_4_2_CLEANUP_REPORT.md — Cleanup execution report.
docs/BLUEPRINT.md — DOES NOT EXIST. Referenced as target design but not found anywhere.

## 10. Baseline Quality Results (from PHASE_4_2_CLEANUP_REPORT.md)

TypeScript: ✅ No errors. Lint: ⚠️ 39 pre-existing (22 errors, 17 warnings). Build: ✅ Successful, 47 static pages. Git: ✅ Clean.

## 11. Known Gaps

1. BLUEPRINT.md missing — target design document not found.
2. Audit .mjs scripts missing — referenced in package.json but not in scripts/.
3. gallery_teasers table — referenced in KNOWN DATABASE FACTS, not confirmed.
4. create_card RPC — confirmed not to exist.
5. Archive schema — nine old tables moved there, not visible in migrations folder.
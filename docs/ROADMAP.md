# ZT Lounge Admin — Roadmap

**Date:** 2026-12-12  
**Auditor:** AI Assistant (Cline)  
**Size scale:** S (small, days), M (medium, weeks), L (large, months+)

---

## Remaining Work in Priority Order

| # | Task | Area | Size | Done When |
|---|------|------|------|-----------|
| 1 | Create Activity Log UI screen | Administration | M | Dedicated activity log viewer with filtering and pagination |
| 2 | Implement Delete Request workflow | Administration | M | Complete delete workflow UI with impact analysis |
| 3 | Enable leaked password protection in Supabase Auth | Security | S | Password protection enabled in Auth settings |
| 4 | Implement session revocation on deactivation | Security | S | Sessions immediately revoked when user deactivated |
| 5 | Add rate limiting to authentication endpoints | Security | S | Rate limiting on login attempts |
| 6 | Fix ISSUE-001: Route Content Manager through API layer with auth checks | Security | M | Content Manager uses /api/admin/[resource] with withContentManagerAuth, tables in ADMIN_RESOURCES |
| 7 | Fix ISSUE-003: Create missing audit .mjs scripts or remove from package.json | Tooling | S | npm run audit:phase1 works or script removed |
| 8 | Fix ISSUE-004: Implement PATCH/DELETE for profiles API | Administration | S | DELETE /api/admin/profiles/[id] works |
| 9 | Verify ISSUE-006: Confirm content_manager role exists in roles table | Database | S | roles table contains content_manager row |
| 10 | Verify ISSUE-007: Check if gallery_teasers table exists in database | Database | S | Query confirms or denies table existence |
| 11 | Implement ISSUE-008: create_card RPC if needed by any feature | Database | S | create_card RPC exists or no feature depends on it |
| 12 | Fix ISSUE-009: Update README to match actual implementation | Documentation | S | README accurately describes implemented features |
| 13 | Run E2E tests against local/branch database to verify Level 3+ | Testing | M | test:e2e passes against non-production DB |
| 14 | Address remaining 39 lint issues (22 errors, 17 warnings) | Quality | M | npm run lint shows no new errors |
| 15 | Phase 3: Feature audit against blueprint screens | Audit | L | docs/AUDIT.md complete with levels 0-5 |
| 16 | Phase 4: Security audit — secrets, unescaped HTML, role checks | Security | L | No secrets in client code, all role checks server-side |
| 17 | Phase 5: Quality — build, lint, typecheck, tests | Quality | L | Build passes, lint clean, typecheck clean, tests pass |

---

## Top 5 Blockers

1. **Activity Log UI Missing** — Cannot view audit trail of system changes (HIGH priority).
2. **Delete Request Workflow Missing** — No way to delete profiles through proper workflow (HIGH priority).
3. **Password Protection Disabled** — Security risk from leaked passwords (HIGH priority).
4. **Content Manager security bypass** — Direct browser DB calls without auth checks (ISSUE-001).
5. **Production DB is read-only** — Cannot verify Level 3+ (create/edit/delete) without local/branch database.

---

## Done When Criteria (per area)

| Area | Done When |
|------|-----------|
| Documentation | BLUEPRINT.md created, INVENTORY.md, AUDIT.md, ISSUES.md, ROADMAP.md, PROGRESS.md all current |
| Data map | Every table, view, RPC, storage bucket, edge function mapped with source file |
| Feature audit | Every blueprint screen compared with code, level 0-5 assigned with evidence |
| Security | No secrets in client, no service role key exposure, no unescaped HTML, role checks server-side not UI-only |
| Quality | Build passes, lint clean, typecheck clean, E2E tests pass against non-production DB |

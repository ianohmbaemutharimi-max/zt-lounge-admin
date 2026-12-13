# ZT Lounge Admin — Database-to-Dashboard Contract Audit

## Audit Overview

**Project:** ZT Lounge Admin (`zt-lounge-admin`)  
**Live Database:** Supabase PostgreSQL (`jczwilrysvnhcjzjztbi`, "zt lounge", region: eu-west-1, PostgreSQL 17.6.1.141, status: ACTIVE_HEALTHY)  
**Audit Type:** Read-only contract audit — no code or database modifications  
**Audit Date:** 2026-12-01  
**Overall Verdict:** **CRITICAL** — Severe schema-to-code drift
## § 1: Executive Summary

**Verdict:** CRITICAL — Severe schema-to-code drift  
**Critical Issues:** 8 (CRIT-01 through CRIT-08)  
**High Risks:** 7 (HIGH-01 through HIGH-07)  
## § 2: Database Inventory

**Source:** Live Supabase PostgreSQL (`jczwilrysvnhcjzjztbi`)  
**Total Relations:** 45 (42 base tables + 3 views)  
**Tables Absent from Live DB:** 9 (customer_memberships, staff, staff_availability, staff_leave, service_charges, file_uploads, notification_queue, system_settings, business_closures)  
## § 3: Dashboard Module Inventory

**Modules Assessed:** 26 dashboard modules  
**Modules with Non-Existent Tables:** 6 (membership, staff, packages, system settings, notifications, file uploads)  
**Module-to-DB Mapping:** Detailed mapping of each module to its database tables and API routes
## § 4: Database Contract Mismatches

**Total Mismatches:** 28  
**Critical:** 8 (CRIT-01 through CRIT-08)  
**High:** 7 (HIGH-01 through HIGH-07)  
## § 5: CRUD and Form Audit

**CRUD Status:** All modules lack DELETE operations  
**Form Mismatches:** Booking validation schema, UI field references, type mismatches  
**Missing Operations:** Delete operations absent across all modules (except activity logs have Create)
## § 5: Security and RBAC Audit

**RLS Policies:** Confirmed from live DB (40+ policies)  
**Auth Issues:** Two `getSupabaseAdmin()` definitions, role configuration  
**IDOR/BOLA Risks:** Identified across multiple modules
## § 6: Missing Dashboard Capabilities

**Database Functionality Not Exposed:** 8 items (booking_services, customer_memberships, staff tables, service_charges, system_settings, business_closures, notification_queue, file_uploads)  
**Read-Only Capabilities:** 7 tables with SELECT-only access  
**Classification:** 8 fully implemented, 19 partially, 7 read-only, 15 missing UI, 9 missing database
## § 7: Recommended Fix Plan

**Fix Priorities:** FP-001 through FP-017 (17 fixes)  
**Critical Path:** FP-001 (regenerate types), FP-002 (remove nonexistent table refs), FP-003 (fix bookings type)  
**Estimated Effort:** ~55 person-hours  
## § 7: Evidence Register

**Findings Documented:** 28 (8 Critical, 7 High, 7 Medium, 6 Informational)  
**Evidence per Finding:** Unique ID, severity, module, actual DB contract, current implementation, exact mismatch, production impact, evidence references, recommended correction

## § 8: Summary Statistics

| Finding Type | Count | Percentage |
|-------------|-------|------------|
| Critical | 8 | 28.6% |
| High | 7 | 25.0% |
| Medium | 7 | 25.0% |
| Informational | 6 | 21.4% |

| Dashboard Capabilities | Count | Percentage |
|----------------------|-------|------------|
| Fully implemented | 8 | 14% |
| Partially implemented | 19 | 33% |
| Read-only | 7 | 12% |
| Missing UI | 15 | 26% |
| Missing database | 9 | 15% |
| **Total** | **58** | **100%** |

**Estimated Fix Effort:** ~55 person-hours  
**Production Gate:** FP-001, FP-002, FP-003 + `tsc --noEmit` passing  

**Key Files in `docs/database-dashboard-audit/`:**
- `00_EXECUTIVE_SUMMARY.md` — Critical issues; prioritized fixes
- `01_DATABASE_INVENTORY.md` — Live DB schema: 42 tables + 3 views
- `02_DASHBOARD_MODULE_INVENTORY.md` — 26 modules with DB dependencies
- `03_DATABASE_CONTRACT_MISMATCHES.md` — 28 mismatches with IDs/severities/file references
- `04_CRUD_AND_FORM_AUDIT.md` — CRUD status; form validation mismatches
- `05_SECURITY_AND_RBAC_AUDIT.md` — RLS policies; auth flow; IDOR/BOLA risks
- `06_MISSING_DASHBOARD_CAPABILITIES.md` — Missing UI; missing DB tables; read-only inventory
- `07_RECOMMENDED_FIX_PLAN.md` — 17 prioritized fixes (FP-001 to FP-017)
- `08_EVIDENCE_REGISTER.md` — All 28 findings with evidence links

---
*Audit Date: 2026-12-01 | Project: ZT Lounge Admin | Database: Supabase PostgreSQL (jczwilrysvnhcjzjztbi) | Verdict: CRITICAL*
---
**Production Gate:** FP-001, FP-002, FP-003 + `tsc --noEmit` passing

---

---

---

---
**Medium:** 7 (MEDIUM-018 through MEDIUM-024)  
**Informational:** 6 (INFORMAT-025 through INFORMAT-027)

---

---
**Tables Without TS Types:** 31 of 42 (74%)

---
**Priorities:** 17 prioritized fixes (FP-001 through FP-017)

---

---

# Phase 3: Resource Configuration Audit — Findings Report

**Date:** 2026-12-01  
**Project:** zt-lounge-admin  
**Database:** jczwilrysvnhcjzjztbi (Supabase, eu-west-1)  
**Audit Scope:** Resource configuration cleanup and obsolete resource removal

---

## Executive Summary

**Objective:** Identify and document all obsolete resource registrations that reference non-existent database tables, determine their usage across the codebase, and prepare for surgical removal.

**Key Findings:**
- **5 obsolete resource registrations** confirmed absent from live database
- **1 syntax error** in resource-config.ts (orphaned closing brace at line 47)
- **3 valid resources** (business_settings, media_assets, package_cards) confirmed present and in use
- **0 database changes required** — this is code-only cleanup

---

## Section A: Syntax Issues

### A.1 — resource-config.ts Line 47

**Issue:** Orphaned closing brace between menu-categories and staff-availability entries

**Location:**
```typescript
// Line 43-55 (resource-config.ts)
  "menu-categories": {
    table: "menu_categories",
    searchFields: ["name", "description"],
    defaultSort: { column: "display_order", ascending: true },
  },


  },  // ← ORPHANED — no opening brace
  "staff-availability": {
    table: "staff_availability",
    defaultSort: { column: "weekday", ascending: true },
  },
```

**Impact:** TypeScript compilation error  
**Fix Required:** Remove orphaned `},` at line 47

---

## Section B: Obsolete Resources (Confirmed Absent from Database)

### B.1 — Staff Resources (3 tables)

#### staff
- **Database Status:** ❌ NOT in live schema (confirmed via 03_LIVE_DATABASE_INVENTORY.md)
- **Referenced In:**
  - validation/admin.ts: ADMIN_RESOURCES line 15
  - validation/admin.ts: SEARCHABLE_FIELDS line 113
  - validation/admin.ts: ORDERABLE_COLUMNS line 80
  - validation/admin.ts: FILTERABLE_FIELDS line 137
  - repository.ts: WRITABLE_FIELDS line 116
  - resources.ts: RESOURCE_MAP line 15
  
#### staff-availability
- **Database Status:** ❌ NOT in live schema
- **Referenced In:**
  - validation/admin.ts: ADMIN_RESOURCES line 16
  - validation/admin.ts: ORDERABLE_COLUMNS line 81
  - resource-config.ts: lines 48-51
  - repository.ts: WRITABLE_FIELDS line 117

#### staff-leave
- **Database Status:** ❌ NOT in live schema
- **Referenced In:**
  - validation/admin.ts: ADMIN_RESOURCES line 17
  - validation/admin.ts: ORDERABLE_COLUMNS line 82
  - resource-config.ts: lines 52-55
  - repository.ts: WRITABLE_FIELDS line 118

**UI Evidence:** No dashboard pages found for staff management  
**Decision:** Remove per 10_DATABASE_DECISIONS.md Rule 1 (rejected tables)

### B.2 — file-uploads

- **Database Status:** ❌ NOT in live schema
- **Actual Media Table:** `media_assets` (confirmed present, 79 response allowlist columns)
- **Referenced In:**
  - validation/admin.ts: ADMIN_RESOURCES line 19
  - validation/admin.ts: ORDERABLE_COLUMNS line 84
  - resource-config.ts: lines 61-64
  - repository.ts: WRITABLE_FIELDS line 145
  - repository.ts: RESPONSE_ALLOWLISTS line 85

**Evidence:** Both `file-uploads` and `media_assets` present in config (duplication)  
**Decision:** Remove `file-uploads`; keep `media_assets`

### B.3 — system-settings

- **Database Status:** ❌ NOT in live schema
- **Actual Settings Table:** `business_settings` (confirmed present)
- **Referenced In:**
  - validation/admin.ts: ADMIN_RESOURCES line 28
  - validation/admin.ts: ORDERABLE_COLUMNS line 92
  - resource-config.ts: lines 101-103
  - resources.ts: RESOURCE_MAP line 25
  - repository.ts: WRITABLE_FIELDS line 142
  - repository.ts: RESPONSE_ALLOWLISTS line 82

**Decision:** Remove `system-settings`; `business_settings` handles global config

### B.4 — business-closures

- **Database Status:** ❌ NOT in live schema
- **Referenced In:**
  - validation/admin.ts: ADMIN_RESOURCES line 31
  - validation/admin.ts: ORDERABLE_COLUMNS line 95
  - resource-config.ts: lines 112-115
  - resources.ts: RESOURCE_MAP line 28
  - repository.ts: WRITABLE_FIELDS line 143
  - repository.ts: RESPONSE_ALLOWLISTS line 83

**UI Evidence:** No dashboard page exists  
**Decision:** Remove per 10_DATABASE_DECISIONS.md Rule 1

### B.5 — notification_queue

- **Database Status:** ❌ NOT in live schema
- **Referenced In:**
  - repository.ts: RESPONSE_ALLOWLISTS line 84
  - repository.ts: WRITABLE_FIELDS line 144

**Evidence:** Not in ADMIN_RESOURCES or resource-config.ts  
**Decision:** Remove from repository.ts allowlists

---

## Section C: Valid Resources (Confirmed Present)

### C.1 — business-settings

- **Database Status:** ✅ PRESENT (confirmed 03_LIVE_DATABASE_INVENTORY.md line 45)
- **Dashboard:** `/dashboard/business-settings` (active)
- **Action:** **KEEP** — this is the canonical settings table

### C.2 — media_assets

- **Database Status:** ✅ PRESENT (confirmed line 41)
- **Dashboard:** Media library view exists
- **Action:** **KEEP** — canonical media management table

### C.3 — package_cards

- **Database Status:** ✅ PRESENT (confirmed line 44)
- **In validation/admin.ts:** ADMIN_RESOURCES line 40
- **Action:** **KEEP** — active pricing/package table

---

## Section D: service_charges (Special Case — REQUIRES DECISION)

**Database Status:** ✅ PRESENT in live schema (line 49)  
**Special Status:** DEDICATED_ROUTE_ONLY_RESOURCES (validation/admin.ts line 56)

**Referenced In:**
- validation/admin.ts: ADMIN_RESOURCES, ORDERABLE_COLUMNS, FILTERABLE_FIELDS
- resource-config.ts: lines 140-144
- resources.ts: RESOURCE_MAP line 29
- repository.ts: WRITABLE_FIELDS line 113

**Analysis:** Table EXISTS but status unclear. Per task requirements: document as requiring business decision. DO NOT REMOVE without explicit confirmation.

**Recommendation:** Query `SELECT COUNT(*) FROM service_charges` to check for active data before making removal decision.

---

*[Continued in phase3-resource-cleanup-findings-part2.md]*

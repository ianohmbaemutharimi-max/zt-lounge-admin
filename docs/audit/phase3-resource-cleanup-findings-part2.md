## Section E: Cross-File Impact Analysis

### E.1 — validation/admin.ts

**Obsolete Entries to Remove:**
- ADMIN_RESOURCES: `staff`, `staff-availability`, `staff-leave`, `file-uploads`, `system-settings`, `business-closures`
- ORDERABLE_COLUMNS: `staff`, `staff-availability`, `staff-leave`, `file-uploads`, `system-settings`, `business-closures`
- SEARCHABLE_FIELDS: `staff`
- FILTERABLE_FIELDS: `staff`

**Keep:**
- `service_charges` (all locations) — dedicated route active
- `business-settings` — canonical settings table
- `package_cards` — present in ADMIN_RESOURCES, ORDERABLE_COLUMNS, FILTERABLE_FIELDS

---

### E.2 — resource-config.ts

**Obsolete Entries to Remove:**
- Lines 48-55: `staff-availability`, `staff-leave`
- Lines 61-64: `file-uploads`
- Lines 101-103: `system-settings`
- Lines 112-115: `business-closures`

**Syntax Fix:**
- Line 47: Remove orphaned `},`

**Keep:**
- Lines 65-68: `media_assets`
- Lines 98-100: `business-settings`
- Lines 140-144: `service-charges` (pending decision)

---

### E.3 — repository.ts

**WRITABLE_FIELDS to Remove:**
- Line 116: `staff`
- Line 117: `staff_availability`
- Line 118: `staff_leave`
- Line 142: `system_settings`
- Line 143: `business_closures`
- Line 145: `file_uploads`

**RESPONSE_ALLOWLISTS to Remove:**
- Line 82: `system_settings`
- Line 83: `business_closures`
- Line 84: `notification_queue`
- Line 85: `file_uploads`

**Keep:**
- Line 113: `service_charges` (pending decision)
- Lines 61, 103: `business_settings`
- Lines 79, 139: `media_assets`

---

### E.4 — resources.ts (RESOURCE_MAP)

**Obsolete Entries to Remove:**
- Line 15: `staff: "staff"`
- Line 17: `"file-uploads": "file_uploads"`
- Line 25: `"system-settings": "system_settings"`
- Line 28: `"business-closures": "business_closures"`

**Keep:**
- Line 24: `"business-settings": "business_settings"`
- Line 29: `"service-charges": "service_charges"` (pending decision)

---

## Section F: Risk Assessment

**Low Risk (Confirmed Obsolete):**
- `staff`, `staff-availability`, `staff-leave` — no DB tables, no UI
- `file-uploads` — duplicate of `media_assets`
- `system-settings` — duplicate of `business_settings`
- `business-closures` — no DB table, no UI
- `notification_queue` — no DB table

**Medium Risk (Requires Confirmation):**
- `service_charges` — table exists, dedicated route exists, usage unclear

**Zero Risk (Keep Unchanged):**
- `business-settings` — canonical, active
- `media_assets` — canonical, active
- `package_cards` — active

---

## Section G: Obsolete Resource Summary

| Resource | DB Status | Decision |
|----------|-----------|----------|
| staff | ❌ Absent | REMOVE |
| staff-availability | ❌ Absent | REMOVE |
| staff-leave | ❌ Absent | REMOVE |
| file-uploads | ❌ Absent | REMOVE |
| system-settings | ❌ Absent | REMOVE |
| business-closures | ❌ Absent | REMOVE |
| notification_queue | ❌ Absent | REMOVE |
| service_charges | ✅ Present | **PENDING DECISION** |

---

## Section H: Completion Criteria

**Phase A Complete:**
- ✅ All four target files read
- ✅ Every obsolete resource traced
- ✅ Cross-references documented
- ✅ Findings report written

**Phase B Requirements:**
- Fix syntax error (resource-config.ts line 47)
- Remove 6 confirmed obsolete resources
- Preserve service_charges (pending decision)
- TypeScript compilation succeeds
- ESLint passes
- No runtime errors introduced

---

**Audit Completed:** 2026-12-01T10:11:54Z  
**Findings Status:** Complete — Ready for Phase B execution  
**Next Step:** Proceed to surgical fixes with confirmation

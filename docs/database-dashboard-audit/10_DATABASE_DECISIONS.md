# ZT Lounge Admin — Database Contract Correction Strategy

## Objective

Align the admin dashboard with the existing live Supabase database.

The only missing database table approved for future implementation is:

`public.customer_memberships`

All other absent tables identified in the database-dashboard audit are rejected as database additions.

## Rules

### Rule 1: Do Not Create These Tables

Do not create any of the following tables:

- `staff`
- `staff_availability`
- `staff_leave`
- `service_charges`
- `file_uploads`
- `notification_queue`
## Customer Membership

### Approved Missing Structure

`public.customer_memberships` is the **only** missing database table approved for future implementation.

### Pre-Implementation Requirements

Before implementing `customer_memberships`, the following must be verified:

#### 1. Inspect Existing Migration Proposal

- Review the existing proposal at `PHASE4/11_REQUIRED_CORRECTIONS.sql`
- Do not execute it automatically
- Verify its alignment with the live schema

#### 2. Verify Relationships

**To `customers` table:**
- Verify the foreign key relationship: `customer_id` references `customers(id)`
## Audit Deliverables Updates

Update the following audit reports to distinguish:

### Approved Missing Structure

- `customer_memberships` — the one table approved for future implementation
- All references in the audit should note this as the **sole approved missing structure**

### Rejected Missing Structure

All other absent tables from the audit are **rejected** as database additions:

- `staff` — Rejected (Rule 1)
- `staff_availability` — Rejected (Rule 1)
- `staff_leave` — Rejected (Rule 1)
- `service_charges` — Rejected (Rule 1)
- `file_uploads` — Rejected (Rule 1)
- `notification_queue` — Rejected (Rule 1)
- `system_settings` — Rejected (Rule 1)
- `business_closures` — Rejected (Rule 1)

### Obsolete Dashboard References

Dashboard features that referenced nonexistent tables should be marked as:

- Non-functional until the approved `customer_memberships` is implemented
- Using existing replacement structures (e.g., `package_cards` for packages, `media_assets` for media, `notifications` for notifications, `business_settings` for global config, `services` for services)
- Updated to remove references to rejected tables

## Audit Report Updates

### Updates Required for All Audit Reports

Each report file in `docs/database-dashboard-audit/` should be updated to reflect these decisions:

#### `00_EXECUTIVE_SUMMARY.md`
- Note that `customer_memberships` is the **only** approved missing table
- All other absent tables are **rejected** per the correction strategy
- Update the "Critical Issues" table to mark `customer_memberships` as approved (pending implementation)
- Update the "Major Integration Risks" to remove references to rejected tables

#### `01_DATABASE_INVENTORY.md`
- Mark `customer_memberships` as **approved missing** in the "Tables NOT in Live Database" section
- Mark all other absent tables as **rejected** (do not add to DB)
- Update the "Detailed Table Schemas" to reflect that rejected tables are not being added
- Add a footnote: "Only `customer_memberships` is approved for future implementation per the Database Corrections Strategy (10_DATABASE_DECISIONS.md)"

#### `02_DASHBOARD_MODULE_INVENTORY.md`
- For the Membership module: Note that `customer_memberships` is the approved table
## Decision Workflow

```
Does the table exist in the live Supabase database?
  │
  ├── YES → Use existing structure (no new table needed)
  │
  └── NO → Is the table `customer_memberships`?
          │
          ├── YES → Approved for future implementation
## Summary

| Classification | Count | Status |
|---------------|-------|--------|
| Approved missing structure | 1 | `customer_memberships` (pending implementation) |
| Rejected missing structures | 8 | `staff`, `staff_availability`, `staff_leave`, `service_charges`, `file_uploads`, `notification_queue`, `system_settings`, `business_closures` |
| Existing structures to use | 5 | `package_cards`, `media_assets`, `notifications`, `business_settings`, `services` |
| Obsolete dashboard references | 15+ | To be updated to use existing structures or marked non-functional |
| Genuine application defects | — | To be documented and addressed without new tables |

**Decision: Only `customer_memberships` will be implemented. All other absent tables are rejected.**

**Decision Date: 2026-12-01 | Strategy: Database Contract Correction | Status: Waiting for explicit approval**
          │           (verify migration proposal, relationships, RLS, etc.)
          │
          └── NO → Rejected per correction strategy
                  (do not create; redirect to existing structures)
```

---
- For other modules referencing rejected tables: Note that those tables are rejected and the module should use existing structures (`package_cards`, `media_assets`, `notifications`, `business_settings`, `services`)
- Update the "Modules Referencing Non-Existent Tables" section to classify each as "rejected" or "using existing structure"

#### `03_DATABASE_CONTRACT_MISMATCHES.md`
- For CRIT-02 (customer_memberships): Change severity or add note that this is the **approved** missing table, pending implementation
- For CRIT-05 (types missing 31 tables): Add note that only `customer_memberships` type is pending; all other missing types are using existing structures
- Update all High/Medium/Informational mismatches that reference rejected tables to note they are "rejected per correction strategy"

#### `04_CRUD_AND_FORM_AUDIT.md`
- For Membership module CRUD: Note that `customer_memberships` is the approved table, implementation pending
- For other modules: Note that CRUD operations should use existing database structures
- Update form validation references to redirect to existing fields where applicable

#### `05_SECURITY_AND_RBAC_AUDIT.md`
- For RLS policies: Note that `customer_memberships` RLS is pending implementation
- For all other rejected tables: Note that no RLS policies will be added for rejected tables
- Update auth references to use existing structures where applicable

#### `06_MISSING_DASHBOARD_CAPABILITIES.md`
- For "Database Functionality Not Exposed in Dashboard":
  - `customer_memberships` — Mark as "Approved pending implementation"
  - All other items — Mark as "Rejected per correction strategy; use existing DB structures"
- For "Read-Only Database Capabilities": No changes needed (these are existing tables)
- For "Classification Summary": 
  - Add note that 1 of 9 missing database items is approved (customer_memberships)
  - 8 of 9 missing database items are rejected

#### `07_RECOMMENDED_FIX_PLAN.md`
- Update FP-002 (Remove References to Nonexistent Tables) to specifically list which tables are rejected vs approved
- Add a new fix item FP-018: "Review and approve/flag customer_memberships migration proposal"
- Update the dependency graph to note the approved exception
- Update the estimated effort to reflect that only `customer_memberships` implementation is pending

#### `08_EVIDENCE_REGISTER.md`
- For each finding, add a "Decision Status" column:
  - `customer_memberships` → "Approved pending implementation"
  - All rejected tables → "Rejected per correction strategy"
- Update the "Finding Classification" section to include a "Decision" column
- Add a new section "9. Database Correction Decisions" summarizing the approved/rejected status

---
### Existing Replacement Database Structures

The following existing database structures serve the indicated purposes:

| Application Need | Existing DB Structure | Notes |
|----------------|----------------------|-------|
| Package/catalog management | `package_cards` | Already exists; has `name`, `price`, `unit`, `currency`, `status` fields |
| Media management | `media_assets` | Already exists; has `file_name`, `mime_type`, `public_url`, `media_type` ENUM |
| Notification system | `notifications` | Already exists; has `title`, `message`, `type`, `is_read`, `created_by` |
| Global business configuration | `business_settings` | Already exists; has `business_name`, `opening_hours`, `whatsapp`, `facebook`, `instagram`, `currency`, `logo_url`, etc. |
| Service catalog | `services` | Already exists; has `name`, `slug`, `description`, `price`, `duration_minutes`, `is_active` |

### Genuine Application Defects

Application defects that should be documented and addressed (but not by adding new database tables):

- References to `service_charges` table — should be redirected to use `services.price` or `package_cards.price`
- References to `staff`/`staff_availability`/`staff_leave` tables — should be redirected to use existing `profiles` and related structures, or removed if not needed
- References to `file_uploads`, `notification_queue`, `system_settings`, `business_closures` tables — should be redirected to use existing structures or removed
- References to `customer_memberships` before implementation — should be handled through the approved implementation plan

---
- Verify the relationship direction and cascade behavior
- Verify that each customer can have at most one active membership

**To `membership_plans` table:**
- Verify the foreign key relationship: `plan_id` references `membership_plans(id)`
- Verify that only valid plans (from `membership_plans`) can be assigned
- Verify that inactive/inactive plans are handled correctly

#### 3. Verify Membership Number Generation

- Verify the membership number format (e.g., `ZT-M-00001` pattern)
- Verify the generation mechanism (DB sequence, UUID, or other)
- Verify that duplicate membership numbers are prevented
- Verify the sequence starts at the correct value

#### 4. Verify Membership Status and Lifecycle

- Verify the status values: `pending`, `active`, `expired`, `cancelled`
- Verify the status transition logic:
  - `pending` → `active` / `cancelled`
  - `active` → `cancelled` / `expired`
  - `expired` → `cancelled`
  - `cancelled` → (terminal state)
- Verify the `registered_at` and `expires_at` fields (annual period)
- Verify the `annual_price_snapshot` and `registration_fee_snapshot` fields

#### 5. Verify One-Active-Membership-Per-Customer Requirements

- Verify the unique constraint: one active membership per customer per plan
- Verify that the application layer enforces this constraint
- Verify that the database has a partial unique index or constraint
- Verify that canceling a membership sets `status` to `cancelled` (terminal)
- Verify that renewing a membership extends the `expires_at` by one year

#### 6. Verify RLS and Admin Permissions

- Verify RLS policies on `customer_memberships`:
  - Admin read access
  - Super-admin full CRUD
  - Appropriate quarantine conditions
- Verify that the application's `MembershipHandler` correctly uses RLS
- Verify that service-role key operations are restricted
- Verify that anon/authenticated access is properly restricted

#### 7. Verify Indexes, Constraints and Timestamps

- Verify required indexes:
  - `customer_id + plan_id + status` partial unique index
  - `customer_id` index for lookup performance
  - `plan_id` index for plan-based queries
- Verify required constraints:
  - Partial unique index: `(customer_id, plan_id, status)` where `status = 'active'`
  - Foreign key constraints to `customers` and `membership_plans`
- Verify timestamp fields:
  - `created_at` with `now()` default
  - `updated_at` with `now()` default
  - `registered_at` field with proper default
  - `expires_at` field with annual calculation

---
- `system_settings`
- `business_closures`

### Rule 2: Do Not Recreate Functionality Under Duplicate Table Names

Do not recreate existing functionality under duplicate table names.

### Rule 3: Use Existing Database Structures

Use these existing database structures for the indicated purposes:

| Purpose | Existing Table |
|---------|---------------|
| Packages | `package_cards` |
| Media | `media_assets` |
| Notifications | `notifications` |
| Business settings | `business_settings` |
| Services | `services` |

### Rule 4: Remove or Replace Obsolete Application References

Remove or replace obsolete application references to nonexistent tables from all configuration files and code.

### Rule 5: Do Not Delete Unrelated Existing Database Objects

Do not delete any existing database objects that are unrelated to the correction strategy.

---
---
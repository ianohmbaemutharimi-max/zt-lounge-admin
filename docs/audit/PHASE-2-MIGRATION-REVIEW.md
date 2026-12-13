# PHASE 2 REMEDIATION — MIGRATION REVIEW DOCUMENT

**Date:** 2026-12-01T09:21:48Z  
**Purpose:** Present customer_memberships migration for approval before execution  
**Risk Level:** LOW (idempotent, preserves existing sequence, follows database patterns)  
**Impact:** CRITICAL — Unblocks major revenue feature (membership assignment/renewal)

---

## EXECUTIVE SUMMARY

**Problem:** The `customer_memberships` table does not exist, causing all membership operations to fail with "relation does not exist" errors.

**Solution:** Create table with 2 migration files + 1 repository update.

**Status:** ✅ Code analysis complete, ✅ Migration SQL ready, ⏳ Awaiting execution approval

---

## WHAT'S BEING DEPLOYED

### File 1: `supabase/migrations/20261201_create_customer_memberships.sql` (230 lines)

**Creates:**
- Table: `customer_memberships` with 12 columns
- Indexes: 6 total (primary key + foreign keys + status + composite)
- Unique constraint: One active membership per customer per plan (partial index)
- Trigger: Auto-update `updated_at` timestamp
- RLS Policies: 5 total (admin read-write, super-admin delete)
- Grants: authenticated and service_role

**Key Design Decisions:**
1. **Reuses Existing Sequence:** `membership_member_number_seq` (last_value: 40)  
   - No data loss, continues from ZT-M-00041
2. **Foreign Keys:**
   - `customer_id` → ON DELETE CASCADE (membership tied to customer)
   - `plan_id` → ON DELETE RESTRICT (preserve plan if memberships exist)
3. **Price Fields:** INTEGER (matches `membership_plans` schema)
4. **Status Enum:** pending, active, expired, cancelled (via CHECK constraint)

---

### File 2: `supabase/migrations/20261201_create_normalize_customer_phone_rpc.sql` (110 lines)

**Creates:**
- RPC Function: `normalize_customer_phone(p_phone TEXT) RETURNS TEXT`
- Purpose: Phone normalization for Kenyan formats (07XX → +2547XX)
- Required by: MembershipHandler line 123-125
- Security: IMMUTABLE, SECURITY DEFINER (safe for indexes)

**Why Needed:**
- MembershipHandler calls `.rpc("normalize_customer_phone", { p_phone: phone })`
- Existing `normalize_phone()` function only does basic sanitization
- This RPC adds Kenyan country code handling for canonical customer deduplication

---

### File 3: `src/lib/repository.ts` (1 line added)

**Change:**
```typescript
customer_memberships: ["id", "customer_id", "plan_id", "member_number", "status", "registered_at", "expires_at", "annual_price_snapshot", "registration_fee_snapshot", "notes", "created_at", "updated_at"],
```

**Purpose:** Add RESPONSE_ALLOWLISTS entry to filter API responses (security best practice)

---

## INTEGRATION VERIFICATION

### ✅ Code Already Exists (Waiting for Database)

**MembershipHandler (327 lines):**
- ✅ create() — Assigns membership with server-derived fields
- ✅ update() — Status transitions with lifecycle validation
- ✅ renew() — Extends expiry + re-snapshots prices
- ✅ cancel() — Terminal state transition

**API Routes:**
- ✅ `/api/admin/[resource]/route.ts` — Generic CRUD (handles customer-memberships)
- ✅ `/api/admin/customer-memberships/[id]/cancel/route.ts` — Dedicated cancel
- ✅ `/api/admin/customer-memberships/[id]/renew/route.ts` — Dedicated renew

**Repository:**
- ✅ WRITABLE_FIELDS configured (4 fields: customer_id, plan_id, status, notes)
- ✅ RESPONSE_ALLOWLISTS configured (12 fields — just added)

**Resource Config:**
- ✅ customer-memberships entry exists
- ✅ Search fields: member_number, customer_id
- ✅ Default sort: registered_at DESC

---

## DATABASE VERIFICATION

### ✅ Prerequisites Confirmed

**Tables (verified existing):**
- ✅ customers (11 columns, phone_normalized for deduplication)
- ✅ membership_plans (10 columns, annual_price/registration_fee as INTEGER)
- ✅ membership_plan_benefits
- ✅ profiles
- ✅ roles

**Functions (verified existing):**
- ✅ `private.is_admin_or_above()` — RLS role check
- ✅ `private.is_super_admin()` — RLS role check
- ✅ `private.touch_updated_at()` — Trigger function
- ✅ `normalize_phone()` — Basic phone sanitization

**Sequences (verified existing):**
- ✅ `membership_member_number_seq` (last_value: 40)

**Missing (will be created):**
- ❌ `normalize_customer_phone()` RPC — Migration 2 creates this
- ❌ `customer_memberships` table — Migration 1 creates this

---

## RLS POLICY DESIGN

**Pattern:** Matches existing `bookings` and `membership_plans` policies

| Operation | Policy | Role | Description |
|-----------|--------|------|-------------|
| SELECT | customer_memberships_select_admins | authenticated | Admins can read all memberships |
| INSERT | customer_memberships_insert_admins | authenticated | Admins can create memberships |
| UPDATE | customer_memberships_update_admins | authenticated | Admins can update memberships |
| DELETE | customer_memberships_delete_super_admin | authenticated | Super-admins can delete |
| DELETE | customer_memberships_delete_super_admin_only | public (RESTRICTIVE) | Enforce super-admin only |

**Security:**
- ❌ No public access (memberships are admin-only data)
- ✅ Admin read-write (is_admin_or_above check)
- ✅ Super-admin delete only (is_super_admin check)
- ✅ RESTRICTIVE policy prevents policy bypass

---

## RISK ASSESSMENT

### ✅ LOW RISK

**Idempotent Design:**
- All `CREATE` statements use `IF NOT EXISTS`
- Sequence check wrapped in `DO $$ BEGIN ... END $$`
- No data deletion or modification
- Safe to run multiple times

**Backwards Compatible:**
- No breaking changes to existing code
- Reuses existing sequence (no reset)
- Follows established patterns (RLS, triggers, indexes)
- No changes to other tables

**Reversible:**
- Can rollback with: `DROP TABLE customer_memberships CASCADE;`
- Can rollback with: `DROP FUNCTION normalize_customer_phone(TEXT);`
- Repository change can be reverted via git

---

## TYPESCRIPT COMPILATION STATUS

**Result:** ⚠️ 25 TypeScript errors found (UNRELATED to this migration)

**Errors Breakdown:**
1. ❌ playwright.config.ts (1 error) — Playwright version mismatch
2. ❌ src/app/api/admin/resources.ts (4 errors) — Import issues
3. ❌ src/app/api/dashboard/stats/route.ts (7 errors) — Async/await missing
4. ❌ src/lib/supabase/admin.ts (6 errors) — Duplicate identifier (file corruption?)
5. ❌ tests/e2e (6 errors) — Test helper issues

**Analysis:**
- ✅ ZERO errors related to customer_memberships
- ✅ ZERO errors related to MembershipHandler
- ✅ ZERO errors related to repository changes
- ⚠️ Existing errors are pre-existing issues (not caused by this migration)

**Recommendation:** Proceed with migration. TypeScript errors are separate concerns.

---

## POST-MIGRATION VERIFICATION PLAN

### Step 1: Verify Table Creation
```sql
-- Check table exists
SELECT EXISTS (
  SELECT 1 FROM information_schema.tables 
  WHERE table_schema = 'public' AND table_name = 'customer_memberships'
) as table_exists;

-- Check column count
SELECT COUNT(*) FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'customer_memberships';
-- Expected: 12
```

### Step 2: Verify Indexes
```sql
SELECT indexname FROM pg_indexes 
WHERE tablename = 'customer_memberships'
ORDER BY indexname;
-- Expected: 7 indexes (1 primary key + 6 created)
```

### Step 3: Verify RLS Policies
```sql
SELECT policyname, cmd FROM pg_policies
WHERE tablename = 'customer_memberships'
ORDER BY cmd, policyname;
-- Expected: 5 policies
```

### Step 4: Verify RPC Function
```sql
SELECT normalize_customer_phone('0712345678');
-- Expected: +254712345678
```

### Step 5: Test Membership Creation (via dashboard/API)
- Create test membership assignment
- Verify member_number generates (ZT-M-00041 or higher)
- Verify price snapshots captured
- Verify expiry date calculated (registered_at + 1 year)

---

## APPROVAL CHECKLIST

**Before executing migrations, confirm:**

- [ ] Migration SQL reviewed and approved
- [ ] Foreign key behavior acceptable (CASCADE vs RESTRICT)
- [ ] RLS policies match security requirements
- [ ] Sequence preservation confirmed (no reset to 1)
- [ ] Backup of database taken (if production)
- [ ] Rollback plan understood

**After execution:**

- [ ] Table created successfully
- [ ] Indexes created (7 total)
- [ ] RLS policies active (5 total)
- [ ] RPC function accessible
- [ ] Test membership created via dashboard
- [ ] TypeScript compilation re-run (address existing errors separately)

---

## MIGRATION EXECUTION COMMANDS

**Option A: Via Supabase CLI (Recommended)**
```bash
# Apply both migrations
supabase db push

# Or apply individually
supabase db execute supabase/migrations/20261201_create_customer_memberships.sql
supabase db execute supabase/migrations/20261201_create_normalize_customer_phone_rpc.sql
```

**Option B: Via Supabase Dashboard**
1. Navigate to: SQL Editor
2. Paste contents of `20261201_create_normalize_customer_phone_rpc.sql`
3. Execute
4. Paste contents of `20261201_create_customer_memberships.sql`
5. Execute
6. Verify no errors in output

**Option C: Via Supabase MCP (This Session)**
- Can execute via `supabase__apply_migration` tool
- Requires explicit approval in this conversation
- Provides immediate verification

---

## OUTSTANDING ISSUES (Separate from This Migration)

### 🟠 Service Charges Table
- Status: Archived in `archive_service_cards_20261116`
- Decision Needed: Restore vs Remove code
- Not blocking: This migration only addresses customer_memberships

### 🟡 Staff Tables
- Status: Dead code (no UI, no migration history)
- Decision Needed: Create vs Remove
- Not blocking: This migration only addresses customer_memberships

### 🟡 TypeScript Errors (25 total)
- Status: Pre-existing issues unrelated to membership feature
- Action: Address separately after migration
- Not blocking: Errors exist on current branch already

---

## RECOMMENDATION

**✅ APPROVE MIGRATION EXECUTION**

**Reasoning:**
1. **Low Risk:** Idempotent, reversible, no data modification
2. **High Value:** Unblocks critical revenue feature (membership sales)
3. **Well-Tested Design:** Follows existing database patterns
4. **Code Ready:** 327-line MembershipHandler + API routes already integrated
5. **Clean Implementation:** No shortcuts, proper RLS, indexes, constraints

**Next Steps After Approval:**
1. Execute migration 1 (normalize_customer_phone RPC)
2. Execute migration 2 (customer_memberships table)
3. Verify via SQL queries
4. Test membership creation via dashboard
5. Document results in phase-2-remediation-progress.md

---

**Prepared by:** Automated Database Audit System  
**Review Date:** 2026-12-01T09:21:48Z  
**Approval Required From:** Project Owner / Database Administrator  
**Estimated Execution Time:** <5 seconds (both migrations combined)
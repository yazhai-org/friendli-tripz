# FriendliTripz – Migration #33 Root Cause Report

**Investigation Date:** 04 December 2026  
**Failed Migration:** `supabase/migrations/20260824000000_enforce_ledger_immutability_and_rls_hardening.sql`  
**Error:** `ERROR: relation "security_logs" does not exist (SQLSTATE 42P01)` at statement 9 (line 39)  
**Mode:** Read-only investigation (no files, database, or deployment modified)

---

## 1. Exact Root Cause
- In `supabase/migrations/20260824000000_enforce_ledger_immutability_and_rls_hardening.sql`:
  - **Line 39:** `ALTER TABLE security_logs ENABLE ROW LEVEL SECURITY;`
  - **Lines 42, 44, 47–55:** `DROP POLICY IF EXISTS ... ON security_logs;` and `CREATE POLICY ... ON security_logs;`
- Searching all **39** migration files in `supabase/migrations/` confirms that `security_logs` is **never created** (`CREATE TABLE security_logs` / `CREATE TABLE IF NOT EXISTS security_logs` does not exist in any migration #1–#39).
- Searching `backups/staging-pre-migration/staging_schema_backup.sql` confirms `security_logs` did **not** exist in `friendlitripz-staging` (`axctagvcccgnrkjrszka`) prior to migration execution.

## 2. Partial Execution & Transaction Status
- `npx supabase db push --remote` executes each migration file in a transaction; because statement 9 failed, **no objects from `20260824000000` were partially persisted** on `friendlitripz-staging`.
- `npx supabase migration list --remote` confirms migrations #1–#32 (`20260726000000`–`20260823000000`) are recorded as applied, and #33–#39 (`20260824000000`–`20261203170000`) remain unapplied.

## 3. Additional Observations in Migration #33
- `20260824000000` also contains `WITH CHECK (true)` on `INSERT` policies for `financial_ledger_entries` (line 31), `security_logs` (line 55), and `system_logs` (line 65), which are subsequently hardened by `20261203140000_harden_rls_and_authorization.sql`.

## 4. Recommended Correction (Awaiting User Approval)
- **Safest option:** Add a timestamped migration immediately before `#33` (e.g., `20260823235959_create_security_logs.sql`) that creates `public.security_logs` (`CREATE TABLE IF NOT EXISTS public.security_logs (...)`) so `20260824000000` executes cleanly without editing historical migration `#33`, and then run `npx supabase db push --remote --yes` on `friendlitripz-staging` (`axctagvcccgnrkjrszka`).

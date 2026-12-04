# FriendliTripz – System Logs Root Cause Report

**Investigation Date:** 04 December 2026  
**Failed Migration:** `supabase/migrations/20260824000000_enforce_ledger_immutability_and_rls_hardening.sql`  
**Error:** `ERROR: relation "system_logs" does not exist (SQLSTATE 42P01)` at statement 10 (line 40)  
**Mode:** Read-only (no files, database, or deployment modified)

---

## 1. Exact References
- **`src/` (Application Code):** **0 references**.
- **`supabase/migrations/`:** Referenced **only** in `supabase/migrations/20260824000000_enforce_ledger_immutability_and_rls_hardening.sql`:
  - Line 40: `ALTER TABLE system_logs ENABLE ROW LEVEL SECURITY;`
  - Line 43: `DROP POLICY IF EXISTS "System system_logs full" ON system_logs;`
  - Line 45: `DROP POLICY IF EXISTS "Admin system_logs select" ON system_logs;`
  - Lines 57–60: `CREATE POLICY "Admin system_logs select" ON system_logs FOR SELECT TO authenticated USING (is_active_admin(auth.uid()));`
  - Lines 62–65: `CREATE POLICY "System system_logs insert" ON system_logs FOR INSERT TO authenticated WITH CHECK (true);`

## 2. Transaction & Staging Status
- `20260823235959_create_security_logs.sql` was committed (`33 / 40` migrations applied on `axctagvcccgnrkjrszka`).
- `20260824000000` rolled back cleanly when statement 10 failed.

## 3. Recommended Minimum Safe Correction
- **Option A (Recommended):** Create `supabase/migrations/20260823235960_create_system_logs.sql` (sorts strictly after `20260823235959` and before `20260824000000`) with a minimal `public.system_logs` table and RLS enabled, leaving historical migration `20260824000000` unmodified:
```sql
CREATE TABLE IF NOT EXISTS public.system_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  level TEXT NOT NULL DEFAULT 'info',
  message TEXT NOT NULL DEFAULT '',
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.system_logs ENABLE ROW LEVEL SECURITY;
```

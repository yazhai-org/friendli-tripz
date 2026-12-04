# FriendliTripz – Security Logs Schema Validation Report

**Investigation Date:** 04 December 2026  
**Target:** `public.security_logs`  
**Mode:** Read-only investigation (no files, database, or deployment modified)

---

## 1. Repository References
- **`src/` (Application Code):** **0 references** (`Get-ChildItem -Path "src" -Recurse -Include "*.ts","*.tsx" | Select-String -Pattern "security_logs"` returned no matches).
- **`supabase/migrations/`:** Referenced **only** in `supabase/migrations/20260824000000_enforce_ledger_immutability_and_rls_hardening.sql` (lines 39, 42, 44, 47–55).
- **`backups/staging-pre-migration/staging_schema_backup.sql`:** **0 references**.

## 2. Exact Required Schema
Because no application code in `src/` reads or writes `security_logs`, no specific payload columns are required by `src/`. A minimal, standard table definition satisfies `20260824000000` without inventing unused business columns:
- `id UUID PRIMARY KEY DEFAULT gen_random_uuid()`
- `event_type TEXT NOT NULL DEFAULT 'security_event'`
- `actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL`
- `metadata JSONB NOT NULL DEFAULT '{}'::jsonb`
- `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`

## 3. Expected Logging Operations & Permissions
- `20260824000000` enables RLS on `security_logs` and creates:
  - `Admin security_logs select` (`FOR SELECT TO authenticated USING (is_active_admin(auth.uid()))`)
  - `System security_logs insert` (`FOR INSERT TO authenticated WITH CHECK (true)`) — subsequently hardened by `20261203140000_harden_rls_and_authorization.sql`.

## 4. Proposed Migration Filename & Order Assessment
- **Filename:** `supabase/migrations/20260823235959_create_security_logs.sql`
- **Ordering:** Sorts strictly after `#32` (`20260823000000_sprint6_observability_security.sql`) and strictly before `#33` (`20260824000000_enforce_ledger_immutability_and_rls_hardening.sql`).
- **Conflict Check:** Does not conflict with any existing migration timestamp.

## 5. Final Recommendation
- **SAFE TO CREATE**: Creating `supabase/migrations/20260823235959_create_security_logs.sql` with `CREATE TABLE IF NOT EXISTS public.security_logs (...)` and `ALTER TABLE public.security_logs ENABLE ROW LEVEL SECURITY;` is safe, preserves historical migration `#33` untouched, and unblocks `#33–#39` on `friendlitripz-staging` (`axctagvcccgnrkjrszka`).

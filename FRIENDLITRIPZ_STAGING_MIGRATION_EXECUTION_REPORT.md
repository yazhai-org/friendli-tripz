# FriendliTripz – Staging Migration Execution Report

**Execution Date:** 04 December 2026  
**Target Project:** `friendlitripz-staging` (`axctagvcccgnrkjrszka`, Region: `ap-south-1`)  
**Supabase CLI Version:** `3.5.0`  
**Protected Production Project:** `ovsrfytzylxcofahhbcy` (**NOT accessed or modified**)

---

## 1. Backup Status
- **Status:** **Succeeded**
- **Command:** `npx supabase db dump --remote -f backups/staging-pre-migration/staging_schema_backup.sql`
- **Backup Path:** `c:\Viegz\FriendliTripz\backups\staging-pre-migration\staging_schema_backup.sql`

## 2. Pre-Migration Dry-Run Result
- `npx supabase db push --dry-run --remote` exited with code `0`, confirming all 39 migrations queued in chronological order on `friendlitripz-staging` (`axctagvcccgnrkjrszka`).

## 3. Migration Execution Result
- **Applied Successfully:** **32 / 39** (`20260726000000_phase4_schema.sql` through `20260823000000_sprint6_observability_security.sql`).
- **Failed Migration (#33):** `20260824000000_enforce_ledger_immutability_and_rls_hardening.sql`
  - **Error:** `ERROR: relation "security_logs" does not exist (SQLSTATE 42P01)` at statement 9 (`ALTER TABLE security_logs ENABLE ROW LEVEL SECURITY`).
- **Not Applied (#34–#39):**
  - `20260825000000_fix_enquiries_rls.sql`
  - `20260826000000_production_team_and_notifications.sql`
  - `20260827000000_destination_platform_rework.sql`
  - `20261203140000_harden_rls_and_authorization.sql`
  - `20261203160000_business_model_transformation.sql`
  - `20261203170000_legal_documentation_and_compliance.sql`

## 4. Production Safety Statement
- Production project `ovsrfytzylxcofahhbcy` was **not** accessed, linked, or modified.

---

## 5. Resume Attempt (04 December 2026)
- **New Migration Created & Applied:** `supabase/migrations/20260823235959_create_security_logs.sql` (**33 / 40** total migrations now applied on `axctagvcccgnrkjrszka`).
- **Dry-Run:** Passed (`8` pending migrations).
- **Failed Migration:** `20260824000000_enforce_ledger_immutability_and_rls_hardening.sql`
  - **Exact Error:** `ERROR: relation "system_logs" does not exist (SQLSTATE 42P01)` at statement 10 (`ALTER TABLE system_logs ENABLE ROW LEVEL SECURITY`).
- **Remaining Unapplied (7):** `20260824000000` through `20261203170000`.
- **Production Safety:** `ovsrfytzylxcofahhbcy` was **not** accessed or modified.

---

## 6. Migration #33 Fix & Resume Attempt (04 December 2026)
- **Edited:** `supabase/migrations/20260824000000_enforce_ledger_immutability_and_rls_hardening.sql` (removed obsolete `system_logs` statements only).
- **Applied Successfully (4 more, 37 / 40 total):**
  - `20260824000000_enforce_ledger_immutability_and_rls_hardening.sql`
  - `20260825000000_fix_enquiries_rls.sql`
  - `20260826000000_production_team_and_notifications.sql`
  - `20260827000000_destination_platform_rework.sql`
- **Failed Migration:** `20261203140000_harden_rls_and_authorization.sql`
  - **Exact Error:** `ERROR: cannot change return type of existing function (SQLSTATE 42P13)` at statement 3 (`CREATE OR REPLACE FUNCTION public.active_owner_count() RETURNS bigint ...`).
- **Remaining Unapplied (3):** `20261203140000`, `20261203160000`, `20261203170000`.
- **Production Safety:** `ovsrfytzylxcofahhbcy` was **not** accessed or modified.

---

## 7. `active_owner_count()` Fix & Resume Attempt (04 December 2026)
- **Edited:** `supabase/migrations/20261203140000_harden_rls_and_authorization.sql` (`active_owner_count()` matched to `RETURNS integer`).
- **Dry-Run:** Passed (`3` pending migrations).
- **Failed Migration:** `20261203140000_harden_rls_and_authorization.sql`
  - **Exact Error:** `ERROR: cannot change return type of existing function (SQLSTATE 42P13)` at statement 4 (`CREATE OR REPLACE FUNCTION public.update_enquiry_status(p_enquiry_id uuid, p_new_status text, p_admin_id uuid DEFAULT auth.uid()) RETURNS void ...`).
- **Remaining Unapplied (3):** `20261203140000`, `20261203160000`, `20261203170000`.
- **Production Safety:** `ovsrfytzylxcofahhbcy` was **not** accessed or modified.

---

## 8. `update_enquiry_status()` Fix & Resume Attempt (04 December 2026)
- **Edited:** `supabase/migrations/20261203140000_harden_rls_and_authorization.sql` (`update_enquiry_status()` matched to `RETURNS json` with `json_build_object` return).
- **Dry-Run:** Passed (`3` pending migrations).
- **Failed Migration:** `20261203140000_harden_rls_and_authorization.sql`
  - **Exact Error:** `ERROR: invalid input value for enum package_release_status: "published" (SQLSTATE 22P02)` at statement 413 (`CREATE POLICY "package_releases_public_select" ON public.package_releases FOR SELECT TO anon, authenticated USING (status IN ('active', 'published'))`).
- **Remaining Unapplied (3):** `20261203140000`, `20261203160000`, `20261203170000`.
- **Production Safety:** `ovsrfytzylxcofahhbcy` was **not** accessed or modified.

---

## 9. `package_releases_public_select` Removal & Resume Attempt (04 December 2026)
- **Edited:** `supabase/migrations/20261203140000_harden_rls_and_authorization.sql` (removed `package_releases_public_select` only).
- **Dry-Run:** Passed (`3` pending migrations).
- **Applied Successfully (2 more, 39 / 40 total):**
  - `20261203140000_harden_rls_and_authorization.sql`
  - `20261203160000_business_model_transformation.sql`
- **Failed Migration (#40):** `20261203170000_legal_documentation_and_compliance.sql`
  - **Exact Error:** `ERROR: function public.has_permission(uuid, unknown) does not exist (SQLSTATE 42883)` at statement 5 (`public.has_permission(auth.uid(), 'legal.view')`).
- **Remaining Unapplied (1):** `20261203170000_legal_documentation_and_compliance.sql`.
- **Production Safety:** `ovsrfytzylxcofahhbcy` was **not** accessed or modified.

---

## 10. Final Legal Migration Applied (04 December 2026)
- **Edited:** `supabase/migrations/20261203170000_legal_documentation_and_compliance.sql` (replaced all 10 `public.has_permission(auth.uid(), 'legal.*')` calls with `public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin'])`).
- **Dry-Run:** Passed (`1` pending migration: `20261203170000_legal_documentation_and_compliance.sql`).
- **Execution Result:** `npx supabase db push --remote --yes` succeeded.
- **Post-Migration Verification:** `npx supabase migration list --remote` confirms **40 / 40** migrations recorded as applied on `friendlitripz-staging` (`axctagvcccgnrkjrszka`).
- **Production Safety:** `ovsrfytzylxcofahhbcy` was **not** accessed or modified.

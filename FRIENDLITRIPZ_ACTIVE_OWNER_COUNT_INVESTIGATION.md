# FriendliTripz – `active_owner_count()` SQL Compatibility Investigation

**Date:** 04 December 2026  
**Failed Migration:** `supabase/migrations/20261203140000_harden_rls_and_authorization.sql` (line 87)  
**Error:** `ERROR: cannot change return type of existing function (SQLSTATE 42P13)`  
**Mode:** Read-only (no files, database, or deployment modified)

---

## 1. Existing vs. Intended Definition
- **Existing (`20260727000000_phase5_2_team_and_permissions.sql`, lines 61–69):**
  - `RETURNS INTEGER` (`SELECT COUNT(*)::INTEGER FROM public.admin_profiles WHERE role = 'owner' AND is_active = true`)
  - `LANGUAGE plpgsql SECURITY DEFINER`
- **Intended (`20261203140000_harden_rls_and_authorization.sql`, lines 87–98):**
  - `RETURNS bigint` (`SELECT count(*) FROM public.admin_profiles WHERE role = 'owner' AND is_active = true AND COALESCE(status, 'active') = 'active'`)
  - `LANGUAGE sql SECURITY DEFINER SET search_path = ''`

## 2. Dependency Evidence
- **`src/`:** **0 references**.
- **`supabase/migrations/`:** Only `20260727000000` (creation) and `20261203140000` (lines 87, 192, 193) reference `active_owner_count()`. Migrations `#38`–`#39` do not reference it.

## 3. Root Cause & Minimum Safe Correction
- PostgreSQL forbids `CREATE OR REPLACE FUNCTION` from changing an existing function's return type (`integer` → `bigint`).
- **Minimum safe correction:** Update `20261203140000_harden_rls_and_authorization.sql` lines 88 and 93 to `RETURNS integer` and `SELECT count(*)::integer`. No `DROP FUNCTION` is needed.

## 4. Final Verdict
**SAFE TO MATCH EXISTING RETURN TYPE**

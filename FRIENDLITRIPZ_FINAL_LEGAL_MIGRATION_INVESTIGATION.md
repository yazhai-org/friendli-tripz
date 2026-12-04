# FriendliTripz – Final Legal Migration Authorization Investigation

**Date:** 04 December 2026  
**Failing Migration:** `supabase/migrations/20261203170000_legal_documentation_and_compliance.sql`  
**Error:** `ERROR: function public.has_permission(uuid, unknown) does not exist (SQLSTATE 42883)`  
**Mode:** Read-only (no files, database, or deployment modified)

---

## 1. Every Occurrence of `has_permission()`
All 10 occurrences are in `20261203170000_legal_documentation_and_compliance.sql`:
- Lines 42–43 (`legal_documents`): `legal.view`, `legal.update`
- Line 80 (`legal_acceptances`): `legal.acceptance.view`
- Line 155 (`customer_consents`): `legal.acceptance.view`
- Lines 210–211 (`legal_complaints`): `legal.grievance.manage`
- Lines 238–239 (`grievance_officer_settings`): `legal.view`, `legal.update`
- Lines 293–294 (`booking_refunds`): `legal.view`, `legal.update`

## 2. Existing Permission-Function & RBAC Equivalence
- `public.has_permission` was **never created** in any SQL migration.
- `public.is_admin_with_roles(p_user_id uuid, p_roles text[])` was created in `20261203140000_harden_rls_and_authorization.sql` (line 42).
- In `src/lib/rbac/permissions.ts`, **only** `owner` and `admin` have `legal.*` permissions (`operations` and `support` do not), and `MODULE_ACCESS_MAP['/admin/legal']` is `['owner', 'admin']`.
- Therefore, `public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin'])` is **authorization-equivalent**—it neither grants excessive permissions nor blocks legitimate users.

## 3. Smallest Safe Correction
Replace all 10 `public.has_permission(auth.uid(), 'legal.*')` calls in `20261203170000_legal_documentation_and_compliance.sql` with:
`public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin'])`

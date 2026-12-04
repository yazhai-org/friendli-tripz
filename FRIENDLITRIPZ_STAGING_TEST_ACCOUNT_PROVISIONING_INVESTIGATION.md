# FriendliTripz – Staging Test Account Provisioning Investigation

**Date:** 04 December 2026  
**Staging Project:** `friendlitripz-staging` (`axctagvcccgnrkjrszka`)  
**Protected Production Project:** `ovsrfytzylxcofahhbcy` (**NOT accessed or modified**)  
**Mode:** Read-only investigation

---

## 1. Authentication, Profiles & Role Storage
- **Customers (`Customer A`, `Customer B`):** Standard Supabase Auth users (`auth.users`). No `admin_profiles` row is required.
- **Admins & Owners (`Admin`, `Owner`):** Supabase Auth users (`auth.users`) linked to `public.admin_profiles` (`role IN ('owner', 'admin', 'operations', 'support')`, `is_active = true`, `status = 'active'`).
- **RBAC:** `src/lib/rbac/permissions.ts` and `public.is_admin_with_roles((select auth.uid()), ARRAY['owner', 'admin'])` treat `owner` and `admin` identically for `legal.*` permissions, though `owner` has additional `team.transfer_ownership` in app-level RBAC.

## 2. Recommended Provisioning Table
| Test Account | Required Role | Supported Provisioning Method | Additional Setup |
|---|---|---|---|
| `Customer A` | Customer | Supabase Auth SignUp (`staging` `axctagvcccgnrkjrszka`) | None |
| `Customer B` | Customer | Supabase Auth SignUp (`staging` `axctagvcccgnrkjrszka`) | None |
| `Owner` | `owner` | Bootstrap first `owner` in `auth.users` + `public.admin_profiles` (`role='owner'`, `is_active=true`, `status='active'`) | Required before inviting `Admin` |
| `Admin` | `admin` | `/admin/team` invitation flow (`/api/admin/team/invite`) or `admin_profiles` (`role='admin'`, `is_active=true`, `status='active'`) | None |

## 3. Credential Storage
- `.env.test.local` is **gitignored** (`.gitignore:13:.env.*.local`). Store synthetic staging test credentials in `.env.test.local` (never in `.env` or source-controlled files).

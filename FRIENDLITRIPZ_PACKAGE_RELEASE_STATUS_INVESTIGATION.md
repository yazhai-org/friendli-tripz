# FriendliTripz – `package_release_status` Enum Investigation

**Date:** 04 December 2026  
**Failed Migration:** `supabase/migrations/20261203140000_harden_rls_and_authorization.sql` (statement 413)  
**Error:** `ERROR: invalid input value for enum package_release_status: "published" (SQLSTATE 22P02)`  
**Mode:** Read-only (no files, database, or deployment modified)

---

## 1. Original Enum Definition & Table Column
- **Original Migration:** `supabase/migrations/20260801000000_sprint3_1_core_commercial_domain.sql` (line 23):
  - `CREATE TYPE package_release_status AS ENUM ('draft', 'active', 'superseded', 'archived');`
- **Column Definition (line 58):**
  - `status package_release_status NOT NULL DEFAULT 'draft'`

## 2. Root Cause & Smallest Safe SQL Correction
- `20261203140000_harden_rls_and_authorization.sql` (statement 413) wrote:
  `USING (status IN ('active', 'published'))`
- `'published'` does not exist in `package_release_status`; `'active'` is the only publicly released status.
- **Smallest safe correction:** Replace `USING (status IN ('active', 'published'))` with `USING (status = 'active')`.

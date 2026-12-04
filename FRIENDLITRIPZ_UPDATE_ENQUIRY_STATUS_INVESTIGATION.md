# FriendliTripz – `update_enquiry_status()` SQL Compatibility Investigation

**Date:** 04 December 2026  
**Failed Migration:** `supabase/migrations/20261203140000_harden_rls_and_authorization.sql` (line 100)  
**Error:** `ERROR: cannot change return type of existing function (SQLSTATE 42P13)`  
**Mode:** Read-only (no files, database, or deployment modified)

---

## 1. Existing vs. Intended Definition
- **Existing (`20260726000000_phase4_schema.sql`, lines 171–208):**
  - Signature: `public.update_enquiry_status(p_enquiry_id UUID, p_new_status TEXT, p_admin_id UUID)`
  - Return type: `RETURNS JSON`
  - Returns: `json_build_object('success', true, 'status', p_new_status, 'previous_status', v_old_status)`
- **Intended (`20261203140000_harden_rls_and_authorization.sql`, lines 100–145):**
  - Signature: `public.update_enquiry_status(p_enquiry_id uuid, p_new_status text, p_admin_id uuid DEFAULT auth.uid())`
  - Return type: `RETURNS void`

## 2. Dependency Evidence
- **`src/`:** **0 references**.
- **`supabase/migrations/`:** Only `20260726000000` and `20261203140000` reference `update_enquiry_status`.

## 3. Smallest Safe Correction
In `supabase/migrations/20261203140000_harden_rls_and_authorization.sql`:
- Change `RETURNS void` to `RETURNS json`
- Add `RETURN json_build_object('success', true, 'status', p_new_status, 'previous_status', v_old_status);` before `END;`.
No `DROP FUNCTION` is needed.

---

## 4. Final Pre-Apply Verification
- **Original JSON Contract:** Returns `json_build_object('success', true, 'status', p_new_status, 'previous_status', v_old_status)` on update (and `json_build_object('success', true, 'status', p_new_status, 'message', 'Status unchanged')` on no-op).
- **Execution Paths in New Function:** All 4 failure paths raise exceptions (`RAISE EXCEPTION`), and the single success path reaches `END;`. Adding `RETURN json_build_object('success', true, 'status', p_new_status, 'previous_status', v_old_status);` before `END;` ensures every successful path returns valid `json` matching the original contract.
- **Preserved Attributes:** Parameter types `(uuid, text, uuid)`, `SECURITY DEFINER`, `SET search_path = ''`, and `REVOKE`/`GRANT` statements remain unchanged.

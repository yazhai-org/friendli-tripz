# FRIENDLITRIPZ — PENDING WORK AND LAUNCH ROADMAP

**Audit Date:** 2026-12-04

---

## Phase 1 — Immediate Fixes & Staging Verification (Pre-Launch)
1. **Fix `BUG-03`** in `src/lib/actions/payment.ts` (align `admin_profiles` lookup to `.eq('user_id', user.id)`).
2. **Fix `UI-01`** in `src/app/(public)/enquire/page.tsx` (update dark `slate-950`/`slate-800` inputs to white UI `#FFFFFF`/`#F5F7FA`).
3. **Provision Synthetic Staging Test Accounts** (`customer`, `admin`, `owner`) in `.env.test.local` and execute full staging runtime RLS & security tests.
4. **Commit Verified Migration Fixes** to Git (`main`) after owner review.

## Phase 2 — Commercial & Legal Completion
5. **Integrate Payment Gateway** (Razorpay/Cashfree/Stripe) with server-side order creation and signed webhook verification in `src/app/api/`.
6. **Integrate Transactional Email** (e.g., Resend / Postmark / SES) for booking confirmations and legal grievance acknowledgements.
7. **Finalize Legal & Compliance Content**: Replace `[INSERT FULL LEGAL NAME AS PER PAN]`, appoint Grievance Officer, complete CA/GST review, and remove `"Draft – legal review required"` banners.

## Phase 3 — Production Cutover (Requires Explicit Owner Approval)
8. **Confirm Key Rotation (`SEC-02`)**: Verify the previously exposed production Supabase service-role key has been rotated.
9. **Apply Migrations to Production (`ovsrfytzylxcofahhbcy`)** and deploy verified build to Vercel (`https://friendli-tripz.vercel.app/`).
10. **Post-Deploy Smoke Test**: Verify public Bus/Train/Hotels flows, legal pages, payment checkout, and webhook delivery.

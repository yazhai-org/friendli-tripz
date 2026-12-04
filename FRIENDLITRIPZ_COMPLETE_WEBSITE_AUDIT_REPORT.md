# FriendliTripz – Complete Website Audit, Error Detection & Pending Work Report

**Audit Date:** 04 December 2026  
**Local Project:** `c:\Viegz\FriendliTripz`  
**GitHub Repository:** `https://github.com/yazhai-org/friendli-tripz` (`main`)  
**Production URL:** `https://friendli-tripz.vercel.app/`  
**Latest Verified Commit:** `2741934136bb0bbf16e42e258a7c97c57d2ad293`  
**Audit Mode:** Read-only (no source code, database, or deployment modified)

---

## Section 1: Executive Summary
- **Overall Status:** The Next.js 15 / React 19 / TypeScript / Tailwind CSS application compiles cleanly (`npm run lint`, `npx tsc --noEmit`, `npm run build` all pass with 112 static/dynamic routes). Local `main` and `origin/main` are synchronized at `2741934136bb0bbf16e42e258a7c97c57d2ad293` with a clean working tree.
- **Major Findings:**
  1. **Database & Migration Gap (`VERIFIED`):** `npx supabase --version` is `3.5.0`, and the workspace is linked to staging (`axctagvcccgnrkjrszka` / `friendlitripz-staging`). Read-only `npx supabase migration list --remote` shows all 39 local migrations (including `20261203140000`, `20261203160000`, `20261203170000`) have `"remote": ""` (pending / not recorded as applied on staging). Production (`ovsrfytzylxcofahhbcy`) was not queried.
  2. **Payment Gateway & Webhook (`NOT IMPLEMENTED`):** `src/lib/actions/payment.ts` records manual payment schedules/transactions in Supabase, but no live Razorpay/Stripe/Cashfree checkout or webhook signature verification endpoint exists in `src/app/api/`.
  3. **Legal & Business Placeholders (`PARTIALLY IMPLEMENTED`):** All 12 legal pages and `/admin/legal` are implemented, but all documents are marked `"Draft – legal review required"` with unresolved placeholders (Proprietor PAN legal name, Grievance Officer appointment, GSTIN/CA review, verified refund SLA).
  4. **Email / Notification Delivery (`NOT IMPLEMENTED`):** No transactional email provider (Resend/Nodemailer/SendGrid) is configured in `package.json`; grievance acknowledgements and booking notifications are stored in the DB without live email dispatch.

---

## Section 2: Completed Work
- **Professional White UI Redesign (`VERIFIED`):** `#FFFFFF` / `#F5F7FA` / `#172B4D` / `#2563EB` design system across `src/components/v3/layout/Navbar.tsx`, `src/components/v3/layout/Footer.tsx`, `src/app/(public)/page.tsx`, `src/components/public/HomeBookingSearch.tsx`.
- **Service Pages (`VERIFIED`):**
  - Bus, Train, Hotels: `src/app/(public)/bus/page.tsx`, `src/app/(public)/train/page.tsx`, `src/app/(public)/hotels/page.tsx`
  - Bulk & Wedding Travel: `src/app/(public)/bulk-travel/page.tsx` (`src/lib/actions/travel_services.ts`)
  - B2B Partners: `src/app/(public)/b2b-partners/page.tsx`, `src/app/(public)/b2b-partners/dashboard/page.tsx` (`src/lib/actions/b2b_partners.ts`)
  - Travel Assistance & Guides: `src/app/(public)/travel-assistance/page.tsx`, `src/app/(public)/travel-guides/page.tsx` (`src/lib/actions/customer_care.ts`)
- **12 Customer-Facing Legal Pages (`VERIFIED`):**
  - `/privacy-policy`, `/terms-and-conditions`, `/cancellation-refund`, `/payment-policy`, `/cookie-policy`, `/booking-disclaimer`, `/bus-terms`, `/train-terms`, `/hotel-terms`, `/bulk-travel-agreement`, `/grievance-policy`, `/disclaimer` via `src/components/public/LegalDocumentView.tsx` and `src/lib/legal/documents.ts`.
- **Footer Legal Navigation & SEO (`VERIFIED`):** `src/components/v3/layout/Footer.tsx` (`Legal & Policies` column), `src/app/sitemap.ts`, `src/app/robots.ts` (disallowing `/admin`).
- **Consent & Grievance Components (`VERIFIED`):** `src/components/public/LegalConsentBlock.tsx`, `src/components/public/GrievanceForm.tsx`, `src/lib/actions/legal.ts` (integrated into `/enquire`, `/bulk-travel`, `/b2b-partners`).
- **Admin Dashboard & RBAC (`CODE-REVIEW FINDING`):** `src/app/admin/legal/page.tsx`, `src/app/admin/bulk-enquiries/page.tsx`, `src/app/admin/partners/page.tsx`, `src/lib/rbac/permissions.ts`, `src/components/v3/admin/AdminLayout.tsx`.

---

## Section 3: Partially Completed Work
- **Legal & Compliance System:** UI, routes, server actions, and migration SQL (`20261203170000_legal_documentation_and_compliance.sql`) are complete, but migration is not verified on staging/production and business/legal placeholders remain.
- **Customer Booking & Enquiry Flows:** `/enquire`, `/bulk-travel`, and `/b2b-partners` record enquiries and legal consent, but live supplier inventory/ticketing (Bus/Train/Hotel) is not connected.
- **Refund Workflow:** `booking_refunds` table and status enum exist in `20261203170000_legal_documentation_and_compliance.sql`, but automated payment-gateway refund initiation is not implemented.

---

## Section 4: Pending Work
- Live payment gateway integration (Razorpay/Cashfree/etc.) + webhook signature verification.
- Transactional email/SMS/WhatsApp notification provider integration.
- Staging & production Supabase migration execution and live RLS/RPC/trigger testing.
- Business registration, GST/CA review, Grievance Officer appointment, and Indian lawyer sign-off.
- IRCTC-authorised PSP/RSP integration (required before offering reserved rail e-ticket agent booking).

---

## Section 5: Errors and Bugs
| Issue ID | Description | Severity | Affected Module | File Path | Reproduction / Notes |
|---|---|---|---|---|---|
| `BUG-01` | No live payment gateway or webhook endpoint | High | Payment System | `src/lib/actions/payment.ts` | `src/app/api/` has no payment webhook route; payments are manual records only. |
| `BUG-02` | Grievance acknowledgement email not dispatched | Medium | Grievance System | `src/lib/actions/legal.ts` | `submitGrievanceComplaint` stores complaint in DB and returns reference, but no email SDK is installed. |
| `BUG-03` | `admin_profiles` lookup column mismatch risk | Medium | Payment Actions | `src/lib/actions/payment.ts` (L22) | Queries `.eq('id', user.id)` whereas `legal.ts` queries `.eq('user_id', user.id)` — verify schema consistency in live DB. |

---

## Section 6: Security Findings
- **Critical:** None confirmed in static code review. `.env`, `.env.local`, `.env.development.local` are all `.gitignore`d and untracked (`git ls-files` returned empty).
- **High:**
  - `SEC-01` (`UNVERIFIED`): Latest RLS/RBAC/legal migrations (`20261203140000`, `20261203160000`, `20261203170000`) have not been verified against live staging/production Supabase databases.
  - `SEC-02` (`HISTORICAL CLAIM`): Previously exposed production Supabase service-role credential must be rotated in Supabase Dashboard if not already completed.
- **Medium:**
  - `SEC-03` (`CODE-REVIEW FINDING`): `check_and_increment_grievance_rate_limit(p_email TEXT)` uses `md5(v_norm_email)` for key obfuscation; upgrade to keyed `hmac(..., 'sha256')` via `pgcrypto` + server secret for stronger unlinkability.
- **Informational:**
  - `legal_acceptances` immutability trigger (`trg_prevent_legal_acceptance_mutation`) blocks normal `UPDATE`/`DELETE`, though PostgreSQL `SUPERUSER` / table owners can bypass triggers.

---

## Section 7: Database and Supabase Status
- **Migration Files Present (`VERIFIED`):** 39 SQL files in `supabase/migrations/`, ending with:
  1. `20261203140000_harden_rls_and_authorization.sql`
  2. `20261203160000_business_model_transformation.sql`
  3. `20261203170000_legal_documentation_and_compliance.sql`
- **Applied Status (`VERIFIED` on Staging):** `npx supabase --version` is `3.5.0` and `supabase/.temp/project-ref` is `axctagvcccgnrkjrszka` (`friendlitripz-staging`). Running `npx supabase migration list --remote` confirmed all 39 local migrations have `"remote": ""` (none recorded as applied on staging). Production (`ovsrfytzylxcofahhbcy`) was not queried.

---

## Section 8: Legal and Compliance Gaps
- Proprietor full legal name (`[INSERT FULL LEGAL NAME AS PER PAN]`) not inserted.
- Grievance Officer not appointed (`Grievance Officer details pending appointment`).
- GST registration & CA tax/invoicing review pending.
- Payment gateway merchant agreement & verified refund SLA (`[X] business days`) pending.
- IRCTC-authorised PSP/RSP arrangement not in place (correctly not claimed).
- All 12 policies remain marked `"Draft – legal review required"`.

---

## Section 9: UI/UX Issues
- `src/app/(public)/enquire/page.tsx` still uses dark `slate-950` / `slate-800` input styling in parts of the form, which contrasts with the white `#FFFFFF` / `#F5F7FA` design system used on `/bulk-travel`, `/b2b-partners`, and the 12 legal pages.

---

## Section 10: Performance and SEO
- **Build Output (`VERIFIED`):** `npm run build` compiled in 12.3s, generating 112 static/dynamic pages. Shared First Load JS is `102 kB`.
- **SEO (`VERIFIED`):** `src/app/sitemap.ts` and `src/app/robots.ts` (blocking `/admin`, `/admin/`, `/api/admin/`) are present; all 12 legal pages have canonical URLs and metadata via `src/lib/legal/metadata.ts`.

---

## Section 11: Testing Results
| Test | Result | Evidence | Notes |
|---|---|---|---|
| Lint | Passed | `npm run lint` (`tsc --noEmit`) | Exit code 0 |
| TypeScript | Passed | `npx tsc --noEmit` | Exit code 0 |
| Production build | Passed | `npm run build` | Exit code 0; 112 pages generated |
| Automated tests | Not executed | `package.json` | No unit/Playwright test script configured in `package.json` |
| Public routes | Verified (build) | `npm run build` | All 12 legal + public routes built; live HTTP not probed |
| Authentication | Unverified | — | Requires live Supabase instance |
| Booking workflows | Unverified | — | Requires live Supabase instance |
| Payment workflows | Not implemented | `src/lib/actions/payment.ts` | No live payment gateway/webhook |
| Admin authorization | Unverified (runtime) | `src/lib/rbac/permissions.ts` | Verified in code; runtime DB test not executed |
| RLS | Unverified | `npx supabase migration list --remote` | All 39 migrations show `"remote": ""` (pending on staging `axctagvcccgnrkjrszka`) |
| Mobile responsiveness | Unverified | — | Requires browser/Playwright run |

---

## Section 12: Overall Feature Matrix
- **White UI Redesign & Navigation:** `VERIFIED COMPLETE` (build/code)
- **12 Legal Pages, Footer Links, Sitemap/Robots:** `VERIFIED COMPLETE` (build/code)
- **Booking/Enquiry Consent & Grievance Form:** `IMPLEMENTED BUT UNTESTED` (live DB)
- **Admin Legal Dashboard (`/admin/legal`):** `IMPLEMENTED BUT UNTESTED` (live DB)
- **Supabase Legal/RLS Migrations:** `IMPLEMENTED BUT UNTESTED` (not verified on DB)
- **Payment Gateway & Webhooks:** `NOT IMPLEMENTED`
- **Transactional Email Notifications:** `NOT IMPLEMENTED`

---

## Section 13: Priority-Based Action Plan
- **P0 – Critical:**
  1. Rotate any previously exposed production Supabase service-role key (`Low` complexity).
  2. Install Supabase CLI, link staging (`axctagvcccgnrkjrszka`), apply migrations, and run live RLS/RPC/trigger tests (`Medium` complexity).
- **P1 – Must Complete Before Launch:**
  3. Integrate payment gateway + webhook signature verification (`High` complexity).
  4. Integrate transactional email provider for booking & grievance acknowledgements (`Medium` complexity).
  5. Complete proprietor legal name, Grievance Officer appointment, GST/CA review, and lawyer sign-off (`Medium` complexity).
  6. Fix `admin_profiles` `id` vs `user_id` consistency in `src/lib/actions/payment.ts` (`Low` complexity).
- **P2 – Important Improvements:**
  7. Align `src/app/(public)/enquire/page.tsx` form styling with the white `#FFFFFF` / `#F5F7FA` UI (`Low` complexity).
  8. Add Playwright E2E smoke tests to `package.json` (`Medium` complexity).
- **P3 – Future Enhancements:**
  9. IRCTC-authorised PSP/RSP integration, live bus/hotel supplier APIs, and automated refund settlement.

---

## Section 14: Launch Readiness
- **Frontend:** Ready
- **Backend:** Ready with limitations (no email/payment gateway)
- **Database:** Not verified (migrations not yet verified on staging/production)
- **Authentication / Authorization:** Ready with limitations (code-verified, runtime DB unverified)
- **Booking:** Ready with limitations (enquiry-based; no live supplier ticketing)
- **Payment:** Not ready
- **Admin Dashboard:** Ready with limitations (runtime DB unverified)
- **Security:** Ready with limitations (requires live RLS test + key rotation confirmation)
- **Legal Compliance:** Not ready (draft placeholders + Grievance Officer pending)
- **Performance / SEO:** Ready
- **Mobile Responsiveness:** Not verified
- **Production Deployment:** Ready with limitations (Vercel/GitHub synced at `2741934`)

**Overall Conclusion:** **NOT READY FOR COMMERCIAL LAUNCH** until P0/P1 items (staging DB verification, payment gateway, email notifications, and legal/business sign-off) are completed.

---

## Section 15: Staging Migration Pre-Deployment Safety Audit

- **Staging Environment (`VERIFIED`):** `friendlitripz-staging` (`axctagvcccgnrkjrszka`), Supabase CLI `3.5.0`.
- **Staging Database State (`VERIFIED`):** `npx supabase inspect db table-stats --linked` returned `{"rows":[]}` — **0 pre-existing tables** in `public` schema; migration history is genuinely empty (`0/39` applied).
- **39-Migration Review (`VERIFIED`):**
  - Migrations `20260726000000` through `20260827000000` (36 migrations): Base schema, RBAC, destinations, commercial/booking/pricing/inventory/vendor/customer/operations/enterprise/observability tables and RLS hardening.
  - `20261203140000_harden_rls_and_authorization.sql`: Drops 181 permissive/legacy policies and recreates strict RBAC/RLS policies + 8 `SECURITY DEFINER` helpers (`has_permission`, etc.).
  - `20261203160000_business_model_transformation.sql`: Creates 11 tables (`bulk_travel_enquiries`, `b2b_partners`, `b2b_partner_enquiries`, `travel_tutorials`, `journey_notification_preferences`, `journey_notifications`, `customer_checklists`, `customer_care_preferences`, `customer_care_checkins`, `priority_assistance_requests`, `service_feedback`) with RLS enabled.
  - `20261203170000_legal_documentation_and_compliance.sql`: Creates 7 tables (`legal_documents`, `legal_acceptances`, `customer_consents`, `legal_complaints`, `grievance_officer_settings`, `booking_refunds`, `legal_rate_limits`), 1 immutability trigger (`trg_prevent_legal_acceptance_mutation`), and 1 `SECURITY DEFINER` RPC (`check_and_increment_grievance_rate_limit(TEXT)`).
- **Execution Plan:** All 39 migrations can be executed sequentially in chronological order (`20260726000000` → `20261203170000`) on `friendlitripz-staging` (`axctagvcccgnrkjrszka`).
- **Backup & Rollback:** Since `friendlitripz-staging` has 0 pre-existing tables, there is **no data-loss risk** on staging. Take a Supabase dashboard snapshot before pushing to production (`ovsrfytzylxcofahhbcy`).

### Dry-Run Verification (`VERIFIED`)
- **Command:** `npx supabase db push --dry-run --remote`
- **Target:** `friendlitripz-staging` (`axctagvcccgnrkjrszka`)
- **Result:** Exit code 0 (`"dryRun":true`, `"upToDate":false`), listing all 39 migrations in exact chronological order (`20260726000000_phase4_schema.sql` → `20261203170000_legal_documentation_and_compliance.sql`).
- **Migrations Applied:** **0** (dry-run only; no changes made to staging or production).

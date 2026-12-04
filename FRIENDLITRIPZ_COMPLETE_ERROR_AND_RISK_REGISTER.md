# FRIENDLITRIPZ — COMPLETE ERROR AND RISK REGISTER

**Audit Date:** 2026-12-04

---

## 1. Confirmed Bugs & Code Mismatches

| ID | Severity | Location | Status | Description |
| :--- | :--- | :--- | :--- | :--- |
| `BUG-03` | **High** | `src/lib/actions/payment.ts` (L22) | **FAILED** | Queries `admin_profiles` using `.eq('id', user.id)` whereas `src/lib/actions/legal.ts` queries `.eq('user_id', user.id)`. Causes admin lookup mismatch in payment actions. |
| `UI-01` | **Low** | `src/app/(public)/enquire/page.tsx` | **PARTIALLY IMPLEMENTED** | Uses dark `slate-950` / `slate-800` input styling contrasting with the white `#FFFFFF` / `#F5F7FA` design system. |

---

## 2. Critical & High Security / Operational Risks

| ID | Severity | Category | Status | Description |
| :--- | :--- | :--- | :--- | :--- |
| `SEC-01` | **Critical** | Runtime Security | **BLOCKED** | RLS, privilege escalation, and cross-tenant isolation on staging (`axctagvcccgnrkjrszka`) are `NOT TESTED` because synthetic test accounts (`customer`, `admin`, `owner`) are not yet provisioned in `.env.test.local`. |
| `SEC-02` | **Critical** | Credentials | **NEEDS EXTERNAL APPROVAL** | Rotation of a previously exposed production Supabase service-role key remains unconfirmed by the project owner. |
| `PAY-01` | **Critical** | Payments | **NOT IMPLEMENTED** | No payment gateway (Razorpay/Cashfree/Stripe) or signed webhook verification exists; `payment.ts` only records manual payment schedules. |
| `COM-01` | **High** | Legal / Compliance | **PARTIALLY IMPLEMENTED** | All 12 legal pages contain `"Draft – legal review required"`, `[INSERT FULL LEGAL NAME AS PER PAN]`, `Grievance Officer details pending appointment`, and pending GST/CA/refund SLA details. |
| `NOTIF-01` | **High** | Communications | **NOT IMPLEMENTED** | No transactional email SDK in `package.json`; grievance acknowledgements and booking confirmations are not sent. |
| `OPS-01` | **High** | Git / Deployment | **NEEDS EXTERNAL APPROVAL** | Local staging-verified SQL migration fixes (`20260824000000`, `20261203140000`, `20261203170000`, `20260823235959`) are uncommitted locally and not yet applied to production (`ovsrfytzylxcofahhbcy`). |

# FRIENDLITRIPZ — COMPLETE ROUTE INVENTORY

**Audit Date:** 2026-12-04  
**Total Discovered Routes:** **126** (`108` `page.tsx` + `18` `route.ts`)

---

## 1. Public Customer Routes (`src/app/(public)/` & root)

| Route Group / Area | Count | Status | Notes |
| :--- | :--- | :--- | :--- |
| Core Public Pages (`/`, `/about`, `/contact`, `/bus`, `/train`, `/hotels`, `/enquire`) | 7+ | **PARTIALLY IMPLEMENTED** | White UI (`#FFFFFF`/`#F5F7FA`) across site; `/enquire` retains dark `slate-950`/`slate-800` inputs |
| Legal & Compliance Pages (`/legal/*` — 12 routes: terms, privacy, cookies, refund, cancellation, grievance, disclaimer, acceptable-use, etc.) | 12 | **PARTIALLY IMPLEMENTED** | Live in white UI, but marked `"Draft – legal review required"` with entity/GST/Grievance Officer placeholders |
| Auth & Customer Account (`/login`, `/signup`, `/account/*`, `/bookings/*`) | 10+ | **IMPLEMENTED — NOT TESTED** | Supabase Auth integration present; end-to-end staging runtime tests not yet run |
| Hidden / Internal Tour Packages (`/packages/*`) | — | **VERIFIED COMPLETE** | Intentionally hidden from public discovery and `package_releases_public_select` removed |

---

## 2. Admin & Operations Routes (`src/app/admin/*`)

| Area | Status | Notes |
| :--- | :--- | :--- |
| Admin Dashboard, Enquiries, Bookings, Payments, Legal CMS, Users/Staff | **IMPLEMENTED — NOT TESTED** | Protected by `is_admin_with_roles` / RBAC policies on staging; runtime role-isolation tests pending |

---

## 3. API Routes (`src/app/api/*` — `18` `route.ts` files)

| Endpoint Category | Count | Status | Notes |
| :--- | :--- | :--- | :--- |
| Health / Public / Enquiry / Booking / Legal APIs | 18 | **IMPLEMENTED — NOT TESTED** | Compiled cleanly in `npm run build` |
| Payment Gateway Webhook (`/api/webhooks/razorpay` or similar) | 0 | **NOT IMPLEMENTED** | No payment gateway checkout or signed webhook endpoint exists |

*(Note: Full build output verified 112 static/dynamic Next.js routes generated with `0` errors.)*

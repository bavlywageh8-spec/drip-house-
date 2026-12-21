# DRIPHOUSE — Customer login, robot mascot, 5% welcome discount, one-use promo codes

Everything here was added **on top of your existing project**. Nothing was deleted. Originals of every file I changed are in `_backups_original/`.

## What is in this package

| File | Status | Purpose |
|---|---|---|
| `customer-login.html` | **new** | Login, sign-up, forgot/reset password, EN/AR (RTL/LTR), animated robot |
| `robot/` (10 PNG + config) | **new** | Your robot, cut from your reference images (original pixels) and split into layers |
| `session-guard.js` | **new** | Makes "Remember me" unchecked really end the session when the browser closes |
| `supabase/migrations/20261220000000_welcome_and_promo_once.sql` | **new** | All database changes (additive, idempotent) |
| `checkout.html` | modified | Server-priced discount preview, separate welcome + promo lines, new error messages |
| `admin.html` | modified | New **Discounts** tab (read-only reports); nothing existing was touched |
| `index.html`, `orders.html`, `product.html`, `profile.html` | modified | One line each: `<script src="session-guard.js">` |
| `shared.js` | unchanged | |
| `tests/` | new | SQL, login, checkout and admin test suites + screenshots |
| Edge Functions | **none needed** | All logic is in Postgres functions called with the user's own session, so no secret key ever reaches the browser |

## Install (do this in order; try on a staging copy first if you have one)

1. **Back up** your Supabase database (Dashboard → Database → Backups).
2. Open Supabase → **SQL Editor**, paste the whole migration file, **Run**. It is safe to run twice.
   - If it prints `SKIPPED unique index on lower(profiles.email)`, your `profiles` table already contains two rows with the same e-mail (one exists today). Resolve them, then create `profiles_email_lower_uniq` by hand. Nothing else is affected.
3. Supabase → **Authentication → URL Configuration**: add `https://YOUR-DOMAIN/customer-login.html` to **Redirect URLs** (needed for e-mail verification and password-reset links).
4. Supabase → **Authentication → Providers → Email**: keep **Confirm email** ON (the order function already requires a confirmed e-mail). Recommended: enable *leaked password protection* and a minimum length of 8.
5. Upload the whole folder to your host (keep `robot/` next to the HTML files).
6. *(Optional, one line, not applied automatically)* to send the header account button to the new page, in `index.html` change
   `loggedIn()?location.href='profile.html':openAuth()` to `loggedIn()?location.href='profile.html':location.href='customer-login.html'`.
   Pages that need a login can link to `customer-login.html?next=checkout.html` (only same-site `*.html` targets are accepted; anything else falls back to `index.html`). The cart lives in `localStorage` and is never touched, so it survives login.

## How the discounts work

**Stacking order (server-side, one function: `_dh_calc_discounts`)**
1. Subtotal = DB price × quantity (browser prices are ignored).
2. Welcome discount = 5% of the subtotal (first order only).
3. Promo = calculated on (subtotal − welcome). Percent codes: `round(base × value/100)`; fixed codes: `min(value, base)`. `min_total` and `max_uses` are still checked against the original subtotal, so your existing promo rules are unchanged.
4. Total = subtotal − welcome − promo + delivery fee (delivery is never discounted).
   Example: 1,000 EGP, welcome 50, DRIP20 20% of 950 = 190 → 760 + delivery.

Checkout shows welcome and promo as separate lines; `quote_discounts()` provides the numbers, `create_order()` recomputes them itself.

**Lifecycle for Cash on Delivery** (automatic, via a trigger on `orders.status`)
- order placed (pending) → benefits are **reserved** to that order (a second order cannot reuse them)
- order **delivered** → **redeemed** permanently
- order **cancelled / canceled**, or deleted → **released**, usable again
- an admin re-opening a cancelled order is refused (`DISCOUNT_ALREADY_USED_ELSEWHERE`) if the customer already used the benefit meanwhile
- A pending order nobody cancels keeps its reservation. The Discounts tab flags pending orders older than 14 days so you can cancel or deliver them. No order is ever auto-cancelled.

**Concurrency**: each customer's checkouts are serialised with a transaction advisory lock; a unique index (`promo_redemption_once_per_user`) is the final guard; the welcome row is locked `FOR UPDATE`. Customers have no write access to `welcome_discounts` or `promo_code_redemptions` (RLS + revoked grants).

**Existing customers**: anyone who already has a non-cancelled order is not eligible for the welcome discount. Existing orders that used a promo code are back-filled into the new tracking table.

## Changes to existing database objects (please read)
- `create_order` was replaced (same signature/inputs/outputs plus extra keys). The live version declares `v_order uuid` while `orders.id` is `bigint`; I reproduced that declaration failing on a bigint id in a local Postgres, so the live function may currently fail on insert — I could not call it on your live database. The new version uses `bigint`. Delivery-fee logic is copied unchanged.
- `apply_promo` keeps its signature/output; it now also returns `valid:false, reason:'already_used'` for a customer who used the code, and `max_uses` now ignores both `cancelled` and `canceled` spellings (before, only one was ignored). This is the only rule change.
- `claim_welcome_discount`, `welcome_discount_status`, `_welcome_quote`, `_welcome_redeem` were reused and made reservation-aware. A cancelled order no longer disqualifies a new customer.

## The robot
Built from **your reference images**, not redrawn: matted with a segmentation model, then split into layers that keep the original pixels.
- body, arms, cap, screen: your idle/waving renders; the waving arm is a separate layer rotating at the shoulder
- eyes: pupil+highlight cut out and slid inside the eye ring (the eye ring is untouched); the empty socket behind it is filled with the pupil's own dark colour
- closed eyes: an eyelid patch made from the screen's own colour plus a thin turquoise arc
- angry: the face (brows, red eyes, frown) from your "wrong password" reference, scaled onto the idle body, plus the smoke from that image
- States are resolved by one priority function (`success > error > loading > password > helpful > register > greet > idle`), so animations cannot overlap. `prefers-reduced-motion` stops all motion but every expression still works.

## Honest limitations
- Your reference images are small (~230 px robot). On 2× phone screens it is a little soft. Send a higher-resolution render and the same script can rebuild the layers.
- The angry face is a smaller source than the body; at close range the screen patch behind it is slightly visible.
- Happy/excited/helpful/loading are produced with motion, the waving arm, glow and eye movement; I did not invent new facial features. The "hands covering eyes" pose from your sheet is not used (eyes close with lids instead).
- Supabase's sign-up hides duplicate accounts behind an empty `identities` list; the page therefore shows "This email is already registered…". That reveals existence only to the person typing that e-mail (standard Supabase behaviour). The forgot-password message is neutral.
- Things I noticed but did not change: `anon`/`authenticated` hold INSERT/UPDATE/DELETE grants on `promo_codes` (RLS blocks them today; consider revoking); the legacy second `create_order(…)` overload references columns that don't exist and can't be called usefully; table row estimates in the dashboard are stale (orders showed 0, real count 11).

See `TEST_REPORT.md` for exactly what was and was not tested.

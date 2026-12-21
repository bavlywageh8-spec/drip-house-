# DRIPHOUSE — Test report (what was actually run)

**Environment:** the embedded PostgreSQL 16 and headless Chromium 158 in my sandbox. **Nothing was run against your live Supabase project or your live website.** The only contact with your live project was *read-only* inspection of its schema and function bodies. The migration has **not** been applied to it.

## 1. SQL / database — 40/40 passed (`tests/sql_tests.py`, real Postgres, concurrent connections)
Tables were recreated from the live schema with a stubbed `auth` layer, then the migration was applied (and re-applied to prove idempotence).
- Live `create_order` bug reproduced (`v_order uuid` vs `bigint` id) · migration applies and re-applies cleanly
- First order gets 5% (1000 → welcome 50) · second order while first is pending gets none (reserved)
- Cancelled order (`cancelled` **and** `canceled`) releases the welcome discount · delivered order redeems it permanently · a delivered order later cancelled releases it · admin deleting an order releases it · un-cancelling an order whose benefit was reused is refused
- Stacking 1000 → welcome 50 + DRIP20 (20% of 950 = 190) → 760 + 50 delivery = **810**; rounding with a 10%-discounted 333.33 product × 3
- Same code twice by one customer → `PROMO_ALREADY_USED` (via `create_order` and `quote_discounts`) · different code works · other customer can use the same code · cancelling releases the code
- Existing `max_uses` rule untouched · invalid code rejected · unconfirmed e-mail rejected · existing customer with a delivered order gets no welcome
- Customers cannot insert/update/delete `welcome_discounts` or `promo_code_redemptions`, cannot edit their own order totals (RLS), see only their own redemptions; non-admins cannot call the admin report; anon cannot call the quote
- **Simultaneous requests:** 4 parallel checkouts by one customer with the same promo → exactly 1 succeeds, 3 rejected, one live redemption row · 4 parallel without promo → 4 orders, exactly one carries the welcome discount · 2 different customers + same code in parallel → both succeed · the unique index rejects a duplicate even when bypassing the function
- Failed order (out of stock) consumes no welcome, no promo, creates no order; the same customer then still gets both discounts

## 2. customer-login.html — 55/55 passed ×2 (`tests/browser/login.test.mjs`)
Real `supabase-js`, **mocked Supabase HTTP responses**. Isolated browser profile per test.
- All 9 robot layers load; no console/page errors · greeting (state, "Hi!", waving arm animating) · settles to idle
- Arabic: RTL, mirrored layout, "مرحبا", persisted; English/LTR switch back
- Eyes follow the mouse (left/right/up/down values + physical pupil movement of ~4 px, clipped to the eye) · eyes follow the text field while typing e-mail
- Password focus/typing/revealed-text field → both eyelids fully closed; blur → reopen
- Empty/invalid input → angry + friendly message (EN and AR text) · angry face layer + smoke animating · correcting input calms the robot
- Loading state ("Just a second…", button disabled + spinner) · wrong password → angry, password never echoed, raw Supabase error never shown
- Correct login → happy/waving "You're in! Welcome back!", `claim_welcome_discount` called, redirect to `next`, session stored
- Open-redirect protection for `//evil.com`, `https://…`, `javascript:`, encoded paths → falls back to `index.html`
- "Remember me" unchecked → session-only flag; simulated browser restart clears the session
- Sign-up: excited/waving state, mismatch/weak-password validation, duplicate e-mail (case/space-normalised) shows duplicate message and only calls `/auth/v1`, new account shows verification message + welcoming robot, passwords cleared
- Forgot password: helpful state, neutral message, recovery-link form opens
- Mobile 390×844 @2×: no horizontal scroll, ≥44 px primary targets, ≥16 px inputs, password tap closes eyes, Arabic RTL, Arabic angry text · reduced-motion: no animations, expressions still work · signed-in panel and sign-out

## 3. checkout.html — 12/12 passed (`tests/browser/checkout.test.mjs`, mocked Supabase)
Welcome line shown automatically, promo line hidden until applied, **both as separate lines**, totals 1000 → 810 · `create_order` payload contains only id/qty/variant + promo code (no client prices/discounts) · `PROMO_ALREADY_USED` handled · "already used" message in promo box · **graceful fallback when the migration is not installed** (old behaviour, no errors) · Arabic labels.

## 4. admin.html Discounts view — passed (`tests/browser/admin.test.mjs`)
Admin inline JS passes `node --check`; the new view's own code renders fixture data, filters, and HTML-escapes customer names. **The full admin page was not loaded or logged into.**

## Bugs found by testing and fixed during this work
Invalid `font:16px inherit` CSS (inputs would have been 13 px → iOS zoom) · animated `drop-shadow` filters made some robot states render 2–15 s per frame in software rendering → replaced with gradient glows (~0.5 s) · mobile layout hid the robot while typing → compact sticky hero · login/checkout test data issues.

## NOT tested — please check on your side
- The migration on your real Supabase project (run on staging first) · real e-mail delivery (verification, reset) and your Auth settings · real sign-up duplicate behaviour with your project's configuration
- Real devices: iOS Safari, Android Chrome, Firefox, desktop Safari (only Chromium was run) · GPU performance on low-end phones
- A pixel-exact automated comparison of the robot with your reference (compared visually only; screenshots in `tests/screenshots/`)
- The rest of admin.html, index.html's own login modal, orders/profile/product pages after the one-line guard include
- Real-world load; "hands over eyes" pose; card payments (still "soon" as before)

## How to re-run
`cd tests && python3 sql_tests.py` (needs `pip install pgserver psycopg2-binary`) · `cd tests/browser && npm i && UMD=$PWD/node_modules/@supabase/supabase-js/dist/umd/supabase.js node login.test.mjs` (serve the project on port 8099 first: `python3 -m http.server 8099`).

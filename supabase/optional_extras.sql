-- DRIPHOUSE: OPTIONAL extras. Run each part separately, only if you want it. All parts are safe to re-run.

-- PART 1 (recommended): customers/visitors must never hold write permission on promo codes.
-- Row-level security already blocks them; this removes the unnecessary grants as a second lock.
revoke insert, update, delete, truncate on public.promo_codes from anon;

-- PART 2 (optional): create the welcome-discount record for customers who are already eligible
-- (confirmed e-mail, no real order yet). Without this they still get the 5% (it is computed on the fly);
-- with it they also show up in Admin -> Discounts as "available".
insert into public.welcome_discounts (user_id)
select u.id
from auth.users u
where u.email_confirmed_at is not null
  and coalesce(u.is_anonymous, false) = false
  and not exists (select 1 from public.orders o where o.user_id = u.id and o.status not in ('cancelled','canceled'))
  and not exists (select 1 from public.welcome_discounts w where w.user_id = u.id)
on conflict do nothing;

-- PART 3 (optional): a promo code you can test the "welcome 5% + promo" combination with.
-- Your existing DRIPHOUSE1 expired on 2026-11-30. Either extend it ...
--   update public.promo_codes set ends_at = date '2027-12-31' where upper(code) = 'DRIPHOUSE1';
-- ... or add a new one (percent codes: value = percent; fixed codes: value = EGP). Each customer can use each code once.
--   insert into public.promo_codes (code, type, value, min_total, active, ends_at)
--   values ('DRIP20', 'percent', 20, 0, true, date '2027-12-31');

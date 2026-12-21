-- =====================================================================
-- DRIPHOUSE: 5% welcome discount (first order) + one-use-per-customer promo codes
-- + server-side stacking. ADDITIVE migration: reuses welcome_discounts,
-- apply_promo, create_order, claim_welcome_discount, welcome_discount_status,
-- _welcome_quote, _welcome_redeem. No tables dropped, no data deleted.
--
-- LIFECYCLE POLICY (Cash on Delivery):
--   order created (pending)  -> benefits are RESERVED to that order
--   order delivered          -> benefits become REDEEMED (permanent)
--   order cancelled/canceled -> benefits are RELEASED (usable again)
--   order deleted by admin   -> benefits are RELEASED
--   order un-cancelled       -> benefits re-reserved (fails if used elsewhere meanwhile)
--   A pending order that is never cancelled keeps its reservation until an admin
--   cancels or delivers it (see admin_discount_overview().stale_pending).
--
-- STACKING ORDER (server-side, in _dh_calc_discounts):
--   1. subtotal        = sum(DB price x qty)            (client prices ignored)
--   2. welcome         = round(subtotal x percent/100)  (first order only)
--   3. promo           = on (subtotal - welcome): percent -> round(base x value/100);
--                        fixed -> min(value, base).  min_total/max_uses are checked
--                        against the ORIGINAL subtotal (existing promo rules unchanged).
--   4. total           = (subtotal - welcome - promo) + delivery fee (never discounted)
-- =====================================================================

do $$ begin
  if to_regclass('public.orders') is null or to_regclass('public.promo_codes') is null
     or to_regclass('public.welcome_discounts') is null or to_regclass('public.products') is null then
    raise exception 'PREFLIGHT: expected tables missing (orders, promo_codes, welcome_discounts, products)';
  end if;
end $$;

-- ---------- 1. welcome_discounts: reservation column + admin read ----------
alter table public.welcome_discounts add column if not exists reserved_at timestamptz;

drop policy if exists welcome_discounts_admin_select on public.welcome_discounts;
create policy welcome_discounts_admin_select on public.welcome_discounts
  for select to authenticated using (public.is_admin());
-- customers keep SELECT-own only; nobody can INSERT/UPDATE/DELETE through the API:
revoke insert, update, delete, truncate, references, trigger on public.welcome_discounts from anon, authenticated;

-- ---------- 2. per-customer promo redemption tracking ----------
create table if not exists public.promo_code_redemptions (
  id              bigint generated always as identity primary key,
  promo_code_id   uuid references public.promo_codes(id) on delete set null,
  code            text not null check (length(code) between 1 and 64),
  user_id         uuid not null references auth.users(id) on delete cascade,
  order_id        bigint not null references public.orders(id) on delete cascade,
  discount_amount numeric not null default 0 check (discount_amount >= 0),
  status          text not null default 'reserved' check (status in ('reserved','redeemed','released')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
-- THE concurrency guarantee: one live (reserved/redeemed) use per customer per code.
create unique index if not exists promo_redemption_once_per_user
  on public.promo_code_redemptions (upper(code), user_id) where status in ('reserved','redeemed');
create unique index if not exists promo_redemption_one_per_order
  on public.promo_code_redemptions (order_id);
create index if not exists promo_redemption_user_idx on public.promo_code_redemptions (user_id);

alter table public.promo_code_redemptions enable row level security;
revoke all on public.promo_code_redemptions from anon, authenticated;
grant select on public.promo_code_redemptions to authenticated;
drop policy if exists promo_redemptions_select on public.promo_code_redemptions;
create policy promo_redemptions_select on public.promo_code_redemptions
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- backfill from historical orders (earliest use per customer+code wins; later duplicates stay unlinked)
insert into public.promo_code_redemptions (promo_code_id, code, user_id, order_id, discount_amount, status)
select distinct on (upper(o.promo_code), o.user_id)
       pc.id, upper(o.promo_code), o.user_id, o.id, coalesce(o.discount_amount,0),
       case when o.status = 'delivered' then 'redeemed' else 'reserved' end
  from public.orders o
  left join public.promo_codes pc on upper(pc.code) = upper(o.promo_code)
 where o.promo_code is not null and o.user_id is not null
   and o.status not in ('cancelled','canceled')
 order by upper(o.promo_code), o.user_id, o.created_at, o.id
on conflict do nothing;

-- ---------- 3. welcome helpers (reuse existing names) ----------
create or replace function public._welcome_ensure(p_uid uuid) returns void
language plpgsql security definer set search_path = 'public' as $$
begin
  if exists (select 1 from public.welcome_discounts where user_id = p_uid) then return; end if;
  if exists (select 1 from public.orders where user_id = p_uid and status not in ('cancelled','canceled')) then return; end if;
  insert into public.welcome_discounts(user_id) values (p_uid) on conflict do nothing;
end $$;

create or replace function public._welcome_quote(p_user uuid, p_base numeric) returns numeric
language sql stable security definer set search_path = 'public' as $$
  select coalesce((select round(greatest(p_base,0) * percent / 100, 2)
                     from public.welcome_discounts
                    where user_id = p_user and redeemed_at is null and reserved_at is null), 0);
$$;

-- legacy name kept: now RESERVES the welcome discount for an order (raises if already taken)
create or replace function public._welcome_redeem(p_user uuid, p_order text, p_amount numeric) returns void
language plpgsql security definer set search_path = 'public' as $$
begin
  update public.welcome_discounts
     set reserved_at = now(), order_id = p_order, discount_amount = p_amount
   where user_id = p_user and redeemed_at is null and reserved_at is null;
  if not found then raise exception 'WELCOME_ALREADY_USED'; end if;
end $$;

create or replace function public.welcome_discount_status() returns jsonb
language sql stable security definer set search_path = 'public' as $$
  select coalesce(
    (select jsonb_build_object('eligible', true, 'percent', percent)
       from public.welcome_discounts where user_id = auth.uid() and redeemed_at is null and reserved_at is null),
    case when auth.uid() is not null
          and not exists (select 1 from public.welcome_discounts where user_id = auth.uid())
          and not exists (select 1 from public.orders where user_id = auth.uid() and status not in ('cancelled','canceled'))
         then jsonb_build_object('eligible', true, 'percent', 5)
    end,
    jsonb_build_object('eligible', false, 'percent', 5));
$$;

-- same behaviour as before, but cancelled orders no longer disqualify a new customer
create or replace function public.claim_welcome_discount() returns jsonb
language plpgsql security definer set search_path = 'public','auth' as $$
declare v_uid uuid := auth.uid(); v_u auth.users%rowtype; v_n int; v_row public.welcome_discounts%rowtype;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select * into v_u from auth.users where id = v_uid;
  if not found or coalesce(v_u.is_anonymous,false) or v_u.email is null or v_u.email_confirmed_at is null then
    return jsonb_build_object('eligible', false, 'percent', 5, 'just_granted', false);
  end if;
  select * into v_row from public.welcome_discounts where user_id = v_uid;
  if not found then
    if exists (select 1 from public.orders where user_id = v_uid and status not in ('cancelled','canceled')) then
      return jsonb_build_object('eligible', false, 'percent', 5, 'just_granted', false);
    end if;
    insert into public.welcome_discounts(user_id) values (v_uid) on conflict do nothing;
    get diagnostics v_n = row_count;
    select * into v_row from public.welcome_discounts where user_id = v_uid;
    return jsonb_build_object('eligible', v_row.redeemed_at is null and v_row.reserved_at is null, 'percent', v_row.percent, 'just_granted', v_n = 1);
  end if;
  return jsonb_build_object('eligible', v_row.redeemed_at is null and v_row.reserved_at is null, 'percent', v_row.percent, 'just_granted', false);
end $$;

-- ---------- 4. apply_promo: same signature/rules + once-per-customer ----------
create or replace function public.apply_promo(p_code text, p_subtotal numeric) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare r public.promo_codes; d numeric; used integer;
begin
  select * into r from public.promo_codes
   where upper(code) = upper(trim(coalesce(p_code,''))) and active
     and (ends_at is null or ends_at >= current_date) limit 1;
  if not found or coalesce(p_subtotal,0) < r.min_total or coalesce(p_subtotal,0) <= 0 then
    return jsonb_build_object('valid', false);
  end if;
  if auth.uid() is not null and exists (
       select 1 from public.promo_code_redemptions x
        where upper(x.code) = upper(r.code) and x.user_id = auth.uid() and x.status in ('reserved','redeemed')) then
    return jsonb_build_object('valid', false, 'reason', 'already_used');
  end if;
  if r.max_uses is not null then
    select count(*) into used from public.orders o
     where upper(coalesce(o.promo_code,'')) = upper(r.code) and o.status not in ('cancelled','canceled');
    if used >= r.max_uses then return jsonb_build_object('valid', false); end if;
  end if;
  d := case when r.type = 'percent' then round(p_subtotal * least(r.value,100) / 100, 2)
            else least(r.value, p_subtotal) end;
  return jsonb_build_object('valid', true, 'code', upper(r.code), 'type', r.type, 'value', r.value, 'discount', d);
end $$;

-- ---------- 5. single server-side discount calculator (used by quote AND create_order) ----------
create or replace function public._dh_calc_discounts(p_sub numeric, p_promo text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid(); wd public.welcome_discounts; v_el boolean := false; v_pct numeric := 5;
  v_wel numeric := 0; pr jsonb; v_pd numeric := 0; v_base numeric; v_valid boolean := false; v_reason text;
begin
  select * into wd from public.welcome_discounts where user_id = v_uid;
  if found then v_el := wd.redeemed_at is null and wd.reserved_at is null; v_pct := wd.percent;
  else v_el := v_uid is not null and not exists (select 1 from public.orders o where o.user_id = v_uid and o.status not in ('cancelled','canceled'));
  end if;
  if v_el then v_wel := least(round(p_sub * v_pct / 100, 2), p_sub); end if;
  v_base := p_sub - v_wel;
  if nullif(btrim(coalesce(p_promo,'')),'') is not null then
    pr := public.apply_promo(btrim(p_promo), p_sub);
    v_valid := coalesce((pr->>'valid')::boolean, false);
    if v_valid then
      v_pd := case when pr->>'type' = 'percent' then round(v_base * least((pr->>'value')::numeric,100) / 100, 2)
                   else least((pr->>'value')::numeric, v_base) end;
    else v_reason := coalesce(pr->>'reason','invalid'); end if;
  end if;
  return jsonb_build_object('subtotal', p_sub,
    'welcome_eligible', v_el, 'welcome_percent', v_pct, 'welcome_amount', v_wel,
    'promo_valid', v_valid, 'promo_code', case when v_valid then pr->>'code' end,
    'promo_amount', v_pd, 'promo_reason', v_reason,
    'after_discounts', greatest(p_sub - v_wel - v_pd, 0));
end $$;

-- display quote for checkout (prices come from the DB, not the browser)
create or replace function public.quote_discounts(p_items jsonb, p_promo text default null) returns jsonb
language plpgsql stable security definer set search_path = 'public' as $$
declare v_sub numeric := 0; it jsonb; pr record; q int;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 30 then raise exception 'BAD_ITEMS'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    q := least(greatest(coalesce((it->>'qty')::int,0),0),50);
    select price, discount_percent into pr from products where id::text = it->>'id';
    if found and q > 0 then v_sub := v_sub + round(pr.price * (1 - coalesce(pr.discount_percent,0)/100.0), 2) * q; end if;
  end loop;
  return public._dh_calc_discounts(v_sub, p_promo);
end $$;

-- ---------- 6. create_order: same inputs/outputs + welcome + promo-once, atomic ----------
create or replace function public.create_order(p_items jsonb, p_name text, p_phone text, p_governorate text,
                                               p_city text, p_address text, p_promo text default null)
returns jsonb language plpgsql security definer set search_path = 'public' as $$
declare
  v_uid uuid := auth.uid(); v_email text; v_anon boolean;
  v_phone text := regexp_replace(coalesce(p_phone,''), '[\s()-]', '', 'g');
  v_item jsonb; v_prod record; v_qty int; v_var text; v_has_var boolean; v_price numeric;
  v_sub numeric := 0; v_fee numeric := 0; v_total numeric; v_order bigint;
  v_calc jsonb; v_wel numeric := 0; v_disc numeric := 0; v_code text; v_pcid uuid; v_fees jsonb;
  v_lines jsonb := '[]'::jsonb; v_vj jsonb; l jsonb;
  v_govs text[] := array['Alexandria','Aswan','Asyut','Beheira','Beni Suef','Cairo','Dakahlia','Damietta','Faiyum','Gharbia','Giza','Ismailia','Kafr El Sheikh','Luxor','Matrouh','Minya','Monufia','New Valley','North Sinai','Port Said','Qalyubia','Qena','Red Sea','Sharqia','Sohag','South Sinai','Suez'];
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  select email, coalesce(is_anonymous,false) into v_email, v_anon from auth.users where id = v_uid;
  if v_email is null or v_anon then raise exception 'AUTH_REQUIRED'; end if;
  if not exists (select 1 from auth.users where id = v_uid and email_confirmed_at is not null) then raise exception 'EMAIL_NOT_CONFIRMED'; end if;

  -- serialise this customer's checkouts: simultaneous requests queue here
  perform pg_advisory_xact_lock(hashtextextended('dh_order:' || v_uid::text, 0));

  if length(btrim(coalesce(p_name,''))) < 3 or length(p_name) > 80 then raise exception 'BAD_NAME'; end if;
  if v_phone ~ '^\+20' then v_phone := '0' || substr(v_phone, 4); end if;
  if v_phone !~ '^01[0125][0-9]{8}$' then raise exception 'BAD_PHONE'; end if;
  if not (p_governorate = any(v_govs)) then raise exception 'BAD_GOV'; end if;
  if length(btrim(coalesce(p_city,''))) < 2 or length(p_city) > 80 then raise exception 'BAD_CITY'; end if;
  if length(btrim(coalesce(p_address,''))) < 5 or length(p_address) > 400 then raise exception 'BAD_ADDRESS'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 30 then raise exception 'BAD_ITEMS'; end if;

  if (select count(*) from orders where user_id = v_uid and created_at > now() - interval '10 minutes') >= 5
     or (select count(*) from orders where user_id = v_uid and created_at > now() - interval '1 day') >= 30
  then raise exception 'TOO_MANY_ORDERS'; end if;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := least(greatest(coalesce((v_item->>'qty')::int, 0), 0), 50);
    v_var := nullif(btrim(coalesce(v_item->>'v','')), '');
    if v_qty < 1 then raise exception 'BAD_QTY'; end if;
    select * into v_prod from products where id::text = (v_item->>'id') for update;
    if not found then raise exception 'PRODUCT_NOT_FOUND'; end if;
    if coalesce(v_prod.stock,0) < v_qty then raise exception 'OUT_OF_STOCK:%', v_prod.name; end if;
    begin v_vj := nullif(v_prod.variants::text,'')::jsonb; exception when others then v_vj := null; end;
    v_has_var := v_vj is not null and jsonb_typeof(v_vj) = 'array' and jsonb_array_length(v_vj) > 0;
    if v_has_var and (v_var is null or not exists (
         select 1 from jsonb_array_elements(v_vj) e where e->>'name' = split_part(v_var, ' / ', 1) and length(v_var) <= 160))
    then raise exception 'BAD_VARIANT:%', v_prod.name; end if;
    v_price := round(v_prod.price * (1 - coalesce(v_prod.discount_percent,0) / 100.0), 2);
    if v_price < 0 then v_price := 0; end if;
    v_sub := v_sub + v_price * v_qty;
    v_lines := v_lines || jsonb_build_object('product_id', v_prod.id::text, 'qty', v_qty, 'price', v_price,
      'name', v_prod.name || case when v_var is not null then ' — ' || v_var else '' end);
  end loop;

  -- discounts (lock the welcome row so nothing else can claim it mid-transaction)
  perform public._welcome_ensure(v_uid);
  perform 1 from public.welcome_discounts where user_id = v_uid for update;
  if nullif(btrim(coalesce(p_promo,'')),'') is not null then
    v_calc := public._dh_calc_discounts(v_sub, p_promo);
    if not (v_calc->>'promo_valid')::boolean then
      if v_calc->>'promo_reason' = 'already_used' then raise exception 'PROMO_ALREADY_USED'; end if;
      raise exception 'BAD_PROMO';
    end if;
  else
    v_calc := public._dh_calc_discounts(v_sub, null);
  end if;
  v_wel  := (v_calc->>'welcome_amount')::numeric;
  v_disc := (v_calc->>'promo_amount')::numeric;
  v_code := v_calc->>'promo_code';

  begin
    select nullif(btrim(value::text,'"'),'')::jsonb into v_fees from site_settings where key='delivery_fees';
  exception when others then v_fees := null; end;
  if v_fees is not null and v_fees ? p_governorate and nullif(v_fees->>p_governorate,'') is not null then
    v_fee := greatest((v_fees->>p_governorate)::numeric, 0);
  else
    begin
      select greatest(coalesce(nullif(btrim(value::text,'"'),'')::numeric,0),0) into v_fee
      from site_settings where key='delivery_fee';
    exception when others then v_fee := 0; end;
    v_fee := coalesce(v_fee,0);
  end if;

  v_total := greatest(v_sub - v_wel - v_disc, 0) + v_fee;

  insert into orders (user_id,total,address,phone,customer_email,customer_name,governorate,city,
                      payment_method,promo_code,discount_amount,welcome_discount,status)
  values (v_uid, v_total, concat_ws(', ', p_governorate, btrim(p_city), btrim(p_address)),
          v_phone, v_email, btrim(p_name), p_governorate, btrim(p_city),
          'cash', v_code, v_disc, v_wel, 'pending')
  returning id into v_order;

  for l in select * from jsonb_array_elements(v_lines) loop
    insert into order_items (order_id, product_id, name, qty, price)
    values (v_order, (select id from products where id::text = l->>'product_id'), l->>'name', (l->>'qty')::int, (l->>'price')::numeric);
    update products set stock = stock - (l->>'qty')::int where id::text = (l->>'product_id');
  end loop;

  if v_wel > 0 then perform public._welcome_redeem(v_uid, v_order::text, v_wel); end if;
  if v_code is not null then
    select id into v_pcid from promo_codes where upper(code) = v_code limit 1;
    begin
      insert into promo_code_redemptions(promo_code_id, code, user_id, order_id, discount_amount)
      values (v_pcid, v_code, v_uid, v_order, v_disc);
    exception when unique_violation then raise exception 'PROMO_ALREADY_USED'; end;
  end if;

  return jsonb_build_object('id', v_order, 'total', v_total, 'subtotal', v_sub,
                            'welcome_discount', v_wel, 'discount', v_disc, 'delivery', v_fee);
end $$;

-- ---------- 7. order status lifecycle (reserve -> redeem / release) ----------
create or replace function public._dh_discount_lifecycle() returns trigger
language plpgsql security definer set search_path = 'public' as $$
declare c_new boolean := new.status in ('cancelled','canceled'); c_old boolean := old.status in ('cancelled','canceled');
begin
  if c_new and not c_old then
    update welcome_discounts set reserved_at = null, redeemed_at = null, order_id = null, discount_amount = null
     where order_id = new.id::text;
    update promo_code_redemptions set status = 'released', updated_at = now()
     where order_id = new.id and status in ('reserved','redeemed');
    return null;
  end if;
  if c_old and not c_new then
    if coalesce(new.welcome_discount,0) > 0 then
      update welcome_discounts set reserved_at = now(), order_id = new.id::text, discount_amount = new.welcome_discount
       where user_id = new.user_id and redeemed_at is null and reserved_at is null;
      if not found then raise exception 'DISCOUNT_ALREADY_USED_ELSEWHERE'; end if;
    end if;
    begin
      update promo_code_redemptions set status = 'reserved', updated_at = now() where order_id = new.id and status = 'released';
    exception when unique_violation then raise exception 'DISCOUNT_ALREADY_USED_ELSEWHERE'; end;
  end if;
  if new.status = 'delivered' then
    update welcome_discounts set redeemed_at = coalesce(redeemed_at, now()) where order_id = new.id::text;
    update promo_code_redemptions set status = 'redeemed', updated_at = now() where order_id = new.id and status = 'reserved';
  elsif old.status = 'delivered' and not c_new then
    update welcome_discounts set redeemed_at = null where order_id = new.id::text;
    update promo_code_redemptions set status = 'reserved', updated_at = now() where order_id = new.id and status = 'redeemed';
  end if;
  return null;
end $$;
drop trigger if exists trg_orders_discount_lifecycle on public.orders;
create trigger trg_orders_discount_lifecycle after update of status on public.orders
  for each row when (old.status is distinct from new.status) execute function public._dh_discount_lifecycle();

create or replace function public._dh_discount_on_delete() returns trigger
language plpgsql security definer set search_path = 'public' as $$
begin
  update welcome_discounts set reserved_at = null, redeemed_at = null, order_id = null, discount_amount = null where order_id = old.id::text;
  return old;
end $$;
drop trigger if exists trg_orders_discount_delete on public.orders;
create trigger trg_orders_discount_delete before delete on public.orders
  for each row execute function public._dh_discount_on_delete();

-- ---------- 8. admin overview ----------
create or replace function public.admin_discount_overview() returns jsonb
language plpgsql stable security definer set search_path = 'public' as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return jsonb_build_object(
    'welcome', coalesce((select jsonb_agg(jsonb_build_object('user_id', w.user_id, 'email', p.email, 'name', p.full_name,
        'percent', w.percent, 'granted_at', w.granted_at, 'reserved_at', w.reserved_at, 'redeemed_at', w.redeemed_at,
        'order_id', w.order_id, 'amount', w.discount_amount,
        'state', case when w.redeemed_at is not null then 'redeemed' when w.reserved_at is not null then 'reserved' else 'available' end)
        order by w.granted_at desc)
      from welcome_discounts w left join profiles p on p.id = w.user_id), '[]'::jsonb),
    'promo', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'code', r.code, 'user_id', r.user_id, 'email', p.email,
        'order_id', r.order_id, 'amount', r.discount_amount, 'status', r.status, 'at', r.created_at) order by r.created_at desc)
      from promo_code_redemptions r left join profiles p on p.id = r.user_id), '[]'::jsonb),
    'orders', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'email', o.customer_email, 'status', o.status,
        'welcome', o.welcome_discount, 'promo_code', o.promo_code, 'promo', o.discount_amount, 'total', o.total, 'at', o.created_at)
        order by o.created_at desc) from (select * from orders where coalesce(welcome_discount,0) > 0 or coalesce(discount_amount,0) > 0
        order by created_at desc limit 200) o), '[]'::jsonb),
    'stale_pending', (select count(*) from orders where status = 'pending' and created_at < now() - interval '14 days'
                         and (coalesce(welcome_discount,0) > 0 or promo_code is not null)));
end $$;

-- ---------- 9. privileges ----------
revoke all on function public._welcome_ensure(uuid), public._dh_calc_discounts(numeric,text),
  public._dh_discount_lifecycle(), public._dh_discount_on_delete() from public, anon, authenticated;
revoke all on function public.quote_discounts(jsonb,text), public.admin_discount_overview() from public, anon;
grant execute on function public.quote_discounts(jsonb,text), public.admin_discount_overview() to authenticated;
-- _welcome_quote/_welcome_redeem keep their existing ACL (postgres, service_role only)

-- ---------- 10. profile e-mail uniqueness (only if existing data allows) ----------
do $$ begin
  if exists (select 1 from public.profiles where email is not null group by lower(email) having count(*) > 1) then
    raise notice 'SKIPPED unique index on lower(profiles.email): duplicate e-mails already exist. Resolve them, then create index profiles_email_lower_uniq.';
  else
    create unique index if not exists profiles_email_lower_uniq on public.profiles (lower(email)) where email is not null;
  end if;
end $$;

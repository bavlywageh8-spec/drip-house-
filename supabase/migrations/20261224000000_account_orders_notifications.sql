-- =====================================================================
-- DRIPHOUSE: customer account upgrade
--   * automatic order notifications (confirmed / on the way / delivered / cancelled)
--   * admin-controlled announcements (new promo codes, news) shown in the customer's Notifications
--   * order star ratings ("What would you rate it?")
--   * customer self-cancel (only within 24 h, only before shipping) with reason + comment
-- ADDITIVE and re-runnable. Does not touch the welcome/promo migration.
-- =====================================================================
do $$ begin
  if to_regclass('public.orders') is null or to_regclass('public.order_items') is null or to_regclass('public.products') is null then
    raise exception 'PREFLIGHT: orders / order_items / products missing';
  end if;
  if to_regprocedure('public.is_admin()') is null then raise exception 'PREFLIGHT: public.is_admin() missing'; end if;
end $$;

-- ---------- 1. orders: why / when it was cancelled ----------
alter table public.orders
  add column if not exists cancel_reason  text,
  add column if not exists cancel_comment text,
  add column if not exists cancelled_at   timestamptz,
  add column if not exists delivered_at   timestamptz;

create or replace function public._dh_stamp_cancel() returns trigger
language plpgsql set search_path = 'public' as $$
begin
  if new.status in ('cancelled','canceled') and old.status not in ('cancelled','canceled') and new.cancelled_at is null then
    new.cancelled_at := now();
  end if;
  if new.status = 'delivered' and old.status <> 'delivered' and new.delivered_at is null then
    new.delivered_at := now();   -- lets the customer see "Delivered on <date>"
  end if;
  return new;
end $$;
drop trigger if exists trg_orders_stamp_cancel on public.orders;
create trigger trg_orders_stamp_cancel before update of status on public.orders
  for each row execute function public._dh_stamp_cancel();

-- ---------- 2. order ratings ----------
create table if not exists public.order_ratings (
  order_id   bigint primary key references public.orders(id) on delete cascade,
  user_id    uuid   not null references auth.users(id) on delete cascade,
  stars      smallint not null check (stars between 1 and 5),
  created_at timestamptz not null default now()
);
alter table public.order_ratings enable row level security;
revoke all on public.order_ratings from anon, authenticated;
grant select on public.order_ratings to authenticated;
drop policy if exists order_ratings_select on public.order_ratings;
create policy order_ratings_select on public.order_ratings for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

create or replace function public.rate_order(p_order bigint, p_stars int) returns jsonb
language plpgsql security definer set search_path = 'public' as $$
declare v_uid uuid := auth.uid(); o public.orders%rowtype;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if p_stars is null or p_stars < 1 or p_stars > 5 then raise exception 'BAD_STARS'; end if;
  select * into o from public.orders where id = p_order and user_id = v_uid;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if o.status <> 'delivered' then raise exception 'NOT_DELIVERED'; end if;
  insert into public.order_ratings(order_id, user_id, stars) values (p_order, v_uid, p_stars)
    on conflict (order_id) do nothing;
  if not found then raise exception 'ALREADY_RATED'; end if;
  return jsonb_build_object('order_id', p_order, 'stars', p_stars);
end $$;

-- ---------- 3. notifications ----------
create table if not exists public.user_notifications (
  id         bigint generated always as identity primary key,
  user_id    uuid   not null references auth.users(id) on delete cascade,
  kind       text   not null check (kind in ('order_confirmed','order_shipped','order_delivered','order_cancelled')),
  order_id   bigint references public.orders(id) on delete cascade,
  created_at timestamptz not null default now(),
  read_at    timestamptz
);
create unique index if not exists user_notifications_once on public.user_notifications (order_id, kind) where order_id is not null;
create index if not exists user_notifications_user on public.user_notifications (user_id, created_at desc);
alter table public.user_notifications enable row level security;
revoke all on public.user_notifications from anon, authenticated;
grant select on public.user_notifications to authenticated;
drop policy if exists user_notifications_select on public.user_notifications;
create policy user_notifications_select on public.user_notifications for select to authenticated using (user_id = auth.uid());

create table if not exists public.announcements (
  id         bigint generated always as identity primary key,
  kind       text not null default 'promo' check (kind in ('promo','news')),
  title_en   text not null check (char_length(title_en) between 1 and 120),
  title_ar   text check (char_length(title_ar) <= 120),
  body_en    text check (char_length(body_en) <= 600),
  body_ar    text check (char_length(body_ar) <= 600),
  promo_code text check (char_length(promo_code) <= 64),
  is_active  boolean not null default true,
  starts_at  timestamptz not null default now(),
  ends_at    timestamptz,
  created_at timestamptz not null default now()
);
alter table public.announcements enable row level security;
revoke all on public.announcements from anon, authenticated;
grant select on public.announcements to authenticated;
grant insert, update, delete on public.announcements to authenticated;   -- RLS below restricts writes to admins
drop policy if exists announcements_read on public.announcements;
create policy announcements_read on public.announcements for select to authenticated
  using ((is_active and starts_at <= now() and (ends_at is null or ends_at >= now())) or public.is_admin());
drop policy if exists announcements_admin_write on public.announcements;
create policy announcements_admin_write on public.announcements for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create table if not exists public.announcement_reads (
  user_id         uuid   not null references auth.users(id) on delete cascade,
  announcement_id bigint not null references public.announcements(id) on delete cascade,
  read_at         timestamptz not null default now(),
  primary key (user_id, announcement_id)
);
alter table public.announcement_reads enable row level security;
revoke all on public.announcement_reads from anon, authenticated;
grant select on public.announcement_reads to authenticated;
drop policy if exists announcement_reads_select on public.announcement_reads;
create policy announcement_reads_select on public.announcement_reads for select to authenticated using (user_id = auth.uid());

create or replace function public.mark_notifications_read(p_user_ids bigint[] default null, p_announcement_ids bigint[] default null) returns void
language plpgsql security definer set search_path = 'public' as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  update public.user_notifications set read_at = now()
   where user_id = v_uid and read_at is null and (p_user_ids is null or id = any(p_user_ids));
  if p_announcement_ids is not null then
    insert into public.announcement_reads(user_id, announcement_id)
    select v_uid, a.id from public.announcements a
     where a.id = any(p_announcement_ids)
    on conflict do nothing;
  end if;
end $$;

-- the four automatic order messages: fired by ANY status change (admin page, SQL, customer cancel excluded)
create or replace function public._dh_order_notify() returns trigger
language plpgsql security definer set search_path = 'public' as $$
declare k text;
begin
  k := case new.status when 'confirmed' then 'order_confirmed' when 'shipped' then 'order_shipped'
                       when 'delivered' then 'order_delivered' when 'cancelled' then 'order_cancelled' when 'canceled' then 'order_cancelled' end;
  if k is null or new.user_id is null then return null; end if;
  if coalesce(current_setting('dh.skip_notify', true), '') = '1' then return null; end if;   -- customer cancelled it themself
  insert into public.user_notifications(user_id, kind, order_id) values (new.user_id, k, new.id)
  on conflict (order_id, kind) where order_id is not null do update set created_at = now(), read_at = null;
  return null;
end $$;
drop trigger if exists trg_orders_notify on public.orders;
create trigger trg_orders_notify after update of status on public.orders
  for each row when (old.status is distinct from new.status) execute function public._dh_order_notify();

-- ---------- 4. customer cancel (<= 24 h after ordering, before it ships) ----------
create or replace function public.cancel_my_order(p_order bigint, p_reason text, p_comment text default null) returns jsonb
language plpgsql security definer set search_path = 'public' as $$
declare v_uid uuid := auth.uid(); o public.orders%rowtype;
begin
  if v_uid is null then raise exception 'AUTH_REQUIRED'; end if;
  if p_reason is null or p_reason not in ('changed_mind','ordered_by_mistake','found_cheaper','wrong_address','delivery_too_long','other') then raise exception 'BAD_REASON'; end if;
  if length(coalesce(p_comment,'')) > 300 then raise exception 'COMMENT_TOO_LONG'; end if;
  select * into o from public.orders where id = p_order and user_id = v_uid for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if o.status not in ('pending','confirmed','processing') then raise exception 'NOT_CANCELLABLE'; end if;
  if o.created_at < now() - interval '24 hours' then raise exception 'CANCEL_WINDOW_PASSED'; end if;
  perform set_config('dh.skip_notify', '1', true);
  update public.orders set status = 'cancelled', cancel_reason = p_reason, cancel_comment = nullif(btrim(p_comment),''), cancelled_at = now()
   where id = p_order;                                  -- welcome / promo discounts are released by the existing lifecycle trigger
  update public.products p set stock = p.stock + oi.q
    from (select product_id, sum(qty)::int q from public.order_items where order_id = p_order and product_id is not null group by product_id) oi
   where p.id = oi.product_id;                          -- items go back on the shelf
  return jsonb_build_object('order_id', p_order, 'status', 'cancelled');
end $$;

-- ---------- 5. privileges ----------
revoke all on function public.rate_order(bigint,int), public.cancel_my_order(bigint,text,text), public.mark_notifications_read(bigint[],bigint[]) from public, anon;
grant execute on function public.rate_order(bigint,int), public.cancel_my_order(bigint,text,text), public.mark_notifications_read(bigint[],bigint[]) to authenticated;
revoke all on function public._dh_order_notify(), public._dh_stamp_cancel() from public, anon, authenticated;

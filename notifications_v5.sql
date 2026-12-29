-- DRIPHOUSE v5: order messages for customers + admin alerts.
-- Run ONCE in Supabase > SQL Editor (safe to run again). Needs the earlier notifications file first.
do $$ begin
  if to_regclass('public.orders') is null or to_regclass('public.user_notifications') is null then
    raise exception 'Run 20261224000000_account_orders_notifications.sql first';
  end if;
  if to_regprocedure('public.is_admin()') is null then raise exception 'public.is_admin() is missing'; end if;
end $$;

-- 1) allow the admin statuses (Processing, Shipped, Delivered, Cancelled)
do $$
declare r record; t text;
begin
  select udt_name into t from information_schema.columns where table_schema='public' and table_name='orders' and column_name='status';
  if exists (select 1 from pg_type where typname=t and typtype='e') then
    execute format('alter type public.%I add value if not exists %L', t, 'processing');
    execute format('alter type public.%I add value if not exists %L', t, 'shipped');
    execute format('alter type public.%I add value if not exists %L', t, 'delivered');
    execute format('alter type public.%I add value if not exists %L', t, 'cancelled');
  else
    for r in select c.conname from pg_constraint c join pg_attribute a on a.attrelid=c.conrelid and a.attnum = any(c.conkey)
              where c.conrelid='public.orders'::regclass and c.contype='c' and a.attname='status' and array_length(c.conkey,1)=1 loop
      execute format('alter table public.orders drop constraint %I', r.conname);
    end loop;
    alter table public.orders add constraint orders_status_check check (status in
      ('pending','paid','completed','confirmed','processing','shipped','delivered','cancelled','canceled')) not valid;
  end if;
end $$;

-- 2) customer messages
alter table public.user_notifications drop constraint if exists user_notifications_kind_check;
alter table public.user_notifications add constraint user_notifications_kind_check
  check (kind in ('order_confirmed','order_processing','order_shipped','order_delivered','order_cancelled'));

create or replace function public._dh_order_notify() returns trigger
language plpgsql security definer set search_path = 'public' as $$
declare k text;
begin
  if new.user_id is null then return null; end if;
  if tg_op = 'INSERT' then k := 'order_confirmed';
  else k := case new.status::text when 'confirmed' then 'order_confirmed' when 'processing' then 'order_processing'
              when 'shipped' then 'order_shipped' when 'delivered' then 'order_delivered'
              when 'cancelled' then 'order_cancelled' when 'canceled' then 'order_cancelled' end;
  end if;
  if k is null then return null; end if;
  insert into public.user_notifications(user_id, kind, order_id) values (new.user_id, k, new.id)
  on conflict (order_id, kind) where order_id is not null do update set created_at = now(), read_at = null;
  return null;
end $$;
drop trigger if exists trg_orders_notify on public.orders;
create trigger trg_orders_notify after update of status on public.orders
  for each row when (old.status is distinct from new.status) execute function public._dh_order_notify();
drop trigger if exists trg_orders_notify_new on public.orders;
create trigger trg_orders_notify_new after insert on public.orders
  for each row execute function public._dh_order_notify();

-- 3) admin alerts (only the admin can read them)
create table if not exists public.admin_events (
  id         bigint generated always as identity primary key,
  kind       text not null check (kind in ('signup','login','logout','order','cancel','promo','chat')),
  email      text,
  detail     text,
  created_at timestamptz not null default now()
);
alter table public.admin_events enable row level security;
revoke all on public.admin_events from anon, authenticated;
grant select on public.admin_events to authenticated;
drop policy if exists admin_events_read on public.admin_events;
create policy admin_events_read on public.admin_events for select to authenticated using (public.is_admin());

create or replace function public.log_activity(p_kind text) returns void
language plpgsql security definer set search_path = 'public' as $$
declare v_uid uuid := auth.uid(); v_mail text := auth.jwt()->>'email';
begin
  if v_uid is null or coalesce(v_mail,'') = '' or p_kind not in ('login','logout') or public.is_admin() then return; end if;
  if exists (select 1 from public.admin_events where kind = p_kind and email = v_mail and created_at > now() - interval '30 seconds') then return; end if;
  insert into public.admin_events(kind, email) values (p_kind, v_mail);
end $$;
revoke all on function public.log_activity(text) from public, anon;
grant execute on function public.log_activity(text) to authenticated;

-- every trigger below swallows its own errors, so an alert can never block a sign-up, order or chat
create or replace function public._dh_ev_signup() returns trigger
language plpgsql security definer set search_path = 'public' as $$
begin
  begin
    if coalesce(new.email,'') <> '' then insert into public.admin_events(kind, email) values ('signup', new.email); end if;
  exception when others then null; end;
  return null;
end $$;
drop trigger if exists trg_dh_ev_signup on auth.users;
create trigger trg_dh_ev_signup after insert on auth.users for each row execute function public._dh_ev_signup();

create or replace function public._dh_ev_order() returns trigger
language plpgsql security definer set search_path = 'public' as $$
declare j jsonb := to_jsonb(new);
begin
  begin
    if tg_op = 'INSERT' then
      insert into public.admin_events(kind, email, detail) values ('order', j->>'customer_email', 'Order #'||new.id||' · '||coalesce(j->>'total','0')||' L.E');
      if coalesce(j->>'promo_code','') <> '' then
        insert into public.admin_events(kind, email, detail) values ('promo', j->>'customer_email', 'Used '||(j->>'promo_code')||' on order #'||new.id);
      end if;
    elsif new.status::text in ('cancelled','canceled') then
      insert into public.admin_events(kind, email, detail) values ('cancel', j->>'customer_email', 'Order #'||new.id||' was cancelled');
    end if;
  exception when others then null; end;
  return null;
end $$;
drop trigger if exists trg_dh_ev_order on public.orders;
create trigger trg_dh_ev_order after insert on public.orders for each row execute function public._dh_ev_order();
drop trigger if exists trg_dh_ev_cancel on public.orders;
create trigger trg_dh_ev_cancel after update of status on public.orders
  for each row when (old.status is distinct from new.status) execute function public._dh_ev_order();

create or replace function public._dh_ev_chat() returns trigger
language plpgsql security definer set search_path = 'public' as $$
declare c jsonb;
begin
  begin
    if new.sender::text <> 'staff' then
      select to_jsonb(x) into c from public.support_conversations x where x.id = new.conversation_id;
      insert into public.admin_events(kind, email, detail)
      values ('chat', coalesce(c->>'customer_email', c->>'email', c->>'customer_name'), left(new.body, 140));
    end if;
  exception when others then null; end;
  return null;
end $$;
do $$ begin
  if to_regclass('public.support_messages') is not null then
    drop trigger if exists trg_dh_ev_chat on public.support_messages;
    create trigger trg_dh_ev_chat after insert on public.support_messages for each row execute function public._dh_ev_chat();
  end if;
end $$;
revoke all on function public._dh_order_notify(), public._dh_ev_signup(), public._dh_ev_order(), public._dh_ev_chat() from public, anon, authenticated;
select 'DRIPHOUSE v5 installed' as result;

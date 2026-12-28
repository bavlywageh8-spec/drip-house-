-- DRIPHOUSE: READ-ONLY check. It changes nothing.
-- Supabase > SQL Editor > paste > Run. Rows that say MISSING need SQL.
with f(name) as (values
 ('admin_discount_overview'),('apply_promo'),('best_sellers'),('cancel_my_order'),
 ('claim_welcome_discount'),('create_order'),('dh_site_analytics'),('mark_notifications_read'),
 ('quote_discounts'),('rate_order'),('recommended_products'),('set_order_payment_method'),
 ('welcome_discount_status')),
t(name) as (values
 ('announcement_reads'),('announcements'),('category_images'),('newsletter_subscribers'),
 ('order_items'),('order_ratings'),('orders'),('product_reviews'),('products'),('profiles'),
 ('promo_codes'),('site_offers'),('site_settings'),('site_visits'),('support_conversations'),
 ('support_messages'),('user_notifications'),('user_searches'),('user_views'),('welcome_discounts'))
select 'function' as kind, f.name,
 case when exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
   where n.nspname='public' and p.proname=f.name) then 'OK' else 'MISSING' end as status from f
union all
select 'table', t.name, case when to_regclass('public.'||t.name) is null then 'MISSING' else 'OK' end from t
order by status, kind, name;

"""Real PostgreSQL tests of the migration (embedded Postgres 16, stubbed Supabase auth). NOT a live Supabase test."""
import pgserver, psycopg2, threading, sys, json, uuid, tempfile, pathlib
root=pathlib.Path(__file__).parent
srv=pgserver.get_server(tempfile.mkdtemp()); uri=srv.get_uri()
def conn(user=None, role='authenticated'):
    c=psycopg2.connect(uri); c.autocommit=True; cur=c.cursor()
    if user:
        cur.execute("select set_config('request.jwt.claim.sub',%s,false)",(str(user),))
        cur.execute(f"set role {role}")
    return c,cur
c0,s=conn()
s.execute((root/'stub_schema.sql').read_text())
res=[]; 
def check(name,cond,detail=''):
    res.append((name,bool(cond),detail)); print(('PASS' if cond else 'FAIL'),name,detail)
s.execute("select public._orig_bug()"); check('live create_order declares v_order uuid -> breaks on bigint id', s.fetchone()[0].startswith('ERR'), 'original bug reproduced')
s.execute("delete from public.orders")
try:
    s.execute((root.parent/'supabase/migrations/20261220000000_welcome_and_promo_once.sql').read_text()); check('migration applies cleanly',True)
except Exception as e: check('migration applies cleanly',False,str(e)); sys.exit(1)
# idempotent re-run
try: s.execute((root.parent/'supabase/migrations/20261220000000_welcome_and_promo_once.sql').read_text()); check('migration is re-runnable (idempotent)',True)
except Exception as e: check('migration is re-runnable (idempotent)',False,str(e))

def mkuser(email,confirmed=True,admin=False):
    uid=uuid.uuid4(); s.execute("insert into auth.users(id,email,email_confirmed_at) values(%s,%s,%s)",(str(uid),email,'now()' if confirmed else None))
    s.execute("insert into public.profiles(id,email,full_name,role) values(%s,%s,%s,%s)",(str(uid),email,email.split('@')[0],'admin' if admin else 'customer')); return uid
s.execute("insert into public.products(name,price,stock) values('Pod A',500,100),('Pod B',300,100)")
s.execute("insert into public.promo_codes(code,type,value) values('DRIP20','percent',20),('SAVE50','fixed',50),('ONCE1','percent',10)")
s.execute("insert into public.promo_codes(code,type,value,max_uses) values('LIMIT1','percent',10,1)")
s.execute("insert into public.site_settings values('delivery_fee','50',now())")
ITEMS=json.dumps([{'id':'1','qty':2}])   # 2 x 500 = 1000
def order(uid,promo=None,items=ITEMS,cn=None):
    c,cur=cn if cn else conn(uid)
    try:
        cur.execute("select public.create_order(%s::jsonb,'Test Buyer','01012345678','Cairo','Nasr City','12 Test Street apt 3',%s)",(items,promo)); return cur.fetchone()[0]
    except Exception as e: return 'ERR:'+str(e).split('\n')[0]
def adm(sql,args=()):
    c,cur=conn(); cur.execute(sql,args); 
    try: return cur.fetchall()
    except: return None
u1=mkuser('a@x.com'); u2=mkuser('b@x.com'); admin=mkuser('adm@x.com',admin=True); unconf=mkuser('u@x.com',confirmed=False)

r=order(u1); check('1 first order gets 5% welcome (1000 -> -50, +50 delivery = 1000)', isinstance(r,dict) and r['welcome_discount']==50 and r['total']==1000, r)
r2=order(u1); check('2 second order while first pending: NO welcome (reserved)', isinstance(r2,dict) and r2['welcome_discount']==0 and r2['total']==1050, r2)
oid1=r['id']
adm("update public.orders set status='cancelled' where id=%s",(oid1,))
r3=order(u1); check('3 cancelled first order releases welcome -> next order gets it', r3['welcome_discount']==50, r3)
adm("update public.orders set status='delivered' where id=%s",(r3['id'],))
r4=order(u1); check('4 after delivered, welcome never again', r4['welcome_discount']==0, r4)
adm("update public.orders set status='canceled' where id=%s",(r3['id'],))   # US spelling after delivery = return
r5=order(u1); check('4b delivered order later cancelled ("canceled") releases welcome', r5['welcome_discount']==50, r5)

# promo + stacking with a fresh user
r=order(u2,'drip20'); check('5 stacking 1000: welcome 50 + DRIP20 20% of 950 = 190 -> 760 + 50 delivery = 810', r['welcome_discount']==50 and r['discount']==190 and r['total']==810, r)
q=None; c,cur=conn(u2); cur.execute("select public.quote_discounts(%s::jsonb,'DRIP20')",(ITEMS,)); q=cur.fetchone()[0]
check('5b quote shows promo already used / welcome reserved for same user', q['promo_valid'] is False and q['promo_reason']=='already_used' and q['welcome_eligible'] is False, q)
r=order(u2,'DRIP20'); check('6 same customer, same code again -> PROMO_ALREADY_USED', isinstance(r,str) and 'PROMO_ALREADY_USED' in r, r)
r=order(u2,'SAVE50'); check('7 same customer, DIFFERENT code works (fixed 50, no welcome)', isinstance(r,dict) and r['discount']==50 and r['total']==1000, r)
u3=mkuser('c@x.com'); r=order(u3,'DRIP20'); check('8 other customer can use DRIP20', isinstance(r,dict) and r['discount']==190, r)
c,cur=conn(u3); cur.execute("select public.quote_discounts(%s::jsonb,'DRIP20')",(ITEMS,)); q=cur.fetchone()[0]
adm("update public.orders set status='cancelled' where promo_code='DRIP20' and user_id=%s",(str(u2),))
r=order(u2,'DRIP20'); check('9 cancelling the order releases the promo for that customer', isinstance(r,dict) and r['discount']>0, r)
r=order(u2,'NOPE'); check('10 invalid code rejected', isinstance(r,str) and 'BAD_PROMO' in r, r)
u4=mkuser('d@x.com'); r=order(u4,'LIMIT1'); r_b=order(mkuser('e@x.com'),'LIMIT1'); check('11 existing max_uses rule untouched (LIMIT1 max 1)', isinstance(r,dict) and 'BAD_PROMO' in str(r_b), r_b)
r=order(unconf); check('12 unconfirmed e-mail cannot order', 'EMAIL_NOT_CONFIRMED' in str(r), r)
c,cur=conn(None,'anon'); c.close()
# tamper tests
c,cur=conn(u4)
for sql in ["insert into public.welcome_discounts(user_id) values(gen_random_uuid())","update public.welcome_discounts set redeemed_at=null","delete from public.welcome_discounts",
            "insert into public.promo_code_redemptions(code,user_id,order_id) values('X',gen_random_uuid(),1)","update public.promo_code_redemptions set status='released'","delete from public.promo_code_redemptions"]:
    try: cur.execute(sql); n=cur.rowcount; ok=(n==0)
    except Exception: ok=True
    check('13 customer cannot modify discount records: '+sql[:45],ok)
cur.execute("update public.orders set welcome_discount=0, total=1 where user_id=%s",(str(u4),)); check('14 customer cannot edit own order totals (RLS)',cur.rowcount==0)
cur.execute("select count(*) from public.promo_code_redemptions"); check('15 customer sees only own redemptions', cur.fetchone()[0]<=2)
try: cur.execute("select public.admin_discount_overview()"); check('16 non-admin blocked from admin overview',False)
except Exception as e: check('16 non-admin blocked from admin overview','not allowed' in str(e))
c,cur=conn(admin); cur.execute("select public.admin_discount_overview()"); o=cur.fetchone()[0]
check('17 admin overview works', len(o['welcome'])>=3 and len(o['promo'])>=3 and 'stale_pending' in o, {k:(len(v) if isinstance(v,list) else v) for k,v in o.items()})
# anon cannot call create_order / quote
c,cur=conn(uuid.uuid4(),'anon')
try: cur.execute("select public.quote_discounts('[]'::jsonb,null)"); check('18 anon cannot call quote_discounts',False)
except Exception as e: check('18 anon cannot call quote_discounts','permission denied' in str(e))

# CONCURRENCY: one customer, 4 simultaneous checkouts, same promo + welcome
u5=mkuser('conc@x.com'); out=[None]*4
conns=[conn(u5) for _ in range(4)]
def run(i): out[i]=order(u5,'ONCE1',cn=conns[i])
th=[threading.Thread(target=run,args=(i,)) for i in range(4)]; [t.start() for t in th]; [t.join() for t in th]
ok=[o for o in out if isinstance(o,dict)]; bad=[o for o in out if isinstance(o,str)]
check('19 4 simultaneous checkouts, same promo: exactly 1 succeeds, 3 PROMO_ALREADY_USED', len(ok)==1 and all('PROMO_ALREADY_USED' in b for b in bad), out)
check('19b ...and that order carries welcome+promo', ok and ok[0]['welcome_discount']==50)
s.execute("select count(*) from public.promo_code_redemptions where user_id=%s and upper(code)='ONCE1' and status in ('reserved','redeemed')",(str(u5),)); check('19c exactly one live redemption row',s.fetchone()[0]==1)
u6=mkuser('conc2@x.com'); conns=[conn(u6) for _ in range(4)]; out=[None]*4
def run2(i): out[i]=order(u6,None,cn=conns[i])
th=[threading.Thread(target=run2,args=(i,)) for i in range(4)]; [t.start() for t in th]; [t.join() for t in th]
check('20 4 simultaneous checkouts, no promo: 4 orders, exactly ONE gets welcome', sum(1 for o in out if isinstance(o,dict))==4 and sum(1 for o in out if isinstance(o,dict) and o['welcome_discount']>0)==1, [o if isinstance(o,str) else o['welcome_discount'] for o in out])
# two customers, same code, simultaneously
ua=mkuser('p@x.com'); ub=mkuser('q@x.com'); out=[None]*2; cs=[conn(ua),conn(ub)]
def run3(i): out[i]=order([ua,ub][i],'SAVE50',cn=cs[i])
th=[threading.Thread(target=run3,args=(i,)) for i in range(2)]; [t.start() for t in th]; [t.join() for t in th]
check('21 two DIFFERENT customers, same code, simultaneous: both succeed', all(isinstance(o,dict) for o in out), out)
# unique index backstop (bypass the function entirely): u5 already holds a live ONCE1 redemption
oX=order(u5)['id']
try:
    s.execute("insert into public.promo_code_redemptions(code,user_id,order_id,discount_amount) values('ONCE1',%s,%s,0)",(str(u5),oX))
    check('22 DB unique index blocks duplicate even outside the function',False)
except Exception as e: check('22 DB unique index blocks duplicate even outside the function','promo_redemption_once_per_user' in str(e), str(e).split(chr(10))[0])
# failed order consumes nothing
s.execute("insert into public.products(name,price,stock) values('Scarce',100,1)")
s.execute("select max(id) from public.products"); pid=s.fetchone()[0]
u7=mkuser('f@x.com'); r=order(u7,'DRIP20',items=json.dumps([{'id':str(pid),'qty':2}]))
s.execute("select count(*) from public.welcome_discounts where user_id=%s and (reserved_at is not null or redeemed_at is not null)",(str(u7),)); a_=s.fetchone()[0]
s.execute("select count(*) from public.promo_code_redemptions where user_id=%s",(str(u7),)); b_=s.fetchone()[0]
s.execute("select count(*) from public.orders where user_id=%s",(str(u7),)); n_=s.fetchone()[0]
check('23 FAILED order (out of stock) consumes no welcome, no promo, creates no order', 'OUT_OF_STOCK' in str(r) and a_==0 and b_==0 and n_==0, r)
r=order(u7,'DRIP20',items=json.dumps([{'id':str(pid),'qty':1}])); check('23b ...and the same customer still gets both discounts on the next valid order', isinstance(r,dict) and r['welcome_discount']==5 and r['discount']>0, r)
# un-cancel conflict
u8=mkuser('g@x.com'); o1=order(u8)['id']; adm("update public.orders set status='cancelled' where id=%s",(o1,)); o2=order(u8)
try: adm("update public.orders set status='pending' where id=%s",(o1,)); check('24 un-cancelling an order whose welcome was reused elsewhere is refused',False)
except Exception as e: check('24 un-cancelling an order whose welcome was reused elsewhere is refused','DISCOUNT_ALREADY_USED_ELSEWHERE' in str(e))
# delete releases
u9=mkuser('h@x.com'); o=order(u9,'ONCE1')['id']; adm("delete from public.orders where id=%s",(o,)) if False else None
c,cur=conn(admin); 
s.execute("delete from public.order_items where order_id=%s",(o,)); cur.execute("delete from public.orders where id=%s",(o,))
r=order(u9,'ONCE1'); check('25 admin deleting an order releases welcome + promo', isinstance(r,dict) and r['welcome_discount']==50 and r['discount']>0, r)
# rounding
u10=mkuser('i@x.com'); s.execute("insert into public.products(name,price,stock,discount_percent) values('Odd',333.33,10,10)")
r=order(u10,'DRIP20',items=json.dumps([{'id':str(pid+1),'qty':3}])); sub=round(333.33*0.9,2)*3; w=round(sub*0.05,2); p=round((sub-w)*0.2,2)
check('26 rounding: server total = sub - welcome - promo + fee', abs(r['total']-(sub-w-p+50))<0.005, (r,round(sub-w-p+50,2)))
# existing customer with prior delivered order gets no welcome
u11=mkuser('old@x.com'); s.execute("insert into public.orders(user_id,status,total) values(%s,'delivered',100)",(str(u11),)); r=order(u11)
check('27 existing customer with a delivered order does NOT get welcome', r['welcome_discount']==0, r)
print(f"\n{sum(1 for _,ok,_ in res if ok)}/{len(res)} passed"); sys.exit(0 if all(ok for _,ok,_ in res) else 1)

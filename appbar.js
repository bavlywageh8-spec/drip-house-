(function(){
/* phone: login / sign-up opens as a popup over the page you are on */
if(window.top!==window)return;
let box=null;
const close=()=>{if(box){box.remove();box=null;document.documentElement.style.overflow=''}};
window.DHAuth=function(next){
  if(!matchMedia('(max-width:700px)').matches){location.href='customer-login.html?next='+(next||'profile.html');return}
  close();box=document.createElement('div');box.id='dhauth';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
  box.style.cssText='position:fixed;inset:0;z-index:2147483000;background:#000b;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px)';
  const f=document.createElement('iframe');f.title='DRIPHOUSE login';f.src='customer-login.html?popup=1&next='+encodeURIComponent(next||'profile.html');
  f.setAttribute('allowtransparency','true');f.style.cssText='width:100%;height:100%;border:0;background:transparent;color-scheme:normal';
  box.appendChild(f);document.body.appendChild(box);document.documentElement.style.overflow='hidden'};
addEventListener('message',e=>{if(e.origin===location.origin&&e.data&&e.data.dh==='close')close()});
document.addEventListener('click',e=>{
  const a=e.target.closest&&e.target.closest('a[href="index.html#login"],a[href^="customer-login.html"]');
  if(!a||!matchMedia('(max-width:700px)').matches||/customer-login/.test(location.pathname))return;
  if(a.getAttribute('href')==='index.html#login'&&a.dataset.signed==='1')return;
  const c=(()=>{try{return typeof db!=='undefined'?db:null}catch(x){return null}})();
  e.preventDefault();e.stopImmediatePropagation();
  const go=()=>DHAuth((a.getAttribute('href').split('next=')[1]||'profile.html'));
  if(!c){go();return}
  c.auth.getSession().then(r=>{const u=r.data.session&&r.data.session.user;if(u&&!u.is_anonymous)location.href='profile.html';else go()},go)},true);
})();
/* DRIPHOUSE: top bar, phone bottom bar, heart animation, "too many taps" notice. */
(function(){
if(window.top!==window)return; /* not inside the login popup */
const ar=()=>localStorage.getItem('dh_lang')==='ar',L=(e,a)=>ar()?a:e;
const page=(location.pathname.split('/').pop()||'index.html').replace(/\.html$/,'')||'index';
const isIndex=page==='index'||!!document.getElementById('cartBtn'),isProduct=!isIndex&&!!document.querySelector('header .hd');
const $=s=>document.querySelector(s);
const sb=()=>{try{return typeof db!=='undefined'?db:null}catch(e){return null}};
const svg=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const BELL='<path d="M6 16V11a6 6 0 0 1 12 0v5l1.6 2H4.4zM10 20.5a2.2 2.2 0 0 0 4 0"/>';

/* ---------- CSS ---------- */
const CSS=`
.dh-bell{position:relative;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;color:inherit;text-decoration:none}
.dh-bell svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.dh-badge{position:absolute;top:-4px;inset-inline-end:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:#68f2d2;color:#06221b;font:800 11px/18px "DM Sans",sans-serif;text-align:center;font-style:normal}
.dh-badge[hidden]{display:none}
.dh-badge{animation:dhglow 1.4s ease-in-out infinite}@keyframes dhglow{0%,100%{box-shadow:0 0 4px 1px #68f2d2aa}50%{box-shadow:0 0 12px 5px #68f2d2}}
@media(min-width:821px){
 html body header .nav{display:flex!important;flex-wrap:wrap;align-items:center!important;gap:14px!important;position:relative}
 html body header .nav .brand{order:1}
 html body header .nav #menuBtn{display:inline-flex!important;order:2;width:42px!important;height:42px!important;border:0!important;background:none!important}
 html body header .nav .site-search{order:3;flex:0 1 460px;width:auto!important;margin:0 auto!important}
 html body header .nav .site-search input{width:100%!important;height:42px!important;font-size:13px!important}
 html body header .nav .actions{display:contents!important}
 html body header .nav .actions>*{order:4}
 html body header .nav .actions #menuBtn{order:2}
 html body header .nav .actions #langBtn{display:none!important}
 html body header .nav #langBtn{display:none!important}
 html body header .nav .links{display:none!important;position:absolute;top:100%;inset-inline-start:0;z-index:70;width:240px;flex-direction:column;gap:4px;padding:8px;border:1px solid #1b3534;border-radius:16px;background:#07100f}
 html body header .nav .links.open{display:flex!important}
 html body header .nav .links a{padding:11px 14px;font-size:14px}
 html body header .nav .links .links-lang{display:block;padding:11px;border:1px solid #65f2d04c;border-radius:12px;background:#122b29;color:#68f2d2;cursor:pointer}
 html body header .actions .iconbtn,html body header .actions .dh-bell{width:42px!important;min-width:42px!important;height:42px!important;padding:0!important;border:0!important;background:none!important;border-radius:50%}
 html body header #cartBtn{position:relative}
 html body header #cartBtn .cart-word{display:none!important}
 html body header #cartBtn .cart-ic{display:block!important;width:21px;height:21px}
 html body header #cartBtn .cart-count{position:absolute!important;top:0;inset-inline-end:0;min-width:18px;height:18px;padding:0 5px!important;border-radius:99px;background:#68f2d2!important;color:#06221b!important;font:800 11px/18px "DM Sans";margin:0}
 html body header .hd .mbtn{display:inline-flex!important}
 html body header .hd .nv,html body header .hd #lang,html body header .hd #sbtn{display:none!important}
 html body header .hd .sf.sb{display:flex!important;flex:0 1 460px;width:auto;margin:0 auto}
 html body header .hd .hr{margin-inline-start:0}
 html body header .hd .hr .txl{display:none!important}
}
@media(max-width:820px){
 html body header .nav{display:grid!important;grid-template-columns:38px minmax(0,1fr) 36px 36px 36px 36px!important;column-gap:5px!important;row-gap:0!important}
 html body header .nav #menuBtn{grid-area:1/1!important;display:inline-flex!important;width:38px!important;min-width:38px!important;height:38px!important;border-radius:50%!important}
 html body header .nav .brand{grid-area:1/2!important;justify-self:center!important;font-size:21px!important}
 html body header .nav .actions{display:contents}
 html body header .nav #langBtn{display:none!important}
 html body header .nav .dh-lang{grid-area:1/3!important}
 html body header .nav .dh-bell{grid-area:1/4!important}
 html body header .nav #accountBtn{grid-area:1/5!important}
 html body header .nav #cartBtn{grid-area:1/6!important}
 html body header .nav .dh-lang,html body header .hd .dh-lang{width:36px!important;min-width:36px!important;height:36px!important;padding:0!important;border-radius:50%!important;border:1px solid #1b3534!important;background:#081313!important}
 html body header .nav .dh-bell,html body header .nav #accountBtn,html body header .nav #cartBtn{width:36px!important;min-width:36px!important;height:36px!important;padding:0!important;border-radius:50%!important;border:1px solid #1b3534!important;background:#081313!important}
 html body header .nav .site-search{display:none!important;grid-area:2/1/3/7!important}
 html body.dh-search header .nav .site-search,html body.dh-nobar header .nav .site-search{display:block!important;width:100%!important;padding-top:8px}
 html body.dh-search header .nav .site-search input,html body.dh-nobar header .nav .site-search input{width:100%!important;font-size:16px!important}
 html body header .nav .links{grid-area:3/1/4/7!important}
 html body header .hd{display:grid!important;grid-template-columns:38px minmax(0,1fr) 36px 36px 36px 36px;gap:5px}
 html body header .hd .mbtn{grid-area:1/1;display:inline-flex!important}
 html body header .hd .brand{grid-area:1/2;justify-self:center}
 html body header .hd .sf.sb,html body header .hd .nv,html body header .hd #lang,html body header .hd #sbtn{display:none!important}
 html body header .hd .hr{display:contents}
 html body header .hd .dh-lang{grid-area:1/3}html body header .hd .dh-bell{grid-area:1/4}html body header .hd #acct{grid-area:1/5}html body header .hd #cart{grid-area:1/6}
 html body header .hd .dh-bell,html body header .hd #acct,html body header .hd #cart{display:inline-flex!important;align-items:center;justify-content:center;width:36px;height:36px;min-width:36px;padding:0;border:1px solid #1b3534;border-radius:50%;background:#081313;position:relative}
 html body header .hd .hr .txl{display:none!important}
 html body:not(.dh-nobar){padding-bottom:calc(88px + env(safe-area-inset-bottom))!important}
 html body:not(.dh-nobar) .support-widget{bottom:calc(86px + env(safe-area-inset-bottom))!important;right:14px!important}
 html body .trust-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important}
 html body .trust-item{font-size:10.5px!important;gap:8px!important;line-height:1.35}
 html body .trust-item svg,html body .trust-item .n18{width:28px!important;height:28px!important;font-size:10.5px}
}
#dhbar{display:none}
@media(max-width:380px){html body header .nav .brand,html body header .hd .brand{font-size:17px!important}}
.dh-lang{display:inline-flex;align-items:center;justify-content:center;min-width:42px;height:42px;border:0;background:none;color:inherit;font:800 12px "DM Sans",sans-serif;cursor:pointer;border-radius:50%}
#dhnp{position:fixed;z-index:450;top:76px;inset-inline-end:16px;width:min(390px,calc(100vw - 20px));max-height:min(560px,calc(100vh - 100px));display:flex;flex-direction:column;border:1px solid #1b3a37;border-radius:18px;background:#07100ff7;box-shadow:0 20px 50px #000c;color:#f4fbf9;font:13px/1.55 "DM Sans",Cairo,sans-serif;text-align:start}
@media(max-width:820px){#dhnp{top:104px}}
#dhnp header.np{all:unset;display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-bottom:1px solid #1b2f2d;font-weight:700;font-size:15px}
#dhnp .npx{border:0;background:none;color:inherit;font-size:22px;width:36px;height:36px;cursor:pointer}
#dhnp .npl{overflow:auto;padding:10px;overscroll-behavior:contain}
#dhnp .npi{border:1px solid #1b2f2d;border-radius:12px;padding:11px 12px;margin-bottom:8px}#dhnp .npi.un{border-color:#68f2d277;background:#0c2420}#dhnp .npi p{margin:3px 0;color:#b9cdc9}#dhnp .npi small{color:#8fa5a1}
#dhnp .code{display:flex;gap:8px;align-items:center;margin:6px 0}#dhnp .code span{border:1px dashed #68f2d2;border-radius:8px;padding:4px 10px;font-weight:700;letter-spacing:.06em}#dhnp .code button{border:0;border-radius:8px;background:#68f2d2;color:#06221b;font-weight:700;padding:6px 12px;cursor:pointer}
#dhnp .none{text-align:center;color:#8fa5a1;padding:26px 8px}#dhnp .all{display:block;text-align:center;padding:11px;border-top:1px solid #1b2f2d;color:#68f2d2;text-decoration:none}
@media(max-width:820px){
 #dhbar{display:flex;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));z-index:44;width:min(360px,calc(100vw - 28px));height:62px;padding:5px;border-radius:99px;background:rgba(16,28,27,.62);border:1px solid rgba(190,255,240,.16);box-shadow:0 12px 32px #0009,inset 0 1px 0 #ffffff1f;-webkit-backdrop-filter:blur(18px) saturate(170%);backdrop-filter:blur(18px) saturate(170%);touch-action:none;direction:ltr;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
 body.dh-typing #dhbar{display:none}
}
#dhbar button{flex:1;position:relative;z-index:1;border:0;background:none;color:#dcecea;display:grid;place-items:center;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
#dhbar button svg{width:25px;height:25px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;transition:transform .25s}
#dhbar button.on{color:#68f2d2}#dhbar button.on svg .f{fill:currentColor;fill-opacity:.28}
#dhbar button.near svg{transform:scale(1.18)}
#dhbar .dh-badge{top:6px;inset-inline-end:calc(50% - 22px)}
#dhbar .bub{position:absolute;top:5px;bottom:5px;left:5px;border-radius:99px;background:rgba(255,255,255,.11);border:1px solid transparent;transition:transform .42s cubic-bezier(.34,1.35,.5,1),scale .25s,background .25s,border-color .25s,box-shadow .25s}
#dhbar .bub.lift{scale:1.14 1.3;background:rgba(255,255,255,.07);border-color:rgba(210,255,245,.45);box-shadow:inset 0 0 14px #9ffbe63d,inset 2px 0 6px #7ab8ff33,inset -2px 0 6px #ffb37a26,0 6px 18px #0008}
#dhbar .bub.drag{transition:scale .25s,background .25s}
#dhbar .bub[hidden]{display:none}
.heart svg{transition:fill .2s}
.dh-pop svg{animation:dhpop .55s cubic-bezier(.3,1.6,.5,1)}
@keyframes dhpop{0%{transform:scale(1)}25%{transform:scale(.65)}55%{transform:scale(1.45)}100%{transform:scale(1)}}
.dh-fly{position:fixed;z-index:400;pointer-events:none;color:#68f2d2;font-size:14px;line-height:1;animation:dhfly .75s ease-out forwards}
@keyframes dhfly{from{transform:translate(-50%,-50%) scale(.4);opacity:1}to{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) scale(1.1);opacity:0}}
#dhnote{position:fixed;z-index:500;left:50%;top:calc(12px + env(safe-area-inset-top));translate:-50% -160%;width:min(380px,calc(100vw - 24px));display:flex;gap:12px;align-items:flex-start;padding:13px 15px;border-radius:18px;background:rgba(20,32,31,.94);border:1px solid #ffc85766;box-shadow:0 14px 34px #000a;color:#f4fbf9;font:13px/1.5 "DM Sans",Cairo,sans-serif;transition:translate .4s cubic-bezier(.3,1.3,.5,1),visibility .4s;visibility:hidden}
#dhnote.show{translate:-50% 0;visibility:visible}#dhnote b{display:block;color:#ffc857}#dhnote i{font-style:normal;font-size:22px}
@media(prefers-reduced-motion:reduce){#dhbar .bub,#dhnote{transition:none}.dh-pop svg,.dh-fly{animation:none}.dh-fly{display:none}}`;
document.head.insertAdjacentHTML('beforeend','<style>'+CSS+'</style>');

/* ---------- bell in the top bar ---------- */
const badges=[];
const setBadge=(el,n)=>{el.textContent=n>99?'99+':n;el.hidden=!n};
function addBell(){
  const before=isIndex?$('#accountBtn'):isProduct?$('header #acct'):null;if(!before)return;
  const cls=isIndex?'iconbtn':'ib';
  const b=document.createElement('button');b.type='button';b.className='dh-bell '+cls;
  b.setAttribute('aria-label',L('Notifications','الإشعارات'));b.innerHTML=svg(BELL)+'<i class="dh-badge" hidden></i>';
  b.onclick=e=>{e.stopPropagation();openNotes()};
  before.before(b);badges.push(b.querySelector('.dh-badge'));
  /* EN / AR, just left of the bell */
  const real=isIndex?$('#langBtn'):$('header #lang');if(!real)return;
  const g=document.createElement('button');g.type='button';g.className='dh-lang '+cls;g.setAttribute('aria-label',L('Change language','تغيير اللغة'));
  const name=()=>g.textContent=ar()?'EN':'AR';name();g.onclick=()=>{real.click();name();closeNotes()};b.before(g);
}

/* ---------- notifications open on the same page ---------- */
const MSG={order_confirmed:[['Order Confirmed','تم تأكيد الطلب'],['Your order {n} has been confirmed! We are preparing it for you. Thank you for choosing DRIPHOUSE!','تم تأكيد طلبك {n}! نقوم بتجهيزه لك الآن. شكراً لاختيارك DRIPHOUSE!']],
 order_processing:[['Order is being prepared','طلبك بيتجهز'],['Your order {n} is now being prepared. You will get another notification once it is on its way.','طلبك {n} بيتجهز دلوقتي، وهيوصلك إشعار تاني أول ما يتحرك.']],
 order_shipped:[['Your order is on the way!','طلبك في الطريق!'],['Good news! Your order {n} is on its way to you.','أخبار سارة! طلبك {n} في الطريق إليك.']],
 order_delivered:[['Order delivered','تم توصيل طلبك'],['Your order {n} has been delivered. We hope you enjoy your purchase!','تم توصيل طلبك {n} بنجاح. نتمنى أن تستمتع بمشترياتك!']],
 order_cancelled:[['Order cancelled','تم إلغاء الطلب'],['Your order {n} has been cancelled. For more information, please contact our support team.','تم إلغاء طلبك {n}. لمزيد من المعلومات تواصل مع فريق الدعم.']]};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const when=d=>new Date(d).toLocaleString(ar()?'ar-EG-u-nu-latn':'en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
const serial=id=>window.dhSerial?window.dhSerial(id):'#'+id;
let panel=null;
function closeNotes(){if(panel){panel.remove();panel=null}}
async function session(){const c=sb();if(!c)return null;try{const s=(await c.auth.getSession()).data.session;return s&&!s.user.is_anonymous?s:null}catch(e){return null}}
async function openNotes(){
  if(panel){closeNotes();return}
  if(!await session()){if(window.DHAuth)DHAuth('index.html');else location.href='customer-login.html';return}
  closeNotes();const c=sb();
  const p=panel=document.createElement('div');p.id='dhnp';p.setAttribute('role','dialog');p.setAttribute('aria-label',L('Notifications','الإشعارات'));p.dir=ar()?'rtl':'ltr';
  p.innerHTML=`<header class="np"><span>${L('Notifications','الإشعارات')}</span><button type="button" class="npx" aria-label="${L('Close','إغلاق')}">×</button></header><div class="npl"><div class="none">${L('Loading...','جارٍ التحميل...')}</div></div><a class="all" href="profile.html#notifications">${L('Open in my account','افتح في حسابي')}</a>`;
  document.body.appendChild(p);{const r=badges[0]&&badges[0].parentNode.getBoundingClientRect();if(r)p.style.top=Math.max(8,Math.round(r.bottom)+8)+'px'}p.querySelector('.npx').onclick=closeNotes;
  p.addEventListener('click',e=>{e.stopPropagation();const k=e.target.closest('[data-copy]');if(k){try{navigator.clipboard.writeText(k.dataset.copy)}catch(x){}k.textContent=L('Copied','تم النسخ')}});
  try{
    const [u,a,r]=await Promise.all([c.from('user_notifications').select('*').order('created_at',{ascending:false}).limit(60),c.from('announcements').select('*').order('created_at',{ascending:false}).limit(30),c.from('announcement_reads').select('announcement_id')]);
    if(panel!==p)return;
    const read=new Set((r.data||[]).map(x=>x.announcement_id)),list=[];
    (u.data||[]).forEach(n=>{const m=MSG[n.kind];if(m)list.push({t:n.created_at,un:!n.read_at,h:`<b>${esc(L(...m[0]))}</b><p>${esc(L(...m[1]).replace('{n}',serial(n.order_id)))}</p>`})});
    (a.data||[]).forEach(x=>{const ti=(ar()&&x.title_ar)||x.title_en,bo=(ar()&&x.body_ar)||x.body_en||'';list.push({t:x.created_at,un:!read.has(x.id),h:`<b>${esc(ti)}</b>${bo?`<p>${esc(bo)}</p>`:''}${x.promo_code?`<div class="code"><span>${esc(x.promo_code)}</span><button type="button" data-copy="${esc(x.promo_code)}">${L('Copy','نسخ')}</button></div>`:''}`})});
    list.sort((x,y)=>new Date(y.t)-new Date(x.t));
    p.querySelector('.npl').innerHTML=list.length?list.map(n=>`<div class="npi${n.un?' un':''}">${n.h}<small>${when(n.t)}</small></div>`).join(''):`<div class="none">${L('No notifications yet.','لا توجد إشعارات بعد.')}</div>`;
    /* reading them here clears the number */
    const ids=(u.data||[]).filter(n=>!n.read_at).map(n=>n.id),aids=(a.data||[]).filter(x=>!read.has(x.id)).map(x=>x.id);
    if(ids.length||aids.length){const m=await c.rpc('mark_notifications_read',{p_user_ids:ids.length?ids:null,p_announcement_ids:aids.length?aids:null});if(m.error)return}
    badges.forEach(e=>setBadge(e,0));
    setTimeout(()=>p.querySelectorAll('.npi.un').forEach(e=>e.classList.remove('un')),2500);
  }catch(e){if(panel===p)p.querySelector('.npl').innerHTML=`<div class="none">${L('Could not load. Try again.','تعذّر التحميل. حاول تاني.')}</div>`}
}
document.addEventListener('click',e=>{if(panel&&!panel.contains(e.target))closeNotes()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeNotes()});
/* coming back to the page (Back button) refreshes the number */
addEventListener('pageshow',e=>{if(e.persisted)loadCount()});
setInterval(()=>{if(!document.hidden&&!panel)loadCount()},30000);
async function loadCount(){
  const c=sb();if(!c||!badges.length)return;
  try{const s=(await c.auth.getSession()).data.session;if(!s)return;
    const [u,a,r]=await Promise.all([c.from('user_notifications').select('read_at').order('created_at',{ascending:false}).limit(60),c.from('announcements').select('id').order('created_at',{ascending:false}).limit(30),c.from('announcement_reads').select('announcement_id')]);
    const read=new Set((r.data||[]).map(x=>x.announcement_id));
    const n=(u.data||[]).filter(x=>!x.read_at).length+(a.data||[]).filter(x=>!read.has(x.id)).length;
    badges.forEach(e=>setBadge(e,n))}catch(e){}
}

/* ---------- phone bottom bar ---------- */
const ITEMS=[
 ['home',['Home','الرئيسية'],'<path class="f" d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z"/>'],
 ['search',['Search','بحث'],'<circle class="f" cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'],
 ['fav',['Favourites','المفضلة'],'<path class="f" d="M12 20s-8-4.9-8-11a4.4 4.4 0 0 1 8-2.5A4.4 4.4 0 0 1 20 9c0 6.1-8 11-8 11z"/>'],
 ['me',['Account','حسابي'],'<circle class="f" cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-3.6 3.9-5.4 7.5-5.4s6.7 1.8 7.5 5.4"/>'],
 ['cart',['Cart','السلة'],'<path class="f" d="M6 8h13l-1.6 8H7.8z"/><path d="M2.5 4H5l2.8 12"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="16.5" cy="20" r="1.3"/>']];
function current(){
  if(page==='profile')return location.hash==='#favorites'?2:3;
  if(isProduct||/^#(category|categories)/.test(location.hash))return 1;
  return isIndex?0:-1;
}
function cartCount(){try{return JSON.parse(localStorage.getItem('driphouse_cart')||'[]').reduce((s,x)=>s+(Number(x.qty)||0),0)}catch(e){return 0}}
function act(key){
  const go=u=>setTimeout(()=>location.href=u,300);
  const link=h=>{const a=$(`.links a[href="${h}"]`);if(a)a.click();else location.hash=h};
  document.body.classList.toggle('dh-search',key==='search'&&isIndex&&!document.body.classList.contains('dh-search'));
  if(key==='home')return isIndex?link('#home'):go('index.html');
  if(key==='cats')return isIndex?link('#categories'):go('index.html#categories');
  if(key==='me')return void(location.hash=matchMedia('(max-width:820px)').matches?'home':'profile');
  if(key==='fav')return page==='profile'?void(location.hash='favorites'):go('profile.html#favorites');
  if(key==='search'){
    if(isIndex){const i=$('#siteSearch');if(document.body.classList.contains('dh-search')){scrollTo({top:0,behavior:'instant'});i.focus({preventScroll:true})}return}
    if(isProduct){const b=$('#sbtn');scrollTo(0,0);b&&b.click();return}
    return go('index.html#search')}
  const c=$('#cartBtn')||$('header #cart')||$('[data-cart-open]');
  if(c)setTimeout(()=>c.click(),320);else go('index.html#cart'); /* after the tap ends, so it does not close the cart again */
}
function buildBar(){
  document.body.classList.add('dh-nobar');return; /* phone bottom bar switched off */
  if($('#dhbar'))return;
  const old=$('#bbar');if(old)old.style.setProperty('display','none','important');
  const bar=document.createElement('nav');bar.id='dhbar';bar.setAttribute('aria-label',L('Quick menu','قائمة سريعة'));
  bar.innerHTML='<span class="bub"></span>'+ITEMS.map((x,i)=>`<button type="button" data-i="${i}" aria-label="${L(x[1][0],x[1][1])}">${svg(x[2])}${x[0]==='cart'?'<i class="dh-badge" hidden></i>':''}</button>`).join('');
  document.body.appendChild(bar);
  const bub=bar.querySelector('.bub'),btns=[...bar.querySelectorAll('button')],n=btns.length;
  const width=()=>(bar.clientWidth-10)/n;
  let at=current(),timer;
  const place=(x)=>{bub.style.width=width()+'px';bub.style.transform=`translateX(${x}px)`};
  const show=(i,animate)=>{
    btns.forEach((b,k)=>b.classList.toggle('on',k===i));bub.hidden=i<0;if(i<0)return;
    if(animate){bub.classList.add('lift');clearTimeout(timer);timer=setTimeout(()=>bub.classList.remove('lift'),330)}
    place(i*width());at=i};
  // slide in from the icon used on the previous page
  const from=Number(sessionStorage.getItem('dh_bar')??-1);sessionStorage.removeItem('dh_bar');
  if(from>=0&&at>=0&&from!==at){bub.classList.add('drag');show(from);bub.offsetWidth;bub.classList.remove('drag');setTimeout(()=>show(current(),true),60)}else show(at);
  const choose=i=>{show(i,true);sessionStorage.setItem('dh_bar',i);setTimeout(()=>sessionStorage.removeItem('dh_bar'),1500);act(ITEMS[i][0]);
    if(ITEMS[i][0]==='cart'||ITEMS[i][0]==='search')setTimeout(()=>show(current(),true),700)};
  // tap, or hold and slide your finger
  let down=false,moved=false,start=0,near=-1;
  const index=e=>Math.max(0,Math.min(n-1,Math.floor((e.clientX-bar.getBoundingClientRect().left-5)/width())));
  bar.addEventListener('pointerdown',e=>{down=true;moved=false;start=e.clientX;bar.setPointerCapture(e.pointerId)});
  bar.addEventListener('pointermove',e=>{if(!down)return;if(!moved&&Math.abs(e.clientX-start)<8)return;moved=true;
    const x=Math.max(0,Math.min((n-1)*width(),e.clientX-bar.getBoundingClientRect().left-5-width()/2));
    bub.hidden=false;bub.classList.add('lift','drag');place(x);near=index(e);btns.forEach((b,k)=>b.classList.toggle('near',k===near))});
  const end=(e,cancel)=>{if(!down)return;down=false;bub.classList.remove('drag','lift');btns.forEach(b=>b.classList.remove('near'));
    if(cancel)return show(current());choose(index(e))};
  bar.addEventListener('pointerup',e=>end(e));bar.addEventListener('pointercancel',e=>end(e,true));
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.detail===0)choose(+b.dataset.i)});
  addEventListener('resize',()=>show(current()));addEventListener('hashchange',()=>show(current(),true));
  addEventListener('pageshow',()=>show(current()));
  const badge=bar.querySelector('.dh-badge');let last=-1;
  const tick=()=>{const c=cartCount();if(c!==last){last=c;setBadge(badge,c)}};tick();setInterval(tick,700);
  const typing=e=>e.target.matches?.('input,textarea')&&e.target.id!=='siteSearch';
  addEventListener('focusin',e=>{if(typing(e))document.body.classList.add('dh-typing')});addEventListener('focusout',()=>document.body.classList.remove('dh-typing'));
}

/* ---------- heart animation ---------- */
document.addEventListener('click',e=>{
  const h=e.target.closest('.heart,[data-wish]');if(!h)return;
  h.classList.remove('dh-pop');void h.offsetWidth;h.classList.add('dh-pop');setTimeout(()=>h.classList.remove('dh-pop'),600);
  if(h.classList.contains('on'))return;
  const r=(h.querySelector('svg')||h).getBoundingClientRect();
  for(let i=0;i<8;i++){const s=document.createElement('span'),a=i*Math.PI/4;s.className='dh-fly';s.textContent='♥';
    s.style.left=r.left+r.width/2+'px';s.style.top=r.top+r.height/2+'px';s.style.setProperty('--x',Math.cos(a)*36+'px');s.style.setProperty('--y',Math.sin(a)*36+'px');
    document.body.appendChild(s);setTimeout(()=>s.remove(),800)}
},true);

/* ---------- too many taps on "Add to cart" ---------- */
let taps=[],until=0,noteTimer;
function note(){
  let n=$('#dhnote');if(!n){n=document.createElement('div');n.id='dhnote';n.setAttribute('role','alert');document.body.appendChild(n);n.offsetWidth}
  n.dir=ar()?'rtl':'ltr';
  n.innerHTML=`<i>✋</i><div><b>${L('Slow down a little','على مهلك شوية')}</b>${L('You pressed “Add to cart” many times. Please check your cart before you add more.','ضغطت على «أضف إلى السلة» كتير. راجع سلتك قبل ما تضيف تاني.')}</div>`;
  n.classList.add('show');clearTimeout(noteTimer);noteTimer=setTimeout(()=>n.classList.remove('show'),4500);
}
window.addEventListener('click',e=>{
  if(!e.target.closest?.('[data-add],[data-qs],.add,.dq-add'))return;
  const now=Date.now();taps=taps.filter(x=>now-x<4000);taps.push(now);
  if(taps.length>=5)until=now+5000;
  if(now<until){e.preventDefault();e.stopImmediatePropagation();note()}
},true);

function start(){
  addBell();buildBar();loadCount();
  if(isIndex){const open=()=>{if(location.hash==='#cart'){history.replaceState(null,'',location.pathname);$('#cartBtn').click()}
      else if(location.hash==='#search'){history.replaceState(null,'',location.pathname);document.body.classList.add('dh-search');$('#siteSearch').focus()}};setTimeout(open,600)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();

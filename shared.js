/* DRIPHOUSE shared cart drawer: opens from any page (product, account, orders, checkout). */
(function(){
if(window.DHCart)return;
const API='https://lmjiujxxzgctlstfbupg.supabase.co',KEY='sb_publishable_wDrf2l81_YbJRa7YYLIzZA_-yvIuOVw';
const T={cart:['Your cart','سلتك'],empty:['Your cart is empty.','سلتك فارغة.'],sub:['Subtotal','المجموع'],note:['Delivery fee and promo code are added at checkout.','رسوم التوصيل وكود الخصم يُضافان عند إتمام الطلب.'],go:['Checkout','إتمام الطلب'],more:['Continue shopping','متابعة التسوق'],rm:['Remove','حذف'],cur:['L.E','ج.م'],close:['Close','إغلاق'],item:['item','منتج'],items:['items','منتجات']};
const lang=()=>localStorage.getItem('dh_lang')==='ar'?'ar':'en',t=k=>T[k][lang()==='ar'?1:0];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const money=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2})+' '+t('cur');
const load=()=>{try{const c=JSON.parse(localStorage.getItem('driphouse_cart')||'[]');return Array.isArray(c)?c:[]}catch{return[]}};
const save=c=>{localStorage.setItem('driphouse_cart',JSON.stringify(c));window.dispatchEvent(new CustomEvent('dh-cart'))};
const key=l=>String(l.id)+'|'+(l.v||'');
let P=null,loading=null;
async function ensure(){if(P)return P;if(!loading)loading=(async()=>{try{const c=window.supabase?.createClient(API,KEY);const r=await c.from('products').select('id,name,price,discount_percent,image_url,stock,variants');P=r.data||[]}catch(e){P=[]}})();await loading;return P}
const unit=p=>Number(p.price)*(1-(Number(p.discount_percent)||0)/100);
const count=()=>load().reduce((s,l)=>s+(Number(l.qty)||0),0);
function syncCount(){document.querySelectorAll('#cnt,[data-cart-count]').forEach(e=>e.textContent=count())}
const css=document.createElement('style');
css.textContent=`#dhc-back{position:fixed;inset:0;background:#000b;z-index:9998;opacity:0;pointer-events:none;transition:opacity .25s}#dhc-back.on{opacity:1;pointer-events:auto}
#dhc{position:fixed;top:0;bottom:0;inset-inline-end:0;width:min(420px,100%);background:#060b0b;border-inline-start:1px solid #1b2f2d;z-index:9999;display:flex;flex-direction:column;transform:translateX(105%);transition:transform .3s cubic-bezier(.2,.8,.2,1);color:#f4fbf9;font:14px/1.5 "DM Sans",Cairo,sans-serif}
[dir=rtl] #dhc{transform:translateX(-105%)}#dhc.on{transform:none}
#dhc header{display:flex;align-items:center;justify-content:space-between;padding:16px 18px;border-bottom:1px solid #1b2f2d}#dhc h3{margin:0;font:700 20px "Space Grotesk",Cairo}
#dhc .x{background:none;border:0;color:inherit;font-size:26px;width:44px;height:44px;cursor:pointer}
#dhc .body{flex:1;overflow:auto;padding:8px 18px}
#dhc .row{display:grid;grid-template-columns:64px 1fr auto;gap:12px;padding:14px 0;border-bottom:1px solid #1b2f2d;align-items:start}
#dhc .th{width:64px;height:64px;border-radius:10px;background:radial-gradient(circle,#16221f,#080d0c);display:grid;place-items:center;overflow:hidden}#dhc .th img{width:100%;height:100%;object-fit:contain}
#dhc b{font-weight:600}#dhc small{display:block;color:#8fa5a1}
#dhc .q{display:inline-flex;align-items:center;border:1px solid #1b2f2d;border-radius:8px;margin-top:8px}#dhc .q button{background:none;border:0;color:inherit;width:36px;height:36px;font-size:18px;cursor:pointer}#dhc .q span{min-width:22px;text-align:center}
#dhc .side{text-align:end;display:grid;gap:8px;justify-items:end}#dhc .rm{background:none;border:0;color:#8fa5a1;cursor:pointer;font-size:12px;padding:6px 0}#dhc .rm:hover{color:#ff8a8a}
#dhc footer{padding:16px 18px;border-top:1px solid #1b2f2d;display:grid;gap:10px}#dhc .tot{display:flex;justify-content:space-between;font-size:16px}#dhc .tot b{color:#68f2d2;font:700 20px "Space Grotesk"}
#dhc .go,#dhc .more{display:block;text-align:center;border-radius:10px;min-height:48px;line-height:48px;font-weight:700;cursor:pointer;border:1px solid #68f2d2;text-decoration:none}#dhc .go{background:#68f2d2;color:#02221b}#dhc .more{background:none;color:#68f2d2}
#dhc .none{text-align:center;color:#8fa5a1;padding:40px 0}`;
document.head.appendChild(css);
const back=document.createElement('div');back.id='dhc-back';
const box=document.createElement('aside');box.id='dhc';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
document.body.append(back,box);
async function render(){
  const c=load(),ps=await ensure();let sub=0,n=0;let wd=0;
  const rows=c.map(l=>{const p=ps.find(x=>String(x.id)===String(l.id));if(!p)return'';let vs=p.variants;if(typeof vs==='string'){try{vs=JSON.parse(vs)}catch{vs=[]}}
    const vr=l.v&&Array.isArray(vs)?vs.find(z=>z&&z.name===String(l.v).split(' / ')[0]):null,im=(vr&&vr.image_url)||p.image_url,line=unit(p)*l.qty;sub+=line;n+=l.qty;
    return `<div class="row"><div class="th">${im?`<img src="${esc(im)}" alt="">`:''}</div><div><b>${esc(p.name)}</b>${l.v?`<small>${esc(l.v)}</small>`:''}<small>${money(unit(p))}</small><div class="q"><button data-q="${esc(key(l))}" data-s="-1" aria-label="-">−</button><span>${l.qty}</span><button data-q="${esc(key(l))}" data-s="1" aria-label="+">+</button></div></div><div class="side"><b>${money(line)}</b><button class="rm" data-rm="${esc(key(l))}">${t('rm')}</button></div></div>`}).join('');
  wd=window.DHWelcome?DHWelcome.discountFor(sub):0;
  box.innerHTML=`<header><h3>${t('cart')} (${n})</h3><button class="x" data-close aria-label="${t('close')}">×</button></header><div class="body">${rows||`<div class="none">${t('empty')}</div>`}</div><footer>${rows?`<div class="tot"><span>${t('sub')}</span><b>${money(sub)}</b></div>${wd>0?`<div class="tot" style="font-size:14px;color:#68f2d2"><span>${DHWelcome.label()}</span><span>− ${money(wd)}</span></div><div class="tot"><span>${lang()==='ar'?'بعد الخصم':'After discount'}</span><b>${money(sub-wd)}</b></div>`:''}<small style="color:#8fa5a1">${t('note')}</small><a class="go" href="checkout.html">${t('go')}</a>`:''}<button class="more" data-close>${t('more')}</button></footer>`;
}
function open(){document.documentElement.dir=document.documentElement.dir||'ltr';back.classList.add('on');box.classList.add('on');render()}
function close(){back.classList.remove('on');box.classList.remove('on')}
back.onclick=close;document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
box.addEventListener('click',e=>{
  if(e.target.closest('[data-close]')){close();return}
  const q=e.target.closest('[data-q]'),r=e.target.closest('[data-rm]');
  if(q){const c=load(),l=c.find(x=>key(x)===q.dataset.q);if(l){const p=(P||[]).find(x=>String(x.id)===String(l.id)),max=Math.max(1,Number(p?.stock)||99);l.qty=Math.min(max,l.qty+Number(q.dataset.s));save(l.qty<=0?c.filter(x=>x!==l):c);render()}}
  if(r){save(load().filter(x=>key(x)!==r.dataset.rm));render()}
});
document.addEventListener('click',e=>{const b=e.target.closest('[data-cart-open]');if(b){e.preventDefault();open()}});
window.addEventListener('dh-welcome',()=>{if(box.classList.contains('on'))render()});
window.addEventListener('dh-cart',()=>{syncCount();if(box.classList.contains('on'))render()});
window.addEventListener('storage',e=>{if(e.key==='driphouse_cart'){syncCount();if(box.classList.contains('on'))render()}});
window.DHCart={open,close,refresh:()=>{syncCount();render()},count,save,load};
syncCount();
})();

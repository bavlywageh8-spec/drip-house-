/* DRIPHOUSE Quick View: one popup, used by the main page and by "You may also like".
   DHQuickView(product,{add(id,variant,qty), toCheckout, needPick}) */
(function(){
const J=(v,d)=>{if(typeof v==='string'){try{v=JSON.parse(v)}catch{return d}}return v??d};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const T={color:['Select color','اختر اللون'],edition:['Select edition','اختر الإصدار'],pickc:['Please choose a color first.','من فضلك اختر اللون أولاً.'],picke:['Please choose an edition first.','من فضلك اختر الإصدار أولاً.'],picko:['Please choose','من فضلك اختر'],add:['Add to cart','أضف إلى السلة'],added:['Added ✓','تمت الإضافة ✓'],out:['Sold out','نفدت الكمية'],full:['View full details','عرض كل التفاصيل'],close:['Close','إغلاق'],cur:['L.E','ج.م'],instock:['In Stock','متوفر'],reviews:['reviews','تقييم'],info:['Quick info','معلومات سريعة'],wish:['Save to Wishlist','أضف للمفضلة'],wished:['In your Wishlist','في المفضلة']};
const CSS=`#dhqv{position:fixed;inset:0;z-index:200;background:#000c;display:grid;place-items:center;padding:14px;font:14px/1.5 "DM Sans",Cairo,sans-serif;color:#f4fbf9}#dhqv[hidden]{display:none}
#dhqv .c{position:relative;width:min(920px,100%);max-height:94vh;max-height:94dvh;overflow:auto;background:#07100f;border:1px solid #1b2f2d;border-radius:18px;padding:18px;display:grid;grid-template-columns:420px minmax(0,1fr);gap:24px;align-items:start}
#dhqv .x{position:absolute;top:8px;inset-inline-end:8px;width:44px;height:44px;border:0;border-radius:50%;background:#07100fcc;color:#fff;font-size:26px;z-index:2;cursor:pointer}
#dhqv .im{width:420px;height:420px;border-radius:14px;overflow:hidden;background:#050808;border:1px solid #1b2f2d}#dhqv .im img{display:block;width:100%;height:100%;object-fit:cover;transform:none!important;transition:none!important;animation:none!important}
#dhqv .r{display:flex;flex-direction:column;min-width:0;height:420px;overflow-y:auto;overflow-x:hidden}#dhqv .k{color:#8fa5a1;font-size:12px;letter-spacing:.1em;text-transform:uppercase}
#dhqv h3{margin:4px 0 10px;padding-inline-end:40px;font:700 22px/1.25 "Space Grotesk",Cairo}
#dhqv .lab{color:#8fa5a1;font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin:0 0 8px}#dhqv .lab b{color:#fff;letter-spacing:0;text-transform:none}
#dhqv .sw,#dhqv .chp{display:flex;flex-wrap:wrap;gap:8px 12px;margin-bottom:16px}
#dhqv .sw button{background:none;border:0;display:grid;justify-items:center;gap:6px;color:#8fa5a1;font:11px "DM Sans",Cairo;padding:4px;min-width:44px;cursor:pointer}
#dhqv .sw i{width:36px;height:36px;border-radius:50%;border:2px solid #fff3;background:#2a3a3b center/cover}#dhqv .sw button.on{color:#fff}#dhqv .sw button.on i{border-color:#68f2d2;box-shadow:0 0 0 3px #04110e,0 0 0 5px #68f2d2}
#dhqv .chp button{min-height:44px;padding:0 14px;border:1px solid #1b2f2d;border-radius:10px;background:#0a1110;color:#d6e4e1;cursor:pointer}#dhqv .chp button.on{border-color:#68f2d2;color:#68f2d2}
#dhqv .warn{margin:0 0 10px;padding:11px 14px;border:1px solid #a33a3a;border-radius:10px;background:#2a0e11;color:#ff9d9d;font-weight:600}#dhqv .warn:empty{display:none}
#dhqv .b{margin-top:auto}#dhqv .pr{font:700 28px "Space Grotesk",Cairo;color:#68f2d2}
#dhqv .buy{display:flex;gap:10px;margin-top:12px}#dhqv .qty{display:flex;align-items:center;border:1px solid #1b2f2d;border-radius:10px;background:#0a1110}#dhqv .qty button{background:none;border:0;color:#fff;width:40px;height:48px;font-size:20px;cursor:pointer}#dhqv .qty b{min-width:24px;text-align:center}
#dhqv .dq-add{flex:1;min-width:0;height:48px;border:0;border-radius:10px;background:#68f2d2;color:#02221b;font:700 14px "DM Sans",Cairo;text-transform:uppercase;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;padding:0 8px}#dhqv .dq-add:disabled{opacity:.4}
#dhqv .dq-add svg{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
#dhqv .full{flex:none;margin-top:14px;line-height:20px;color:#68f2d2;text-decoration:none}
#dhqv .dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#68f2d2;margin-inline-end:8px}
#dhqv .meta{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;margin:-4px 0 12px;font-size:13px;color:#8fa5a1}#dhqv .rate:empty{display:none}#dhqv .rate i{color:#ffc857;font-style:normal;letter-spacing:1px}#dhqv .st{color:#68f2d2;font-weight:600}#dhqv .st.no{color:#ff9d9d}
#dhqv .info{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}#dhqv .info span{padding:5px 10px;border:1px solid #1b2f2d;border-radius:99px;background:#0a1110;font-size:12px;color:#d6e4e1}#dhqv .info b{color:#8fa5a1;font-weight:500}
#dhqv .links{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-top:14px}#dhqv .links .full{margin:0}#dhqv .wish{background:none;border:0;color:#d6e4e1;cursor:pointer;font:600 13px "DM Sans",Cairo;padding:4px 0}#dhqv .wish.on{color:#68f2d2}
@media(max-width:700px){#dhqv .c{grid-template-columns:minmax(0,1fr);gap:12px}#dhqv .dq-add{white-space:nowrap}#dhqv .im{width:min(100%,36vh);width:min(100%,36dvh);height:auto;aspect-ratio:1;margin:0 auto}#dhqv .r{height:auto;min-height:320px;overflow:visible}#dhqv h3{font-size:19px}}@media(max-width:360px){#dhqv .dq-add{font-size:11.5px;gap:4px}#dhqv .dq-add svg{display:none}#dhqv .qty button{width:32px}}`;
let box;
const close=()=>{if(box)box.hidden=true};
/* how many more of this product the stock allows (all colours together) */
window.DHRoom=(c,p)=>Math.max(0,(Number(p.stock)||0)-c.filter(l=>String(l.id)===String(p.id)).reduce((s,l)=>s+(Number(l.qty)||0),0));
window.DHStockMsg=p=>{const n=Number(p.stock)||0;return localStorage.getItem('dh_lang')==='ar'?'المتاح '+n+' فقط، وكلهم في سلتك':'Only '+n+' in stock. Your cart already has them all.'};
window.DHQuickView=function(p,o={}){
  if(!p)return;const ar=localStorage.getItem('dh_lang')==='ar',t=k=>T[k][ar?1:0];
  const vs=(Array.isArray(J(p.variants,[]))?J(p.variants,[]):[]).filter(x=>x&&x.name);
  const og=(Array.isArray(J(p.options,[]))?J(p.options,[]):[]).map(g=>({label:String(g?.label||'').trim(),values:(Array.isArray(g?.values)?g.values:[]).map(x=>String(x).trim()).filter(Boolean)})).filter(g=>g.label&&g.values.length);
  const word=vs[0]?.option_label==='edition'?'edition':'color',out=Number(p.stock)<=0,max=Math.max(1,Number(p.stock)||1);
  const unit=Number(p.price)*(1-(Number(p.discount_percent)||0)/100),money=n=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:2})+' '+t('cur');
  let vi=null,qty=1;const sel=og.map(()=>null);
  const info=Object.entries(J(p.specifications,{})||{}).filter(([k,v])=>k&&v).slice(0,3);
  if(!box){document.head.insertAdjacentHTML('beforeend','<style>'+CSS+'</style>');box=document.createElement('div');box.id='dhqv';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');document.body.appendChild(box);
    box.addEventListener('click',e=>{if(e.target===box||e.target.closest('.x'))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()})}
  box.dir=ar?'rtl':'ltr';
  const img=p.image_url||(Array.isArray(p.gallery_urls)?p.gallery_urls:[])[0]||'';
  box.innerHTML=`<div class="c"><button type="button" class="x" aria-label="${t('close')}">×</button><div class="im">${img?`<img src="${esc(img)}" alt="${esc(p.name)}">`:''}</div>
  <div class="r"><div class="k"><i class="dot"></i>${esc(p.category||'')}</div><h3>${esc(p.name)}</h3>
  <div class="meta"><span class="rate"></span><span class="st${out?' no':''}">${out?t('out'):t('instock')}</span></div>
  ${info.length?`<div class="lab">${t('info')}</div><div class="info">${info.map(([k,v])=>`<span><b>${esc(k)}</b> ${esc(v)}</span>`).join('')}</div>`:''}
  ${vs.length?`<div class="lab">${t(word)}: <b class="vn">—</b></div><div class="sw">${vs.map((v,i)=>`<button type="button" data-v="${i}"><i style="${v.color?`background-color:${esc(v.color)}`:(v.image_url?`background-image:url('${esc(v.image_url)}')`:'')}"></i><span>${esc(v.name)}</span></button>`).join('')}</div>`:''}
  ${og.map((g,gi)=>`<div class="lab">${esc(g.label)}</div><div class="chp" data-g="${gi}">${g.values.map((v,k)=>`<button type="button" data-k="${k}">${esc(v)}</button>`).join('')}</div>`).join('')}
  <div class="b"><div class="warn" role="alert"></div><div class="pr"></div><div class="buy"><div class="qty"><button type="button" data-d="-1">−</button><b>1</b><button type="button" data-d="1">+</button></div><button type="button" class="dq-add" ${out?'disabled':''}></button></div></div>
  <div class="links"><a class="full" href="product.html?id=${encodeURIComponent(p.id)}">${t('full')} →</a><button type="button" class="wish" data-wish aria-pressed="false">${t('wish')} ♡</button></div></div></div>`;
  const q=s=>box.querySelector(s),warn=q('.warn'),add=q('.dq-add');
  const label=()=>{q('.pr').textContent=money(unit);add.innerHTML=out?esc(t('out')):`${t('add')} <svg viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/></svg> ${money(unit*qty)}`};
  const pick=b=>{b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));b.parentNode.classList.remove('bad');warn.textContent=''};
  const missing=()=>{
    if(vs.length&&vi===null){q('.sw').classList.add('bad');return t(word==='edition'?'picke':'pickc')}
    const i=sel.findIndex(x=>!x);if(i>=0){q(`.chp[data-g="${i}"]`).classList.add('bad');return t('picko')+' '+og[i].label}
    return ''};
  box.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{vi=+b.dataset.v;pick(b);q('.vn').textContent=vs[vi].name;if(vs[vi].image_url&&q('.im img'))q('.im img').src=vs[vi].image_url});
  box.querySelectorAll('.chp [data-k]').forEach(b=>b.onclick=()=>{const gi=+b.parentNode.dataset.g;sel[gi]=og[gi].values[+b.dataset.k];pick(b)});
  box.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{qty=Math.min(max,Math.max(1,qty+Number(b.dataset.d)));q('.qty b').textContent=qty;label()});
  add.onclick=()=>{const m=missing();if(m){warn.textContent='⚠ '+m;return}
    let c=[];try{c=JSON.parse(localStorage.getItem('driphouse_cart')||'[]')}catch(e){}
    const room=DHRoom(c,p);if(!room){warn.textContent='⚠ '+DHStockMsg(p);return}
    o.add(p.id,[vi!==null?vs[vi].name:'',...sel].filter(Boolean).join(' / '),Math.min(qty,room),max);
    add.disabled=true;add.textContent=t('added');setTimeout(()=>{if(o.toCheckout)location.href='checkout.html';else close()},800)};
  label();
  /* stars only from real approved reviews; wishlist saved on the account like the product page */
  const c=(()=>{try{return typeof db!=='undefined'?db:null}catch(e){return null}})(),rate=q('.rate'),wb=q('.wish'),token=box._t=(box._t||0)+1;
  if(c&&p.show_rating===true)c.from('product_reviews').select('rating').eq('product_id',p.id).eq('status','approved').then(r=>{const a=(r&&r.data)||[];if(box._t!==token||!a.length)return;const n=a.reduce((s,x)=>s+Number(x.rating),0)/a.length;rate.innerHTML=`<i>${'★'.repeat(Math.round(n))}${'☆'.repeat(5-Math.round(n))}</i> (${a.length} ${t('reviews')})`},()=>{});
  let me=null;const has=()=>(me?.user_metadata?.wishlist||[]).map(String).includes(String(p.id));
  const paint=()=>{const on=has();wb.classList.toggle('on',on);wb.setAttribute('aria-pressed',on);wb.textContent=on?t('wished')+' ♥':t('wish')+' ♡'};
  const ready=c?c.auth.getSession().then(r=>{const u=r.data.session?.user;me=u&&!u.is_anonymous?u:null;if(box._t===token)paint()},()=>{}):Promise.resolve();
  wb.onclick=async()=>{await ready;if(!me){if(window.DHAuth)DHAuth('profile.html');else location.href='customer-login.html?next=profile.html';return}
    const w=(me.user_metadata?.wishlist||[]).map(String),n=has()?w.filter(x=>x!==String(p.id)):[...w,String(p.id)],r=await c.auth.updateUser({data:{wishlist:n}});if(!r.error){me=r.data.user;paint()}};
  const im=q('.im img');if(im)im.onload=()=>{const r=im.naturalWidth/im.naturalHeight;im.style.objectFit=r<.72||r>1.35?'contain':'cover'};
  box.hidden=false;q('.x').focus({preventScroll:true});
  if(o.needPick){const m=missing();if(m)warn.textContent='⚠ '+m}
};
window.DHQuickView.close=close;
})();

/* DRIPHOUSE free shipping: reads the rule saved by free_shipping.sql and runs the top bar.
   Nothing changes until that SQL has been run, so the site never promises what the order does not give. */
(function(){
let over=0,first=false,loaded=null;
const num=v=>Number(String(v).replace(/"/g,''))||0;
window.dhShip={
  free:sub=>first||(over>0&&Number(sub)>=over),
  load(){return loaded||(loaded=(async()=>{
    try{
      const s=await db.from('site_settings').select('key,value').in('key',['free_shipping_over','free_first_order']);
      let firstOn=false;(s.data||[]).forEach(r=>{if(r.key==='free_shipping_over')over=num(r.value);if(r.key==='free_first_order')firstOn=num(r.value)===1});
      const u=(await db.auth.getSession()).data.session?.user;
      if(firstOn&&u&&!u.is_anonymous){
        const o=await db.from('orders').select('id,status').eq('user_id',u.id).limit(20);
        first=!o.error&&!(o.data||[]).some(x=>!/^cancel/i.test(x.status||''));
      }
      banner(u);
    }catch(e){}
  })())}
};
function banner(u){
  const el=document.querySelector('.announcement');if(!el||(!over&&!first))return;
  const ar=()=>document.documentElement.lang==='ar';
  const base=[el.textContent,'توصيل مجاني على طلبات مختارة · الإسكندرية وجميع أنحاء مصر'];
  base[0]='Complimentary delivery on selected orders · Alexandria & across Egypt';
  el.removeAttribute('data-i');
  // the first visit after the first log in shows only the first-order gift
  let welcome=false;
  if(first&&u){try{const k='dh_ff_'+u.id;if(!localStorage.getItem(k)){localStorage.setItem(k,'1');sessionStorage.setItem(k,'1')}welcome=!!sessionStorage.getItem(k)}catch(e){}}
  const list=()=>welcome?[['Free shipping on your first order 🎁','شحن مجاني على أول طلب لك 🎁']]
    :[over&&['Enjoy Free Shipping on orders over '+over.toLocaleString('en-US')+' EGP','شحن مجاني للطلبات فوق '+over.toLocaleString('en-US')+' جنيه'],base].filter(Boolean);
  const css=document.createElement('style');
  css.textContent='.announcement{position:relative;overflow:hidden}.announcement span{display:block}.announcement span.in{animation:dhDown .6s ease both}.announcement span.out{position:absolute;inset:0;display:grid;place-items:center;padding:inherit;animation:dhOut .6s ease both}@keyframes dhDown{from{transform:translateY(-130%);opacity:0}}@keyframes dhOut{to{transform:translateY(130%);opacity:0}}@media(prefers-reduced-motion:reduce){.announcement span{animation:none!important}.announcement span.out{display:none}}';
  document.head.appendChild(css);
  let i=0;
  const draw=slide=>{const l=list(),m=l[i%l.length],s=document.createElement('span');s.textContent=m[ar()?1:0];
    const old=el.querySelector('span:not(.out)');
    if(slide&&old){s.className='in';old.className='out';el.appendChild(s);setTimeout(()=>old.remove(),650)}else el.replaceChildren(s)};
  draw(false);
  setInterval(()=>{if(list().length>1){i++;draw(true)}},30000);
  new MutationObserver(()=>draw(false)).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}
})();

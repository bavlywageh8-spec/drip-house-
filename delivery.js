/* DRIPHOUSE delivery time: the store shows the days you set in Admin > Shipping.
   With a governorate it uses that zone; without one it shows the shortest to the longest active zone. */
(function(){
const API='https://lmjiujxxzgctlstfbupg.supabase.co',KEY='sb_publishable_wDrf2l81_YbJRa7YYLIzZA_-yvIuOVw';
let zones=[];
const num=s=>String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const parse=eta=>{const n=(num(eta).match(/\d+/g)||[]).map(Number).filter(x=>x<=60);return n.length?[Math.min(...n.slice(0,2)),Math.max(...n.slice(0,2))]:null};
function range(gov){
  const live=zones.filter(z=>z&&z.active!==false&&parse(z.eta));
  const mine=gov&&live.find(z=>(z.govs||[]).includes(gov));
  if(mine)return parse(mine.eta);
  if(!live.length)return [3,5];
  const all=live.map(z=>parse(z.eta));return [Math.min(...all.map(x=>x[0])),Math.max(...all.map(x=>x[1]))];
}
const en=()=>{const [a,b]=range();return a===b?a+(a===1?' day':' days'):a+'–'+b+' days'};
const ar=()=>{const [a,b]=range();return a===b?(a===1?'يوم واحد':a===2?'يومين':a+' أيام'):a+'–'+b+' أيام'};
const fix=s=>s.replace(/from 3 to 5 days/gi,m=>{const [a,b]=range();return a===b?(m[0]==='F'?'In ':'in ')+en():m.slice(0,4)+' '+a+' to '+b+' days'}).replace(/3\s?[–-]\s?5 days/g,en).replace(/(من )?[3٣]\s?(إلى|[–-])\s?[5٥] أيام/g,(m,w)=>(w?'خلال ':'')+ar());
function node(n){
  if(n.nodeType===3){const p=n.parentNode;if(p&&/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName))return;const v=fix(n.data);if(v!==n.data)n.data=v}
  else if(n.nodeType===1){const w=document.createTreeWalker(n,4);let t;while((t=w.nextNode()))node(t)}
}
function start(){
  node(document.body);
  new MutationObserver(list=>list.forEach(m=>{if(m.type==='characterData')node(m.target);else m.addedNodes.forEach(node)})).observe(document.body,{childList:true,subtree:true,characterData:true});
}
window.dhETA={range};
fetch(API+'/rest/v1/site_settings?select=value&key=eq.shipping_zones',{headers:{apikey:KEY}}).then(r=>r.ok?r.json():[]).then(rows=>{
  try{const z=JSON.parse(rows[0].value);if(Array.isArray(z))zones=z}catch(e){return}
  if(!zones.length)return;
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  document.dispatchEvent(new Event('dh:eta'));
}).catch(()=>{});
})();

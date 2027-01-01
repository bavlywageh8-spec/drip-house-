/* DRIPHOUSE: text changes colour when the mouse touches a link or a button (computers only). */
(function(){
if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
document.head.insertAdjacentHTML('beforeend','<style>.dh-hv,.dh-hv *:not(s):not(svg *){color:#68f2d2!important;transition:color .2s}.dh-hv-l,.dh-hv-l *:not(s):not(svg *){color:#0a7a66!important;transition:color .2s}</style>');
const Q='a,button,summary,[role=button],[role=tab],.product h3,.fc2 .nm,.rc .rb>b';
const OWN='.product-add-cart,.ra button,.rb .ac,.product-quick-view'; /* these already animate their own colours */
let cur=null,tm=0;
function light(el){
  for(let n=el;n&&n.nodeType===1;n=n.parentElement){
    const m=getComputedStyle(n).backgroundColor.match(/[\d.]+/g);
    if(m&&(m[3]===undefined||Number(m[3])>.5))return (.299*m[0]+.587*m[1]+.114*m[2])>140;
  }
  return false;
}
const clear=()=>{clearTimeout(tm);if(cur)cur.classList.remove('dh-hv','dh-hv-l');cur=null};
const paint=el=>{const l=light(el);el.classList.toggle('dh-hv',!l);el.classList.toggle('dh-hv-l',l)};
document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse')return;
  const el=e.target.closest&&e.target.closest(Q);if(el===cur)return;clear();
  if(!el||el.matches(OWN)||el.disabled||!el.textContent.trim())return;
  cur=el;paint(el);tm=setTimeout(()=>paint(el),380); /* look again after the background animation */
});
document.documentElement.addEventListener('pointerleave',clear);
})();

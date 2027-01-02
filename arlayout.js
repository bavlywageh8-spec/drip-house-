/* DRIPHOUSE Arabic page: the same design as the English page. Only the words change. */
(function(){
const root=document.documentElement;
const WORDS={'Browse all categories':'تصفح كل الأقسام','CURATED DEVICES':'أجهزة مختارة','SMOOTHER EVERY DAY':'سلاسة كل يوم','Pod Systems':'أجهزة البود','POD SYSTEMS':'أجهزة البود','Liquids':'السوائل','E-Liquid':'السوائل','E-Liquids':'السوائل','Disposables':'أجهزة الاستخدام الواحد','Coils & Accessories':'الكويلات والإكسسوارات',
 'Pod resistance / cartridge':'مقاومة البود / الخرطوشة','Pod Resistance / Cartridge':'مقاومة البود / الخرطوشة','Resistance':'المقاومة','Cartridge':'الخرطوشة','Color':'اللون','Colour':'اللون','Flavor':'النكهة','Flavour':'النكهة','Nicotine':'النيكوتين','Size':'الحجم'};
document.head.insertAdjacentHTML('beforeend',`<style>
html[lang=ar] body{text-align:left}
html[lang=ar] :is(p,li,h1,h2,h3,h4,h5,small){unicode-bidi:plaintext}
:where(html[lang=ar] :is(p,li,h1,h2,h3,h4,h5,small)){text-align:-webkit-match-parent;text-align:match-parent}
html[lang=ar] #home.hero-wrap .hero-copy,html[lang=ar] #story .st-copy{direction:ltr!important;text-align:left!important}
</style>`);
const ar=()=>root.lang==='ar',changed=new Map();
function word(n){
  const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.nodeName))return;
  const k=n.data.trim();if(Object.prototype.hasOwnProperty.call(WORDS,k)){const v=n.data.replace(k,WORDS[k]);changed.set(n,[n.data,v]);n.data=v}
}
function walk(el){
  if(el.nodeType===3){if(ar())word(el);return}
  if(el.nodeType!==1)return;
  [el,...el.querySelectorAll('[dir=rtl]')].forEach(x=>{if(x.getAttribute('dir')==='rtl')x.setAttribute('dir','ltr')});
  if(ar()){const w=document.createTreeWalker(el,4);let t;while((t=w.nextNode()))word(t)}
}
new MutationObserver(list=>list.forEach(m=>{
  if(m.type==='characterData')walk(m.target);
  else if(m.type==='childList')m.addedNodes.forEach(walk);
  else if(m.attributeName==='dir'){if(m.target.getAttribute('dir')==='rtl')m.target.setAttribute('dir','ltr')}
  else if(m.target===root){                                  /* language switched */
    if(ar()){if(document.body)walk(document.body)}
    else{changed.forEach(([en,v],n)=>{if(n.data===v)n.data=en});changed.clear()}
  }
})).observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['dir','lang']});
walk(root);
})();

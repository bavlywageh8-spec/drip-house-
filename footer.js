/* DRIPHOUSE: the same footer, 18+ warning and FAQs on every customer page. */
(function(){
const I={
 p:['Vape smarter. Live better.','دخّن بذكاء. عيش أحسن.'],
 ql:['Quick Links','روابط سريعة'],home:['Home','الرئيسية'],cats:['Categories','الأقسام'],shop:['Shop','المتجر'],story:['Our story','قصتنا'],
 care:['Customer Care','خدمة العملاء'],del:['Delivery information','معلومات التوصيل'],sup:['Order support','دعم الطلبات'],con:['Contact','تواصل معنا'],faq:['FAQs','الأسئلة الشائعة'],
 stay:['Stay Updated','تابع جديدنا'],news:['Subscribe for new arrivals, exclusive offers and updates.','اشترك ليصلك الجديد والعروض الحصرية.'],mail:['Your email address','بريدك الإلكتروني'],
 ok:['Thank you for subscribing!','شكراً لاشتراكك!'],dup:['This email is already subscribed.','هذا البريد مشترك بالفعل.'],err:['Could not subscribe. Please try again.','تعذّر الاشتراك. حاول مرة أخرى.'],
 rights:['All rights reserved.','جميع الحقوق محفوظة.'],by:['Designed by','تصميم'],
 age:['This website and its age-restricted products are for adults 18 years and older only.','هذا الموقع ومنتجاته المقيدة بالعمر مخصصة للبالغين من عمر 18 عاماً فأكثر فقط.'],
 terms:['Terms and conditions','الشروط والأحكام'],priv:['Privacy policy','سياسة الخصوصية'],close:['Close','إغلاق'],
 wt:['NOT FOR SALE TO MINORS (18+)','ممنوع البيع لمن هم أقل من 18 عاماً (+18)'],
 w1:['Products sold on this website may contain nicotine, an addictive substance. For adults 18+ only (legal smoking age in Egypt). We do not sell or deliver to anyone under 18, and age verification may be required upon delivery.','المنتجات المعروضة على هذا الموقع قد تحتوي على النيكوتين، وهو مادة تسبب الإدمان. للبالغين من عمر 18 عاماً فأكثر فقط (السن القانوني للتدخين في مصر). لا نبيع ولا نوصّل لمن هم أقل من 18 عاماً، وقد يُطلب إثبات السن عند الاستلام.'],
 hw:['Health Warning:','تحذير صحي:'],
 w2:['Not for use by pregnant or breastfeeding women, or individuals with medical conditions without consulting a doctor. By purchasing, you confirm that you use these products at your own responsibility.','لا يُستخدم من قِبل الحوامل أو المرضعات، أو أصحاب الحالات المرضية دون استشارة الطبيب. بإتمامك الشراء فإنك تقر بأن استخدامك لهذه المنتجات على مسؤوليتك الشخصية.']
};
const FAQ=[
 [['Who can buy from Driphouse?','من يمكنه الشراء من Driphouse؟'],['Adults aged 18 or older only. Age verification may be required upon delivery.','البالغون من عمر 18 عاماً فأكثر فقط. وقد يُطلب إثبات السن عند الاستلام.']],
 [['Where do you deliver?','أين يتم التوصيل؟'],['Inside Egypt only: Alexandria and all governorates.','داخل مصر فقط: الإسكندرية وجميع المحافظات.']],
 [['How long does delivery take?','كم يستغرق التوصيل؟'],['From 3 to 5 days.','من 3 إلى 5 أيام.']],
 [['How can I pay?','ما طرق الدفع؟'],['Cash on delivery, or InstaPay (contact us for the details).','الدفع عند الاستلام، أو إنستاباي (تواصل معنا للتفاصيل).']],
 [['How much is delivery?','كم تكلفة التوصيل؟'],['The delivery fee is added at checkout, where you can also use a promo code.','تُضاف رسوم التوصيل عند إتمام الطلب، ويمكنك هناك استخدام كود الخصم.']],
 [['What happens after I order?','ماذا يحدث بعد الطلب؟'],['Our team confirms your address and phone number before dispatch.','يؤكد فريقنا عنوانك ورقم هاتفك قبل الشحن.']],
 [['How can I contact you?','كيف أتواصل معكم؟'],['Use the live support chat on the main page, or our WhatsApp channel.','استخدم محادثة الدعم في الصفحة الرئيسية، أو قناة واتساب.']]
];
const LG={terms_intro:['Please use the store responsibly and review product details before ordering.','يرجى استخدام المتجر بمسؤولية ومراجعة تفاصيل المنتج قبل الطلب.'],terms_1:['This store and its age-restricted products are intended only for adults aged 18 or older.','هذا المتجر ومنتجاته المقيدة بالعمر مخصصة للبالغين من عمر 18 عاماً فأكثر فقط.'],terms_2:['Orders are subject to availability, delivery confirmation and the payment method selected at checkout.','تخضع الطلبات للتوفر وتأكيد التوصيل وطريقة الدفع التي تختارها عند إتمام الطلب.'],terms_3:['Reviews must be based on your genuine experience, respectful, and may be moderated before publication.','يجب أن تستند المراجعات إلى تجربتك الحقيقية وأن تكون محترمة، وقد تخضع للمراجعة قبل النشر.'],privacy_intro:['We use the details you provide to manage accounts, orders, support and reviews.','نستخدم البيانات التي تقدمها لإدارة الحسابات والطلبات والدعم والمراجعات.'],privacy_1:['Account, delivery and contact details are used to process and support your orders.','تُستخدم بيانات الحساب والتوصيل والتواصل لمعالجة طلباتك ودعمها.'],privacy_2:['Reviews are stored for moderation. Approved reviews, including the display name you choose (or Anonymous), may appear on the store.','تُحفظ المراجعات لمراجعتها. وقد تظهر المراجعات الموافق عليها، مع الاسم الذي تختاره أو باسم مجهول، على المتجر.'],privacy_3:['For questions or requests about your personal information, contact the store.','للاستفسارات أو الطلبات المتعلقة ببياناتك الشخصية، يرجى التواصل مع المتجر.']};
const ar=()=>localStorage.getItem('dh_lang')==='ar';
const t=k=>I[k][ar()?1:0];
const CSS=`#dhfoot{border-top:1px solid #65f2d022;background:linear-gradient(120deg,#030d0c,#071312 55%,#04100f);padding:48px 0 96px;margin-top:56px;color:#f4fbf9;font:13px/1.6 "DM Sans",Cairo,sans-serif;text-align:start;width:100%;box-sizing:border-box;clear:both}
#dhfoot *{box-sizing:border-box}#dhfoot .w{max-width:1180px;margin:0 auto;padding:0 20px}
#dhfoot .g{display:grid;grid-template-columns:1.25fr .8fr .95fr 1.2fr;gap:36px;align-items:start}
#dhfoot .logo{font:700 34px/1 "Space Grotesk",sans-serif;letter-spacing:-2px;color:#f4fbf9;text-decoration:none;direction:ltr;display:inline-block}#dhfoot .logo span{color:#68f2d2}
#dhfoot p{color:#a8bab7;margin:14px 0 0}#dhfoot h4{margin:4px 0 14px;font-size:13px;color:#fff}
#dhfoot .l a,#dhfoot .l button{display:block;background:none;border:0;padding:0;color:#8fa5a1;font:12px/2.3 "DM Sans",Cairo,sans-serif;text-decoration:none;cursor:pointer;text-align:start}#dhfoot .l a:hover,#dhfoot .l button:hover{color:#68f2d2}
#dhfoot .so{display:flex;gap:10px;margin-top:16px}#dhfoot .so a{display:grid;place-items:center;width:36px;height:36px;border:1px solid #ffffff24;border-radius:50%;background:#050707;color:#fff}
#dhfoot .so svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
#dhfoot form{display:flex;margin-top:14px;border:1px solid #ffffff24;border-radius:10px;overflow:hidden}#dhfoot input{flex:1;min-width:0;height:46px;background:#050a0a;border:0;color:#fff;padding:0 12px;font:16px "DM Sans",Cairo}
#dhfoot form button{width:48px;border:0;background:#68f2d2;color:#02221b;font-size:18px;cursor:pointer}
#dhfoot .cp{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:36px;padding-top:18px;border-top:1px solid #65f2d01b;color:#8fa5a1;font-size:12px}
#dhfoot .lg{text-align:center;color:#8fa5a1;font-size:11px}#dhfoot .cp{display:grid;grid-template-columns:1fr auto 1fr;align-items:center}#dhfoot .cp b{justify-self:end}#dhfoot .lk{display:flex;gap:22px;justify-content:center}@media(max-width:700px){#dhfoot .cp{grid-template-columns:1fr;justify-items:center;text-align:center}#dhfoot .cp b{justify-self:center}}#dhfoot .lk button{background:none;border:0;cursor:pointer;min-height:40px;margin:0;padding:0;color:#8fa5a1;font:12px "DM Sans",Cairo,sans-serif;text-decoration:underline}#dhfoot .lg p{margin-top:4px}
@media(max-width:900px){#dhfoot .g{grid-template-columns:1fr 1fr;gap:26px}#dhfoot .br,#dhfoot .nl{grid-column:1/-1}}
.dh-warn{margin:30px auto 0;padding:24px 18px;max-width:920px;width:calc(100% - 30px);text-align:center;background:#050808;border:1px solid #ffffff12;border-radius:14px;color:#c4d2cf;font:13px/1.75 "DM Sans",Cairo,sans-serif;box-sizing:border-box}
.dh-warn h4{margin:0 0 16px!important;font:800 18px/1.4 "Space Grotesk",Cairo,sans-serif!important;color:#fff!important;text-transform:uppercase}
.dh-warn h4:after{content:"";display:block;width:64px;height:3px;background:#e5383b;margin:10px auto 0;border-radius:2px}
.dh-warn p{margin:10px 0 0!important;max-width:none!important;color:#c4d2cf!important;font-size:13px!important}.dh-warn b{color:#fff}
#dhfaq{position:fixed;inset:0;z-index:10000;background:#000c;display:grid;place-items:center;padding:14px;color:#f4fbf9;font:14px/1.6 "DM Sans",Cairo,sans-serif}#dhfaq[hidden]{display:none}
#dhfaq .c{width:min(620px,100%);max-height:88vh;max-height:88dvh;overflow:auto;background:#07100f;border:1px solid #1b2f2d;border-radius:18px;padding:20px}
#dhfaq header{all:unset;display:flex;justify-content:space-between;align-items:center;gap:10px}#dhfaq h3{margin:0;font:700 22px "Space Grotesk",Cairo}#dhfaq .x{width:44px;height:44px;border:0;background:none;color:#fff;font-size:28px;cursor:pointer}
#dhfaq details{border-top:1px solid #1b2f2d;padding:4px 0}#dhfaq summary{cursor:pointer;font-weight:600;padding:12px 0}#dhfaq details p{margin:0 0 14px;color:#a8bab7}#dhfaq .c>p,#dhfaq li{color:#a8bab7}#dhfaq ul{padding-inline-start:20px}#dhfaq li{margin:0 0 10px}`;
document.head.insertAdjacentHTML('beforeend','<style>'+CSS+'</style>');

let modal;
function openBox(title,inner){
  if(!modal){modal=document.createElement('div');modal.id='dhfaq';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');document.body.appendChild(modal);
    modal.addEventListener('click',e=>{if(e.target===modal||e.target.closest('.x'))modal.hidden=true});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')modal.hidden=true})}
  modal.dir=ar()?'rtl':'ltr';
  modal.innerHTML=`<div class="c"><header><h3>${title}</h3><button type="button" class="x" aria-label="${t('close')}">×</button></header>${inner}</div>`;
  modal.hidden=false;
}
function openFaq(){const n=ar()?1:0;openBox(t('faq'),`${FAQ.map(([q,a])=>`<details><summary>${q[n]}</summary><p>${a[n]}</p></details>`).join('')}`)}
function openLegal(k){const n=ar()?1:0;openBox(t(k==='terms'?'terms':'priv'),`<p>${LG[k+'_intro'][n]}</p><ul>${[1,2,3].map(i=>`<li>${LG[k+'_'+i][n]}</li>`).join('')}</ul>`)}
document.addEventListener('click',e=>{const f=e.target.closest('[data-faq]'),l=e.target.closest('[data-legal]');if(f){e.preventDefault();openFaq()}else if(l){e.preventDefault();openLegal(l.dataset.legal)}});

const warn=document.createElement('div');warn.className='dh-warn';
const main=document.querySelector('footer#contact');
let foot;
if(main){ /* main page already has its footer: add FAQs under Contact and the warning under it */
  const c=main.querySelector('[data-act="contact"]');
  if(c)c.insertAdjacentHTML('afterend','<button type="button" class="fl" data-faq></button>');
  main.appendChild(warn);
}else{
  foot=document.createElement('div');foot.id='dhfoot';foot.setAttribute('role','contentinfo');document.body.appendChild(foot);
}
function footHTML(){
  const go=(a,k)=>`<a href="index.html#do-${a}">${t(k)}</a>`;
  return `<div class="w"><div class="g">
<div class="br"><a class="logo" href="index.html">DRIP<span>HOUSE</span></a><p>${t('p')}</p><div class="so">
<a href="https://www.facebook.com/profile.php?id=61584038002995" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none;width:18px;height:18px"><path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z"/></svg></a>
<a href="https://www.instagram.com/drip_house1111" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none;width:18px;height:18px"><path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077"/></svg></a>
<a href="https://www.whatsapp.com/channel/0029Vb8ZC8B2ER6pWHyNdV3s" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:currentColor;stroke:none;width:18px;height:18px"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></a></div></div>
<div class="l"><h4>${t('ql')}</h4><a href="index.html">${t('home')}</a>${go('categories','cats')}${go('shop','shop')}${go('story','story')}</div>
<div class="l"><h4>${t('care')}</h4>${go('delivery','del')}${go('support','sup')}${go('contact','con')}<button type="button" data-faq>${t('faq')}</button></div>
<div class="nl"><h4>${t('stay')}</h4><p>${t('news')}</p><form><input type="email" required maxlength="120" placeholder="${t('mail')}" aria-label="${t('mail')}"><button type="submit">→</button></form><p class="st" aria-live="polite"></p></div></div>
<div class="cp"><span>© ${new Date().getFullYear()} DRIPHOUSE. ${t('rights')}</span><div class="lk"><button type="button" data-legal="terms">${t('terms')}</button><button type="button" data-legal="privacy">${t('priv')}</button></div><b>${t('by')} Bavly Wageh</b></div>
<div class="lg"><p>${t('age')}</p></div></div>`;
}
let last;
function render(){
  const l=ar()?'ar':'en';if(l===last)return;last=l;
  warn.dir=ar()?'rtl':'ltr';
  warn.innerHTML=`<h4>${t('wt')}</h4><p>${t('w1')}</p><p><b>${t('hw')}</b> ${t('w2')}</p>`;
  if(foot){foot.dir=ar()?'rtl':'ltr';foot.innerHTML=footHTML();foot.querySelector('.w').appendChild(warn);
    foot.querySelector('form').onsubmit=async e=>{e.preventDefault();const f=e.target,st=foot.querySelector('.st'),email=f.querySelector('input').value.trim();
      try{const c=window.supabase.createClient('https://lmjiujxxzgctlstfbupg.supabase.co','sb_publishable_wDrf2l81_YbJRa7YYLIzZA_-yvIuOVw',{auth:{persistSession:false,autoRefreshToken:false,storageKey:'dh-news'}});
        const {error}=await c.from('newsletter_subscribers').insert({email});if(error){st.textContent=t(error.code==='23505'?'dup':'err');return}f.reset();st.textContent=t('ok')}catch(x){st.textContent=t('err')}};
  }else{const b=main.querySelector('[data-faq]');if(b)b.textContent=t('faq')}
}
render();
new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});
document.addEventListener('click',()=>setTimeout(render,50));
})();

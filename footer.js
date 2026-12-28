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
<a href="https://www.facebook.com/profile.php?id=61584038002995" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><svg viewBox="0 0 24 24"><path d="M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h3l.5-4H13V7.5c0-.6.4-1 1-1h1z"/></svg></a>
<a href="https://www.instagram.com/drip_house1111" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></svg></a>
<a href="https://www.whatsapp.com/channel/0029Vb8ZC8B2ER6pWHyNdV3s" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"><svg viewBox="0 0 24 24"><path d="M20.5 11.6a8.4 8.4 0 0 1-12.4 7.3L3 20l1.2-4.9a8.4 8.4 0 1 1 16.3-3.5Z"/></svg></a></div></div>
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

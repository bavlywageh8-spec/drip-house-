/* DRIPHOUSE account page: addresses, legal cards, notification layout, devices. Uses the page's own helpers. */
const GOV_XY={Alexandria:[31.20,29.92],Aswan:[24.09,32.90],Asyut:[27.18,31.18],Beheira:[31.04,30.47],'Beni Suef':[29.07,31.10],Cairo:[30.05,31.25],Dakahlia:[31.04,31.38],Damietta:[31.42,31.81],Faiyum:[29.31,30.84],Gharbia:[30.79,31.00],Giza:[30.01,31.19],Ismailia:[30.60,32.27],'Kafr El Sheikh':[31.11,30.94],Luxor:[25.69,32.64],Matrouh:[31.35,27.25],Minya:[28.10,30.75],Monufia:[30.55,31.01],'New Valley':[25.45,30.55],'North Sinai':[31.13,33.80],'Port Said':[31.26,32.30],Qalyubia:[30.46,31.18],Qena:[26.16,32.72],'Red Sea':[27.26,33.81],Sharqia:[30.59,31.50],Sohag:[26.56,31.69],'South Sinai':[28.24,33.62],Suez:[29.97,32.55]};
let addrAt=-1,addrGeo=null,notifTab='all';
const addrBook=()=>{const m=user.user_metadata||{};let b=(Array.isArray(m.addresses)?m.addresses:[]).filter(x=>x&&typeof x==='object').map(x=>Object.assign({},x));
  if(!b.length&&m.address&&m.address.street)b=[Object.assign({name:m.full_name,phone:m.phone,def:true},m.address)];
  if(b.length&&!b.some(x=>x.def))b[0].def=true;return b};
const AF=['label','first_name','last_name','phone','governorate','city','street','floor','unit','landmark'],AID={label:'alabel',first_name:'afirst',last_name:'alast',phone:'aphone',governorate:'gov',city:'city',street:'street',floor:'floor',unit:'aunit',landmark:'aland'};
function addrFill(i){
  addrAt=i;addrGeo=null;const b=addrBook(),a=i>=0?b[i]:{},m=user.user_metadata||{},n=String(a.name||(i<0?m.full_name:'')||'').split(/\s+/);
  const v=Object.assign({},a,{first_name:a.first_name||n[0]||'',last_name:a.last_name||n.slice(1).join(' '),phone:a.phone||''});
  v.floor=floorClean(v.floor);AF.forEach(k=>{if(k!=='city'){$('#'+AID[k]).value=v[k]||''}});$('#city').value=v.city||'';
  $('#adef').checked=i<0?!b.length:!!a.def;
  $('#aform h2').textContent=i<0?L('Add New Address','إضافة عنوان جديد'):L('Edit Address','تعديل العنوان');
}
function addrList(){
  const b=addrBook();
  $('#alist2').innerHTML=b.map((x,i)=>`<div class="acard"><div class="ah"><span class="tagp">${esc(x.label||L('Address','عنوان')+' '+(i+1))}${x.def?' ('+L('Default','الأساسي')+')':''}</span><span><button type="button" data-aedit="${i}">${ic('pen')}${L('Edit','تعديل')}</button><button type="button" data-adel="${i}">${ic('trash')}${L('Delete','حذف')}</button></span></div><b>${esc(x.name||'')}</b><small dir="ltr">${esc(x.phone||'')}</small><small>${esc([x.street,x.unit,x.floor&&(L('Floor','الدور')+' '+x.floor),x.city,x.governorate].filter(Boolean).join(', '))}</small></div>`).join('')+
  `<button type="button" class="aadd" id="anew"><i>+</i><span><b>${L('Add New Address','إضافة عنوان جديد')}</b><small>${L('Add another shipping address','أضف عنوان شحن آخر')}</small></span></button>`;
}
async function addrStore(b,msg){
  const d=b.find(x=>x.def)||null;
  return update({data:{addresses:b,address:d?{governorate:d.governorate,city:d.city,street:d.street,floor:d.floor}:null}},msg);
}
async function addrSave(){
  const a={};AF.forEach(k=>a[k]=$('#'+AID[k]).value.trim());a.name=(a.first_name+' '+a.last_name).trim();
  const digits=a.phone.replace(/[\s()-]/g,'').replace(/^\+20/,'0');
  if(a.name.length<3)return say(L('Enter your first and last name.','اكتب اسمك الأول والأخير.'));
  if(!/^01[0125]\d{8}$/.test(digits))return say(L('Enter a valid Egyptian mobile number.','اكتب رقم موبايل مصري صحيح.'));
  if(!a.governorate||a.city.length<2)return say(L('Choose the governorate and area.','اختار المحافظة والمنطقة.'));
  if(a.street.length<5)return say(L('Enter the street name and number.','اكتب اسم ورقم الشارع.'));
  if(!floorOk(a.floor))return say(L('Enter the floor number (0 to 22).','اكتب رقم الدور (من 0 إلى 22).'));
  a.phone=digits;if(addrGeo)Object.assign(a,addrGeo);const b=addrBook();let i=addrAt;
  if(i<0){b.push(a);i=b.length-1}else b[i]=Object.assign({},b[i],a);
  if($('#adef').checked||!b.some(x=>x.def))b.forEach((x,n)=>x.def=n===i);else b[i].def=!!b[i].def;
  if(await addrStore(b)){addrFill(i);addrList()}
}
/* floor: a typed number, 0 to 22 */
const floorClean=x=>{let v=String(x??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'').slice(0,2);while(Number(v)>22)v=v.slice(0,-1);return v};
const floorOk=x=>/^\d{1,2}$/.test(String(x||''))&&Number(x)<=22;
document.addEventListener('input',e=>{if(e.target.id==='floor'){const v=floorClean(e.target.value);if(v!==e.target.value)e.target.value=v}});
const phoneUI=()=>/iPhone|iPad|Android/i.test(navigator.userAgent);
const plain=x=>String(x||'').toLowerCase().replace(/governorate|محافظة|\b(el|al)[ -]/g,'').replace(/[^a-z\u0621-\u064a]/g,'');
function areaFor(g,names){
  const list=((window.DH_AREAS||{})[g]||'').split(',').filter(Boolean).map(x=>x.split('|'));
  for(const n of names){const k=plain(n);if(!k)continue;const hit=list.find(x=>plain(x[0])===k||plain(x[1])===k);if(hit)return hit[0]}
  for(const n of names){const k=plain(n);if(k.length<4)continue;const hit=list.find(x=>x.some(y=>{const z=plain(y);return z.length>=4&&(k.includes(z)||z.includes(k))}));if(hit)return hit[0]}
  return names.find(Boolean)||'';
}
/* asks the phone/browser for the real location, then turns it into an address (OpenStreetMap).
   The first good answer is kept: pressing again writes the same address, it does not jump around. */
const GOV_ISO={ALX:'Alexandria',ASN:'Aswan',AST:'Asyut',BA:'Red Sea',BH:'Beheira',BNS:'Beni Suef',C:'Cairo',DK:'Dakahlia',DT:'Damietta',FYM:'Faiyum',GH:'Gharbia',GZ:'Giza',IS:'Ismailia',JS:'South Sinai',KB:'Qalyubia',KFS:'Kafr El Sheikh',KN:'Qena',LX:'Luxor',MN:'Minya',MNF:'Monufia',MT:'Matrouh',PTS:'Port Said',SHG:'Sohag',SHR:'Sharqia',SIN:'North Sinai',SUZ:'Suez',WAD:'New Valley'};
let found=null,finding=false;
function bestPosition(){return new Promise((ok,no)=>{let best=null,id,tm;
  const end=()=>{clearTimeout(tm);navigator.geolocation.clearWatch(id);best?ok(best):no({code:3})};
  id=navigator.geolocation.watchPosition(p=>{if(!best||p.coords.accuracy<best.coords.accuracy)best=p;if(p.coords.accuracy<=30)end()},err=>{if(best)return end();clearTimeout(tm);navigator.geolocation.clearWatch(id);no(err)},{enableHighAccuracy:true,maximumAge:0,timeout:15000});
  tm=setTimeout(end,7000)})}
function addrWrite(){
  const f=found;$('#gov').value=f.g;$('#city').value=f.area;
  if(f.street)$('#street').value=f.street;
  if(f.unit)$('#aunit').value=f.unit;
  addrGeo={lat:f.lat,lng:f.lng};
  const msg=f.street?L('Address filled from your location. Check it and add your floor number.','تم كتابة العنوان من موقعك. راجعه وزوّد رقم الدور.'):L('Location found. Please check the area and type your street and floor.','تم تحديد الموقع. راجع المنطقة واكتب الشارع ورقم الدور.');
  say(f.rough?L('Your device gave an approximate location. Please check the area and street.','جهازك إدّى موقع تقريبي. راجع المنطقة والشارع.'):msg);
}
async function addrDetect(){
  if(found)return addrWrite();
  if(finding)return;
  if(!navigator.geolocation)return say(L('This browser cannot find your location.','المتصفح ده مش بيحدد الموقع.'));
  finding=true;say(L('Please allow location so we can fill your address…','اسمح بالموقع عشان نكتب عنوانك…'));
  try{
    const p=await bestPosition(),{latitude:la,longitude:lo,accuracy}=p.coords;
    if(la<21.5||la>31.9||lo<24.5||lo>37)return say(L('You seem to be outside Egypt. Enter the address by hand.','الظاهر إنك برا مصر. اكتب العنوان بنفسك.'));
    say(L('Reading your address…','بنقرا عنوانك…'));
    let a={},ok=false;
    try{const r=await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language='+L('en','ar')+'&lat='+la+'&lon='+lo,{referrerPolicy:'origin'});if(r.ok){a=(await r.json()).address||{};ok=true}}catch(e){}
    const govs=Object.keys(GOV_XY),dist=g=>Math.hypot(GOV_XY[g][0]-la,(GOV_XY[g][1]-lo)*.87),st=plain(a.state||a.province||'');
    const g=GOV_ISO[String(a['ISO3166-2-lvl4']||'').replace('EG-','')]||govs.find(x=>plain(x)===st)||govs.sort((x,y)=>dist(x)-dist(y))[0];
    const res={g,area:areaFor(g,[a.suburb,a.neighbourhood,a.quarter,a.city_district,a.village,a.town,a.city,a.county,a.residential,a.hamlet]),
      street:[a.house_number,a.road||a.pedestrian].filter(Boolean).join(' '),unit:a.building||a.house_number||'',lat:+la.toFixed(6),lng:+lo.toFixed(6),rough:accuracy>500};
    found=res;addrWrite();if(!ok)found=null;
  }catch(err){
    say(phoneUI()?L('Location is off. Turn on Location for your browser in the phone settings, then try again.','الموقع مقفول. شغّل الموقع للمتصفح من إعدادات الموبايل وجرب تاني.'):L('Location was not allowed. Enter the address by hand.','الموقع مش مسموح. اكتب العنوان بنفسك.'));
  }finally{finding=false}
}
function addrLabels(){
  const l={tAddrSub:['Manage your delivery addresses or add a new one','إدارة عناوين التوصيل أو إضافة عنوان'],h_saved:['Saved Addresses','العناوين المحفوظة'],h_gps:['Use Current Location','استخدم موقعك الحالي'],s_gps:['Writes your address from your real location','بيكتب عنوانك من موقعك الحالي'],h_or:['OR ENTER MANUALLY','أو اكتب العنوان'],
  l_alabel:['Address label','اسم العنوان'],l_afirst:['First name','الاسم الأول'],l_alast:['Last name','اسم العائلة'],l_aphone:['Phone','الهاتف'],l_country:['Country','الدولة'],l_agov:['City / Governorate','المحافظة'],l_acity:['District / Area','الحي / المنطقة'],l_astreet:['Street name and number','اسم ورقم الشارع'],l_floor:['Floor number (0–22)','رقم الدور (0–22)'],l_aunit:['Building and apartment','المبنى والشقة'],l_aland:['Nearest landmark (optional)','أقرب علامة (اختياري)'],l_adef:['Set as default address','اجعله العنوان الأساسي'],saveAddr:['Save Address','حفظ العنوان'],aCancel:['Cancel','إلغاء']};
  for(const k in l)$('#'+k).textContent=L(...l[k]);
  $('#alabel').placeholder=L('Home, Work…','البيت، الشغل…');$('#acountry').value=L('Egypt','مصر');
}
/* ---------- legal ---------- */
function legalDocs(){
  const ul=a=>`<ul class="pol">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
  return [['doc',L('Terms & Conditions','الشروط والأحكام'),L('Store rules, age limit and responsible use.','قواعد المتجر والسن والاستخدام المسؤول.'),`<p>${t('terms_intro')}</p>`+ul([t('terms_1'),t('terms_2'),t('terms_3')])],
  ['truck',L('Shipping & Delivery Policy','سياسة الشحن والتوصيل'),L('Delivery areas, timing and address checks.','مناطق التوصيل والمدة ومراجعة العنوان.'),ul([1,2,3,4,5,6].map(i=>t('sh'+i)))],
  ['shield',L('Privacy Policy','سياسة الخصوصية'),L('How your information is used.','إزاي بنستخدم بياناتك.'),`<p>${t('privacy_intro')}</p>`+ul([t('privacy_1'),t('privacy_2'),t('privacy_3'),L('If you use your location for an address, the coordinates are sent to OpenStreetMap to read the street name, and saved with that address.','لو استخدمت موقعك في العنوان، الإحداثيات بتتبعت لـ OpenStreetMap عشان نعرف اسم الشارع، وبتتحفظ مع العنوان.')])],
  ['tag',L('Return & Refund Policy','الإرجاع والاسترداد'),L('Cancelling an order and asking about returns.','إلغاء الطلب والسؤال عن الإرجاع.'),ul([L('You can cancel an order yourself within 24 hours, before it is shipped.','تقدر تلغي الطلب بنفسك خلال 24 ساعة وقبل الشحن.'),L('For a return, exchange or refund, contact our support team before you send anything back.','للإرجاع أو الاستبدال أو الاسترداد تواصل مع الدعم قبل ما ترجع أي حاجة.')])]];
}
function legalDraw(){
  $('#legalBox').innerHTML=`<p class="psub">${L('Review terms, shipping rules, privacy policy and guidelines','راجع الشروط والشحن والخصوصية')}</p>`+legalDocs().map((d,i)=>`<button type="button" class="lcard" data-lg="${i}"><span class="nic">${ic(d[0])}</span><span class="tx"><b>${d[1]}</b><small>${d[2]}</small></span><span class="rd">${L('Read','اقرأ')}</span>${ic('chev')}</button>`).join('')+
  `<p class="lfoot">${L('Need help understanding our policies?','محتاج مساعدة في السياسات؟')} <a href="index.html#contact">${L('Contact Customer Support','تواصل مع الدعم')}</a></p>`;
}
/* ---------- devices ---------- */
/* the real device that has this page open: kind (phone / tablet / computer), name and browser */
function deviceInfo(model){
  const u=navigator.userAgent,ipad=/iPad/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1);
  const [n,i]=ipad?['iPad','tablet']:/iPhone/.test(u)?['iPhone','mobile']:/Android/.test(u)?[model||L('Android phone','موبايل أندرويد'),/Mobile/.test(u)?'mobile':'tablet']:/Macintosh/.test(u)?[L('Mac computer','كمبيوتر ماك'),'laptop']:/Windows/.test(u)?[L('Windows computer','كمبيوتر ويندوز'),'laptop']:/CrOS/.test(u)?['Chromebook','laptop']:/Linux/.test(u)?[L('Linux computer','كمبيوتر لينكس'),'laptop']:[L('This device','هذا الجهاز'),'laptop'];
  const br=/Edg/.test(u)?'Edge':/SamsungBrowser/.test(u)?'Samsung Internet':/OPR|Opera/.test(u)?'Opera':/Firefox|FxiOS/.test(u)?'Firefox':/Instagram/.test(u)?'Instagram':/FBAN|FBAV/.test(u)?'Facebook':/Chrome|CriOS/.test(u)?'Chrome':/Safari/.test(u)?'Safari':'';
  return {n,i,br};
}
let devModel='';
try{navigator.userAgentData&&navigator.userAgentData.getHighEntropyValues(['model']).then(x=>{devModel=String(x.model||'').replace(/^K$/,'');if(devModel&&user)deviceDraw()},()=>{})}catch(e){}
function deviceDraw(){
  const {n,i,br}=deviceInfo(devModel);
  $('#devBox').innerHTML=`<h2>${L('Manage devices','إدارة الأجهزة')}</h2><p class="hint">${L('This device','هذا الجهاز')}</p><div class="dev"><span class="nic">${ic(i)}</span><span class="tx"><b>${esc(n)}${br?' · '+br:''}</b><small>${L('Active now','نشط الآن')}</small></span><button type="button" class="btn ghost sm" data-act="logout">${L('Sign out','تسجيل الخروج')}</button></div><button type="button" class="dred" id="outOthers">${L('Sign out of all other devices','تسجيل الخروج من كل الأجهزة التانية')}</button>`;
  $('#delBox').innerHTML=`<a class="dev" href="index.html#contact" style="margin:0"><span class="nic red">${ic('trash')}</span><span class="tx"><b>${L('Account deletion','حذف الحساب')}</b><small>${L('Ask our support team to delete your account','اطلب من الدعم حذف حسابك')}</small></span>${ic('chev')}</a>`;
}
/* ---------- notifications ---------- */
/* a code shows as a highlighted card only the first time; after that it is a normal message in Recent Activity */
const freshNotes=new Set();
function notifLayout(){
  const l=notifList(),show=k=>notifTab==='all'||notifTab===k;
  l.forEach(n=>{if(n.un)freshNotes.add(n.html)});
  const card=n=>n.k==='promo'&&freshNotes.has(n.html);
  const promos=l.filter(n=>card(n)&&show('promo')).map(n=>`<div class="nc promo un">${n.html}</div>`).join('');
  const rows=l.filter(n=>!card(n)&&show(n.k)).map(n=>`<div class="nc row${freshNotes.has(n.html)?' un':''}">${n.html}</div>`).join('');
  $$('#ntabs button').forEach(b=>b.classList.toggle('on',b.dataset.nt===notifTab));
  $('#notifs').innerHTML=(promos||rows)?promos+(rows?`<div class="recent"><span>${L('Recent Activity','آخر النشاط')}</span></div>${rows}`:''):`<div class="empty">${ic('bell')}<p>${L('No notifications yet. New promo codes and order updates will appear here.','لا توجد إشعارات بعد. هتلاقي هنا أكواد الخصم الجديدة وتحديثات طلباتك.')}</p></div>`;
}
document.addEventListener('click',async e=>{
  if(!user)return;const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.nt){notifTab=d.nt;drawNotifs()}
  else if(d.aedit){addrFill(+d.aedit);$('#aform').scrollIntoView({behavior:'smooth'})}
  else if(d.adel){if(!confirm(L('Delete this address?','تمسح العنوان ده؟')))return;const a=addrBook(),was=a.splice(+d.adel,1)[0];if(was.def&&a[0])a[0].def=true;if(await addrStore(a)){addrFill(a.length?Math.max(0,a.findIndex(x=>x.def)):-1);addrList()}}
  else if(b.id==='anew'){addrFill(-1);$('#aform').scrollIntoView({behavior:'smooth'});addrDetect()}
  else if(b.id==='aCancel'){addrFill(Math.max(-1,addrBook().findIndex(x=>x.def)));say('')}
  else if(b.id==='gps')addrDetect();
  else if(d.lg){const x=legalDocs()[+d.lg];openModal(`<div class="mc"><div class="mtp"><b style="font:700 19px 'Space Grotesk',Cairo">${x[1]}</b><button class="sq" data-act="close" aria-label="Close">${ic('x')}</button></div><div class="mbd">${x[3]}</div></div>`)}
  else if(b.id==='outOthers'){b.disabled=true;const r=await db.auth.signOut({scope:'others'});b.disabled=false;say(r&&r.error?r.error.message:L('You are now signed out on all other devices.','تم تسجيل الخروج من كل الأجهزة التانية.'))}
});
/* password boxes stay empty until you tap them (stops the browser filling the old password) */
document.addEventListener('focusin',e=>{if(e.target.matches('input[type=password][readonly]'))e.target.removeAttribute('readonly')});

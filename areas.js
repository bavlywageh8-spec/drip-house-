/* City / area list: pick the governorate, then choose one of its areas from a scroll list ("Other" lets the customer type). */
(function(){
const D={
'Alexandria':'Montaza|المنتزه,Mandara|المندرة,Asafra|العصافرة,Miami|ميامي,Sidi Bishr|سيدي بشر,San Stefano|سان ستيفانو,Gleem|جليم,Roushdy|رشدي,Sidi Gaber|سيدي جابر,Smouha|سموحة,Sporting|سبورتنج,Ibrahimia|الإبراهيمية,Camp Caesar|كامب شيزار,Moharam Bek|محرم بك,Mansheya|المنشية,Raml Station|محطة الرمل,Anfoushi|الأنفوشي,Karmouz|كرموز,Labban|اللبان,Amreya|العامرية,Agami|العجمي,Dekheila|الدخيلة,Borg El Arab|برج العرب,Abu Qir|أبو قير,Victoria|فيكتوريا,Seyouf|السيوف',
'Cairo':'Nasr City|مدينة نصر,Heliopolis|مصر الجديدة,New Cairo|القاهرة الجديدة,Fifth Settlement|التجمع الخامس,Rehab City|الرحاب,Madinaty|مدينتي,Shorouk|الشروق,Badr City|مدينة بدر,Maadi|المعادي,Mokattam|المقطم,Zamalek|الزمالك,Garden City|جاردن سيتي,Downtown|وسط البلد,Abbassia|العباسية,Shubra|شبرا,Rod El Farag|روض الفرج,Ain Shams|عين شمس,Matareya|المطرية,El Marg|المرج,El Salam|السلام,Zeitoun|الزيتون,Hadayek El Kobba|حدائق القبة,Sayeda Zeinab|السيدة زينب,Old Cairo|مصر القديمة,Dar El Salam|دار السلام,Helwan|حلوان,15th of May City|مدينة 15 مايو',
'Giza':'Dokki|الدقي,Mohandessin|المهندسين,Agouza|العجوزة,Imbaba|إمبابة,Boulaq El Dakrour|بولاق الدكرور,Faisal|فيصل,Haram|الهرم,Omraneya|العمرانية,6th of October|6 أكتوبر,Sheikh Zayed|الشيخ زايد,Hadayek October|حدائق أكتوبر,Warraq|الوراق,Kerdasa|كرداسة,Badrasheen|البدرشين,Hawamdeya|الحوامدية,El Ayat|العياط,El Saff|الصف,Atfih|أطفيح,Ausim|أوسيم',
'Qalyubia':'Banha|بنها,Shubra El Kheima|شبرا الخيمة,Qalyub|قليوب,El Qanater|القناطر الخيرية,Khanka|الخانكة,Obour|العبور,Khosous|الخصوص,Shibin El Qanater|شبين القناطر,Toukh|طوخ,Kafr Shukr|كفر شكر,Qaha|قها',
'Dakahlia':'Mansoura|المنصورة,Talkha|طلخا,Mit Ghamr|ميت غمر,Aga|أجا,Sinbillawin|السنبلاوين,Dikirnis|دكرنس,Sherbin|شربين,Belqas|بلقاس,Manzala|المنزلة,Matareya|المطرية,Gamasa|جمصة',
'Sharqia':'Zagazig|الزقازيق,10th of Ramadan|العاشر من رمضان,Belbeis|بلبيس,Minya El Qamh|منيا القمح,Abu Hammad|أبو حماد,Abu Kabir|أبو كبير,Faqous|فاقوس,Hihya|ههيا,Kafr Saqr|كفر صقر,Salheya|الصالحية',
'Gharbia':'Tanta|طنطا,El Mahalla El Kubra|المحلة الكبرى,Kafr El Zayat|كفر الزيات,Zefta|زفتى,Samanoud|سمنود,Santa|السنطة,Basyoun|بسيون,Qutour|قطور',
'Monufia':'Shibin El Kom|شبين الكوم,Sadat City|مدينة السادات,Menouf|منوف,Ashmoun|أشمون,Quesna|قويسنا,Berket El Sabaa|بركة السبع,Tala|تلا,Bagour|الباجور,Shohada|الشهداء',
'Beheira':'Damanhour|دمنهور,Kafr El Dawwar|كفر الدوار,Rashid|رشيد,Edku|إدكو,Abu Hummus|أبو حمص,Itay El Barud|إيتاي البارود,Kom Hamada|كوم حمادة,Delengat|الدلنجات,Hosh Issa|حوش عيسى,Wadi El Natrun|وادي النطرون,Nubariya|النوبارية',
'Kafr El Sheikh':'Kafr El Sheikh|كفر الشيخ,Desouk|دسوق,Baltim|بلطيم,Fuwwah|فوه,Sidi Salem|سيدي سالم,Biyala|بيلا,Hamoul|الحامول,Metoubes|مطوبس,Qallin|قلين',
'Damietta':'Damietta|دمياط,New Damietta|دمياط الجديدة,Ras El Bar|رأس البر,Faraskur|فارسكور,Zarqa|الزرقا,Kafr Saad|كفر سعد',
'Port Said':'El Sharq|حي الشرق,El Arab|حي العرب,El Manakh|المناخ,El Dawahy|الضواحي,El Zohour|الزهور,Port Fouad|بور فؤاد',
'Ismailia':'Ismailia|الإسماعيلية,Fayed|فايد,El Qantara|القنطرة,Tell El Kebir|التل الكبير,Abu Suweir|أبو صوير,Kassassin|القصاصين',
'Suez':'Suez|السويس,Arbaeen|الأربعين,Ataka|عتاقة,Faisal|فيصل,Ganayen|الجناين',
'Faiyum':'Faiyum|الفيوم,Ibsheway|إبشواي,Itsa|إطسا,Senoures|سنورس,Tamiya|طامية,Youssef El Seddik|يوسف الصديق',
'Beni Suef':'Beni Suef|بني سويف,New Beni Suef|بني سويف الجديدة,El Wasta|الواسطى,Nasser|ناصر,Ihnasia|إهناسيا,Biba|ببا,El Fashn|الفشن,Sumusta|سمسطا',
'Minya':'Minya|المنيا,New Minya|المنيا الجديدة,Maghagha|مغاغة,Beni Mazar|بني مزار,Matai|مطاي,Samalut|سمالوط,Abu Qurqas|أبو قرقاص,Mallawi|ملوي,Deir Mawas|دير مواس',
'Asyut':'Asyut|أسيوط,New Asyut|أسيوط الجديدة,Dairut|ديروط,Manfalut|منفلوط,El Qusiya|القوصية,Abnub|أبنوب,Abu Tig|أبو تيج,Sahel Selim|ساحل سليم,El Badari|البداري',
'Sohag':'Sohag|سوهاج,New Sohag|سوهاج الجديدة,Akhmim|أخميم,Girga|جرجا,Tahta|طهطا,Tima|طما,El Maragha|المراغة,El Balyana|البلينا,El Monsha|المنشأة',
'Qena':'Qena|قنا,Nag Hammadi|نجع حمادي,Qus|قوص,Deshna|دشنا,Abu Tesht|أبو تشت,Farshut|فرشوط,Naqada|نقادة',
'Luxor':'Luxor|الأقصر,Karnak|الكرنك,New Tiba|طيبة الجديدة,Armant|أرمنت,Esna|إسنا,El Tod|الطود,El Qurna|القرنة',
'Aswan':'Aswan|أسوان,New Aswan|أسوان الجديدة,Kom Ombo|كوم أمبو,Edfu|إدفو,Daraw|دراو,Nasr El Nuba|نصر النوبة,Abu Simbel|أبو سمبل',
'Red Sea':'Hurghada|الغردقة,El Gouna|الجونة,Safaga|سفاجا,El Quseir|القصير,Marsa Alam|مرسى علم,Ras Gharib|رأس غارب',
'New Valley':'Kharga|الخارجة,Dakhla|الداخلة,Farafra|الفرافرة,Paris|باريس,Balat|بلاط',
'Matrouh':'Marsa Matrouh|مرسى مطروح,El Alamein|العلمين,Dabaa|الضبعة,Sidi Barrani|سيدي براني,Siwa|سيوة,Salloum|السلوم,El Hammam|الحمام,North Coast|الساحل الشمالي',
'North Sinai':'Arish|العريش,Bir al-Abed|بئر العبد,Sheikh Zuweid|الشيخ زويد,Rafah|رفح',
'South Sinai':'Sharm El Sheikh|شرم الشيخ,Dahab|دهب,Nuweiba|نويبع,El Tor|الطور,Saint Catherine|سانت كاترين,Ras Sedr|رأس سدر,Taba|طابا'};
const ar=()=>localStorage.getItem('dh_lang')==='ar',proto=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'),sp=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');
window.DH_AREAS=D;
window.dhCity=function(gov,city){
  if(!gov||!city||city.dhSync)return;
  const sel=document.createElement('select');sel.className=(city.className?city.className+' ':'')+'dh-area';sel.setAttribute('aria-label',ar()?'المدينة / المنطقة':'City / area');city.before(sel);
  const wrap=city.closest('label');let typing=false;
  const raw=()=>proto.get.call(city);
  function draw(){
    const list=(D[sp.get.call(gov)]||'').split(',').filter(Boolean).map(x=>x.split('|')),v=raw(),known=list.some(x=>x[0]===v);
    if(known)typing=false;else if(v)typing=true;
    sel.innerHTML='';const add=(val,text)=>sel.add(new Option(text,val));
    add('',list.length?(ar()?'اختر المنطقة':'Choose area'):(ar()?'اختر المحافظة أولاً':'Choose governorate first'));
    list.forEach(x=>add(x[0],ar()?x[1]:x[0]));if(list.length)add('__other',ar()?'منطقة أخرى (اكتبها)':'Other (type it)');
    sel.value=known?v:'';
    sel.style.display=typing?'none':'';city.style.display=typing?'':'none';
    if(wrap&&wrap.classList.contains('fl'))wrap.classList.toggle('sel',!typing);
  }
  Object.defineProperty(city,'value',{configurable:true,get:raw,set(v){proto.set.call(city,v);typing=false;draw()}});
  Object.defineProperty(gov,'value',{configurable:true,get:()=>sp.get.call(gov),set(v){sp.set.call(gov,v);draw()}});
  gov.addEventListener('change',()=>{proto.set.call(city,'');typing=false;draw()});
  sel.addEventListener('change',()=>{
    if(sel.value==='__other'){typing=true;proto.set.call(city,'');sel.style.display='none';city.style.display='';if(wrap)wrap.classList.remove('sel');city.focus()}
    else{proto.set.call(city,sel.value);city.dispatchEvent(new Event('input',{bubbles:true}))}});
  city.addEventListener('blur',()=>{if(typing&&!raw().trim()){typing=false;draw()}});
  city.dhSync=draw;new MutationObserver(draw).observe(gov,{childList:true});draw();
};
})();

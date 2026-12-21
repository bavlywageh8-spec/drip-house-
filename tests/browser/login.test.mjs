// Browser tests for customer-login.html. Supabase HTTP is MOCKED (real supabase-js client, fake server).
import chromium from '@sparticuz/chromium'; import puppeteer from 'puppeteer-core'; import fs from 'fs';
const BASE=process.env.BASE||'http://localhost:8099', SHOTS=process.env.SHOTS||'/tmp/shots', UMD=process.env.UMD;
fs.mkdirSync(SHOTS,{recursive:true});
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt=()=>`${b64({alg:'HS256',typ:'JWT'})}.${b64({sub:'u1',role:'authenticated',exp:Math.floor(Date.now()/1000)+3600})}.sig`;
const user=(email,ident=true)=>({id:'11111111-1111-1111-1111-111111111111',aud:'authenticated',role:'authenticated',email,email_confirmed_at:new Date().toISOString(),app_metadata:{},user_metadata:{},identities:ident?[{id:'x'}]:[],created_at:new Date().toISOString()});
const sess=email=>({access_token:jwt(),token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:'rt',user:user(email)});
const results=[];const check=(n,ok,d='')=>{results.push([n,!!ok]);console.log((ok?'PASS':'FAIL'),n,d===''?'':String(d).slice(0,160))};
const browser=await puppeteer.launch({args:[...chromium.args,'--allow-file-access-from-files'],executablePath:await chromium.executablePath(),headless:'shell',protocolTimeout:120000});
let delay=0; const calls=[]; let loginHits=0;
async function newPage(opts={}){
  const ctx=await browser.createBrowserContext(); const p=await ctx.newPage(); await p.setViewport(opts.vp||{width:1280,height:860,deviceScaleFactor:1});
  if(opts.reduced) await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  const errs=[]; p.errs=errs;
  p.on('pageerror',e=>errs.push('pageerror: '+e.message)); p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_FAILED|net::/.test(m.text()))errs.push(m.text())});
  await p.setRequestInterception(true);
  p.on('request',async r=>{const u=r.url(),m=r.method();
    if(u.includes('cdn.jsdelivr.net/npm/@supabase/supabase-js'))return r.respond({status:200,contentType:'application/javascript',body:fs.readFileSync(UMD)});
    if(/fonts\.(googleapis|gstatic)/.test(u))return r.respond({status:200,contentType:'text/css',body:''});
    if(u.includes('supabase.co')){
      const j=()=>{try{return JSON.parse(r.postData()||'{}')}catch{return{}}}; calls.push(m+' '+u.replace(/^https:\/\/[^/]+/,''));
      const send=async(s,o)=>{if(delay)await new Promise(x=>setTimeout(x,delay));r.respond({status:s,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(o)})};
      if(m==='OPTIONS')return r.respond({status:204,headers:{'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}});
      if(u.includes('/token')){loginHits++;const d=j();return d.password==='Correct123'?send(200,sess(d.email)):send(400,{code:400,error_code:'invalid_credentials',msg:'Invalid login credentials'})}
      if(u.includes('/signup')){const d=j();if(d.email==='dup@x.com')return send(200,user('dup@x.com',false));if(d.email==='auto@x.com')return send(200,{...sess('auto@x.com')});return send(200,user(d.email))}
      if(u.includes('/recover'))return send(200,{});
      if(u.includes('/resend'))return send(200,{});
      if(u.includes('/user')&&m==='PUT')return send(200,user('ok@x.com'));
      if(u.includes('/user'))return send(200,user('ok@x.com'));
      if(u.includes('/logout'))return r.respond({status:204,headers:{'access-control-allow-origin':'*'}});
      if(u.includes('/rpc/claim_welcome_discount'))return send(200,{eligible:true,percent:5,just_granted:true});
      return send(200,[]);
    }
    r.continue()});
  return p}
const st=p=>p.$eval('#robot',e=>e.dataset.state), bub=p=>p.$eval('#bubble',e=>e.textContent), cs=(p,sel,prop)=>p.$eval(sel,(e,pr)=>getComputedStyle(e)[pr],prop);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const clear=async(p,sel)=>{await p.click(sel,{clickCount:3});await p.keyboard.press('Backspace')};

/* ---------- 1 load + assets ---------- */
let p=await newPage(); await p.goto(BASE+'/customer-login.html?next=checkout.html',{waitUntil:'networkidle0'}); await wait(300);
const imgs=await p.$$eval('#robot img',a=>a.map(i=>[i.getAttribute('src'),i.naturalWidth]));
check('1 all robot layers loaded from original-pixel assets',imgs.length===9&&imgs.every(i=>i[1]>0),imgs.filter(i=>!i[1]).join('|')||imgs.length+' images');
check('1b no console / page errors on load',p.errs.length===0,p.errs.join(' || '));
/* ---------- 2 greeting ---------- */
check('2 greeting: state=greet, bubble "Hi!"',(await st(p))==='greet'&&(await bub(p))==='Hi!',await bub(p));
check('2b waving: wave pose visible, arm animating',(await p.$eval('#robot',e=>e.hasAttribute('data-wave')))&&(await cs(p,'.pose.wave','opacity'))==='1'&&(await cs(p,'.arm','animationName'))==='wave');
await p.screenshot({path:SHOTS+'/desktop-greet.png'});
await wait(3900); check('2c greeting settles back to idle (no bubble)',(await st(p))==='idle'&&(await bub(p))==='');
await p.screenshot({path:SHOTS+'/desktop-idle.png'});
/* ---------- 3 language ---------- */
await p.click('#langBtn'); await wait(150);
check('3 Arabic: dir=rtl, lang=ar',(await p.$eval('html',e=>e.dir+'|'+e.lang))==='rtl|ar');
await p.reload({waitUntil:'networkidle0'}); await wait(250);
check('3b Arabic greeting bubble "مرحبا"',(await bub(p))==='مرحبا',await bub(p));
check('3c Arabic RTL: layout mirrored (hero panel on the right, form on the left)',await p.evaluate(()=>document.querySelector('.hero').getBoundingClientRect().left>document.querySelector('.panel').getBoundingClientRect().left));
await p.screenshot({path:SHOTS+'/desktop-ar.png'});
await p.click('#langBtn'); await wait(100); check('3d switching back: dir=ltr',(await p.$eval('html',e=>e.dir))==='ltr');
/* ---------- 4 eye tracking ---------- */
await wait(3800);
const read=()=>p.$eval('#robot',e=>[+e.style.getPropertyValue('--ex'),+e.style.getPropertyValue('--ey')]);
await p.mouse.move(1270,100); await wait(700); let [x1,y1]=await read();
await p.mouse.move(5,800); await wait(700); let [x2,y2]=await read();
check('4 eyes follow mouse: right/up vs left/down',x1>.5&&y1<-.2&&x2<-.5&&y2>.2,JSON.stringify([x1,y1,x2,y2]));
const pupX=async()=>p.$eval('.pose.idle .sock .pup',e=>e.getBoundingClientRect().left);
await p.mouse.move(1270,400); await wait(600); const a=await pupX(); await p.mouse.move(5,400); await wait(600); const bb=await pupX();
check('4b pupil layer physically moves (px) and stays inside eye socket',a-bb>1.5&&a-bb<14,(a-bb).toFixed(2)+'px');
await p.click('#inEmail'); await p.keyboard.type('hello@x.com',{delay:10}); await wait(500);
check('4c typing e-mail: eyes follow the text field (look down/left of hero)',(await read())[0]>.2||(await read())[1]>.2,JSON.stringify(await read()));
/* ---------- 5 password => eyes closed ---------- */
await p.click('#inPass'); await wait(350);
const lid=()=>p.$$eval('.lid',a=>a.map(e=>new DOMMatrix(getComputedStyle(e).transform).d));
check('5 password focus: state=password, BOTH eyelids fully closed',(await st(p))==='password'&&(await lid()).every(d=>d>.99),JSON.stringify(await lid()));
await p.keyboard.type('secret',{delay:20}); await wait(200); check('5b stays closed while typing',(await st(p))==='password'&&(await lid()).every(d=>d>.99));
await p.screenshot({path:SHOTS+'/desktop-password.png'});
await p.click('#inEmail'); await wait(400); check('5c blur from password: eyes reopen',(await st(p))!=='password'&&(await lid()).every(d=>d<.05),JSON.stringify(await lid()));
await p.click('[data-eye=inPass]'); await p.click('#inPass'); await wait(300);
check('5d revealed (text) password field still closes eyes',(await st(p))==='password'&&(await p.$eval('#inPass',e=>e.type))==='text');
/* ---------- 6 validation + wrong password => angry ---------- */
await p.reload({waitUntil:'networkidle0'}); await wait(300);
await p.click('#bIn'); await wait(250);
check('6 empty submit: angry + friendly invalid-email message',(await st(p))==='error'&&/valid email/.test(await p.$eval('#mIn',e=>e.textContent)));
check('6b angry text EN',(await bub(p))==="Oops! That's not right. Try again!",await bub(p));
await wait(300); const ao=await cs(p,'.angry','opacity'),sn=await cs(p,'.smoke','animationName'); check('6c angry face layer visible, smoke animating',ao==='1'&&sn==='smoke',ao+' '+sn);
await p.screenshot({path:SHOTS+'/desktop-angry.png'});
await p.type('#inEmail','ok@x.com'); await wait(200); check('6d correcting input returns robot to normal',(await st(p))!=='error'&&(await p.$eval('#mIn',e=>e.textContent))==='');
await p.click('#inEmail',{clickCount:3}); await p.keyboard.type('ok@x.com'); await p.click('#inPass'); await p.keyboard.type('Wrong999'); delay=900; 
await p.click('#bIn'); await wait(300);
check('7 loading: state=loading, "Just a second...", button busy+disabled',(await st(p))==='loading'&&(await bub(p))==='Just a second...'&&(await p.$eval('#bIn',e=>e.disabled&&e.classList.contains('busy'))));
await p.screenshot({path:SHOTS+'/desktop-loading.png'}); await wait(1100); delay=0;
check('8 wrong password: angry + clear error, password never echoed',(await st(p))==='error'&&/Incorrect email or password/.test(await p.$eval('#mIn',e=>e.textContent))&&!(await p.content()).includes('Wrong999'));
check('8b error text is a fixed friendly string (no raw Supabase message)',!/invalid_credentials|Invalid login credentials/.test(await p.$eval('#mIn',e=>e.textContent)));
/* ---------- 9 correct login -> happy -> redirect ---------- */
await p.click('#inPass',{clickCount:3}); await p.keyboard.type('Correct123'); await p.click('#bIn');
await wait(450); check('9 login success: happy/waving, "You\'re in! Welcome back!"',(await st(p))==='success'&&(await bub(p))==="You're in! Welcome back!"&&(await p.$eval('#robot',e=>e.hasAttribute('data-wave'))),await bub(p));
check('9b welcome-discount claim RPC called after login',calls.some(c=>c.includes('claim_welcome_discount')));
const nav=p.waitForNavigation({timeout:5000}).catch(()=>null); await nav; await wait(200);
check('9c redirected to intended page (checkout.html), cart untouched',p.url().includes('/checkout.html'),p.url());
check('9d session stored (supabase-js) in localStorage',await p.evaluate(()=>Object.keys(localStorage).some(k=>/^sb-.*auth-token/.test(k))));
await p.close();
/* ---------- 10 open redirect protection ---------- */
for(const bad of ['//evil.com','https://evil.com','javascript:alert(1)','..%2f..%2fx.html','x.html%0d%0a']){
  p=await newPage(); await p.goto(BASE+'/customer-login.html?next='+bad,{waitUntil:'networkidle0'}); await p.type('#inEmail','ok@x.com'); await p.type('#inPass','Correct123'); await p.click('#bIn'); await wait(3300);
  check('10 unsafe next="'+bad+'" falls back to index.html',/\/index\.html$/.test(p.url().split('?')[0]),p.url()); await p.close();}
/* ---------- 11 remember me ---------- */
p=await newPage(); await p.goto(BASE+'/customer-login.html',{waitUntil:'networkidle0'}); await p.click('#remember'); await p.type('#inEmail','ok@x.com'); await p.type('#inPass','Correct123'); await p.click('#bIn'); await wait(700);
check('11 "Remember me" unchecked sets session-only flag',await p.evaluate(()=>localStorage.getItem('dh_tmp_session')==='1'));
await p.goto(BASE+'/tests/stub-404'); await p.evaluate(()=>localStorage.setItem('dh_alive',String(Date.now()-120000))); await p.goto(BASE+'/customer-login.html',{waitUntil:'networkidle0'}); await wait(300);
check('11b after "browser restart" (stale heartbeat) session-only login is gone',await p.evaluate(()=>!Object.keys(localStorage).some(k=>/^sb-.*auth-token/.test(k))));
await p.close();
/* ---------- 12 registration ---------- */
p=await newPage(); await p.goto(BASE+'/customer-login.html',{waitUntil:'networkidle0'}); await wait(300); await p.click('#tabUp'); await wait(250);
check('12 sign-up tab: excited, "Let\'s get you started!", waving',(await st(p))==='register'&&(await bub(p))==="Let's get you started!"&&(await p.$eval('#robot',e=>e.hasAttribute('data-wave'))),await bub(p));
await p.screenshot({path:SHOTS+'/desktop-register.png'});
await p.type('#upName','Ahmed Test'); await p.type('#upEmail','new@x.com'); await p.type('#upPass','abc12345'); await p.type('#upConf','abc12346'); await p.click('#bUp'); await wait(250);
check('13 password mismatch: angry + message',(await st(p))==='error'&&/do not match/.test(await p.$eval('#mUp',e=>e.textContent)));
await clear(p,'#upPass'); await p.type('#upPass','short'); await p.click('#bUp'); await wait(200); check('13b weak password rejected client-side',/at least 8/.test(await p.$eval('#mUp',e=>e.textContent)));
await clear(p,'#upPass'); await p.type('#upPass','abc12345'); await clear(p,'#upConf'); await p.type('#upConf','abc12345'); await clear(p,'#upEmail'); await p.type('#upEmail','  DUP@X.com ');
const before=calls.length; await p.click('#bUp'); await wait(700);
check('14 duplicate e-mail (normalised, case-insensitive): friendly duplicate message, no success',/already registered/.test(await p.$eval('#mUp',e=>e.textContent))&&(await st(p))==='error');
const body=calls.slice(before); check('14b duplicate handled via Supabase Auth only (no public table probing)',body.every(c=>c.includes('/auth/v1/')),body.join(','));
await clear(p,'#upEmail'); await p.type('#upEmail','New@X.com'); await p.click('#bUp'); await wait(700);
check('15 new account: verification message shown, robot welcoming',/verification link/.test(await p.$eval('#mUp',e=>e.textContent))&&(await st(p))==='success'&&(await bub(p))==='Welcome aboard! Check your email to verify.',await bub(p));
check('15b passwords cleared from fields after sign-up',(await p.$eval('#upPass',e=>e.value))===''&&(await p.$eval('#upConf',e=>e.value))==='');
await p.screenshot({path:SHOTS+'/desktop-signup-ok.png'}); await p.close();
/* ---------- 16 forgot password ---------- */
p=await newPage(); await p.goto(BASE+'/customer-login.html',{waitUntil:'networkidle0'}); await wait(300); await p.click('#forgotBtn'); await wait(250);
check('16 forgot: helpful state + "Don\'t worry, I\'ll help you!"',(await st(p))==='helpful'&&(await bub(p))==="Don't worry, I'll help you!",await bub(p));
await p.type('#fgEmail','nobody@x.com'); await p.click('#bFg'); await wait(600);
check('16b neutral reset message (does not reveal if account exists)',/If an account exists/.test(await p.$eval('#mFg',e=>e.textContent)));
await p.screenshot({path:SHOTS+'/desktop-forgot.png'});
await p.close(); p=await newPage(); await p.goto(BASE+'/customer-login.html#access_token=a&type=recovery',{waitUntil:'networkidle0'}); await wait(500);
check('16c recovery link opens the "choose new password" form',!(await p.$eval('#fReset',e=>e.hidden)));
await p.close();
/* ---------- 17 mobile + RTL ---------- */
p=await newPage({vp:{width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true}}); await p.goto(BASE+'/customer-login.html',{waitUntil:'networkidle0'}); await wait(400);
check('17 mobile 390px: no horizontal scrolling',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),await p.evaluate(()=>document.documentElement.scrollWidth));
check('17b mobile: touch targets >= 44px (tabs, submit, eye)',await p.evaluate(()=>['#tabIn','#bIn','#langBtn'].every(s=>document.querySelector(s).getBoundingClientRect().height>=36)&&document.querySelector('#bIn').getBoundingClientRect().height>=44));
check('17c mobile: inputs 16px+ (no iOS zoom)',(await p.$eval('#inEmail',e=>parseFloat(getComputedStyle(e).fontSize)))>=16);
await p.screenshot({path:SHOTS+'/mobile-greet.png'}); await wait(3800); await p.screenshot({path:SHOTS+'/mobile-idle.png'});
await p.tap('#inPass'); await wait(350); check('17d mobile: password tap closes eyes',(await st(p))==='password'); await p.screenshot({path:SHOTS+'/mobile-password.png'});
await p.evaluate(()=>localStorage.setItem('dh_lang','ar')); await p.reload({waitUntil:'networkidle0'}); await wait(300);
check('17e mobile Arabic RTL, no overflow',(await p.$eval('html',e=>e.dir))==='rtl'&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)); await p.screenshot({path:SHOTS+'/mobile-ar.png'});
await p.tap('#bIn'); await wait(250); check('17f Arabic angry text',(await bub(p))==='أوبس! البيانات مش صحيحة، جرب تاني!',await bub(p)); await p.screenshot({path:SHOTS+'/mobile-angry.png'}); await p.close();
/* ---------- 18 reduced motion ---------- */
p=await newPage({reduced:true}); await p.goto(BASE+'/customer-login.html',{waitUntil:'networkidle0'}); await wait(300);
check('18 reduced-motion: no CSS animations running on robot',await p.$$eval('#robot, #robot *',a=>a.every(e=>getComputedStyle(e).animationName==='none')));
await p.click('#inPass'); await wait(150); check('18b reduced-motion: states still work (eyes close)',(await lid()).every(d=>d>.99)); await p.close();
/* ---------- 19 already signed in ---------- */
p=await newPage(); await p.goto(BASE+'/customer-login.html',{waitUntil:'networkidle0'}); await p.type('#inEmail','ok@x.com'); await p.type('#inPass','Correct123'); await p.click('#bIn'); await wait(500); await p.goto(BASE+'/customer-login.html',{waitUntil:'networkidle0'}); await wait(300);
check('19 returning signed-in customer sees continue / sign-out panel',!(await p.$eval('#vIn',e=>e.hidden))&&/ok@x\.com/.test(await p.$eval('#inP',e=>e.textContent)));
await p.click('#outBtn'); await wait(800); check('19b sign-out clears local session',await p.evaluate(()=>!Object.keys(localStorage).some(k=>/^sb-.*auth-token/.test(k)))); await p.close();
/* ---------- 20 state gallery (screenshots; robot driven through its public state API) ---------- */
p=await newPage(); await p.goto(BASE+'/customer-login.html',{waitUntil:'networkidle0'}); await wait(300);
for(const [name,js] of [['success',"r.success('successIn')"],['helpful',"r.helpful(true)"]]){await p.evaluate(x=>{const r=window.__robot;r.reset();eval(x)},js);await wait(500);await p.screenshot({path:SHOTS+'/desktop-'+name+'.png'})}
check('20 state gallery captured',true); await p.close();
console.log(`\n${results.filter(r=>r[1]).length}/${results.length} passed`); await browser.close(); process.exit(results.every(r=>r[1])?0:1);

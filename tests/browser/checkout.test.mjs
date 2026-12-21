// Browser tests for checkout.html discount display + error handling. Supabase HTTP is MOCKED.
import chromium from '@sparticuz/chromium'; import puppeteer from 'puppeteer-core'; import fs from 'fs';
const BASE=process.env.BASE||'http://localhost:8099',UMD=process.env.UMD;
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const jwt=()=>`${b64({alg:'HS256'})}.${b64({sub:'u1',exp:Math.floor(Date.now()/1000)+3600})}.s`;
const U={id:'11111111-1111-1111-1111-111111111111',aud:'authenticated',role:'authenticated',email:'ok@x.com',email_confirmed_at:'2026-01-01T00:00:00Z',app_metadata:{},user_metadata:{full_name:'Ok Buyer'},identities:[{id:'x'}],created_at:'2026-01-01T00:00:00Z'};
const SESS={access_token:jwt(),token_type:'bearer',expires_in:3600,expires_at:Math.floor(Date.now()/1000)+3600,refresh_token:'rt',user:U};
const res=[];const check=(n,ok,d='')=>{res.push(ok);console.log(ok?'PASS':'FAIL',n,d===''?'':String(d).slice(0,200))};
const browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:'shell',protocolTimeout:120000});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function open({quote=true,orderError=null,lang='en'}={}){
  const ctx=await browser.createBrowserContext(),p=await ctx.newPage(); await p.setViewport({width:1200,height:900}); p.rpc=[]; p.errs=[];
  p.on('pageerror',e=>p.errs.push(e.message));
  await p.setRequestInterception(true);
  p.on('request',r=>{const u=r.url(),m=r.method();
    if(u.includes('cdn.jsdelivr.net/npm/@supabase'))return r.respond({status:200,contentType:'application/javascript',body:fs.readFileSync(UMD)});
    if(/fonts\.(googleapis|gstatic)/.test(u))return r.respond({status:200,contentType:'text/css',body:''});
    if(!u.includes('supabase.co'))return r.continue();
    const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'},send=(s,o)=>r.respond({status:s,contentType:'application/json',headers:H,body:JSON.stringify(o)});
    if(m==='OPTIONS')return r.respond({status:204,headers:H});
    let d={};try{d=JSON.parse(r.postData()||'{}')}catch{}
    if(u.includes('/auth/v1/user'))return send(200,U);
    if(u.includes('/rest/v1/products'))return send(200,[{id:1,name:'Pod A',price:500,discount_percent:0,stock:50,image_url:null,variants:[]}]);
    if(u.includes('/rest/v1/site_settings'))return send(200,[{key:'delivery_fee',value:'50'}]);
    if(u.includes('/rpc/quote_discounts')){p.rpc.push(['quote',d]);if(!quote)return send(404,{code:'PGRST202',message:'function not found'});
      const sub=d.p_items.reduce((s,i)=>s+500*i.qty,0),w=Math.round(sub*5)/100,ok=String(d.p_promo||'').toUpperCase()==='DRIP20',pa=ok?Math.round((sub-w)*20)/100:0;
      const used=String(d.p_promo||'').toUpperCase()==='USED1';
      return send(200,{subtotal:sub,welcome_eligible:true,welcome_percent:5,welcome_amount:w,promo_valid:ok,promo_code:ok?'DRIP20':null,promo_amount:pa,promo_reason:used?'already_used':(d.p_promo&&!ok?'invalid':null)})}
    if(u.includes('/rpc/apply_promo')){p.rpc.push(['apply_promo',d]);return send(200,String(d.p_code).toUpperCase()==='DRIP20'?{valid:true,code:'DRIP20',type:'percent',value:20,discount:d.p_subtotal*.2}:{valid:false})}
    if(u.includes('/rpc/create_order')){p.rpc.push(['create_order',d]);return orderError?send(400,{code:'P0001',message:orderError}):send(200,{id:77,total:810})}
    return send(200,[])});
  await p.evaluateOnNewDocument((s,l)=>{localStorage.setItem('sb-lmjiujxxzgctlstfbupg-auth-token',JSON.stringify(s));localStorage.setItem('driphouse_cart',JSON.stringify([{id:1,qty:2}]));localStorage.setItem('dh_lang',l)},SESS,lang);
  await p.goto(BASE+'/checkout.html',{waitUntil:'networkidle0'}); await wait(500);
  await p.select('#gov','Cairo'); await wait(200); return p}
const txt=(p,s)=>p.$eval(s,e=>e.textContent.replace(/\s+/g,' ').trim()),vis=(p,s)=>p.$eval(s,e=>!e.hidden);
const nums=s=>(s.match(/[\d,]+(\.\d+)?/g)||[]).map(x=>+x.replace(/,/g,''));

let p=await open();
check('1 checkout loads logged-in, no JS errors',p.errs.length===0&&await vis(p,'#main'),p.errs.join('|'));
check('2 welcome 5% shown automatically as its own line (−50 of 1,000)',await vis(p,'#wr')&&/Welcome discount \(5%\)/.test(await txt(p,'#wl'))&&nums(await txt(p,'#sw'))[0]===50,await txt(p,'#wl')+' '+await txt(p,'#sw'));
check('2b promo line hidden until a code is applied',!(await vis(p,'#dr')));
check('2c total before promo = 1000 − 50 + 50 delivery = 1000',nums(await txt(p,'#s4'))[0]===1000,await txt(p,'#s4'));
await p.type('#pc','drip20'); await p.click('#pa'); await wait(500);
check('3 stacking: welcome −50 AND promo −190 shown as SEPARATE lines',await vis(p,'#wr')&&await vis(p,'#dr')&&nums(await txt(p,'#sw'))[0]===50&&nums(await txt(p,'#s2'))[0]===190,await txt(p,'#sw')+' | '+await txt(p,'#s2'));
check('3b final total = 760 + 50 delivery = 810',nums(await txt(p,'#s4'))[0]===810,await txt(p,'#s4'));
await p.type('[name=customer_name]','Ok Buyer'); await p.type('[name=phone]','01098127461'); await p.type('[name=city]','Nasr City'); await p.type('[name=street]','12 Test Street');
await p.click('#place'); await wait(800);
const co=p.rpc.find(x=>x[0]==='create_order');
check('4 create_order sends promo code + only id/qty/variant per item (no client prices or discount amounts)',co&&co[1].p_promo==='DRIP20'&&co[1].p_items.every(i=>Object.keys(i).sort().join()==='id,qty,v')&&!('p_discount' in co[1])&&!('p_total' in co[1]),JSON.stringify(co&&co[1]).slice(0,200));
check('4b success screen shown, cart emptied',await vis(p,'#success')&&await p.evaluate(()=>localStorage.getItem('driphouse_cart')==='[]'));
await p.close();
p=await open({orderError:'PROMO_ALREADY_USED'}); await p.type('#pc','DRIP20'); await p.click('#pa'); await wait(400);
await p.type('[name=customer_name]','Ok Buyer'); await p.type('[name=phone]','01098127461'); await p.type('[name=city]','Nasr City'); await p.type('[name=street]','12 Test Street'); await p.click('#place'); await wait(900);
check('5 server says PROMO_ALREADY_USED: friendly message, promo removed, still on checkout',/already used this promo/.test(await txt(p,'#warn'))&&!(await vis(p,'#dr'))&&await vis(p,'#main'),await txt(p,'#warn'));
await p.close();
p=await open(); await p.type('#pc','USED1'); await p.click('#pa'); await wait(500);
check('6 promo already used by this customer: clear message in the promo box',/already used this promo/.test(await txt(p,'#pmsg')),await txt(p,'#pmsg')); await p.close();
p=await open({quote:false}); await p.type('#pc','DRIP20'); await p.click('#pa'); await wait(500);
check('7 migration not installed (quote RPC missing): checkout still works via apply_promo, no welcome line, no errors',!(await vis(p,'#wr'))&&await vis(p,'#dr')&&p.errs.length===0,p.errs.join('|')); await p.close();
p=await open({lang:'ar'}); check('8 Arabic labels (RTL) for welcome line',/خصم الترحيب/.test(await txt(p,'#wl'))&&(await p.$eval('html',e=>e.dir))==='rtl',await txt(p,'#wl')); await p.close();
console.log(`\n${res.filter(Boolean).length}/${res.length} passed`); await browser.close(); process.exit(res.every(Boolean)?0:1);

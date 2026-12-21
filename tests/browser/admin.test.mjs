// Renders the admin "Discounts" view code against fixture data (admin.html's own function text, extracted).
import chromium from '@sparticuz/chromium'; import puppeteer from 'puppeteer-core'; import fs from 'fs';
const fn=fs.readFileSync(process.env.FN||'/tmp/disc_fn.js','utf8');
const b=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:'shell'}); const p=await b.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.setContent('<div id="content"></div>');
const out=await p.evaluate(async fnText=>{
  const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const ov={welcome:[{user_id:'u1',email:'a@x.com',name:'Ali <b>',percent:5,granted_at:'2026-12-01',state:'redeemed',order_id:'5',amount:50,redeemed_at:'2026-12-03'},{user_id:'u2',email:'b@x.com',state:'available',percent:5,granted_at:'2026-12-02'}],
   promo:[{id:1,code:'DRIP20',email:'a@x.com',order_id:5,amount:190,status:'redeemed',at:'2026-12-03'}],orders:[{id:5,email:'a@x.com',status:'delivered',welcome:50,promo_code:'DRIP20',promo:190,total:810}],stale_pending:2};
  const db={rpc:async n=>({data:ov,error:null}),from:()=>({select:()=>({order:async()=>({data:[{code:'drip20',type:'percent',value:20,active:true,max_uses:15}],error:null})})})};
  const f=new Function('$','db','esc',fnText+';return {discountsView,loadDiscounts}')($,db,esc);
  $('#content').innerHTML=f.discountsView(); await f.loadDiscounts();
  const html=$('#discBody').innerHTML; $('#discFilter').value='b@x'; $('#discFilter').dispatchEvent(new Event('input'));
  return {rows:$('#discBody').querySelectorAll('tbody tr').length,hiddenAfterFilter:[...$('#discBody').querySelectorAll('tr[hidden]')].length,xss:html.includes('<b>')&&html.includes('Ali <b>'),text:$('#discBody').innerText.slice(0,260)};
},fn);
console.log(JSON.stringify(out));
const ok=errs.length===0&&out.rows>=5&&out.hiddenAfterFilter>=3&&!out.xss&&/Stale pending/.test(out.text);
console.log(ok?'PASS admin Discounts view renders, filters and escapes HTML':'FAIL admin view',errs.join('|')); await b.close(); process.exit(ok?0:1);

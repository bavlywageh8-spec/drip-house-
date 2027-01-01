/* DRIPHOUSE admin: alerts bell, order status menu, monthly Excel file. */
(function(){
const q=s=>document.querySelector(s);
document.head.insertAdjacentHTML('beforeend',`<style>
.abell{position:relative;display:grid;place-items:center;width:40px;height:40px;border:1px solid #65f2d033;border-radius:12px;background:#65f2d00d;color:var(--mint);cursor:pointer}
.abell svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.abell i{position:absolute;top:-5px;right:-5px;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:#65f2d0;color:#04221b;font:800 11px/18px sans-serif;font-style:normal}.abell i[hidden]{display:none}
#aPanel{position:fixed;right:16px;top:74px;width:min(380px,calc(100vw - 32px));max-height:70vh;overflow:auto;z-index:300;padding:8px;border:1px solid #24403b;border-radius:16px;background:#0b1211;box-shadow:0 24px 60px #000c}
#aPanel[hidden]{display:none}#aPanel h4{margin:6px 8px 8px;font-size:14px}#aPanel .ev{display:flex;gap:10px;padding:9px 8px;border-top:1px solid #ffffff0d;font-size:13px}#aPanel .ev.new{background:#65f2d012}#aPanel .ev small{display:block;color:#8fa5a1;word-break:break-word}#aPanel p{margin:10px 8px;color:#8fa5a1;font-size:13px}
.stbtn{display:inline-flex;align-items:center;gap:8px;min-width:128px;justify-content:space-between;padding:8px 12px;border:1px solid #ffffff1c;border-radius:10px;background:#111817;color:#e8f3f1;cursor:pointer;font:600 12px inherit}
.stbtn[data-s=shipped]{color:#7db8ff}.stbtn[data-s=delivered]{color:#65f2d0}.stbtn[data-s=cancelled]{color:#ff8d8d}.stbtn[data-s=pending]{color:#f2c56b}
#stMenu{position:fixed;z-index:310;width:216px;padding:8px;border:1px solid #2c3433;border-radius:14px;background:#1b1f1e;box-shadow:0 20px 50px #000d;animation:stIn .14s ease}
#stMenu button{display:flex;align-items:center;gap:10px;width:100%;padding:12px 10px;border:0;border-radius:9px;background:none;color:#dfe8e6;font:500 15px inherit;text-align:left;cursor:pointer}
#stMenu button:hover,#stMenu button.on{background:#27302e;color:#fff}#stMenu b{width:16px}
@keyframes stIn{from{opacity:0;transform:translateY(-4px)}}
.xbox{display:flex;justify-content:flex-end;align-items:center;flex-wrap:wrap;gap:8px 10px;margin:0 0 14px}.xbox small{width:100%;text-align:right;color:#8fa5a1;font-size:11px}
</style>`);

/* ---------- order status menu: Processing / Shipped / Delivered / Cancelled ---------- */
const OPTS=['processing','shipped','delivered','cancelled'],cap=s=>s==='pending'?'New':s[0].toUpperCase()+s.slice(1);
let menu=null;const shut=()=>{menu&&menu.remove();menu=null};
window.dhStatusButton=(id,s)=>`<button type="button" class="stbtn" data-st="${esc(id)}" data-s="${esc(s)}" aria-haspopup="menu">${esc(cap(String(s||'pending')))} <span>▾</span></button><select data-order-status="${esc(id)}" data-s="${esc(s)}" hidden>${[...new Set([s,...OPTS])].map(v=>`<option value="${esc(v)}" ${v===s?'selected':''}>${esc(v)}</option>`).join('')}</select>`;
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('.stbtn'),pick=e.target.closest&&e.target.closest('#stMenu button');
  if(pick){const sel=menu.sel;if(sel.value!==pick.dataset.v){sel.value=pick.dataset.v;const bt=menu.bt;bt.dataset.s=pick.dataset.v;bt.firstChild.textContent=cap(pick.dataset.v)+' ';sel.dispatchEvent(new Event('change',{bubbles:true}))}shut();return}
  shut();if(!b)return;
  const sel=b.nextElementSibling,r=b.getBoundingClientRect();
  menu=document.createElement('div');menu.id='stMenu';menu.setAttribute('role','menu');menu.sel=sel;menu.bt=b;
  menu.innerHTML=OPTS.map(v=>`<button type="button" role="menuitem" data-v="${v}" class="${sel.value===v?'on':''}"><b>${sel.value===v?'✓':''}</b>${cap(v)}</button>`).join('');
  document.body.appendChild(menu);
  menu.style.left=Math.max(8,Math.min(r.left,innerWidth-226))+'px';
  menu.style.top=(r.bottom+menu.offsetHeight+8>innerHeight?Math.max(8,r.top-menu.offsetHeight-6):r.bottom+6)+'px';
});
addEventListener('scroll',shut,true);addEventListener('keydown',e=>e.key==='Escape'&&shut());

/* ---------- alerts bell ---------- */
const NAMES={signup:['<svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.5"/><path d="M3.5 20c.8-3.5 3.5-5 6.5-5s5.7 1.5 6.5 5M18 7v6M15 10h6"/></svg>','New account'],login:['<svg viewBox="0 0 24 24"><path d="M14 4h5.5v16H14M4 12h11M11 8l4 4-4 4"/></svg>','Logged in'],logout:['<svg viewBox="0 0 24 24"><path d="M10 4H4.5v16H10M9 12h11M16 8l4 4-4 4"/></svg>','Logged out'],order:['<svg viewBox="0 0 24 24"><path d="M6 8h12l1 12H5zM9 8V6.5a3 3 0 0 1 6 0V8"/></svg>','New order'],cancel:['<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="m9 9 6 6M15 9l-6 6"/></svg>','Order cancelled'],promo:['<svg viewBox="0 0 24 24"><path d="M3.5 12.5 12 4h7.5a1 1 0 0 1 1 1v7.5L12 21z"/><circle cx="16" cy="8" r="1.3"/></svg>','Promo code used'],chat:['<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 10.5h8"/></svg>','Support message']};
const sty=document.createElement('style');sty.textContent='#aPanel .ev>span svg{width:20px;height:20px;fill:none;stroke:#68f2d2;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}#xlsBtn svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;vertical-align:-3px;margin-inline-end:8px}';document.head.appendChild(sty);
const top=q('.top-right');if(!top)return;
top.insertAdjacentHTML('afterbegin','<button type="button" class="abell" id="aBell" aria-label="Alerts"><svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0"/></svg><i hidden></i></button>');
document.body.insertAdjacentHTML('beforeend','<div id="aPanel" hidden></div>');
const bell=q('#aBell'),panel=q('#aPanel'),badge=bell.querySelector('i');
let events=[],err='',lastId=null;
const serials=x=>String(x).replace(/#(\d+)/g,(m,i)=>dhSerial(i));
const seen=()=>{try{return Number(localStorage.getItem('dh_admin_seen')||0)}catch(e){return 0}};
const when=d=>new Date(d).toLocaleString('en-GB',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'});
function draw(mark){
  panel.innerHTML='<h4>Alerts</h4>'+(err?`<p>${esc(err)}</p>`:events.length?events.map(v=>{const n=NAMES[v.kind]||['',v.kind];return `<div class="ev ${v.id>mark?'new':''}"><span>${n[0]}</span><div><b>${n[1]}</b><small>${esc(v.email||'')}</small>${v.detail?`<small>${esc(serials(v.detail))}</small>`:''}<small>${when(v.created_at)}</small></div></div>`}).join(''):'<p>Nothing yet.</p>');
}
async function poll(){
  if(q('#app').classList.contains('hidden'))return;
  const r=await db.from('admin_events').select('*').order('id',{ascending:false}).limit(60);
  if(r.error){err='Alerts are not installed yet. Run notifications_v5.sql in the Supabase SQL Editor.';return}
  err='';events=r.data||[];
  const max=events[0]?events[0].id:0,n=events.filter(v=>v.id>seen()).length;
  if(lastId!==null&&max>lastId){const v=events[0],m=NAMES[v.kind]||['',v.kind];toast(m[1]+(v.email?' · '+v.email:''))}
  lastId=max;badge.hidden=!n;badge.textContent=n>59?'59+':n;
}
bell.onclick=async e=>{e.stopPropagation();if(!panel.hidden){panel.hidden=true;return}await poll();draw(seen());panel.hidden=false;
  if(events[0])try{localStorage.setItem('dh_admin_seen',events[0].id)}catch(x){}badge.hidden=true};
document.addEventListener('click',e=>{if(!panel.hidden&&!panel.contains(e.target)&&!bell.contains(e.target))panel.hidden=true});
setInterval(poll,12000);setTimeout(poll,2500);

/* ---------- monthly Excel file (.xlsx made in the browser, no library) ---------- */
const CRC=[...Array(256)].map((_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc=b=>{let c=~0;for(const x of b)c=CRC[(c^x)&255]^(c>>>8);return (~c)>>>0};
function zip(files){
  const enc=new TextEncoder(),out=[],dir=[];let off=0;
  const head=(a)=>{const b=[];for(const [v,n] of a)for(let i=0;i<n;i++)b.push((v>>>(8*i))&255);return new Uint8Array(b)};
  for(const [name,text] of files){const nm=enc.encode(name),data=enc.encode(text),c=crc(data);
    const l=head([[0x04034b50,4],[20,2],[0x800,2],[0,2],[0,2],[33,2],[c,4],[data.length,4],[data.length,4],[nm.length,2],[0,2]]);
    out.push(l,nm,data);
    dir.push(head([[0x02014b50,4],[20,2],[20,2],[0x800,2],[0,2],[0,2],[33,2],[c,4],[data.length,4],[data.length,4],[nm.length,2],[0,2],[0,2],[0,2],[0,2],[0,4],[off,4]]),nm);
    off+=l.length+nm.length+data.length}
  const size=dir.reduce((s,x)=>s+x.length,0);
  return new Blob([...out,...dir,head([[0x06054b50,4],[0,2],[0,2],[files.length,2],[files.length,2],[size,4],[off,4],[0,2]])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
const xml=s=>String(s??'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const col=i=>(i>25?String.fromCharCode(64+Math.floor(i/26)):'')+String.fromCharCode(65+i%26);
function sheet(rows){
  const width=rows[0].map((_,i)=>Math.min(48,Math.max(10,...rows.map(r=>String(r[i]??'').length+2))));
  return `<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>${width.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((r,y)=>`<row r="${y+1}">${r.map((v,x)=>{const ref=col(x)+(y+1),st=y?(typeof v==='number'?2:0):1;return typeof v==='number'&&isFinite(v)?`<c r="${ref}" s="${st}"><v>${v}</v></c>`:`<c r="${ref}" s="${st}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`}).join('')}</row>`).join('')}</sheetData></worksheet>`;
}
function workbook(sheets){
  const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',P='http://schemas.openxmlformats.org/package/2006/relationships',H='<?xml version="1.0" encoding="UTF-8"?>';
  return zip([
    ['[Content_Types].xml',H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')+'</Types>'],
    ['_rels/.rels',H+`<Relationships xmlns="${P}"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml',H+`<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${R}"><sheets>${sheets.map((s,i)=>`<sheet name="${xml(s[0])}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels',H+`<Relationships xmlns="${P}">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="${R}/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml',H+'<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F4A40"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="4" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'],
    ...sheets.map((s,i)=>[`xl/worksheets/sheet${i+1}.xml`,sheet(s[1])])]);
}
window.dhReport=function(month,data){
  const {orders,items,products,promos,events}=data,n=v=>Number(v||0),inM=d=>{if(month==='all')return true;if(!d)return false;const x=new Date(d);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')===month};
  const day=d=>d?new Date(d).toLocaleDateString('en-CA'):'',list=orders.filter(o=>inM(o.created_at)).sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
  const cancelled=o=>/^cancel/.test(o.status),ok=list.filter(o=>!cancelled(o)),sum=(l,f)=>Math.round(l.reduce((s,x)=>s+f(x),0)*100)/100,total=o=>n(o.total);
  const ids=new Set(list.map(o=>String(o.id))),okIds=new Set(ok.map(o=>String(o.id))),its=items.filter(i=>ids.has(String(i.order_id)));
  const sold={};its.filter(i=>okIds.has(String(i.order_id))).forEach(i=>{sold[i.product_id]=(sold[i.product_id]||0)+n(i.qty)});
  const days={};ok.forEach(o=>{const k=day(o.created_at);(days[k]=days[k]||[]).push(o)});
  const summary=[['Item','Value'],['Period',month==='all'?'All time':month],['Orders (all)',list.length],['Orders (not cancelled)',ok.length],['Cancelled orders',list.length-ok.length],
    ['Sales, not cancelled (L.E)',sum(ok,total)],['Money collected: delivered orders (L.E)',sum(ok.filter(o=>o.status==='delivered'),total)],['Money still to collect (L.E)',sum(ok.filter(o=>o.status!=='delivered'),total)],
    ['Value of cancelled orders (L.E)',sum(list.filter(cancelled),total)],['Promo discounts given (L.E)',sum(ok,o=>n(o.discount_amount))],['Welcome discounts given (L.E)',sum(ok,o=>n(o.welcome_discount))],['Items sold',sum(Object.values(sold),x=>x)]];
  return workbook([
    ['Summary',summary],
    ['Daily sales',[['Date','Orders','Sales (L.E)'],...Object.keys(days).sort().map(k=>[k,days[k].length,sum(days[k],total)])]],
    ['Orders',[['Order','Date','Customer','Email','Phone','Governorate','Status','Payment','Promo code','Promo discount','Welcome discount','Total (L.E)'],...list.map(o=>[dhSerial(o.id),day(o.created_at),o.customer_name||'',o.customer_email||'',o.phone||'',o.governorate||'',o.status||'',o.payment_method||'cash',o.promo_code||'',n(o.discount_amount),n(o.welcome_discount),n(o.total)])]],
    ['Order items',[['Order','Product','Qty','Price (L.E)','Line total (L.E)'],...its.map(i=>[dhSerial(i.order_id),i.name||'',n(i.qty),n(i.price),n(i.qty)*n(i.price)])]],
    ['Inventory',[['Product','Category','Price (L.E)','Stock now','Stock value (L.E)',month==='all'?'Sold':'Sold this month'],...products.map(p=>[p.name||'',p.category||'',n(p.price),n(p.stock),n(p.price)*n(p.stock),sold[p.id]||0])]],
    ['Promo codes',[['Code','Type','Value','Times used','Discount given (L.E)'],...promos.map(c=>{const u=ok.filter(o=>String(o.promo_code||'').toUpperCase()===String(c.code).toUpperCase());return [c.code,c.type||'',n(c.value),u.length,sum(u,o=>n(o.discount_amount))]})]],
    ['Activity',[['Date and time','What','Email','Details'],...events.filter(v=>inM(v.created_at)).map(v=>[new Date(v.created_at).toLocaleString('en-GB'),(NAMES[v.kind]||['',v.kind])[1],v.email||'',serials(v.detail||'')])]]
  ]);
};
window.dhDownloadReport=async function(month){
  const all=async t=>{const out=[];for(let i=0;;i+=1000){const r=await db.from(t).select('*').range(i,i+999);if(r.error)return t==='admin_events'?out:Promise.reject(r.error);out.push(...r.data);if(r.data.length<1000)return out}};
  try{const [o,i,p,c,ev]=await Promise.all(['orders','order_items','products','promo_codes','admin_events'].map(all));
    const a=document.createElement('a');a.href=URL.createObjectURL(window.dhReport(month,{orders:o,items:i,products:p,promos:c,events:ev}));a.download='driphouse-'+(month==='all'?'audit-'+new Date().toLocaleDateString('en-CA'):month)+'.xlsx';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},600000);toast('Excel file downloaded ✓')}
  catch(e){toast('Could not make the file: '+e.message,true)}
};
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#xlsBtn'))dhDownloadReport('all')});
})();

/* DRIPHOUSE admin design: moving side bar, products + reviews, offers & promo codes, shipping, customers, support chat.
   Loaded after admin.html's own script and admin-extra.js. */
(function(){
const P=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I={
 cube:P('<path d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9L12 3z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>'),
 ticket:P('<path d="M3.5 7h17v3.2a1.8 1.8 0 0 0 0 3.6V17h-17v-3.200a1.8 1.8 0 0 0 0-3.6V7z"/><path d="M14.5 7v10" stroke-dasharray="2 2"/>'),
 pct:P('<path d="M12 2.8 14.6 5l3.4-.2.8 3.3 2.9 1.9-1.3 3.1 1.3 3.1-2.9 1.9-.8 3.3-3.4-.2L12 23.4 9.4 21.200l-3.4.2-.8-3.3-2.9-1.9 1.3-3.1-1.3-3.1L5.200 8.1 6 4.800 9.400 5z"/><path d="m9 15.500 6-6M9.3 9.800h.01M14.700 15.200h.01"/>'),
 truck:P('<path d="M2.5 6h11v10h-11zM13.5 9.500h4l3 3.500v3h-7"/><circle cx="6.500" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/>'),
 users:P('<circle cx="9" cy="8.500" r="3.200"/><path d="M3 19.500c.6-3.400 3-5 6-5s5.4 1.6 6 5"/><path d="M15.500 5.600a3.2 3.2 0 0 1 0 5.800M17.500 14.800c2 .7 3.2 2.200 3.500 4.700"/>'),
 pen:P('<path d="M4 20l1-4.500L16.5 4a2.100 2.100 0 0 1 3 3L8 18.500z"/>'),
 trash:P('<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10 11v5M14 11v5"/>'),
 eye:P('<path d="M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>'),
 search:P('<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4 4"/>'),
 down:P('<path d="M12 4v11M7.5 11 12 15.500 16.500 11M5 20h14"/>'),
 x:P('<path d="M6 6l12 12M18 6 6 18"/>'),
 check:P('<path d="m4.500 12.500 5 5L19.500 7"/>'),
 img:P('<rect x="3.500" y="4.500" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.600"/><path d="m4 17 5-4.500 3.500 3 2.500-2.500 5 4.500"/>'),
 smile:P('<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14c1 1.400 2.200 2 3.500 2s2.500-.6 3.500-2M9 9.500h.01M15 9.500h.01"/>'),
 send:P('<path d="M21 3 10.500 13.500M21 3l-6.5 18-4-7.500L3 9.500z"/>')};
const ymd=d=>new Date(d||Date.now()).toLocaleDateString('en-CA'),nice=d=>d?new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}):'';
const initials=s=>String(s||'?').replace(/@.*/,'').split(/[\s._-]+/).filter(Boolean).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'?';
const sku=id=>'DH-'+String(id).padStart(4,'0');
const needSql=m=>`<div class="note" style="margin-bottom:14px">${esc(m)} Run <b>admin_update.sql</b> in Supabase → SQL Editor, then refresh.</div>`;
const head=(ico,title,sub,pill,right)=>`<header class="du-head"><span class="du-ico">${ico}</span><div class="du-t"><h2>${title}${pill?` <em>${pill}</em>`:''}</h2><p>${sub}</p></div><div class="du-acts">${right||''}</div></header>`;
const stat=(l,v,s)=>`<div class="du-stat"><span>${l}</span><strong>${v}</strong>${s?`<small>${s}</small>`:''}</div>`;
const pager=(page,pages,attr)=>{const nums=[...new Set([1,page-1,page,page+1,pages])].filter(n=>n>=1&&n<=pages).sort((a,b)=>a-b);let last=0;return `<div class="du-pager"><button type="button" ${attr}="${page-1}" ${page<=1?'disabled':''}>Prev</button>${nums.map(n=>{const gap=n-last>1?'<i>…</i>':'';last=n;return gap+`<button type="button" ${attr}="${n}" class="${n===page?'on':''}">${n}</button>`}).join('')}<button type="button" ${attr}="${page+1}" ${page>=pages?'disabled':''}>Next</button></div>`};
const sw=(id,on,label,extra='')=>`<label class="du-sw"><input type="checkbox" ${id?`id="${id}"`:''} ${on?'checked':''} ${extra}><i></i>${label?`<span>${label}</span>`:''}</label>`;

/* ============ side bar ============ */
const rail=document.querySelector('.rail'),nav=document.getElementById('nav');
const ri=v=>nav.querySelector(`[data-view="${v}"]`);
const addRi=(v,tip,ico)=>{const b=document.createElement('button');b.className='ri';b.type='button';b.dataset.view=v;b.dataset.tip=tip;b.setAttribute('aria-label',tip);b.innerHTML=ico;nav.appendChild(b);return b};
const deals=addRi('deals','Offers & promo codes',I.pct),ship=addRi('shipping','Shipping & delivery',I.truck),cust=addRi('customers','Customers',I.users);
ri('discounts').innerHTML=I.ticket;ri('discounts').dataset.tip='Discount usage';ri('chats').dataset.tip='Customer support';
ri('offers').hidden=true;
['images','hero'].forEach(v=>{const b=ri(v);if(b)b.hidden=true});
[ri('overview'),ri('products'),ri('orders'),ri('chats'),ri('discounts'),deals,ship,cust,ri('notifs'),ri('images'),ri('hero')].filter(Boolean).forEach(b=>nav.appendChild(b));
rail.insertAdjacentHTML('afterbegin','<span class="glide" aria-hidden="true"></span><span class="notch" aria-hidden="true"></span>');
const glide=rail.querySelector('.glide'),notch=rail.querySelector('.notch');
function place(){
 const key=view==='offers'?'deals':view==='addproduct'||view==='promos'?'products':view;
 nav.querySelectorAll('.ri').forEach(b=>b.classList.toggle('active',b.dataset.view===key));
 const b=ri(key);if(!b||!b.offsetWidth){glide.style.opacity=0;notch.style.opacity=0;return}
 const flat=getComputedStyle(rail).flexDirection==='row',moved=glide.dataset.k&&glide.dataset.k!==key;glide.dataset.k=key;
 if(flat){const want=b.offsetLeft+b.offsetWidth/2-rail.clientWidth/2;rail.scrollTo({left:want,behavior:'smooth'})}
 glide.style.opacity=1;glide.style.width=b.offsetWidth+'px';glide.style.height=b.offsetHeight+'px';
 glide.style.transform=`translate(${b.offsetLeft}px,${b.offsetTop}px)`;
 notch.style.opacity=flat?0:1;notch.style.transform=`translateY(${b.offsetTop+b.offsetHeight/2-9}px)`;
 if(moved){glide.classList.remove('jelly');void glide.offsetWidth;glide.classList.add('jelly')}
}
addEventListener('resize',()=>requestAnimationFrame(place));

/* ============ router ============ */
const VIEWS={deals:dealsView,shipping:shippingView,customers:customersView};
let lastView='';
const baseRender=render;
render=function(){
 const changed=view!==lastView;lastView=view;
 if(VIEWS[view]){
  document.querySelector('.ph').style.display='none';
  try{$('#content').innerHTML=VIEWS[view]()}catch(e){console.error(e);$('#content').innerHTML=`<div class="card">${esc(e.message)}</div>`}
  if(changed){if(view==='shipping')loadShip();if(view==='customers'||view==='deals')loadCustomers()}
 }else{
  baseRender.apply(this,arguments);
  const box=view==='overview'&&$('#content .xbox');
  if(box){const x=box.querySelector('#xlsBtn');x.title=box.querySelector('small')?.textContent||'';x.innerHTML=x.querySelector('svg').outerHTML+'<span class="du-xl">Download Audit (Excel)</span><span class="du-xs">Excel</span>';$('#pageAct').appendChild(x);box.remove()}
  if(view==='products'){drawReviews();const b=$('#productForm')?.elements.namedItem('brand');if(b)brandPicker(b)}
  if(view==='chats'){loadCustomers()}
 }
 if(changed){const c=$('#content');c.classList.remove('du-enter');void c.offsetWidth;c.classList.add('du-enter');clearTimeout(render.t);render.t=setTimeout(()=>c.classList.remove('du-enter'),900)}
 requestAnimationFrame(place);
};
const paint=v=>{if(view===v){$('#content').innerHTML=(VIEWS[v]||productsView)()}};

/* ============ products + reviews ============ */
let pq='',pcat='',rvTab='items',rvRows=null,rvErr='';
const PP=6;
const CATS_LIST=['Pod Systems','Coils & Accessories','Disposables','Liquids'];
function prodRows(){
 const list=products.filter(p=>(!pcat||normCat(p.category)===pcat)&&(!pq||[p.name,p.subtitle,p.brand,sku(p.id)].join(' ').toLowerCase().includes(pq)));
 const pages=Math.max(1,Math.ceil(list.length/PP));catPage=Math.min(Math.max(1,catPage),pages);
 const show=list.slice((catPage-1)*PP,catPage*PP);
 return `<div class="table-wrap"><table class="du-table"><thead><tr><th class="l">Product</th><th>SKU</th><th>Category</th><th>Price (EGP)</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody>${show.map(p=>{const st=Number(p.stock)||0,dc=Number(p.discount_percent)||0;return `<tr><td class="l"><div class="du-who"><label class="du-pic" title="Change image">${pthumb(p)}<i>${I.img}</i><input type="file" accept="image/*" data-rowimg="${esc(p.id)}" aria-label="Change image of ${esc(p.name)}"></label><span><b>${esc(p.name)}</b><small>${esc(p.subtitle||p.brand||'')}</small></span></div></td><td class="mono">${sku(p.id)}</td><td>${esc(p.category||'—')}</td><td><span>${money(p.price)}${dc?` <span class="du-tag mint">-${dc}%</span>`:''}</span></td><td>${st} in stock</td><td><span class="du-tag ${st<=0?'red':st<=10?'gold':'mint'}">${st<=0?'Out of stock':st<=10?'Low stock':'In stock'}</span></td><td><div class="du-ib"><button type="button" data-details="${esc(p.id)}" title="Edit" aria-label="Edit">${I.pen}</button><button type="button" class="red" data-delete-product="${esc(p.id)}" title="Delete" aria-label="Delete">${I.trash}</button></div></td></tr>`}).join('')||`<tr><td colspan="7" class="empty">${products.length?'No product matches.':'No products yet. Press “Add product”.'}</td></tr>`}</tbody></table></div>
 <div class="du-foot"><span>Showing ${list.length?(catPage-1)*PP+1:0}–${(catPage-1)*PP+show.length} of ${list.length} products</span>${pager(catPage,pages,'data-pp')}</div>`;
}
function addModal(){
 const opt=(a,sel)=>a.map(x=>`<option value="${esc(x[0])}" ${x[0]===sel?'selected':''}>${esc(x[1])}</option>`).join('');
 const f=(label,inner,cls='')=>`<label class="af ${cls}"><span>${label}</span>${inner}</label>`;
 return `<div class="dm" id="apm"><form id="productForm" class="dm-card" novalidate>
 <div class="dm-top"><h3>Add product</h3><button type="button" class="dm-x" data-dmx aria-label="Close">${I.x}</button></div>
 <div class="dm-grid">
 ${f('Product name *','<input name="name" maxlength="120" placeholder="Enter product name" required>')}
 ${f('Category *',`<select name="category" required>${opt([['','Select category'],...CATS_LIST.map(c=>[c,c])],'')}</select>`)}
 ${f('Stock quantity *','<input name="stock" id="apStock" type="number" min="0" step="1" placeholder="0" required>')}
 ${f('Price (EGP) *','<input name="price" type="number" min="0" step="0.01" placeholder="0.00" required>')}
 ${f('Discount (%)','<input name="discount_percent" type="number" min="0" max="90" step="1" value="0">')}
 ${f('Brand','<input name="brand" placeholder="e.g. Brand name">')}
 ${f('Flavors (comma separated)','<input name="flavors" placeholder="Blueberry, Mint">')}
 ${f('Ice level','<input name="ice_level" placeholder="e.g. Ice, No ice">')}
 ${f('Draw type','<input name="draw_type" placeholder="e.g. MTL, DL">')}
 ${f('Product type','<input name="product_type" placeholder="e.g. Pod kit">')}
 ${f('Nicotine strength',`<select name="nicotine_strength">${opt(['','0mg','3mg','6mg','12mg','18mg','20mg','25mg','30mg','50mg'].map(x=>[x,x||'Not set']),'')}</select>`)}
 ${f('Status',`<select id="apStatus">${opt([['in','In stock'],['out','Out of stock (stock 0)']],'in')}</select>`)}
 ${f('Description <em id="descCnt">0 / 1500</em>','<textarea name="description" id="descTa" maxlength="1500" rows="4" placeholder="Describe the product"></textarea>','wide')}
 <div class="af wide"><span>Product image</span><label class="dropzone" id="dropzone">${I.img}<b>Drag and drop or click to upload</b><small>PNG, JPG, WEBP</small><input type="file" accept="image/*" data-prod-file="new"></label><input type="hidden" name="image_url" id="newImgUrl"><div class="up-prev" id="newPrevWrap" hidden><img id="newImgPrev" alt="" hidden><button type="button" id="newImgClear" aria-label="Remove image">×</button></div></div>
 <div class="af wide du-row">${sw('','', 'Show stars','name="show_rating"')}${sw('',true,'Mark as new','name="is_new"')}</div>
 </div>
 <div class="dm-foot"><button type="button" class="du-btn ghost" data-dmx>Cancel</button><button class="du-btn" type="submit">Save product</button></div></form></div>`;
}
productsView=function(){
 return `<section class="du-panel">${head(I.cube,'Products','Manage store inventory, pricing, and stock',products.length+' products',
  `<label class="du-search">${I.search}<input id="pq" type="search" placeholder="Search products" value="${esc(pq)}"></label><select id="pcat" class="du-select"><option value="">Filter: All categories</option>${CATS_LIST.map(c=>`<option ${c===pcat?'selected':''}>${esc(c)}</option>`).join('')}</select><button type="button" class="du-btn" id="apOpen">+ Add product</button>`)}
 <div id="prodBody">${prodRows()}</div></section>
 <section class="du-panel" id="rvPanel">${head(P('<path d="m12 3.500 2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 17l-5.200 2.700 1-5.900-4.3-4.100 5.900-.8z"/>'),'Reviews','Moderate what customers write about the store and about each item. The two lists are separate.','',
  `<button type="button" class="du-tab" data-rvtab="items">Item reviews <span class="rv-badge" id="rvBadgeItems" hidden></span></button><button type="button" class="du-tab" data-rvtab="shop">Customer reviews <span class="rv-badge" id="rvBadge" hidden></span></button>`)}<div id="rvBody"><div class="empty">Loading reviews…</div></div></section>${addModal()}`;
};
function paintReviews(){
 const box=$('#rvBody');if(!box)return;
 document.querySelectorAll('[data-rvtab]').forEach(b=>b.classList.toggle('on',b.dataset.rvtab===rvTab));
 if(rvErr){box.innerHTML=`<div class="note">${esc(rvErr)}</div>`;return}
 const rows=(rvRows||[]).filter(r=>rvTab==='shop'?String(r.product_id)==='store':String(r.product_id)!=='store');
 box.innerHTML=rows.map(r=>`<article class="du-review"><span class="du-av">${esc(initials(r.reviewer_name))}</span><div class="du-rv"><div><b>${esc(r.reviewer_name||'Customer')}</b> <span class="du-stars">${'★'.repeat(Number(r.rating)||0)}${'☆'.repeat(5-(Number(r.rating)||0))}</span> <span class="du-tag ${r.status==='approved'?'mint':r.status==='pending'?'gold':'red'}">${esc(r.status==='rejected'?'hidden':r.status)}</span></div><small>${rvTab==='items'?esc(reviewLabel(r.product_id))+' · ':''}${nice(r.created_at)}</small><p>${r.body?esc(r.body):'Rating only, no written comment.'}</p></div><div class="du-ib">${r.status==='approved'?`<button type="button" data-rv="rejected" data-id="${esc(r.id)}" title="Hide">${I.x}</button>`:`<button type="button" data-rv="approved" data-id="${esc(r.id)}" title="Approve">${I.check}</button>`}<button type="button" class="red" data-rv="delete" data-id="${esc(r.id)}" title="Delete">${I.trash}</button></div></article>`).join('')||`<div class="empty">No ${rvTab==='shop'?'customer':'item'} reviews yet.</div>`;
}
async function drawReviews(){
 paintReviews();
 const {data,error}=await db.from('product_reviews').select('id,product_id,reviewer_name,rating,body,status,created_at').order('created_at',{ascending:false}).limit(300);
 rvErr=error?'Reviews could not be loaded ('+error.message+').':'';rvRows=data||[];paintReviews();refreshReviewBadge();
}

/* details window also edits price, stock and discount now */
const baseDetails=openDetails;
openDetails=function(id){baseDetails(id);const p=products.find(x=>String(x.id)===String(id));if(!p)return;const f=$('#detailsForm').elements;f.namedItem('price').value=p.price??0;f.namedItem('stock').value=p.stock??0;f.namedItem('discount_percent').value=p.discount_percent??0;const b=f.namedItem('brand');if(b)brandPicker(b)};
{const n=$('#detailsForm').elements.namedItem('name'),row=document.createElement('div');row.className='du-three';row.innerHTML='<label>Price (EGP)<input class="field" name="price" type="number" min="0" step="0.01" required></label><label>Stock<input class="field" name="stock" type="number" min="0" step="1" required></label><label>Discount (%)<input class="field" name="discount_percent" type="number" min="0" max="90" step="1"></label>';(n.closest('label')||n).after(row)}

async function changeImage(input){
 const id=input.dataset.rowimg,file=input.files[0];input.value='';if(!file)return;toast('Uploading…');
 try{const url=await uploadImg('product-images','product',file);
  const {data,error}=await db.from('products').update({image_url:url}).eq('id',id).select();
  if(error||!data||!data.length)throw new Error(error?error.message:'no permission');
  const p=products.find(x=>String(x.id)===String(id));if(p)p.image_url=url;
  if(view==='products')$('#prodBody').innerHTML=prodRows();toast('Image changed ✓')}
 catch(e){toast('Could not change the image: '+e.message,true)}
}

/* ============ brand list: liquid brands for Liquids, vape brands for everything else ============ */
const BRANDS={
 liquid:['Bazooka','Dinner Lady','Dr. Vapes','Frisky','Just Juice','Nasty Juice','Pod Salt','Ruthless','Tokyo','Vampire Vape','VGOD'],
 vape:['Aspire','Elf Bar','GeekVape','Innokin','Lost Mary','Lost Vape','OXVA','SMOK','Uwell','Vaporesso','Voopoo','VOZOL','Waka']};
const NEW_BRAND='__new';
function brandList(cat){
 const liquid=cat==='Liquids',out=new Map(BRANDS[liquid?'liquid':'vape'].map(b=>[b.toLowerCase(),b]));
 /* brands already saved on your products join the list */
 products.forEach(p=>{const b=String(p.brand||'').trim();if(b&&(normCat(p.category)==='Liquids')===liquid&&!out.has(b.toLowerCase()))out.set(b.toLowerCase(),b)});
 return [...out.values()].sort((a,b)=>a.localeCompare(b,'en',{sensitivity:'base'}));
}
function brandPicker(input){
 const form=input.form,catEl=form.elements.namedItem('category');
 let sel=input.previousElementSibling;
 if(!sel||!sel.classList.contains('du-brand')){
  sel=document.createElement('select');sel.className='du-brand '+(input.className||'');sel.setAttribute('aria-label','Brand');input.before(sel);
  sel.addEventListener('change',()=>{const add=sel.value===NEW_BRAND;input.hidden=!add;input.value=add?'':sel.value;if(add)input.focus()});
  catEl&&catEl.addEventListener('change',()=>{input.value='';brandPicker(input)});
  input.addEventListener('change',()=>{const v=input.value.trim();input.value=brandList(normCat(catEl.value)).find(b=>b.toLowerCase()===v.toLowerCase())||v});
  input.placeholder='Write the new brand';input.maxLength=60;
 }
 const cat=catEl&&catEl.value?normCat(catEl.value):'',current=input.value.trim();
 const list=cat?brandList(cat):[];
 const found=list.find(b=>b.toLowerCase()===current.toLowerCase());
 if(current&&!found)list.unshift(current);
 sel.disabled=!cat;
 sel.innerHTML=cat?`<option value="">Choose ${cat==='Liquids'?'liquid':'vape'} brand</option>`+list.map(b=>`<option>${esc(b)}</option>`).join('')+`<option value="${NEW_BRAND}">+ Add new brand</option>`:'<option value="">Choose the category first</option>';
 sel.value=found||current;input.value=found||current;input.hidden=true;
}

/* ============ order details ============ */
function orderSheet(id){
 const o=orders.find(x=>String(x.id)===String(id));if(!o)return;
 const items=orderItems.filter(i=>String(i.order_id)===String(o.id));
 const sub=items.reduce((s,i)=>s+Number(i.qty||0)*Number(i.price||0),0),wel=Number(o.welcome_discount||0),dis=Number(o.discount_amount||0),total=Number(o.total||0);
 const fee=items.length?Math.round((total-Math.max(sub-wel-dis,0))*100)/100:null;
 const st=String(o.status||'pending'),ph=String(o.phone||'').trim(),em=String(o.customer_email||'').trim();
 const row=(l,v,c='')=>`<div class="du-line2 ${c}"><span>${l}</span><b>${v}</b></div>`;
 openSheet(`<div class="dm-card"><div class="dm-top"><h3>Order ${esc(dhSerial(o.id))} <span class="du-tag ${st==='cancelled'?'red':st==='delivered'?'mint':'gold'}">${esc(st==='pending'?'New':st)}</span></h3><button type="button" class="dm-x" data-dmx aria-label="Close">${I.x}</button></div>
 <div class="du-box"><h4>Customer</h4>${row('Name',esc(o.customer_name||'—'))}${row('Phone',ph?`<a href="tel:${esc(ph.replace(/[^0-9+]/g,''))}">${esc(ph)}</a>`:'—')}${row('Email',em?`<a href="mailto:${esc(em)}">${esc(em)}</a>`:'—')}${row('Date',o.created_at?esc(new Date(o.created_at).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})):'—')}</div>
 <div class="du-box"><h4>Delivery address</h4><div class="du-addr">${addrCell(o.address)}</div></div>
 <div class="du-box"><h4>Items</h4>${items.map(i=>{const p=products.find(x=>String(x.id)===String(i.product_id));return `<div class="du-item">${pthumb(p||{name:i.name})}<span><b>${esc(i.name)}</b><small>${esc(i.qty)} × ${money(i.price)} EGP</small></span><strong>${money(Number(i.qty)*Number(i.price))}</strong></div>`}).join('')||'<small>No items saved for this order.</small>'}</div>
 <div class="du-box">${items.length?row('Items',money(sub)+' EGP'):''}${wel?row('Welcome discount','− '+money(wel)+' EGP'):''}${dis?row('Promo '+esc(o.promo_code||''),'− '+money(dis)+' EGP'):''}${fee!==null&&fee>=0?row('Delivery',fee?money(fee)+' EGP':'Free'):''}${row('Total',money(total)+' EGP','total')}${row('Payment',o.payment_method==='cash'||!o.payment_method?'Cash on delivery':esc(o.payment_method))}${o.cancel_reason?row('Cancel reason',esc(String(o.cancel_reason).replace(/_/g,' '))+(o.cancel_comment?' — '+esc(o.cancel_comment):'')):''}</div></div>`);
}

/* ============ offers & promo codes ============ */
let dq='',ds='';
const today=()=>ymd();
function codeState(p){const t=today(),u=usedOf(p.code);if(p.ends_at&&p.ends_at<t)return['red','Expired'];if(p.max_uses&&u>=p.max_uses)return['red','Used up'];if(!p.active)return['gold','Paused'];if(p.starts_at&&p.starts_at>t)return['gold','Scheduled'];return['mint','Active']}
const valText=p=>p.type==='percent'?Number(p.value)+'% off':money(p.value)+' EGP off';
const newCode=()=>'DRIP'+Array.from(crypto.getRandomValues(new Uint8Array(5)),x=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[x%32]).join('');
function dealRows(){
 const list=promos.filter(p=>(!dq||(p.code+' '+(p.title||'')).toLowerCase().includes(dq))&&(!ds||codeState(p)[1]===ds));
 return `<div class="table-wrap"><table class="du-table"><thead><tr><th class="l">Offer / Code</th><th>Type</th><th>Discount</th><th>Usage / Limit</th><th>Validity</th><th>Status</th><th>Actions</th></tr></thead><tbody>${list.map(p=>{const s=codeState(p),lim=p.per_user_limit===undefined?1:p.per_user_limit;return `<tr><td class="l"><span><b>${esc(p.title||p.code)}</b><br><span class="du-code">${esc(p.code)}</span></span></td><td>${p.type==='percent'?'Percentage':'Fixed amount'}</td><td>${valText(p)}</td><td><span>${usedOf(p.code)} / ${p.max_uses||'∞'}<br><small>${lim?lim+' per customer':'unlimited per customer'}</small></span></td><td><span>${p.starts_at?nice(p.starts_at):nice(p.created_at)}<br><small>${p.ends_at?'to '+nice(p.ends_at):'no end date'}</small></span></td><td><span class="du-tag ${s[0]}">${s[1]}</span></td><td><div class="du-ib"><button type="button" data-deal="${esc(p.id)}" title="Edit">${I.pen}</button><button type="button" class="red" data-dealdel="${esc(p.id)}" title="Delete">${I.trash}</button></div></td></tr>`}).join('')||'<tr><td colspan="7" class="empty">No promo codes yet.</td></tr>'}</tbody></table></div>`;
}
function dealsView(){
 const live=promos.filter(p=>codeState(p)[1]==='Active').length,used=valid().filter(o=>o.promo_code);
 return `<section class="du-panel">${head(I.pct,'Offers &amp; Discounts','Promo codes, limits and the home page banner',live+' active',
  `<label class="du-search">${I.search}<input id="dq" type="search" placeholder="Search offers" value="${esc(dq)}"></label><select id="ds" class="du-select">${['','Active','Scheduled','Paused','Expired','Used up'].map(x=>`<option value="${x}" ${x===ds?'selected':''}>${x||'Status: All'}</option>`).join('')}</select><button type="button" class="du-btn ghost" data-go="offers">Home page banners</button><button type="button" class="du-btn" data-deal="new">+ Create offer</button>`)}
 ${promoErr?needSql('Promo codes are not ready ('+promoErr+').'):promos.length&&promos[0].per_user_limit===undefined?needSql('Titles, start dates, per-customer limits and banners are not installed yet.'):''}
 <div class="du-stats three">${stat('Active offers',live)}${stat('Total redemptions',used.length)}${stat('Sales with a code (EGP)',money(used.reduce((s,o)=>s+Number(o.total||0),0)))}</div>
 <form class="du-quick" id="quickCode"><h4>Create promo code</h4><div class="du-qgrid">
  <label class="af"><span>Code</span><div class="du-join"><input name="code" id="qCode" maxlength="30" placeholder="SUMMER20" required><button type="button" id="qGen">Generate</button></div></label>
  <label class="af"><span>Type</span><select name="type"><option value="percent">Percentage (%)</option><option value="fixed">Fixed (EGP)</option></select></label>
  <label class="af"><span>Discount value</span><input name="value" type="number" min="0.01" step="0.01" placeholder="20" required></label>
  <label class="af"><span>Maximum uses</span><input name="max_uses" type="number" min="1" step="1" placeholder="Unlimited"></label>
  <label class="af"><span>Valid from</span><input name="starts_at" type="date" value="${today()}"></label>
  <label class="af"><span>Valid until</span><input name="ends_at" type="date"></label></div>
  <div class="du-qfoot">${sw('',true,"Send to customers' notifications",'name="notify"')}<button class="du-btn" type="submit">Add promo code</button></div></form>
 <div id="dealBody">${dealRows()}</div></section>`;
}
async function announce(code,type,val){
 const off=type==='percent'?val+'%':val+' L.E';
 const a=await db.from('announcements').insert({kind:'promo',promo_code:code,title_en:'A New Promo Code Is Here! 🎉',title_ar:'كود خصم جديد وصل! 🎉',body_en:`Good news! We've got a special offer for you! Use promo code ${code} at checkout and enjoy ${off} OFF your order. Don't miss out on this exclusive deal!`,body_ar:`أخبار حلوة! عندنا عرض ليك! استخدم كود ${code} عند إتمام الطلب واحصل على خصم ${off}. ما تفوتش العرض!`,is_active:true});
 if(a.error)toast('Code saved, but the notification was not sent: '+a.error.message,true);
}
/* one home page banner per code, matched by its description */
async function syncBanner(row,show){
 const desc=`Use code ${row.code} at checkout`;
 const found=siteOffers.find(o=>o.description===desc);
 if(!show){if(found)await db.from('site_offers').delete().eq('id',found.id);return}
 const day=(d,end)=>d?new Date(d+(end?'T23:59:59':'T00:00:00')).toISOString():null;
 const o={title:row.title||row.code,kicker:'LIMITED TIME OFFER',discount_text:row.type==='percent'?row.value+'% OFF':row.value+' EGP OFF',description:desc,button_text:'Shop now ↗',button_url:'#shop',image_url:row.banner_url||null,starts_at:day(row.starts_at),ends_at:day(row.ends_at,true),priority:1,is_active:row.active,updated_at:new Date().toISOString()};
 const r=found?await db.from('site_offers').update(o).eq('id',found.id):await db.from('site_offers').insert(o);
 if(r.error)toast('Code saved, but the home page banner was not: '+r.error.message,true);
}
async function saveCode(row,id){
 const run=r=>id?db.from('promo_codes').update(r).eq('id',id).select():db.from('promo_codes').insert(r).select();
 let {data,error}=await run(row);
 if(error&&/title|starts_at|per_user_limit|banner_url/.test(error.message)){
  if((row.starts_at&&row.starts_at>today())||(row.per_user_limit!==undefined&&row.per_user_limit!==1)||row.banner_url){toast('Run admin_update.sql in Supabase first: start dates, per-customer limits and banners need it.',true);return false}
  const r={...row};delete r.title;delete r.starts_at;delete r.per_user_limit;delete r.banner_url;({data,error}=await run(r));
 }
 if(error){toast(/duplicate|unique/i.test(error.message)?'That promo code already exists.':'Could not save: '+error.message,true);return false}
 if(!data||!data.length){toast('Nothing was saved. Your account may not have permission.',true);return false}
 return true;
}
function dealModal(id){
 const p=id==='new'?{type:'percent',active:true,per_user_limit:1,starts_at:today()}:promos.find(x=>String(x.id)===String(id));if(!p)return;
 const lim=p.per_user_limit===undefined?1:p.per_user_limit,mode=lim===null?'none':lim===1?'one':'custom';
 const hasBanner=siteOffers.some(o=>o.description===`Use code ${p.code} at checkout`);
 const v=x=>esc(x??'');
 openSheet(`<form class="dm-card" id="dealForm" data-id="${id==='new'?'':esc(id)}">
 <div class="dm-top"><h3>${id==='new'?'Create offer':'Edit offer'}</h3><button type="button" class="dm-x" data-dmx>${I.x}</button></div>
 <div class="dm-grid">
 <label class="af wide"><span>Offer title *</span><input name="title" maxlength="120" required placeholder="Summer sale" value="${v(p.title||p.code)}"></label>
 <label class="af wide"><span>Promo code *</span><div class="du-join"><input name="code" id="mCode" maxlength="30" required value="${v(p.code)}" ${id==='new'?'':'readonly'}>${id==='new'?'<button type="button" id="mGen">Generate</button>':''}</div></label>
 <label class="af"><span>Discount type</span><select name="type"><option value="percent" ${p.type==='percent'?'selected':''}>% Percentage</option><option value="fixed" ${p.type==='fixed'?'selected':''}>EGP Fixed</option></select></label>
 <label class="af"><span>Discount value *</span><input name="value" type="number" min="0.01" step="0.01" required value="${v(p.value)}"></label>
 <label class="af"><span>Minimum order value (EGP)</span><input name="min_total" type="number" min="0" step="1" value="${v(Number(p.min_total)||'')}" placeholder="0"></label>
 <label class="af"><span>Total code usage cap</span><input name="max_uses" type="number" min="1" step="1" value="${v(p.max_uses)}" placeholder="Unlimited"></label>
 <label class="af"><span>Usage limit per customer</span><select name="limit" id="mLimit"><option value="one" ${mode==='one'?'selected':''}>1 per customer</option><option value="none" ${mode==='none'?'selected':''}>Unlimited</option><option value="custom" ${mode==='custom'?'selected':''}>Custom</option></select></label>
 <label class="af" id="mCustomBox" ${mode==='custom'?'':'hidden'}><span>Times per customer</span><input name="custom" type="number" min="2" step="1" value="${mode==='custom'?v(lim):2}"></label>
 <label class="af"><span>Valid from *</span><input name="starts_at" type="date" required value="${v(p.starts_at||ymd(p.created_at))}"></label>
 <label class="af"><span>Valid until</span><input name="ends_at" type="date" value="${v(p.ends_at)}"></label>
 <div class="af wide"><span>Offer banner (1200×400)</span><label class="dropzone">${I.img}<b>Click to upload a banner</b><small>PNG, JPG, WEBP up to 5MB</small><input type="file" accept="image/*" id="bannerFile"></label><input type="hidden" name="banner_url" id="bannerUrl" value="${v(p.banner_url)}"><img id="bannerPrev" class="du-banner" alt="" ${p.banner_url?`src="${v(p.banner_url)}"`:'hidden'}></div>
 <div class="af wide">${sw('',hasBanner,'Display banner on website home page','name="show_banner"')}${sw('',p.active!==false,'Active immediately','name="active"')}${sw('',false,"Send to customers' notifications",'name="notify"')}</div>
 </div><div class="dm-foot"><button type="button" class="du-btn ghost" data-dmx>Cancel</button><button class="du-btn" type="submit">Save offer</button></div></form>`);
}

/* ============ shipping ============ */
const DEF_ZONES=[['Cairo & Giza',['Cairo','Giza'],'1–2 days'],['Alexandria & Delta',['Alexandria','Beheira','Dakahlia','Damietta','Gharbia','Kafr El Sheikh','Monufia','Qalyubia','Sharqia'],'2–3 days'],['Canal Cities',['Ismailia','Port Said','Suez'],'2–3 days'],['Upper Egypt',['Aswan','Asyut','Beni Suef','Faiyum','Luxor','Minya','New Valley','Qena','Sohag'],'3–5 days'],['Red Sea & Sinai',['North Sinai','Red Sea','South Sinai'],'4–6 days'],['Matrouh & North Coast',['Matrouh'],'3–5 days']].map(z=>({name:z[0],govs:z[1],eta:z[2],active:true}));
let zones=null,freeOver=0,firstFree=false,shipReady=false;
const unq=v=>Number(String(v).replace(/"/g,''))||0;
async function loadShip(){
 const {data}=await db.from('site_settings').select('key,value').in('key',['shipping_zones','free_shipping_over','free_first_order']);
 zones=null;freeOver=0;firstFree=false;
 (data||[]).forEach(r=>{if(r.key==='shipping_zones'){try{const z=JSON.parse(r.value);if(Array.isArray(z))zones=z}catch(e){}}if(r.key==='free_shipping_over')freeOver=unq(r.value);if(r.key==='free_first_order')firstFree=unq(r.value)===1});
 if(!zones)zones=DEF_ZONES.map(z=>({...z,govs:[...z.govs]}));
 shipReady=true;paint('shipping');
}
const zoneFee=z=>{const f=[...new Set(z.govs.map(govFeeFor))].sort((a,b)=>a-b);return !f.length?'—':f.length===1?money(f[0]):money(f[0])+' – '+money(f[f.length-1])};
function shippingView(){
 if(!shipReady)return '<section class="du-panel"><div class="empty">Loading shipping settings…</div></section>';
 const live=zones.filter(z=>z.active!==false).length;
 return `<section class="du-panel">${head(I.truck,'Shipping &amp; Delivery','Manage delivery rates and shipping zones','Active',`<button type="button" class="du-btn" data-zone="new">+ Add zone</button>`)}
 <div class="du-stats three">${stat('Base delivery rate','EGP '+money(feeVal),'used when a governorate has no fee of its own')}${stat('Free shipping',freeOver?'EGP '+money(freeOver)+'+':'Off',firstFree?'first order also ships free':'')}${stat('Active zones',live,'of '+zones.length)}</div>
 <form class="du-quick du-line" id="freeForm">${sw('freeOn',freeOver>0,'Free shipping above threshold')}<div class="du-join"><input id="freeVal" type="number" min="1" step="1" value="${freeOver||2500}" aria-label="Free shipping from (EGP)"><button type="submit">Save</button></div>${sw('firstOn',firstFree,'First order ships free')}</form>
 <div class="table-wrap"><table class="du-table"><thead><tr><th class="l">Zone / Region</th><th>Delivery fee (EGP)</th><th>Estimated time</th><th>Status</th><th>Actions</th></tr></thead><tbody>${zones.map((z,i)=>`<tr><td class="l"><span><b>${esc(z.name)}</b><br><small>${esc(z.govs.join(', '))}</small></span></td><td>${zoneFee(z)}</td><td>${esc(z.eta||'—')}</td><td>${sw('',z.active!==false,'',`data-zon="${i}" aria-label="Deliver to ${esc(z.name)}"`)}</td><td><div class="du-ib"><button type="button" data-zone="${i}" title="Edit">${I.pen}</button><button type="button" class="red" data-zonedel="${i}" title="Delete zone">${I.trash}</button></div></td></tr>`).join('')||'<tr><td colspan="5" class="empty">No zones.</td></tr>'}</tbody></table></div></section>
 ${feeSection()}`;
}
async function setting(key,value){const {data,error}=await db.from('site_settings').upsert({key,value,updated_at:new Date().toISOString()},{onConflict:'key'}).select();if(error||!data||!data.length){toast('Could not save: '+(error?error.message:'no permission'),true);return false}return true}
async function dropSetting(key){const {error}=await db.from('site_settings').delete().eq('key',key);if(error){toast('Could not switch it off: '+error.message+'. Run admin_update.sql.',true);return false}const c=await db.from('site_settings').select('key').eq('key',key);if(c.data&&c.data.length){toast('Could not switch it off. Run admin_update.sql in Supabase first.',true);return false}return true}
function zoneModal(i){
 const z=i==='new'?{name:'',govs:[],eta:'2–3 days',active:true}:zones[+i];
 const fee=z.govs.length?govFeeFor(z.govs[0]):feeVal;
 openSheet(`<form class="dm-card" id="zoneForm" data-i="${esc(i)}"><div class="dm-top"><h3>${i==='new'?'Add zone':'Edit zone'}</h3><button type="button" class="dm-x" data-dmx>${I.x}</button></div>
 <div class="dm-grid"><label class="af wide"><span>Zone name *</span><input name="name" maxlength="60" required value="${esc(z.name)}"></label>
 <label class="af"><span>Delivery fee (EGP) *</span><input name="fee" type="number" min="0" step="1" required value="${fee}"></label>
 <label class="af"><span>Estimated time</span><input name="eta" maxlength="30" value="${esc(z.eta||'')}"></label>
 <div class="af wide"><span>Governorates in this zone</span><div class="du-checks">${FEE_GOVS.map(g=>`<label><input type="checkbox" name="g" value="${esc(g)}" ${z.govs.includes(g)?'checked':''}>${esc(g)}</label>`).join('')}</div></div></div>
 <div class="dm-foot"><button type="button" class="du-btn ghost" data-dmx>Cancel</button><button class="du-btn" type="submit">Save zone</button></div></form>`);
}

/* ============ customers ============ */
let cust_=null,custErr='',cq='',cgov='',cstat='',csort='new',cpage=1,custBusy=false;
async function loadCustomers(){
 if(custBusy)return;custBusy=true;
 const r=await db.rpc('admin_customers');custBusy=false;
 if(r.error){custErr=r.error.message;cust_=[]}else{custErr='';cust_=r.data||[]}
 paint('customers');if(view==='chats'){drawThreads();drawHead();drawMessages()}
}
const kind=c=>c.role==='admin'?'admin':c.blocked?'blocked':c.status||(c.orders>0?'active':'inactive');
const KIND={admin:['gold','Admin'],blocked:['red','Blocked'],vip:['gold','VIP'],active:['mint','Active'],inactive:['grey','Inactive']};
/* the customer's chosen avatar, or the first letters of the name */
const face=(c,name)=>{const k=String(c&&c.avatar||''),src=/^a([1-9]|10)$/.test(k)?'avatars/'+k+'.webp':(Object.prototype.hasOwnProperty.call(window.DH_AV||{},k)?window.DH_AV[k]:'');return `<span class="du-av">${src?`<img src="${src}" alt="">`:esc(initials(name))}</span>`};
const cname=c=>c.name||String(c.email||'').split('@')[0];
const addrText=c=>{if(c.note_address)return c.note_address;const a=c.home||{};return [a.street,a.city,a.governorate].filter(Boolean).join(', ')};
function custRows(){
 let list=(cust_||[]).filter(c=>(!cq||[cname(c),c.email,c.phone,addrText(c)].join(' ').toLowerCase().includes(cq))&&(!cgov||c.governorate===cgov)&&(!cstat||kind(c)===cstat));
 if(csort==='orders')list=[...list].sort((a,b)=>b.orders-a.orders);if(csort==='spent')list=[...list].sort((a,b)=>b.spent-a.spent);if(csort==='name')list=[...list].sort((a,b)=>cname(a).localeCompare(cname(b)));
 const pages=Math.max(1,Math.ceil(list.length/8));cpage=Math.min(Math.max(1,cpage),pages);const show=list.slice((cpage-1)*8,cpage*8);
 return `<div class="table-wrap"><table class="du-table"><thead><tr><th class="l">Customer</th><th>Email &amp; phone</th><th>City / Address</th><th>Orders</th><th>Total spent (EGP)</th><th>Status</th><th>Actions</th></tr></thead><tbody>${show.map(c=>{const k=KIND[kind(c)];return `<tr><td class="l"><div class="du-who">${face(c,cname(c))}<span><b>${esc(cname(c))}</b><small>since ${nice(c.joined)}</small></span></div></td><td><span>${esc(c.email)}<br><small>${esc(c.phone||'—')}</small></span></td><td><span>${esc(c.governorate||'—')}<br><small>${esc(addrText(c))}</small></span></td><td>${c.orders}</td><td>${money(c.spent)}</td><td><span class="du-tag ${k[0]}">${k[1]}</span></td><td><div class="du-ib"><button type="button" data-cust="${esc(c.id)}" title="View">${I.eye}</button><button type="button" data-cust="${esc(c.id)}" title="Edit">${I.pen}</button>${c.role==='admin'?'':`<button type="button" class="red" data-custdel="${esc(c.id)}" title="Delete">${I.trash}</button>`}</div></td></tr>`}).join('')||`<tr><td colspan="7" class="empty">${cust_===null?'Loading customers…':'No customers match.'}</td></tr>`}</tbody></table></div>
 <div class="du-foot"><span>Showing ${show.length} of ${list.length} customers</span>${pager(cpage,pages,'data-cp')}</div>`;
}
function customersView(){
 const l=cust_||[],orderN=l.reduce((s,c)=>s+Number(c.orders||0),0),spent=l.reduce((s,c)=>s+Number(c.spent||0),0);
 const govs=[...new Set(l.map(c=>c.governorate).filter(Boolean))].sort();
 return `<section class="du-panel">${head(I.users,'Customers','All accounts in your store',l.length+' accounts','<button type="button" class="du-btn" id="addCust">+ Add customer</button>')}
 ${custErr?needSql('The customers list is not installed yet ('+custErr+').'):''}
 <div class="du-stats">${stat('All accounts',l.length)}${stat('Active buyers',l.filter(c=>c.orders>0).length)}${stat('VIP members',l.filter(c=>c.status==='vip').length)}${stat('Avg order value',orderN?'EGP '+money(spent/orderN):'—')}</div>
 <div class="du-filters"><label class="du-search">${I.search}<input id="cq" type="search" placeholder="Search name, email, phone" value="${esc(cq)}"></label><select id="cgov" class="du-select"><option value="">City: All</option>${govs.map(g=>`<option ${g===cgov?'selected':''}>${esc(g)}</option>`).join('')}</select><select id="cstat" class="du-select"><option value="">Status: All</option>${Object.entries(KIND).map(([v,k])=>`<option value="${v}" ${v===cstat?'selected':''}>${k[1]}</option>`).join('')}</select><select id="csort" class="du-select">${[['new','Sort: Newest'],['orders','Sort: Most orders'],['spent','Sort: Most spent'],['name','Sort: Name']].map(x=>`<option value="${x[0]}" ${x[0]===csort?'selected':''}>${x[1]}</option>`).join('')}</select></div>
 <div id="custBody">${custRows()}</div></section>`;
}
function custDrawer(id){
 const c=(cust_||[]).find(x=>x.id===id);if(!c)return;const k=KIND[kind(c)],adm=c.role==='admin';
 const mine=orders.filter(o=>o.user_id===c.id).slice(0,5);
 const spot=(Array.isArray(c.addresses)?c.addresses:[]).find(a=>a&&a.def&&a.lat&&a.lng);
 const row=(label,field)=>`<label class="cf"><span>${label}</span>${field}</label>`;
 openSheet(`<form class="dm-card side cd" id="custForm" data-id="${esc(c.id)}"><div class="dm-top"><h3>Edit Customer</h3><button type="button" class="dm-x" data-dmx aria-label="Close">${I.x}</button></div>
 <div class="cd-who">${face(c,cname(c))}<b>${esc(cname(c))}</b><span class="du-tag ${k[0]}">${k[1]}</span></div>
 ${row('Full Name',`<input name="full_name" maxlength="80" autocomplete="off" value="${esc(c.name||'')}">`)}
 ${row('Email',`<input value="${esc(c.email)}" readonly title="Used to sign in. It cannot be changed here.">`)}
 ${row('Phone',`<input name="phone" type="tel" maxlength="20" autocomplete="off" value="${esc(c.phone||'')}">`)}
 ${row('City / Address',`<input name="address" maxlength="400" autocomplete="off" value="${esc(addrText(c))}">`)}
 ${adm?'':row('Status',`<select name="status"><option value="">Automatic</option>${['active','vip','inactive'].map(s=>`<option value="${s}" ${c.status===s?'selected':''}>${KIND[s][1]}</option>`).join('')}</select>`)}
 ${spot?`<a class="du-map" target="_blank" rel="noopener" href="https://www.google.com/maps?q=${Number(spot.lat)},${Number(spot.lng)}">Open the customer’s saved location in Google Maps</a>`:''}
 <div class="cd-box"><h4>Recent Orders</h4>${mine.map(o=>{const st=String(o.status||'pending');return `<div class="cd-order">${esc(String(dhSerial(o.id)).replace(/^#?/,'#'))} · ${new Date(o.created_at).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})} · <b>${esc(st.charAt(0).toUpperCase()+st.slice(1))}</b></div>`}).join('')||'<div class="cd-order">No orders yet.</div>'}</div>
 ${adm?'':`<label class="cd-block"><span><b>Block ordering</b><small>Restricts user from placing new orders</small></span><span class="du-sw"><input type="checkbox" name="blocked" ${c.blocked?'checked':''}><i></i></span></label>
 <div class="cd-danger"><b>Danger Zone</b><button type="button" data-custdel="${esc(c.id)}">${I.trash} Delete Account</button></div>`}
 <div class="dm-foot cd-foot"><button type="button" class="du-btn ghost" data-dmx>Cancel</button><button class="du-btn" type="submit">Save Changes</button></div></form>`,'side');
}
/* Add customer: a second, separate connection, so the admin stays signed in */
function addCustomer(){
 openSheet(`<form class="dm-card" id="addForm" autocomplete="off"><div class="dm-top"><h3>Add Customer</h3><button type="button" class="dm-x" data-dmx aria-label="Close">${I.x}</button></div>
 <div class="dm-grid"><label class="af"><span>Full name</span><input name="nm" maxlength="80" autocomplete="off" required></label>
 <label class="af"><span>Phone</span><input name="ph" type="tel" maxlength="20" autocomplete="off" required></label>
 <label class="af"><span>Email</span><input name="em" type="email" autocomplete="off" required></label>
 <label class="af"><span>First password (8 or more)</span><input name="pw" type="text" minlength="8" maxlength="60" autocomplete="off" required></label></div>
 <p class="cd-note">Give the customer this password. Supabase may email them a link to confirm the account before they can sign in.</p>
 <div class="dm-foot"><button type="button" class="du-btn ghost" data-dmx>Cancel</button><button class="du-btn" type="submit">Create account</button></div></form>`);
}
async function createCustomer(f){
 const get=n=>String(f.elements.namedItem(n).value||'').trim(),nm=get('nm'),ph=get('ph'),em=get('em').toLowerCase(),pw=get('pw');
 if(nm.length<3)return toast('Enter the full name.',true);if(ph.replace(/\D/g,'').length<8)return toast('Enter a real phone number.',true);
 if(!/^\S+@\S+\.\S+$/.test(em))return toast('Enter a real email.',true);if(pw.length<8)return toast('The password needs 8 characters or more.',true);
 const btn=f.querySelector('[type=submit]');btn.disabled=true;const fail=m=>{btn.disabled=false;toast(m,true)};
 try{
  const taken=await db.rpc('phone_taken',{p_phone:ph});
  if(!taken.error&&taken.data===true)return fail('This phone number is already used by another account.');
  const other=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:'dh-add-customer'}});
  const r=await other.auth.signUp({email:em,password:pw,options:{data:{full_name:nm,phone:ph},emailRedirectTo:new URL('customer-login.html?verified=1',location.href).href}});
  if(r.error)return fail(/PHONE_TAKEN|Database error/i.test(r.error.message)?'This phone number is already used by another account.':'Could not add: '+r.error.message);
  const u=r.data&&r.data.user;if(!u||(Array.isArray(u.identities)&&!u.identities.length))return fail('This email already has an account.');
  closeSheet();toast(r.data.session?'Customer added ✓':'Customer added ✓ They must confirm the email.');await loadCustomers();
 }catch(x){fail('Could not add: '+x.message)}
}
async function deleteCustomer(id){
 const c=(cust_||[]).find(x=>x.id===id);if(!c)return;
 const typed=prompt(`This deletes the account ${c.email} for ever. Old orders stay in your records.\n\nType DELETE to confirm.`);
 if(typed===null)return;if(typed.trim()!=='DELETE')return toast('Not deleted. You must type DELETE.',true);
 const r=await db.rpc('admin_delete_customer',{p_user:id});
 if(r.error)return toast(/HAS_OPEN_ORDERS/.test(r.error.message)?'This customer has an open order. Deliver or cancel it first.':/CANNOT_DELETE/.test(r.error.message)?'This account cannot be deleted.':'Could not delete: '+r.error.message,true);
 closeSheet();toast('Account deleted');await loadAll();await loadCustomers();
}

/* ============ sheet (window / drawer) ============ */
let sheet=null;
function openSheet(html,cls){closeSheet();sheet=document.createElement('div');sheet.className='dm on '+(cls||'');sheet.innerHTML=html;document.body.appendChild(sheet);
 sheet.addEventListener('click',e=>{if(e.target===sheet||e.target.closest('[data-dmx]'))closeSheet()})}
function closeSheet(){sheet&&sheet.remove();sheet=null}
addEventListener('keydown',e=>{if(e.key==='Escape'){closeSheet();const a=$('#apm');a&&a.classList.remove('on')}});

/* ============ support chat (no calls) ============ */
let tq='';
const custFor=t=>(cust_||[]).find(c=>c.id===t.user_id||(t.visitor_email&&c.email===t.visitor_email));
const who=t=>{const c=custFor(t);return c?cname(c):visitorName(t)};
const chatFile=b=>{const u=String(b||'');return /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/product-images\/chat-[\w-]+\.(webp|jpg|png)$/.test(u)?u:''};
const state=t=>{const s=t.status||'open';if(s!=='open')return s==='resolved'?['grey','Resolved']:['red','Closed'];const l=lastMsgs[t.id];return l&&Date.now()-new Date(l.created_at)<10*60000?['mint','Live']:['gold','Open']};
chatsView=function(){return `<section class="du-chat"><aside class="du-threads"><div class="du-th-head"><b>Customer Support</b><span class="count" id="thCount">0</span><button type="button" id="refreshChats" title="Refresh">↻</button></div><label class="du-search">${I.search}<input id="tq" type="search" placeholder="Search messages" value="${esc(tq)}"></label><div id="threads" class="du-th-list"><div class="empty">Loading conversations…</div></div></aside>
<div class="du-conv"><div id="convHead" class="du-conv-head"></div><div id="messages" class="du-msgs"><div class="empty">Choose a conversation to view messages.</div></div><form id="replyForm" class="du-reply"><div id="emojiBox" hidden>${['😊','👍','🙏','❤️','🎉','🚚','✅','😅','🔥','👋'].map(e=>`<button type="button" data-emoji="${e}">${e}</button>`).join('')}</div><button type="button" id="emojiBtn" title="Emoji">${I.smile}</button><label title="Send a picture">${I.img}<input type="file" accept="image/*" id="chatImg" hidden></label><input name="body" placeholder="Write a reply…" autocomplete="off" required><button class="du-btn send">${I.send}<span>Send</span></button></form></div></section>`};
/* the number counts only chats with a customer message you have not opened yet (remembered on this device) */
let seen={};try{seen=JSON.parse(localStorage.getItem('dh_chat_seen'))||{}}catch(e){}
const unread=t=>{const l=lastMsgs[t.id];return !!l&&l.sender==='visitor'&&String(activeThread)!==String(t.id)&&!(seen[t.id]&&new Date(seen[t.id])>=new Date(l.created_at))};
function markSeen(){
 const last=messages[messages.length-1];if(!activeThread||!last||String(last.conversation_id)!==String(activeThread))return;
 if(seen[activeThread]===last.created_at)return;seen[activeThread]=last.created_at;try{localStorage.setItem('dh_chat_seen',JSON.stringify(seen))}catch(e){}drawThreads();
}
drawThreads=function(){
 const box=$('#threads');if(!box)return;const n=threads.filter(unread).length,num=$('#thCount');num.textContent=n;num.hidden=!n;
 const list=threads.filter(t=>!tq||(who(t)+' '+(lastMsgs[t.id]?.body||'')).toLowerCase().includes(tq));
 box.innerHTML=list.map(t=>`<div class="du-thread ${String(activeThread)===String(t.id)?'active':''}" data-thread="${esc(t.id)}">${face(custFor(t),who(t))}<b>${esc(who(t))}</b>${unread(t)?'<i class="du-dot" title="New message"></i>':''}</div>`).join('')||'<div class="empty">No conversations.</div>';
};
drawHead=function(){
 const h=$('#convHead');if(!h)return;const t=threads.find(x=>String(x.id)===String(activeThread));if(!t){h.innerHTML='';return}
 const last=t.user_id?orders.find(o=>o.user_id===t.user_id):null,s=state(t),open=(t.status||'open')==='open';
 h.innerHTML=`${face(custFor(t),who(t))}<div class="du-t"><b>${esc(who(t))}</b><small>${esc(custFor(t)?.email||t.visitor_email||'Website visitor')} · ${s[1]}</small></div>${last?`<span class="du-tag grey">Order ${esc(dhSerial(last.id))} (${esc(last.status||'pending')})</span>`:''}<div class="du-ib"><button type="button" data-chat="download" title="Download the conversation">${I.down}</button>${open?`<button type="button" data-chat="resolved" title="Mark as resolved">${I.check}</button><button type="button" class="red" data-chat="closed" title="Close the conversation">${I.x}</button>`:`<button type="button" data-chat="open" title="Open again">↺</button>`}</div>`;
};
drawMessages=function(){
 const box=$('#messages');if(!box)return;const t=threads.find(x=>String(x.id)===String(activeThread));
 const start=t&&(t.created_at||messages[0]?.created_at);
 box.innerHTML=(messages.length&&start?`<div class="du-chip">Chat started • ${nice(start)}</div>`:'')+(messages.map(m=>{const st=m.sender==='staff',f=chatFile(m.body);return `<div class="du-m ${st?'staff':'cust'}">${st?'<span class="du-av">D</span>':face(t&&custFor(t),t?who(t):'?')}<div><div class="du-bub">${f?`<a href="${esc(f)}" target="_blank" rel="noopener"><img src="${esc(f)}" alt="Picture"></a>`:esc(m.body)}</div><small>${st?'Support · ':''}${fmtT(m.created_at)}</small></div></div>`}).join('')||`<div class="empty">${activeThread?'No messages in this conversation.':'Choose a conversation to view messages.'}</div>`);
 box.scrollTop=box.scrollHeight;
 markSeen();
};
async function sendStaff(body){
 const {data,error}=await db.from('support_messages').insert({conversation_id:activeThread,sender:'staff',body}).select().single();
 if(error)return toast(error.message,true);messages.push(data);drawMessages();
 await db.from('support_conversations').update({last_message_at:new Date().toISOString()}).eq('id',activeThread);await loadThreads();
}
async function chatAction(a){
 const t=threads.find(x=>String(x.id)===String(activeThread));if(!t)return;
 if(a==='download'){const text=messages.map(m=>`[${new Date(m.created_at).toLocaleString('en-GB')}] ${m.sender==='staff'?'Support':who(t)}: ${m.body}`).join('\n');const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));l.download='chat-'+ymd()+'.txt';document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(l.href);l.remove()},3000);return}
 const {data,error}=await db.from('support_conversations').update({status:a}).eq('id',t.id).select();
 if(error||!data||!data.length)return toast(error&&/check/i.test(error.message)?'Run admin_update.sql in Supabase first, then try again.':'Could not change the chat: '+(error?error.message:'no permission'),true);
 t.status=a;drawThreads();drawHead();toast(a==='open'?'Conversation opened again':'Conversation '+a);
}

/* ============ events ============ */
document.addEventListener('input',e=>{const id=e.target.id;
 if(id==='pq'){pq=e.target.value.toLowerCase().trim();catPage=1;$('#prodBody').innerHTML=prodRows()}
 else if(id==='dq'){dq=e.target.value.toLowerCase().trim();$('#dealBody').innerHTML=dealRows()}
 else if(id==='cq'){cq=e.target.value.toLowerCase().trim();cpage=1;$('#custBody').innerHTML=custRows()}
 else if(id==='tq'){tq=e.target.value.toLowerCase().trim();drawThreads()}
 else if(id==='apStock'){$('#apStatus').value=Number(e.target.value)>0||e.target.value===''?'in':'out'}
});
document.addEventListener('change',async e=>{const t=e.target,id=t.id;
 if(id==='pcat'){pcat=t.value;catPage=1;$('#prodBody').innerHTML=prodRows()}
 else if(id==='ds'){ds=t.value;$('#dealBody').innerHTML=dealRows()}
 else if(id==='cgov'||id==='cstat'||id==='csort'){if(id==='cgov')cgov=t.value;else if(id==='cstat')cstat=t.value;else csort=t.value;cpage=1;$('#custBody').innerHTML=custRows()}
 else if(id==='apStatus'){const s=$('#apStock');if(t.value==='out')s.value=0;else if(s.value==='0')s.value=''}
 else if(id==='mLimit'){$('#mCustomBox').hidden=t.value!=='custom'}
 else if(id==='bannerFile'){const f=t.files[0];t.value='';if(!f)return;if(f.size>5*1024*1024)return toast('The banner must be 5MB or smaller.',true);toast('Uploading…');try{const u=await uploadImg('product-images','banner',f);$('#bannerUrl').value=u;$('#bannerPrev').src=u;$('#bannerPrev').hidden=false;toast('Banner uploaded. Now save.')}catch(x){toast('Could not upload: '+x.message,true)}}
 else if(t.dataset.rowimg!==undefined){await changeImage(t)}
 else if(id==='chatImg'){const f=t.files[0];t.value='';if(!f)return;if(!activeThread)return toast('Choose a conversation first');toast('Uploading…');try{await sendStaff(await uploadImg('product-images','chat',f))}catch(x){toast('Could not send: '+x.message,true)}}
 else if(id==='freeOn'){if(t.checked){if(await setting('free_shipping_over',String(Math.round(Number($('#freeVal').value)||2500))))toast('Free shipping is on')}else if(await dropSetting('free_shipping_over'))toast('Free shipping above an amount is off');await loadShip()}
 else if(id==='firstOn'){if(t.checked?await setting('free_first_order','1'):await dropSetting('free_first_order'))toast('Saved ✓');await loadShip()}
 else if(t.dataset.zon!==undefined){const next=zones.map(z=>({...z}));next[+t.dataset.zon].active=t.checked;if(await setting('shipping_zones',JSON.stringify(next))){toast(t.checked?'Zone is on':'Zone is off: new orders there are refused (needs admin_update.sql)')}await loadShip()}
});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(b.id==='apOpen')$('#apm').classList.add('on');
 else if(d.dmx!==undefined&&b.closest('#apm'))$('#apm').classList.remove('on');
 else if(d.pp){catPage=+d.pp;$('#prodBody').innerHTML=prodRows()}
 else if(d.cp){cpage=+d.cp;$('#custBody').innerHTML=custRows()}
 else if(d.rvtab){rvTab=d.rvtab;paintReviews()}
 else if(d.rv){
  if(d.rv==='delete'){if(!confirm('Delete this review for ever?'))return;const r=await db.from('product_reviews').delete().eq('id',d.id).select('id');if(r.error||!r.data?.length)return toast('Could not delete the review.',true)}
  else{const r=await db.from('product_reviews').update({status:d.rv}).eq('id',d.id).select('id');if(r.error||!r.data?.length)return toast('Could not update the review.',true)}
  toast('Saved ✓');drawReviews()}
 else if(d.go)setView(d.go);
 else if(d.deal)dealModal(d.deal);
 else if(d.dealdel){const p=promos.find(x=>String(x.id)===d.dealdel);if(!p||!confirm('Delete the code '+p.code+'?'))return;const r=await db.from('promo_codes').delete().eq('id',p.id).select();if(r.error||!r.data?.length)return toast('Could not delete: '+(r.error?.message||'no permission'),true);await syncBanner(p,false);toast('Promo code deleted');await loadAll();render()}
 else if(b.id==='qGen')$('#qCode').value=newCode();
 else if(b.id==='mGen')$('#mCode').value=newCode();
 else if(d.zone!==undefined)zoneModal(d.zone);
 else if(d.zonedel!==undefined){const z=zones[+d.zonedel];if(!confirm(`Delete the zone “${z.name}”? Its governorates keep their delivery fee.`))return;const next=zones.filter((_,i)=>i!==+d.zonedel);if(await setting('shipping_zones',JSON.stringify(next))){toast('Zone deleted');await loadShip()}}
 else if(d.odetails!==undefined)orderSheet(d.odetails);
 else if(b.id==='addCust')addCustomer();
 else if(d.cust)custDrawer(d.cust);
 else if(d.custdel)deleteCustomer(d.custdel);
 else if(d.chat)chatAction(d.chat);
 else if(b.id==='emojiBtn')$('#emojiBox').hidden=!$('#emojiBox').hidden;
 else if(d.emoji){const i=$('#replyForm').elements.namedItem('body');i.value+=d.emoji;$('#emojiBox').hidden=true;i.focus()}
});
document.addEventListener('submit',async e=>{
 const f=e.target,v=n=>f.elements.namedItem(n),txt=n=>String(v(n).value||'').trim(),num=n=>txt(n)?Number(txt(n)):null;
 if(f.id==='productForm'){ /* check before the save handler runs */
  if(!f.checkValidity()){e.preventDefault();e.stopPropagation();f.reportValidity()}return}
 if(f.id==='quickCode'||f.id==='dealForm'){
  e.preventDefault();const full=f.id==='dealForm',id=full?f.dataset.id:'';
  const code=txt('code').toUpperCase().replace(/\s+/g,''),type=txt('type'),value=num('value'),from=txt('starts_at')||null,to=txt('ends_at')||null;
  if(!code)return toast('Enter a code.',true);if(!(value>0))return toast('Enter the discount value.',true);
  if(type==='percent'&&value>100)return toast('A percent code cannot be more than 100.',true);
  if(from&&to&&to<from)return toast('“Valid until” is before “Valid from”.',true);
  const row={type,value,max_uses:num('max_uses'),starts_at:from,ends_at:to};
  if(full){const m=txt('limit');Object.assign(row,{title:txt('title'),min_total:Number(txt('min_total')||0),per_user_limit:m==='none'?null:m==='custom'?Math.max(2,Math.round(num('custom')||2)):1,banner_url:txt('banner_url')||null,active:v('active').checked})}
  else Object.assign(row,{title:null,min_total:0,per_user_limit:1,active:true});
  if(!id)row.code=code;
  const btn=f.querySelector('[type=submit]');btn.disabled=true;
  if(await saveCode(row,id)){
   const all={...row,code};
   if(full)await syncBanner(all,v('show_banner').checked);
   if(v('notify').checked)await announce(code,type,value);
   closeSheet();toast('Saved ✓ '+code);await loadAll();render();
  }else btn.disabled=false;
 }else if(f.id==='freeForm'){
  e.preventDefault();const n=Math.round(Number($('#freeVal').value));if(!(n>0))return toast('Enter an amount.',true);
  if(await setting('free_shipping_over',String(n))){toast('Free shipping from '+money(n)+' EGP');await loadShip()}
 }else if(f.id==='zoneForm'){
  e.preventDefault();const i=f.dataset.i,govs=[...f.querySelectorAll('[name=g]:checked')].map(x=>x.value),fee=Math.max(0,Math.round(num('fee')||0));
  if(!txt('name'))return toast('Enter the zone name.',true);if(!govs.length)return toast('Choose at least one governorate.',true);
  const next=zones.map(z=>({...z,govs:[...z.govs]}));
  const z={name:txt('name'),govs,eta:txt('eta'),active:i==='new'?true:next[+i].active!==false};
  if(i==='new')next.push(z);else next[+i]=z;
  next.forEach(x=>{if(x!==z)x.govs=x.govs.filter(g=>!govs.includes(g))});
  const fees={...govFees};govs.forEach(g=>fees[g]=fee);
  if(await setting('delivery_fees',JSON.stringify(fees))&&await setting('shipping_zones',JSON.stringify(next.filter(x=>x.govs.length)))){govFees=fees;closeSheet();toast('Saved ✓ '+z.name);await loadShip()}
 }else if(f.id==='addForm'){
  e.preventDefault();await createCustomer(f);
 }else if(f.id==='custForm'){
  e.preventDefault();const id=f.dataset.id;
  const r=await db.from('customer_admin').upsert({user_id:id,full_name:txt('full_name')||null,phone:txt('phone')||null,address:txt('address')||null,status:v('status')?txt('status')||null:null,blocked:!!v('blocked')&&v('blocked').checked,updated_at:new Date().toISOString()},{onConflict:'user_id'}).select();
  if(r.error||!r.data?.length)return toast('Could not save: '+(r.error?r.error.message:'no permission'),true);
  closeSheet();toast('Customer saved ✓');await loadCustomers();
 }else if(f.id==='replyForm'){
  e.preventDefault();e.stopPropagation();if(!activeThread)return toast('Choose a conversation first');
  const body=txt('body');if(!body)return;f.reset();await sendStaff(body);
 }
},true);

/* ============ styles ============ */
document.head.insertAdjacentHTML('beforeend',`<style>
.rail{top:12px!important;margin:12px 0 12px 12px;height:calc(100vh / var(--z) - 24px)!important;border:1px solid #16302c!important;border-radius:999px;background:#07201b!important;gap:4px!important;padding:12px 0!important}
.shell{grid-template-columns:84px minmax(0,1fr)!important}
.mark{margin-bottom:6px!important;width:36px!important;height:36px!important;flex:none}
.rail nav{gap:3px!important;flex:0 1 auto;min-height:0}@media(min-width:861px) and (max-height:760px){.ri{width:36px!important;height:36px!important}.rail nav{gap:1px!important}.rail{gap:2px!important;padding:8px 0!important}.mark{width:30px!important;height:30px!important;margin-bottom:2px!important}}@media(min-width:861px) and (max-height:590px){.rail{overflow-y:auto;scrollbar-width:none}}
.rail nav .ri[hidden]{display:none!important}
.ri{width:42px!important;height:42px!important;z-index:1;flex:none}
.ri svg{transition:transform .3s cubic-bezier(.34,1.6,.5,1)}.ri:hover svg{transform:scale(1.18)}
.ri.active,.ri.active:hover{background:transparent!important;color:#04231c!important;box-shadow:none!important}
.glide{position:absolute;left:0;top:0;border-radius:50%;background:#65f2d0;box-shadow:0 0 0 5px #65f2d022,0 8px 26px #65f2d066;opacity:0;pointer-events:none;z-index:0;transition:transform .55s cubic-bezier(.34,1.45,.5,1),opacity .2s}
.glide.jelly{animation:duJelly .55s ease}
@keyframes duJelly{0%,100%{scale:1}35%{scale:.82 1.34}70%{scale:1.1 .94}}
.notch{position:absolute;right:-5px;top:0;width:9px;height:18px;border-radius:0 9px 9px 0;background:#65f2d0;opacity:0;pointer-events:none;transition:transform .55s cubic-bezier(.34,1.45,.5,1)}
#railTip{opacity:0;translate:-8px 0;transition:opacity .2s,translate .25s cubic-bezier(.34,1.5,.5,1)!important;background:#07201b!important}#railTip.on{opacity:1;translate:0 0}
#content.du-enter>*:not(.dm){animation:duRise .5s cubic-bezier(.2,.8,.2,1) backwards}
#content.du-enter>*:nth-child(2){animation-delay:.09s}#content.du-enter>*:nth-child(3){animation-delay:.18s}
@keyframes duRise{from{opacity:0;transform:translateY(22px) scale(.985)}}
.du-panel{background:#060c0b;border:1px solid #1b3532;border-radius:22px;padding:20px 22px;margin:8px 0 18px}
.du-head{display:flex;align-items:center;flex-wrap:wrap;gap:12px 14px;margin-bottom:16px}
.du-ico{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;border:1px solid #65f2d066;color:#65f2d0;background:#0b2622;flex:none}
.du-panel svg,.du-chat svg,.dm svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex:none}
.du-t{min-width:0;flex:1 1 220px}.du-t h2{margin:0;font:700 22px "Space Grotesk",sans-serif}.du-t h2 em{font:600 11px "DM Sans";font-style:normal;color:#65f2d0;background:#65f2d014;border:1px solid #65f2d033;border-radius:99px;padding:4px 10px;vertical-align:middle}.du-t p{margin:3px 0 0;color:#8ea8a3;font-size:12.5px}
.du-acts{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.du-search{display:flex;align-items:center;gap:8px;background:#0a1514;border:1px solid #1f3b37;border-radius:12px;padding:0 12px;color:#7f9b96;min-width:0}.du-search input{background:none;border:0;outline:0;color:#eef7f5;padding:10px 0;width:170px;min-width:0}
.du-select{background:#0a1514;border:1px solid #1f3b37;border-radius:12px;color:#dcecea;padding:10px 12px;max-width:100%}
.du-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid #65f2d0;background:#65f2d0;color:#04231c;font-weight:700;border-radius:12px;padding:10px 18px}.du-btn:disabled{opacity:.5}
.du-btn.ghost{background:none;color:#cfe9e4;border-color:#2a4a45}.du-btn.red{background:#2a0f10;border-color:#7a2b2e;color:#ff9a9a}
.du-tab{background:none;border:1px solid #2a4a45;border-radius:12px;color:#cfe9e4;padding:10px 16px;font-weight:600}.du-tab.on{background:#65f2d0;border-color:#65f2d0;color:#04231c}
.du-table{width:100%;border-collapse:collapse;text-align:center}.du-table th{color:#7fa59d;font-size:11px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;padding:10px 8px;border-bottom:1px solid #1b3532}
.du-table td{padding:12px 8px;border-bottom:1px solid #12211f;font-size:13px;word-break:break-word}.du-table .l{text-align:left}.du-table small{color:#8ea8a3;font-size:11.5px}.mono{font-family:ui-monospace,monospace;color:#9fc4bd}
.du-who{display:flex;align-items:center;gap:11px;text-align:left}.du-who b,.du-who small{display:block}.du-who .pthumb{width:44px;height:44px;border-radius:12px;flex:none}
.du-av{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#65f2d0,#1c8f79);color:#04231c;font-weight:700;font-size:13px;display:grid;place-items:center;flex:none}
.du-tag{display:inline-block;border-radius:99px;padding:3px 10px;font-size:11px;font-weight:600;white-space:nowrap;text-transform:capitalize}.du-tag.mint{background:#65f2d01c;color:#7ff5da}.du-tag.gold{background:#e5bd6922;color:#f0cd82}.du-tag.red{background:#ff7b7b1f;color:#ff9a9a}.du-tag.grey{background:#ffffff12;color:#b9ccc8}
.du-code{display:inline-block;margin-top:3px;border:1px dashed #2f6a60;border-radius:8px;padding:2px 8px;color:#7ff5da;font:600 11.5px ui-monospace,monospace}
.du-ib{display:flex;gap:6px;justify-content:center}.du-ib button{width:34px;height:34px;border-radius:10px;border:1px solid #23403c;background:#0a1514;color:#cfe9e4;display:grid;place-items:center;padding:0}.du-ib button:hover{border-color:#65f2d0;color:#65f2d0}.du-ib .red{color:#ff9a9a}
.du-foot{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:14px;color:#8ea8a3;font-size:12px}
.du-pager{display:flex;gap:6px;align-items:center}.du-pager button{min-width:34px;height:32px;border-radius:9px;border:1px solid #23403c;background:none;color:#cfe9e4;padding:0 10px}.du-pager button.on{background:#65f2d0;color:#04231c;border-color:#65f2d0}.du-pager button:disabled{opacity:.35}.du-pager i{font-style:normal}
.du-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}.du-stats.three{grid-template-columns:repeat(3,minmax(0,1fr))}
.du-stat{border:1px solid #1b3532;background:linear-gradient(160deg,#0d1c1a,#08100f);border-radius:16px;padding:14px 16px}.du-stat span{color:#8ea8a3;font-size:12px}.du-stat strong{display:block;font:700 23px "Space Grotesk";margin-top:6px}.du-stat small{color:#7f9b96;font-size:11px}
.du-quick{border:1px solid #1b3532;border-radius:16px;padding:14px 16px;margin-bottom:16px;background:#08100f}.du-quick h4{margin:0 0 10px;font-size:14px}
.du-qgrid{display:grid;grid-template-columns:1.6fr repeat(5,minmax(0,1fr));gap:10px}.du-qfoot{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:12px}
.du-line{display:flex;align-items:center;flex-wrap:wrap;gap:14px 26px}.du-line .du-join{width:190px}
.du-filters{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px}
.af[hidden]{display:none}.af{display:grid;gap:6px;align-content:start;min-width:0}.af>span{font-size:12px;color:#a9c2bd;font-weight:600}.af>span em{font-style:normal;float:right;color:#7f9b96;font-weight:400}
.af input:not([type=checkbox]):not([type=file]),.af select,.af textarea{width:100%;min-width:0;background:#060e0d;border:1px solid #23403c;border-radius:11px;color:#eef7f5;padding:10px 12px;outline:0;color-scheme:dark}.af input:focus,.af select:focus,.af textarea:focus{border-color:#65f2d0}.af input[readonly]{opacity:.65}
.du-join{display:flex}.du-join input{border-radius:11px 0 0 11px!important;flex:1;min-width:0;background:#060e0d;border:1px solid #23403c;color:#eef7f5;padding:10px 12px}.du-join button{border:1px solid #2f6a60;border-inline-start:0;background:#0d2a26;color:#7ff5da;border-radius:0 11px 11px 0;padding:0 12px;font-weight:600}
.du-sw{display:inline-flex;align-items:center;gap:10px;cursor:pointer;margin:4px 14px 4px 0;font-size:13px}.du-sw input{position:absolute;opacity:0;width:1px;height:1px}.du-sw i{width:40px;height:22px;border-radius:99px;background:#26413d;position:relative;flex:none;transition:.2s}.du-sw i:before{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;transition:.2s}.du-sw input:checked+i{background:#2fc9a3}.du-sw input:checked+i:before{transform:translateX(18px)}.du-sw input:focus-visible+i{outline:2px solid #65f2d0}.du-sw small{display:block;color:#8ea8a3}
.du-review{display:flex;gap:12px;align-items:flex-start;padding:13px 0;border-top:1px solid #12211f}.du-rv{flex:1;min-width:0}.du-rv small{color:#8ea8a3}.du-rv p{margin:6px 0 0;word-break:break-word}.du-stars{color:#e5bd69;letter-spacing:1px}
.dm{position:fixed;inset:0;z-index:200;background:#000b;display:none;align-items:flex-start;justify-content:center;overflow:auto;padding:24px 12px}.dm.on{display:flex}
.dm-card{width:min(640px,100%);margin:auto;background:#08100f;border:1px solid #2a4a45;border-radius:20px;padding:20px;box-shadow:0 30px 90px #000d;animation:duRise .3s ease backwards}
.dm-top{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px}.dm-top h3{margin:0;font:700 19px "Space Grotesk"}.dm-x{width:34px;height:34px;border-radius:50%;border:1px solid #23403c;background:none;color:#cfe9e4;display:grid;place-items:center;padding:0;flex:none}
.dm-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.dm-grid .wide{grid-column:1/-1}.du-row{display:flex!important;flex-wrap:wrap}
.dm-foot{display:flex;justify-content:flex-end;gap:10px;margin-top:16px}
.dm .dropzone{display:grid;justify-items:center;gap:4px;border:1.5px dashed #2f6a60;border-radius:14px;padding:16px;cursor:pointer;position:relative;text-align:center}.dm .dropzone.drag{background:#65f2d014}.dm .dropzone input{position:absolute;inset:0;opacity:0;cursor:pointer}.dm .dropzone small{color:#8ea8a3}
.dm .up-prev{position:relative;width:110px;margin-top:8px}.dm .up-prev img{width:110px;height:110px;object-fit:contain;border-radius:12px;background:#000}.dm .up-prev button{position:absolute;top:4px;right:4px}
.du-banner{width:100%;aspect-ratio:3/1;object-fit:cover;border-radius:12px;margin-top:8px}.du-banner[hidden]{display:none}
.dm.side{padding:0;justify-content:flex-end;align-items:stretch}.dm-card.side{width:min(420px,100%);margin:0;margin-inline-start:auto;border-radius:20px 0 0 20px;min-height:100%;height:max-content;display:grid;gap:12px;align-content:start;animation:duSide .35s cubic-bezier(.2,.8,.2,1) backwards}
@keyframes duSide{from{transform:translateX(100%)}}
.du-order{display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:12px;border:1px solid #16302c;border-radius:10px;padding:8px 10px}
.du-block,.du-danger{border:1px solid #23403c;border-radius:14px;padding:12px}.du-danger{border-color:#5a2326;display:flex;justify-content:space-between;align-items:center;color:#ff9a9a}.du-map{color:#7ff5da;font-size:12.5px}
.du-checks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.du-checks label{display:flex;gap:7px;align-items:center;font-size:12.5px}.du-checks input{accent-color:#2fc9a3}
.du-three{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:10px 0}.du-three label{display:grid;gap:5px;font-size:12px}
.du-chat{display:grid;grid-template-columns:300px minmax(0,1fr);gap:16px;margin:8px 0;height:calc(100vh / var(--z) - 110px);min-height:520px}
.du-threads,.du-conv{background:#060c0b;border:1px solid #1b3532;border-radius:22px;display:flex;flex-direction:column;min-height:0;overflow:hidden}
.du-threads{padding:14px;gap:10px}.du-th-head .count[hidden]{display:none!important}.du-th-head{display:flex;align-items:center;gap:8px;font-size:16px}.du-th-head button{margin-left:auto;background:none;border:1px solid #23403c;border-radius:9px;color:#cfe9e4;width:30px;height:30px}.du-threads .du-search input{width:100%}
.du-th-list{overflow:auto;flex:1;display:grid;gap:6px;align-content:start;padding-right:6px;scrollbar-width:thin;scrollbar-color:#2f6a60 transparent}@supports selector(::-webkit-scrollbar){.du-th-list{scrollbar-width:auto;scrollbar-color:auto}.du-th-list::-webkit-scrollbar{width:6px}.du-th-list::-webkit-scrollbar-track{background:transparent}.du-th-list::-webkit-scrollbar-thumb{background:#2f6a60;border-radius:99px}.du-th-list::-webkit-scrollbar-thumb:hover{background:#00f5d4}}
.du-thread{display:flex;align-items:center;gap:11px;padding:11px;border-radius:14px;cursor:pointer;border:1px solid transparent}.du-thread:hover{background:#0a1716}.du-thread.active{background:#0e2b26;border-color:#2f6a60}.du-thread>b{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.du-dot{width:10px;height:10px;border-radius:50%;background:#65f2d0;box-shadow:0 0 10px 3px #65f2d099;flex:none}
.du-av{overflow:hidden}.du-av img{width:100%;height:100%;object-fit:cover;display:block}
.dm-card.cd{gap:14px}.cd .dm-top{margin:0}.cd-who{display:flex;align-items:center;gap:12px;font-size:17px}.cd-who .du-av{width:56px;height:56px;font-size:18px}.cd-who b{min-width:0;overflow-wrap:anywhere}
.cf{display:grid;grid-template-columns:108px minmax(0,1fr);align-items:center;gap:10px;font-size:13px}.cf>span{color:#9db5b0}.cf input,.cf select{width:100%;min-width:0;background:#060e0d;border:1px solid #23403c;border-radius:11px;color:#eef7f5;padding:10px 12px;outline:0;color-scheme:dark}.cf input:focus,.cf select:focus{border-color:#65f2d0}.cf input[readonly]{opacity:.65}
.cd-box{border:1px solid #1b3532;border-radius:14px;padding:12px}.cd-box h4{margin:0 0 6px;font-size:13px}.cd-order{font-size:12.5px;color:#b9cdc9;padding:6px 0;border-top:1px solid #12211f}.cd-order b{color:#65f2d0;font-weight:600}
.cd-block{display:flex;justify-content:space-between;align-items:center;gap:12px;border:1px solid #6b5320;background:#1c1505;border-radius:14px;padding:12px;cursor:pointer}.cd-block b{display:block;color:#ffd27a;font-size:13.5px}.cd-block small{color:#c9b183}.cd-block .du-sw{margin:0}.cd-block .du-sw input:checked+i{background:#e0a32e}
.cd-danger{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;border:1px solid #6b262b;background:#1b0809;border-radius:14px;padding:12px;color:#ff9a9a}.cd-danger button{display:inline-flex;align-items:center;gap:7px;background:none;border:1px solid #a83b42;color:#ff9a9a;border-radius:10px;padding:8px 14px;font-weight:600;cursor:pointer}.cd-danger svg{width:16px;height:16px}
.cd-foot{justify-content:space-between}.cd-note{color:#8ea8a3;font-size:12px;margin:12px 0 0}
.du-conv-head{display:flex;align-items:center;flex-wrap:wrap;gap:10px 12px;padding:14px 18px;border-bottom:1px solid #16302c;min-height:68px}.du-conv-head .du-t{flex:1 1 140px}.du-conv-head small{display:block;color:#8ea8a3;word-break:break-all}
.du-msgs{flex:1;overflow:auto;padding:18px 20px;display:flex;flex-direction:column;gap:14px}.du-chip{align-self:center;font-size:11px;color:#8ea8a3;border:1px solid #1b3532;border-radius:99px;padding:4px 12px}
.du-m{display:flex;gap:10px;max-width:78%;align-items:flex-end}.du-m.cust{align-self:flex-end;flex-direction:row-reverse}.du-m .du-av{width:30px;height:30px;font-size:11px}.du-m small{display:block;margin-top:4px;color:#7f9b96;font-size:10.5px}.du-m.cust small{text-align:right}
.du-bub{background:#10201e;border:1px solid #1f3b37;border-radius:16px 16px 16px 4px;padding:11px 14px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}.du-m.cust .du-bub{background:#0f3a32;border-color:#2f6a60;border-radius:16px 16px 4px 16px}.du-bub img{display:block;max-width:220px;max-height:220px;border-radius:10px}
.du-reply{position:relative;display:flex;gap:8px;align-items:center;padding:12px 14px;border-top:1px solid #16302c}.du-reply>button:not(.du-btn),.du-reply>label{width:38px;height:38px;border-radius:10px;border:1px solid #23403c;background:none;color:#cfe9e4;display:grid;place-items:center;cursor:pointer;flex:none;padding:0}.du-reply>input{flex:1;min-width:0;background:#0a1514;border:1px solid #23403c;border-radius:12px;color:#eef7f5;padding:11px 14px;outline:0}
#emojiBox{position:absolute;bottom:64px;left:12px;display:flex;flex-wrap:wrap;gap:4px;width:220px;padding:8px;background:#0b1514;border:1px solid #2a4a45;border-radius:12px}#emojiBox[hidden]{display:none}#emojiBox button{background:none;border:0;font-size:20px;width:36px;height:36px}
#pageAct #xlsBtn svg{margin-inline-end:8px}.du-xs{display:none}
.du-pic{position:relative;flex:none;display:block;width:52px;height:52px;border-radius:12px;overflow:hidden;cursor:pointer}.du-pic .pthumb{width:52px!important;height:52px!important;margin:0}
.du-pic i{position:absolute;inset:0;display:grid;place-items:center;background:#04231ccc;color:#65f2d0;opacity:0;transition:opacity .2s}.du-pic:hover i,.du-pic:focus-within i{opacity:1}
.du-pic input{position:absolute;inset:0;opacity:0;cursor:pointer;font-size:0}
@media(hover:none){.du-pic i{inset:auto 0 0 auto;width:22px;height:22px;opacity:1;border-radius:8px 0 0 0}.du-pic i svg{width:14px!important;height:14px!important}}
.du-odbtn{margin-top:6px;border:1px solid #2f6a60;background:#0d2a26;color:#7ff5da;border-radius:9px;padding:6px 14px;font-weight:600;font-size:12px;cursor:pointer}.du-odbtn:hover{background:#65f2d0;color:#04231c}
.du-box{border:1px solid #1b3532;border-radius:14px;padding:12px 14px;margin-bottom:10px}.du-box h4{margin:0 0 8px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#7fa59d}
.du-line2{display:flex;justify-content:space-between;gap:14px;padding:4px 0;font-size:13px}.du-line2 span{color:#8ea8a3;flex:none}.du-line2 b{font-weight:600;text-align:right;overflow-wrap:anywhere;min-width:0}.du-line2 a,.du-addr a{color:#7ff5da}.du-line2.total{border-top:1px solid #1b3532;margin-top:6px;padding-top:9px;font-size:15px}
.du-addr{font-size:13px;line-height:1.6;overflow-wrap:anywhere}
.du-item{display:flex;align-items:center;gap:11px;padding:7px 0;font-size:13px}.du-item .pthumb{width:44px;height:44px;border-radius:10px;flex:none;margin:0}.du-item>span:nth-child(2){flex:1;min-width:0}.du-item b,.du-item small{display:block}.du-item small{color:#8ea8a3}
select.du-brand{width:100%;background-color:#060e0d;color:#eef7f5;color-scheme:dark}select.du-brand:disabled{opacity:.6}
input[name=brand][hidden]{display:none!important}select.du-brand+input[name=brand]{margin-top:8px}
@media(max-width:1180px){.du-qgrid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:860px){
 .shell{grid-template-columns:minmax(0,1fr)!important}
 .rail{top:auto!important;margin:0;height:auto!important;border-radius:999px;left:8px!important;right:8px!important;width:auto!important;bottom:calc(8px + env(safe-area-inset-bottom))!important;padding:6px!important}
 .rail{overflow-x:auto!important;justify-content:flex-start!important}.rail nav{flex:none!important;justify-content:flex-start!important}.rail>.glide,.rail>.notch{position:absolute;flex:none}.rail .sp{display:none}.ri{width:40px!important;height:40px!important}
 .du-panel{padding:14px}.du-stats,.du-stats.three{grid-template-columns:repeat(2,minmax(0,1fr))}.du-qgrid{grid-template-columns:repeat(2,minmax(0,1fr))}.du-qgrid .af:first-child{grid-column:1/-1}
 .du-xl{display:none}.du-xs{display:inline}
 .du-acts{width:100%}.du-acts>*{flex:1 1 140px}.du-search input{width:100%}
 .du-table td .du-ib,.du-table td .du-who{justify-content:flex-end}
 .du-reply .send span{display:none}.du-reply .send{padding:10px 13px}
 .du-chat{grid-template-columns:minmax(0,1fr);height:auto}.du-threads{max-height:300px}.du-conv{height:65vh}.du-m{max-width:92%}
 .dm-grid{grid-template-columns:minmax(0,1fr)}.du-checks{grid-template-columns:repeat(2,minmax(0,1fr))}.du-three{grid-template-columns:minmax(0,1fr)}.dm-card.side{border-radius:0}
}
@media(prefers-reduced-motion:reduce){.glide,.notch{transition:none!important;animation:none!important}#content.du-enter>*,.dm-card{animation:none!important}}
</style>`);
if(!$('#app').classList.contains('hidden'))render();
})();

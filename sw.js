/* DRIPHOUSE: keeps pictures and fonts on the device so they download only once.
   Pages, code, prices and orders are never stored, so updates show at once. */
const NAME='dh-img-1',MAX=160;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('dh-img-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
async function save(cache,req,res){
  if(!res.ok)return;
  await cache.put(req,res.clone());
  const keys=await cache.keys();for(let i=0;i<keys.length-MAX;i++)await cache.delete(keys[i]);
}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),mine=u.origin===location.origin&&/\.(webp|png|jpe?g|svg)$/i.test(u.pathname);
  /* uploaded photos get a new file name every time, so a saved copy is never out of date */
  const fixed=(/\.supabase\.co$/.test(u.hostname)&&u.pathname.startsWith('/storage/v1/object/public/'))||u.hostname==='fonts.gstatic.com';
  if(!mine&&!fixed)return;
  e.respondWith((async()=>{
    const cache=await caches.open(NAME),old=await cache.match(r);
    if(old&&fixed)return old;
    const net=fetch(r).then(res=>{e.waitUntil(save(cache,r,res.clone()));return res});
    if(old){e.waitUntil(net.catch(()=>{}));return old}   /* show the saved one now, refresh it for next time */
    return net;
  })());
});

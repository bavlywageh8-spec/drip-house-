/* DRIPHOUSE speed: remember pictures on the device, and calm heavy effects on weak phones or networks. */
(function(){
const c=navigator.connection||{};
const slow=c.saveData||/(^|-)(2g|3g)$/.test(c.effectiveType||'')||(navigator.deviceMemory&&navigator.deviceMemory<=2);
const lite=()=>{window.dhLite=1;document.documentElement.classList.add('dh-lite')};
document.head.insertAdjacentHTML('beforeend','<style>html.dh-lite *{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}html.dh-lite header{background:#070b0cf5!important}</style>');
if(slow)lite();
/* Safari does not report the network, so a page that takes long to open counts as slow too */
else{const t=setTimeout(()=>{if(document.readyState==='loading')lite()},3500);document.addEventListener('DOMContentLoaded',()=>clearTimeout(t))}
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();

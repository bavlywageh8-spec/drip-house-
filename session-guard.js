/* DRIPHOUSE: enforces "Remember me" (unchecked = session ends when the browser is closed). Safe on every page. */
(function(){try{
  var K='dh_tmp_session',H='dh_alive';
  if(localStorage.getItem(K)==='1'&&Date.now()-(+localStorage.getItem(H)||0)>45000){
    Object.keys(localStorage).filter(function(k){return /^sb-.*-auth-token/.test(k)}).forEach(function(k){localStorage.removeItem(k)});
    localStorage.removeItem(K);
  }
  var beat=function(){localStorage.setItem(H,String(Date.now()))};beat();setInterval(beat,15000);addEventListener('pagehide',beat);
}catch(e){}})();

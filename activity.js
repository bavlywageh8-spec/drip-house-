/* Tells the admin when a customer logs in or out (sign-up, orders and chat are recorded by the database). */
(function(){
let c=window.dhdb;if(!c)try{c=db}catch(e){return}
if(!c||!c.auth||!c.auth.signOut||!c.rpc||c._dhlog)return;c._dhlog=1;
const log=k=>Promise.race([Promise.resolve(c.rpc('log_activity',{p_kind:k})).catch(()=>{}),new Promise(r=>setTimeout(r,1500))]);
if(c.auth.signInWithPassword&&(/customer-login|index/.test(location.pathname)||location.pathname.endsWith('/'))){
  const signIn=c.auth.signInWithPassword.bind(c.auth);
  c.auth.signInWithPassword=async(...a)=>{const r=await signIn(...a);if(r&&!r.error)await log('login');return r};
}
const signOut=c.auth.signOut.bind(c.auth);
c.auth.signOut=async(...a)=>{try{const s=await c.auth.getSession();if(s.data.session)await log('logout')}catch(e){}return signOut(...a)};
})();

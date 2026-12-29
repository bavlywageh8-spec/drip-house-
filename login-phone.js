/* DRIPHOUSE login / sign-up on phones: a card with the mascot on top. It only changes the look;
   all sign-in logic stays in customer-login.html. */
(function(){
const inPop=/[?&]popup=1/.test(location.search)&&window.top!==window;
if(inPop)document.documentElement.classList.add('pop');
const phone=matchMedia('(max-width:700px)');if(!phone.matches&&!inPop)return;
document.documentElement.classList.add('card-ui');
const $=s=>document.querySelector(s),A=window.DH_AV||{},ar=()=>localStorage.getItem('dh_lang')==='ar';
const panel=$('.panel'),robot=$('#robot'),bubble=$('#bubble');
panel.insertAdjacentHTML('afterbegin','<div class="av"><img id="avImg" alt="" src="'+A.idle+'"><div class="avsay" id="avSay" role="status"></div></div><button type="button" class="avx" id="avX" aria-label="Close">×</button>');
panel.insertAdjacentHTML('beforeend','<svg class="wave" viewBox="0 0 400 70" preserveAspectRatio="none" aria-hidden="true"><path class="w1" d="M0 34C70 4 130 6 200 30s140 34 200 4V70H0z"/><path class="w2" d="M0 52C80 24 150 30 220 48s120 18 180-4V70H0z"/></svg>');
const img=$('#avImg'),say=$('#avSay');
$('#avX').onclick=()=>{if(inPop)parent.postMessage({dh:'close'},location.origin);else location.href='index.html'};
const TXT={welcome:['Welcome back','أهلاً بيك تاني'],email:["What's your email? 👀",'إيميلك إيه؟ 👀'],good:['Looking good!','تمام كده!'],pass:['Wait, password?!','استنى، الباسورد؟!'],hide:["I'm not looking! 🙈🔒",'أنا مش باصص! 🙈🔒'],peek:['Just a little peek 😉','بصّة صغيرة 😉']};
let fails=0,last='',winkT=0;
function show(face,key){if(A[face]&&last!==face){img.src=A[face];img.classList.remove('hop');void img.offsetWidth;img.classList.add('hop');last=face}
  say.textContent=key?TXT[key][ar()?1:0]:'';say.classList.toggle('on',!!key)}
function update(){
  const st=robot.dataset.state,el=document.activeElement,id=el&&el.id||'';
  if(st==='success'){show('party');}
  else if(st==='error'){show(fails>1?'angry':'shock');}
  else if(st==='loading'){show('watch');}
  else if(/Pass|Conf/.test(id)){el.type==='text'?show('wink','peek'):show('mask',el.value?'hide':'pass');return}
  else if(/Email/.test(id)){el.validity.valid&&el.value?show('thumb','good'):show(el.value?'watch':'peek','email');return}
  else if(id==='upName'){show(el.value.trim().length>2?'thumb':'watch',el.value.trim().length>2?'good':null);return}
  else if(!$('#fForgot').hidden){show('upside');}
  else{show('idle','welcome');return}
  const msg=bubble.classList.contains('on')?bubble.textContent:'';say.textContent=msg;say.classList.toggle('on',!!msg);
}
let prev='';new MutationObserver(()=>{const st=robot.dataset.state;if(st==='error'&&prev!=='error')fails++;prev=st;update()}).observe(robot,{attributes:true,attributeFilter:['data-state']});
['focusin','focusout','input','click'].forEach(ev=>panel.addEventListener(ev,()=>setTimeout(update,60)));
const rem=$('#remember');rem&&rem.addEventListener('change',()=>{if(!rem.checked)return;clearTimeout(winkT);setTimeout(()=>show('wink'),80);winkT=setTimeout(update,1400)});
new MutationObserver(update).observe($('#fForgot'),{attributes:true,attributeFilter:['hidden']});
update();
})();

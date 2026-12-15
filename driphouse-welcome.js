/* DRIPHOUSE — Welcome pack
   1) Mascot (inline SVG) with 5 states: idle / email / password / peek / error (+ hello wave)
   2) Entrance animation + "Hey! مرحبًا" bubble when the auth modal opens
   3) Dismissible offer toast + bottom badge: "لأول مرة تسجيل دخول: خصم 5%"
   4) Welcome-discount client: reads the REAL entitlement from Supabase (RPC), exposes DHWelcome.discountFor()
   The server (see welcome_discount.sql) is the only authority; localStorage is a display cache only. */
(function () {
  'use strict';
  if (window.DHWelcome) return;

  var API = 'https://lmjiujxxzgctlstfbupg.supabase.co';
  var KEY = 'sb_publishable_wDrf2l81_YbJRa7YYLIzZA_-yvIuOVw';
  var OFFER = 'لأول مرة تسجيل دخول: خصم 5%';
  var CACHE = 'dh_welcome';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var lang = function () { return localStorage.getItem('dh_lang') === 'ar' ? 'ar' : 'en'; };
  var sb = window.supabase && window.supabase.createClient ? window.supabase.createClient(API, KEY) : null;

  /* ---------------- discount state ---------------- */
  var st = { eligible: false, percent: 5 };
  try { var c = JSON.parse(localStorage.getItem(CACHE) || 'null'); if (c && c.eligible) st = { eligible: true, percent: Number(c.percent) || 5 }; } catch (e) {}
  var emit = function () {
    try { localStorage.setItem(CACHE, JSON.stringify(st)); } catch (e) {}
    window.dispatchEvent(new CustomEvent('dh-welcome', { detail: st }));
  };
  async function realUser() {
    if (!sb) return null;
    var r = await sb.auth.getSession(), u = r.data && r.data.session && r.data.session.user;
    return u && !u.is_anonymous && u.email ? u : null;
  }
  function apply(d) { st = { eligible: !!(d && d.eligible), percent: Number(d && d.percent) || 5 }; }
  async function refresh() {
    try {
      if (!(await realUser())) apply(null);
      else { var r = await sb.rpc('welcome_discount_status'); apply(r.error ? null : r.data); }
    } catch (e) { apply(null); }
    emit();
  }
  async function claim() {
    try {
      if (!(await realUser())) { apply(null); return emit(); }
      var r = await sb.rpc('claim_welcome_discount');
      if (r.error) throw r.error;
      apply(r.data); emit();
      if (r.data && r.data.just_granted) showToast(lang() === 'ar' ? '🎁 تم تفعيل خصم 5% على طلبك الأول!' : '🎁 Welcome gift unlocked: 5% off your first order!', lang() === 'ar' ? '' : 'Applied automatically at checkout.', true);
    } catch (e) { console.warn('welcome claim failed', e); await refresh(); }
  }
  if (sb) sb.auth.onAuthStateChange(function (ev) {
    if (ev === 'SIGNED_OUT') { apply(null); emit(); }
    else if (ev === 'SIGNED_IN' || ev === 'INITIAL_SESSION') setTimeout(claim, 0); // never await supabase calls inside this callback
  });

  var discountFor = function (sub) { return st.eligible ? Math.round(Number(sub || 0) * st.percent) / 100 : 0; };
  var label = function () { return lang() === 'ar' ? 'خصم الترحيب (' + st.percent + '%)' : 'Welcome discount (' + st.percent + '%)'; };
  function paintRow(rowId, amtId, amount, money) {
    var row = document.getElementById(rowId), amt = document.getElementById(amtId);
    if (!row || !amt) return;
    row.style.display = amount > 0 ? '' : 'none';
    if (row.firstElementChild) row.firstElementChild.textContent = label();
    amt.textContent = '− ' + money(amount);
  }

  /* ---------------- styles ---------------- */
  var css = '' +
    '#authModal input,#authModal select,#authModal textarea{font-size:16px!important}' + // iOS: no focus auto-zoom
    '#authModal button,#authModal a,#authModal label{touch-action:manipulation}' +
    '#authModal .auth-card{max-height:92dvh}#authModal .ap-box{max-height:92dvh;padding-bottom:max(28px,env(safe-area-inset-bottom))}' +
    '.ap-art h2{margin-top:4px!important}' +
    '.dh-stage{position:relative;width:220px;height:250px;margin:2px auto 0;flex:none;--px:0;--py:0}' +
    '@media(max-height:720px){.dh-stage{height:190px;width:170px}}' +
    '.dh-wrap,.dh-float,.dhm{width:100%;height:100%;display:block}' +
    '.dhm{--g:#68f2d2;overflow:visible}.dhm[data-s=error]{--g:#ff5a5a}' +
    '.dh-float{animation:dhfloat 3.6s ease-in-out infinite}@keyframes dhfloat{50%{transform:translateY(-6px)}}' +
    '.dh-stage.enter .dh-wrap{animation:dhenter .95s cubic-bezier(.2,1.2,.4,1) both}' +
    '@keyframes dhenter{0%{opacity:0;transform:translateY(70px) scale(.5)}55%{opacity:1;transform:translateY(-18px) scale(1.07)}78%{transform:translateY(5px) scale(.98)}100%{opacity:1;transform:none}}' +
    '.dhm .body{transform-origin:120px 270px;transition:transform .4s cubic-bezier(.3,1.3,.5,1)}.dhm[data-s=email] .body{transform:rotate(-4deg)}' +
    '.dhm .pupil{fill:var(--g);transform:translate(calc(var(--px)*5px),calc(var(--py)*5px));transition:transform .14s ease-out}' +
    '.dhm .ring{fill:#06201f;stroke:var(--g);stroke-width:2.5;transition:stroke .2s}' +
    '.dhm .eye{transform-box:fill-box;transform-origin:center;transition:transform .22s cubic-bezier(.3,1.4,.5,1)}' +
    '.dhm .eyes{transform-box:fill-box;transform-origin:center}' +
    '.dhm:is([data-s=idle],[data-s=email]) .eyes{animation:dhblink 4.5s infinite}@keyframes dhblink{0%,93%,100%{transform:scaleY(1)}96.5%{transform:scaleY(.08)}}' +
    '.dhm[data-s=password] .eye,.dhm[data-s=peek] .eye.l{transform:scaleY(.06)}' +
    '.dhm[data-s=error] .eye{transform:scaleY(.72)}' +
    '.dhm .mood{transition:opacity .2s}.dhm .sad,.dhm .brow,.dhm .heat{opacity:0}' +
    '.dhm[data-s=error] .sad,.dhm[data-s=error] .brow{opacity:1}.dhm[data-s=error] .smile{opacity:0}.dhm[data-s=error] .heat{opacity:.3}' +
    '.dhm .brow{stroke:var(--g);stroke-width:4;stroke-linecap:round;fill:none}' +
    '.dhm .halo{fill:url(#dhmGlow);transition:opacity .3s}' +
    '.dhm .glowc{stop-color:var(--g)}' +
    '.dhm .A{opacity:0;transition:opacity .2s,transform .35s cubic-bezier(.3,1.5,.5,1)}.dhm .cl,.dhm .cr{transform:translateY(16px)}' +
    '.dhm[data-s=idle] :is(.dl,.dr),.dhm[data-s=email] :is(.dl,.dr),.dhm[data-s=error] :is(.dl,.dr){opacity:1}' +
    '.dhm[data-s=hello] :is(.dl,.wv){opacity:1}' +
    '.dhm[data-s=password] :is(.cl,.cr){opacity:1;transform:none}' +
    '.dhm[data-s=peek] :is(.cl,.dr){opacity:1}.dhm[data-s=peek] .cl{transform:none}' +
    '.dhm .wv{transform-origin:182px 150px}.dhm[data-s=hello] .wv{animation:dhwave .45s ease-in-out 6 alternate}@keyframes dhwave{from{transform:rotate(-16deg)}to{transform:rotate(14deg)}}' +
    '.dhm .arm{fill:none;stroke:#0d1414;stroke-width:13;stroke-linecap:round}.dhm .hand{fill:#0d1414;stroke:#1d3d39;stroke-width:1.5}' +
    '.dhm .puff{fill:#d6e2df;opacity:0}.dhm[data-s=error] .puff{animation:dhsteam 1.5s ease-out infinite}.dhm .puff:nth-child(2){animation-delay:.5s!important}.dhm .puff:nth-child(3){animation-delay:1s!important}' +
    '@keyframes dhsteam{0%{opacity:.7;transform:translateY(8px) scale(.6)}100%{opacity:0;transform:translateY(-34px) scale(1.5)}}' +
    '.dhm.shake .body{animation:dhshake .5s}@keyframes dhshake{15%,55%{transform:translateX(-6px) rotate(-2deg)}35%,75%{transform:translateX(6px) rotate(2deg)}}' +
    '.dh-bubble{position:absolute;top:6px;inset-inline-end:-26px;padding:8px 13px;border-radius:16px 16px 16px 4px;background:#0c1a19ee;border:1px solid #68f2d266;color:#eafffa;font:700 15px/1.2 "Space Grotesk",Cairo,sans-serif;white-space:nowrap;opacity:0;transform:scale(.4) translateY(8px);transform-origin:20% 100%;transition:opacity .25s,transform .35s cubic-bezier(.3,1.6,.5,1);pointer-events:none;display:flex;gap:7px;align-items:center}' +
    '.dh-bubble.on{opacity:1;transform:none}.dh-bubble b{unicode-bidi:isolate}.dh-bubble i{opacity:.5;font-style:normal}' +
    '.dh-offer{margin:14px 0 0;padding:11px 14px;border-radius:14px;border:1px dashed #68f2d27a;background:linear-gradient(90deg,#68f2d214,#68f2d20a);color:#68f2d2;font:700 14px/1.4 Cairo,"DM Sans",sans-serif;text-align:center;unicode-bidi:isolate}' +
    '.dh-toast{position:fixed;z-index:100000;top:max(14px,env(safe-area-inset-top));left:50%;width:min(420px,calc(100vw - 24px));transform:translate(-50%,-140%);transition:transform .45s cubic-bezier(.2,1.2,.4,1);display:flex;align-items:center;gap:10px;padding:12px 12px 12px 16px;border-radius:16px;background:#071312f2;border:1px solid #68f2d2aa;box-shadow:0 14px 50px #000c,0 0 30px #68f2d233;color:#eafffa;backdrop-filter:blur(10px)}' +
    '.dh-toast.on{transform:translate(-50%,0)}.dh-toast .tx{flex:1;min-width:0}.dh-toast b{display:block;font:700 15px/1.4 Cairo,"DM Sans",sans-serif;unicode-bidi:isolate}.dh-toast small{display:block;color:#9fb8b3;font-size:12px}' +
    '.dh-toast button{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:#9fb8b3;font-size:22px;cursor:pointer}' +
    '.dh-eye{position:absolute;inset-inline-end:3px;bottom:3px;width:44px;height:44px;border:0;background:transparent;color:#9fb8b3;cursor:pointer;display:grid;place-items:center;border-radius:12px}.dh-eye[aria-pressed=true]{color:#68f2d2}' +
    '.auth-label input[aria-invalid=true]{border-color:#ff5a5a!important;box-shadow:0 0 0 3px #ff5a5a29!important}#authMsg.dh-err{color:#ff8a8a}' +
    '@media(prefers-reduced-motion:reduce){.dh-float,.dhm *,.dh-stage .dh-wrap{animation:none!important}.dh-toast,.dh-bubble{transition:none}}';
  var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  /* ---------------- mascot svg ---------------- */
  var SVG = '<svg class="dhm" data-s="idle" viewBox="0 0 240 290" role="img" aria-label="Driphouse mascot"><defs>' +
    '<linearGradient id="dhmBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#86f7de"/><stop offset="1" stop-color="#2fb99b"/></linearGradient>' +
    '<radialGradient id="dhmGlow"><stop class="glowc" offset="0" style="stop-opacity:.42"/><stop class="glowc" offset="1" style="stop-opacity:0"/></radialGradient></defs>' +
    '<ellipse class="halo" cx="120" cy="170" rx="118" ry="112"/>' +
    '<g class="steam"><circle class="puff" cx="108" cy="22" r="9"/><circle class="puff" cx="124" cy="14" r="11"/><circle class="puff" cx="138" cy="24" r="8"/></g>' +
    '<g class="body">' +
    '<rect x="92" y="22" width="56" height="52" rx="13" fill="#0d1414"/><rect x="86" y="64" width="68" height="26" rx="8" fill="#102523" stroke="#1d3d39"/>' +
    '<rect x="56" y="78" width="128" height="192" rx="30" fill="url(#dhmBody)"/><rect class="heat" x="56" y="78" width="128" height="192" rx="30" fill="#ff3b3b"/>' +
    '<rect x="74" y="104" width="92" height="106" rx="18" fill="#05090a"/>' +
    '<g class="eyes"><g class="eye l"><circle class="ring" cx="101" cy="148" r="15"/><circle class="pupil" cx="101" cy="148" r="7"/></g>' +
    '<g class="eye r"><circle class="ring" cx="139" cy="148" r="15"/><circle class="pupil" cx="139" cy="148" r="7"/></g></g>' +
    '<path class="brow" d="M86 124 L113 134"/><path class="brow" d="M154 124 L127 134"/>' +
    '<path class="mood smile" d="M107 178 Q120 191 133 178" fill="none" stroke="var(--g)" stroke-width="4" stroke-linecap="round"/>' +
    '<path class="mood sad" d="M108 186 Q120 173 132 186" fill="none" stroke="var(--g)" stroke-width="4" stroke-linecap="round"/>' +
    '<g class="A dl"><path class="arm" d="M58 150 Q30 168 38 206"/><circle class="hand" cx="38" cy="208" r="10"/></g>' +
    '<g class="A dr"><path class="arm" d="M182 150 Q210 168 202 206"/><circle class="hand" cx="202" cy="208" r="10"/></g>' +
    '<g class="A wv"><path class="arm" d="M182 150 Q224 150 214 112"/><circle class="hand" cx="214" cy="108" r="11"/></g>' +
    '<g class="A cl"><path class="arm" d="M58 150 Q60 118 101 146"/><circle class="hand" cx="101" cy="146" r="13"/></g>' +
    '<g class="A cr"><path class="arm" d="M182 150 Q180 118 139 146"/><circle class="hand" cx="139" cy="146" r="13"/></g>' +
    '</g></svg>';
  var EYE = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';

  /* ---------------- toast ---------------- */
  var toastEl, toastTimer;
  function showToast(main, sub, force) {
    if (!force && sessionStorage.getItem('dh_offer_x') === '1') return;
    if (!toastEl) {
      toastEl = document.createElement('div'); toastEl.className = 'dh-toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite');
      toastEl.innerHTML = '<span aria-hidden="true" style="font-size:22px">🎁</span><div class="tx"><b></b><small></small></div><button type="button" aria-label="Close">×</button>';
      toastEl.querySelector('button').onclick = function () { sessionStorage.setItem('dh_offer_x', '1'); hideToast(); };
      document.body.appendChild(toastEl);
    }
    var b = toastEl.querySelector('b'), s = toastEl.querySelector('small');
    b.textContent = main.replace(/^🎁\s*/, ''); b.dir = /[\u0600-\u06FF]/.test(main) ? 'rtl' : 'ltr'; s.textContent = sub || ''; s.style.display = sub ? '' : 'none';
    requestAnimationFrame(function () { toastEl.classList.add('on'); });
    clearTimeout(toastTimer); toastTimer = setTimeout(hideToast, 7500);
  }
  function hideToast() { if (toastEl) toastEl.classList.remove('on'); }

  /* ---------------- mascot controller ---------------- */
  var modal, form, stage, svg, bubble, pw, eyeBtn, isOpen = false;
  var focus = null, errOn = false, helloOn = false, helloT, bubbleT, raf;

  function setGaze(x, y) { if (svg) { svg.style.setProperty('--px', x); svg.style.setProperty('--py', y); } }
  function pwVisible() { return pw && pw.type === 'text'; }
  function compute() {
    if (!svg) return;
    var s = errOn ? 'error' : helloOn ? 'hello' : focus === 'pw' ? (pwVisible() ? 'peek' : 'password') : focus === 'mail' ? 'email' : 'idle';
    svg.dataset.s = s;
    if (s === 'peek') setGaze(-0.7, 0.8); else if (s === 'password' || s === 'error' || s === 'hello') setGaze(0, 0.1);
  }
  function hello(ms) { helloOn = true; compute(); clearTimeout(helloT); helloT = setTimeout(function () { helloOn = false; compute(); }, ms); }
  function gaze(el) {
    if (!el || (el.name !== 'email' && el.name !== 'full_name')) return;
    var pos = el.selectionStart; if (pos == null) pos = el.value.length; // type=email has no selectionStart
    setGaze(-0.9 + Math.min(1, pos / 28) * 1.8, 0.75);
  }
  function fieldOf(el) { return !el ? null : (el.name === 'password' || el === eyeBtn) ? 'pw' : (el.name === 'email' || el.name === 'full_name') ? 'mail' : null; }
  function clearErr() {
    if (!errOn) return; errOn = false; compute();
    if (pw) pw.removeAttribute('aria-invalid'); var m = $('#authMsg'); if (m) m.classList.remove('dh-err');
  }
  function authError() {
    errOn = true; helloOn = false;
    svg.classList.remove('shake'); void svg.getBoundingClientRect(); svg.classList.add('shake');
    if (pw) pw.setAttribute('aria-invalid', 'true'); var m = $('#authMsg'); if (m) m.classList.add('dh-err');
    compute();
  }
  function authOk() { errOn = false; hello(1800); }

  function enter() {
    stage.classList.remove('enter'); void stage.offsetWidth; stage.classList.add('enter');
    hello(2800);
    setTimeout(function () { bubble.classList.add('on'); }, 500);
    clearTimeout(bubbleT); bubbleT = setTimeout(function () { bubble.classList.remove('on'); }, 4200);
  }
  function onOpen() {
    build();
    errOn = false; focus = null; setGaze(0, 0); compute();
    if ($('#authGuest') && !$('#authGuest').hidden) {
      enter();
      setTimeout(function () { showToast(OFFER, lang() === 'ar' ? '' : '5% off your first login / first order'); }, 900);
    }
  }
  function onClose() { if (pw) { pw.type = 'password'; if (eyeBtn) eyeBtn.setAttribute('aria-pressed', 'false'); } hideToast(); bubble && bubble.classList.remove('on'); }

  var built = false;
  function build() {
    if (built) return; built = true;
    var art = $('.ap-art', modal), mark = art && $('.auth-mark', art);
    if (art) {
      stage = document.createElement('div'); stage.className = 'dh-stage';
      stage.innerHTML = '<div class="dh-wrap"><div class="dh-float">' + SVG + '</div></div>' +
        '<div class="dh-bubble" aria-hidden="true"><b dir="ltr">Hey!</b><i>·</i><b dir="rtl" lang="ar">مرحبًا</b><span>👋</span></div>';
      art.insertBefore(stage, mark ? mark.nextSibling : art.firstChild);
      svg = $('.dhm', stage); bubble = $('.dh-bubble', stage);
      stage.addEventListener('click', function () { if (!focus && !errOn) hello(2200); }); // tap the mascot = wave
    }
    var guest = $('#authGuest', modal);
    if (guest) { var o = document.createElement('div'); o.className = 'dh-offer'; o.setAttribute('dir', 'rtl'); o.setAttribute('lang', 'ar'); o.textContent = '🎁 ' + OFFER; guest.appendChild(o); }

    pw = form && form.elements.password;
    if (pw && pw.closest('label')) {
      var lab = pw.closest('label'); lab.style.position = 'relative'; pw.style.paddingInlineEnd = '52px';
      eyeBtn = document.createElement('button'); eyeBtn.type = 'button'; eyeBtn.className = 'dh-eye'; eyeBtn.innerHTML = EYE;
      eyeBtn.setAttribute('aria-label', lang() === 'ar' ? 'إظهار كلمة المرور' : 'Show password'); eyeBtn.setAttribute('aria-pressed', 'false');
      eyeBtn.addEventListener('pointerdown', function (e) { e.preventDefault(); }); // keep focus (and keyboard) in the input
      eyeBtn.addEventListener('click', function () { pw.type = pwVisible() ? 'password' : 'text'; eyeBtn.setAttribute('aria-pressed', String(pwVisible())); if (!focus) focus = 'pw'; compute(); });
      lab.appendChild(eyeBtn);
    }
    if (!svg || !form) return;
    form.addEventListener('focusin', function (e) { helloOn = false; focus = fieldOf(e.target); compute(); gaze(e.target); });
    form.addEventListener('focusout', function () { setTimeout(function () { if (!form.contains(document.activeElement)) { focus = null; setGaze(0, 0); compute(); } }, 120); });
    form.addEventListener('input', function (e) { clearErr(); gaze(e.target); });
    ['keyup', 'click', 'select'].forEach(function (ev) { form.addEventListener(ev, function (e) { gaze(e.target); }); });
    document.addEventListener('pointermove', function (e) { // idle: gaze follows the cursor (mouse only)
      if (!isOpen || focus || errOn || helloOn || e.pointerType === 'touch') return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        var r = svg.getBoundingClientRect(), cl = function (v) { return Math.max(-1, Math.min(1, v)); };
        setGaze(cl((e.clientX - (r.left + r.width / 2)) / (innerWidth * 0.35)), cl((e.clientY - (r.top + r.height / 2)) / (innerHeight * 0.35)));
      });
    });
    document.documentElement.addEventListener('mouseleave', function () { if (!focus) setGaze(0, 0); });
  }

  function init() {
    modal = $('#authModal'); form = $('#authForm');
    if (!modal) return;
    new MutationObserver(function () {
      var on = modal.classList.contains('on');
      if (on && !isOpen) { isOpen = true; onOpen(); } else if (!on && isOpen) { isOpen = false; onClose(); }
    }).observe(modal, { attributes: true, attributeFilter: ['class'] });
    if (modal.classList.contains('on')) { isOpen = true; onOpen(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

  window.DHWelcome = {
    discountFor: discountFor, label: label, paintRow: paintRow, refresh: refresh, claim: claim,
    status: function () { return { eligible: st.eligible, percent: st.percent }; },
    authError: function () { if (svg) authError(); }, authOk: function () { if (svg) authOk(); },
    toast: showToast, OFFER: OFFER
  };
  refresh();
})();

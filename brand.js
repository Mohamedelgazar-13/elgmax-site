/*
 * ELG MAX — هوية موحّدة لكل البرامج (استبدال اللوجو القديم بالجديد)
 * كل برنامج بيحمّل الملف ده سطر واحد في <head>:
 *   <script src="https://cdn.jsdelivr.net/gh/Mohamedelgazar-13/elgmax-site@main/brand.js"></script>
 * أي تعديل هنا (اللوجو، الصور) بيظهر في كل البرامج من غير ما نلمسها.
 *
 * بيعمل إيه:
 *  - أي لوجو ELG قديم في البرنامج (شاشة الافتتاح، الدخول، القائمة، الفوتر) بيتبدّل باللوجو الجديد — مش بيتضاف جنبه.
 *  - لو البرنامج مفيهوش شاشة افتتاح أصلاً ← بيعمل واحدة بالصورة الجديدة.
 *  - لو شاشة الدخول أو القائمة الجانبية مفيهاش لوجو ELG ← بيضيفه مرة واحدة.
 *  - علامة عين جنب أي خانة كلمة مرور (إظهار/إخفاء) — إلا لو البرنامج عنده عين بتاعته.
 * إعدادات اختيارية قبل السطر:  window.ELG_BRAND = { splash:false, login:false, footer:false, eye:false };
 *   eyeOnly:true ← العين بس من غير أي لوجو (لصفحات فرعية زي شاشة التحليلات).
 *   أي خانة عليها data-no-eye مش بتاخد عين.
 *  - صفحات البرامج على elgmax.com: لو المتصفح فتح نسخة قديمة من الكاش، أو التاب مفتوح من قبل آخر تحديث،
 *    الصفحة بتعرف وتحدّث نفسها (أول ما تفتح) أو تظهر شريط «فيه تحديث جديد» (لو حد بيكتب). update:false يقفلها.
 *  - على elgmax.com بيحمّل /pwa.js (زرار «ثبّت البرنامج» + الأيقونة على الموبايل). install:false يقفله.
 */
(function () {
  if (window.__elgBrand) return; window.__elgBrand = 1;
  var O = window.ELG_BRAND || {};
  var B = 'https://cdn.jsdelivr.net/gh/Mohamedelgazar-13/elgmax-site@main/';
  var SITE = 'https://elgmax.com';
  var IMG = { banner: B + 'banner.jpg', logo: B + 'logo.png', icon: B + 'icon.png' };

  /* تثبيت البرنامج على الموبايل كأيقونة: على elgmax.com بس، الملف /pwa.js بيقرر الصفحة دي بتتثبّت ولا لأ */
  try { var hh = location.hostname; if (O.install !== false && (hh === 'elgmax.com' || hh === 'www.elgmax.com') && !window.__elgPwa) {
    var ps = document.createElement('script'); ps.src = '/pwa.js'; ps.defer = true; (document.head || document.documentElement).appendChild(ps); } } catch (e) {}

  /* اللوجوهات القديمة اللي بتتبدّل */
  var OLD_BIG = '#egmax-splash .egm-logo,.elgmark,.elgbig,#splash #sp1 > svg,#splash #sp1 > .big,#splash #sp1 > .line,#splash #sp1 > .sptag';
  var OLD_SMALL = 'span.elg,.elgtxt';
  var OLD_IMG = 'img[alt="ELG"],img[alt="ELG MAX"],img.brandlogo';
  var MARKS = '.elg-co,.elg-new,.elg-login-logo,.elg-pw,' + OLD_SMALL + ',' + OLD_IMG;
  var ONLY = O.eyeOnly === true;

  function css(t) { var s = document.createElement('style'); s.textContent = t; (document.head || document.documentElement).appendChild(s); }
  /* بيتحط فوراً (الملف في الـ head) علشان اللوجو القديم مايبانش ولا لحظة */
  if (!ONLY) css(
    '#egmax-splash .egm-logo{visibility:hidden!important}' +
    OLD_BIG.split(',').filter(function (x) { return x.indexOf('egm-logo') < 0; }).join(',') + '{display:none!important}' +
    OLD_SMALL + '{display:none!important}' +
    '#egmax-splash .egm-stage{position:relative}' +
    '.elg-ban{display:block!important;width:min(620px,86vw)!important;max-width:100%!important;max-height:none!important;height:auto!important;object-fit:contain;margin:0 auto;border-radius:16px;box-shadow:0 0 45px rgba(56,189,248,.25)}' +
    '#egmax-splash .elg-ban{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:3}' +
    '.elg-sm{height:1.9em;width:auto;vertical-align:middle;border-radius:6px;display:inline-block}' +
    '#elg-sp{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at center,#111b33,#060913);transition:opacity .5s,visibility .5s;cursor:pointer}' +
    '#elg-sp.out{opacity:0;visibility:hidden}' +
    '.elg-co{display:inline-flex;align-items:center;margin-inline-start:10px;vertical-align:middle;line-height:0;flex:none}.elg-co img{width:auto!important;max-width:160px!important;border-radius:8px;display:block}' +
    '.elg-login-logo{display:block;margin:0 auto 14px;text-align:center;line-height:0}' +
    '.elg-login-logo img{max-width:min(240px,70%);height:auto;border-radius:12px}' +
    '.elg-pw{display:flex;align-items:center;justify-content:center;gap:8px;padding:10px 8px;font:600 12px/1.2 Arial,sans-serif;color:#94a3b8;text-decoration:none;direction:ltr}' +
    '.elg-pw img{width:22px;height:22px;border-radius:6px;display:block}.elg-pw b{color:#38bdf8;font-weight:800}' +
    '@media (prefers-reduced-motion:reduce){#elg-sp{transition:none}}'
  );

  function img(src, cls, alt) { var i = new Image(); i.src = src; i.className = cls; i.alt = alt || 'ELG MAX'; return i; }
  function visible(el) { return !!(el && el.offsetParent !== null && el.getClientRects().length); }

  /* 1) استبدال اللوجوهات القديمة */
  function replaceOld() {
    // الكبيرة (شاشات الافتتاح): الصورة الجديدة مكان القديمة (القديمة مستخبية بالـ CSS)
    [].forEach.call(document.querySelectorAll(OLD_BIG), function (el) {
      if (el.matches('#splash #sp1 > .line,#splash #sp1 > .sptag')) return;
      var prev = el.matches('#egmax-splash .egm-logo') ? el.parentNode.querySelector('.elg-ban') : el.previousElementSibling;
      if (prev && prev.classList && prev.classList.contains('elg-ban')) return;
      var im = img(IMG.banner, 'elg-ban elg-new');
      if (el.matches('#egmax-splash .egm-logo')) el.parentNode.appendChild(im); else el.parentNode.insertBefore(im, el);
    });
    // الصغيرة (كلمة ELG في الدخول/القائمة/الفوتر): اللوجو الجديد جنبها (والقديمة مستخبية)
    [].forEach.call(document.querySelectorAll(OLD_SMALL), function (el) {
      var prev = el.previousElementSibling;
      if (prev && prev.classList && prev.classList.contains('elg-new')) return;
      var big = el.classList.contains('big') || !!el.closest('#splash,.splash,.sp');
      var im = img(big ? IMG.banner : IMG.logo, big ? 'elg-ban elg-new' : 'elg-sm elg-new');
      el.parentNode.insertBefore(im, el);
    });
    // صور اللوجو القديمة
    [].forEach.call(document.querySelectorAll(OLD_IMG), function (el) {
      if (/\belg-(ban|sm|new)\b/.test(el.className) || el.closest('.elg-login-logo,.elg-pw')) return;
      if (el.getAttribute('src') === IMG.logo) return;
      el.src = IMG.logo; el.style.display = ''; el.removeAttribute('hidden');
    });
  }

  /* 2) شاشة الافتتاح — بس لو البرنامج مفيهوش واحدة */
  function splash() {
    if (O.splash === false) return;
    if (document.querySelector('#egmax-splash,#splash,.splash,#sp,.sp')) return;
    var d = document.createElement('div'); d.id = 'elg-sp'; d.setAttribute('aria-hidden', 'true');
    var im = img(IMG.banner, 'elg-ban', ''); d.appendChild(im);
    var done = false, hide = function () { if (done) return; done = true; d.className = 'out'; setTimeout(function () { d.remove(); }, 600); };
    d.addEventListener('click', hide); im.onerror = hide;
    document.body.appendChild(d);
    setTimeout(hide, O.splashMs || 1500);
  }

  /* 3) لوجو الدخول — بس لو مفيش لوجو ELG في صندوق الدخول */
  function login() {
    if (O.login === false) return;
    var pw = [].filter.call(document.querySelectorAll('input[type=password],input[data-eye="elg"]'), visible);
    if (pw.length !== 1 || pw[0].closest('dialog,[role=dialog],.modal')) return;
    var p = pw[0];
    var box = p.closest('form,.login,.lcard,.lbox,.card,.box,[class*="login"],[id*="login"]') || (p.parentElement && p.parentElement.parentElement);
    if (!box || box.querySelector(MARKS)) return;
    var host = box.closest('#login,[id*="login"],.login') || box;
    if (host.querySelector(MARKS)) return;
    if (!box.querySelector('input[type=text],input[type=email],input:not([type])')) return;
    var a = document.createElement('a'); a.className = 'elg-login-logo'; a.href = SITE; a.target = '_blank'; a.rel = 'noopener';
    var i = img(IMG.logo, ''); i.onerror = function () { a.remove(); }; a.appendChild(i);
    box.insertBefore(a, box.firstChild);
  }

  /* 4) Powered by — بس لو القائمة الجانبية مفيهاش لوجو ELG */
  function badge() {
    var a = document.createElement('a'); a.className = 'elg-pw'; a.href = SITE; a.target = '_blank'; a.rel = 'noopener';
    a.innerHTML = '<img alt="" src="' + IMG.icon + '"><span>Powered by <b>ELG</b> MAX</span>';
    return a;
  }
  function footer() {
    if (O.footer === false || document.querySelector('.elg-pw')) return;
    var pw = document.querySelector('.powered,#powered,[data-powered]');
    if (pw && visible(pw)) { pw.innerHTML = ''; pw.appendChild(badge()); return; }
    var H = window.innerHeight || 700, best = null;
    [].forEach.call(document.querySelectorAll('aside,nav,.sidebar,.side,#sidebar,#side,[class*="sidebar"]'), function (el) {
      if (best || !visible(el)) return;
      var r = el.getBoundingClientRect();
      if (r.height >= H * 0.6 && r.width >= 140 && r.width <= 380) best = el;
    });
    if (best && !best.querySelector(MARKS)) best.appendChild(badge());
  }

  /* 5) لوجو ELG MAX جنب لوجو العميل جوه البرنامج (القائمة الجانبية أو الشريط اللي فوق) */
  function beside() {
    if (O.beside === false) return;
    var hosts = document.querySelectorAll('aside,header,nav,.sidebar,.side,#side,#sidebar,.brand,.sbrand,.topbar,[class*="sidebar"],[class*="brand"]');
    [].forEach.call(hosts, function (h) {
      if (!visible(h) || h.closest('#splash,.splash,#egmax-splash,#elg-sp,#login,[id*="login"],.login,dialog,.modal')) return;
      [].forEach.call(h.querySelectorAll('img'), function (im) {
        if (/\belg-/.test(im.className) || im.closest('.elg-pw,.elg-login-logo') || !visible(im)) return;
        var r = im.getBoundingClientRect();
        if (r.top > 170 || r.height < 18 || r.height > 160 || r.width < 18) return;
        var box = im.parentElement, box2 = box && box.parentElement;
        if (!box || box.querySelector('.elg-co') || (box2 && box2.querySelector('.elg-co'))) return;
        if (box.querySelector(MARKS) || (box2 && box2 !== h.parentElement && box2.querySelector('.elg-co'))) return;
        var a = document.createElement('a'); a.className = 'elg-co'; a.href = SITE; a.target = '_blank'; a.rel = 'noopener'; a.title = 'ELG MAX';
        var e = img(IMG.logo, 'elg-new'); e.style.height = Math.max(26, Math.min(48, Math.round(r.height * 0.8))) + 'px';
        a.appendChild(e); im.insertAdjacentElement('afterend', a);
      });
    });
  }


  /* 6) علامة العين جنب خانة كلمة المرور (إظهار/إخفاء)
     - الزرار بيتحط بعد الخانة مباشرة وبيتثبّت فوق آخرها (من غير ما نلف الخانة أو نغيّر مكانها في الصفحة).
     - البرامج اللي عندها عين بتاعتها (data-eye أو زرار eye/إظهار جنب الخانة) مش بتاخد عين تانية.
     - الخانة بترجع مخفية لوحدها عند الدخول (Enter/submit) أو لما شاشتها تختفي. */
  var EYES = [], EYE_ON = O.eye !== false;
  var SV = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">';
  var ICO_SHOW = SV + '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var ICO_HIDE = SV + '<path d="M10.6 5.1A10.9 10.9 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7c1.8 0 3.4-.5 4.8-1.3"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M3 3l18 18"/></svg>';
  var FOREIGN = /eye|عين|عدس|إظهار|اظهار|إخفاء|اخفاء|show|hide|reveal|toggle/i;
  function en() { return /^en/i.test(document.documentElement.lang || '') || document.documentElement.dir === 'ltr' && !/^ar/i.test(document.documentElement.lang || ''); }
  function lbl(on) { return en() ? (on ? 'Hide password' : 'Show password') : (on ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'); }
  if (EYE_ON) css(
    '.elg-eye{position:absolute;z-index:3;width:32px;height:32px;margin:0;padding:0;border:0;border-radius:8px;background:transparent;color:inherit;opacity:.6;cursor:pointer;display:flex;align-items:center;justify-content:center;line-height:0;box-shadow:none;min-width:0;min-height:0;transform:none}' +
    '.elg-eye:hover{opacity:1;background:rgba(100,116,139,.14)}' +
    '.elg-eye:focus-visible{opacity:1;outline:2px solid #29A8E0;outline-offset:1px}' +
    '.elg-eye[aria-pressed="true"]{opacity:.95;color:#29A8E0}' +
    '.elg-eye svg{width:20px;height:20px;display:block;pointer-events:none}' +
    'input[data-eye="elg"]::-ms-reveal,input[data-eye="elg"]::-ms-clear{display:none}'
  );
  /* زرار عين تاني جنب الخانة (من البرنامج نفسه) */
  function foreign(inp, mine) {
    var a = inp.getAttribute('data-eye');
    if (a && a !== 'elg') return true;
    if (inp.closest('[data-no-eye]')) return true;
    var p = inp.parentElement; if (!p) return true;
    for (var i = 0; i < p.children.length; i++) {
      var e = p.children[i]; if (e === inp || e === mine || e.classList.contains('elg-eye')) continue;
      var c = typeof e.className === 'string' ? e.className : (e.getAttribute('class') || '');
      if (!/^(BUTTON|SPAN|A|I|DIV|svg)$/i.test(e.tagName)) continue;
      if (FOREIGN.test(c + ' ' + (e.getAttribute('title') || '') + ' ' + (e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('data-act') || '') + ' ' + (e.getAttribute('data-eye') || ''))) return true;
    }
    return false;
  }
  function setShown(x, on) {
    if (on === (x.inp.type === 'text')) return;
    x.inp.type = on ? 'text' : 'password';
    x.b.innerHTML = on ? ICO_HIDE : ICO_SHOW;
    var t = lbl(on); x.b.title = t; x.b.setAttribute('aria-label', t); x.b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  function place(x) {
    var inp = x.inp, b = x.b;
    if (!visible(inp)) { b.style.display = 'none'; setShown(x, false); return; }
    if (inp.nextElementSibling !== b) inp.insertAdjacentElement('afterend', b);
    if (b.style.display) b.style.display = '';
    var cs = getComputedStyle(inp), r = inp.getBoundingClientRect();
    var sz = Math.max(22, Math.min(34, Math.round(r.height - 6))) + 'px';
    if (b.style.width !== sz) b.style.width = b.style.height = sz;
    sz = parseFloat(sz);
    var o = b.getBoundingClientRect();
    var ox = o.left - (parseFloat(b.style.left) || 0), oy = o.top - (parseFloat(b.style.top) || 0);
    var dirv = cs.direction || ((inp.closest('[dir]') || {}).dir || ''), rtl = dirv === 'rtl', pad = 4 + (parseFloat(rtl ? cs.borderLeftWidth : cs.borderRightWidth) || 0);
    var L = Math.round((rtl ? r.left + pad : r.right - pad - sz) - ox) + 'px';
    var T = Math.round(r.top + (r.height - sz) / 2 - oy) + 'px';
    if (b.style.left !== L) b.style.left = L;
    if (b.style.top !== T) b.style.top = T;
    if (!x.padded && cs.boxSizing === 'border-box') {
      x.padded = 1;
      var cur = parseFloat(rtl ? cs.paddingLeft : cs.paddingRight) || 0;
      if (cur < sz + 6) inp.style[rtl ? 'paddingLeft' : 'paddingRight'] = (sz + 8) + 'px';
    }
  }
  function addEye(inp) {
    if (inp.type !== 'password' || !visible(inp) || foreign(inp)) return;
    if (inp.getBoundingClientRect().width < 90) return;
    inp.setAttribute('data-eye', 'elg');
    var b = document.createElement('button'); b.type = 'button'; b.className = 'elg-eye'; b.style.left = '0px'; b.style.top = '0px';
    if (inp.id) b.setAttribute('aria-controls', inp.id);
    var x = { inp: inp, b: b };
    b.innerHTML = ICO_SHOW; var t = lbl(false); b.title = t; b.setAttribute('aria-label', t); b.setAttribute('aria-pressed', 'false');
    b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    b.addEventListener('click', function (e) {
      e.preventDefault(); e.stopPropagation();
      var had = document.activeElement === inp || document.activeElement === b;
      setShown(x, inp.type === 'password');
      if (had || document.activeElement === document.body) { try { inp.focus(); var n = inp.value.length; inp.setSelectionRange(n, n); } catch (er) {} }
    });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') setShown(x, false); }, true);
    if (inp.form) inp.form.addEventListener('submit', function () { setShown(x, false); }, true);
    try { if (window.ResizeObserver) new ResizeObserver(function () { place(x); }).observe(inp); } catch (er) {}
    EYES.push(x); place(x);
  }
  function eyes() {
    if (!EYE_ON) return;
    EYES = EYES.filter(function (x) {
      if (!x.inp.isConnected || foreign(x.inp, x.b)) { x.b.remove(); if (x.inp.isConnected && x.inp.getAttribute('data-eye') === 'elg') { setShown(x, false); x.inp.removeAttribute('data-eye'); } return false; }
      return true;
    });
    EYES.forEach(place);
    [].forEach.call(document.querySelectorAll('input[type=password]:not([data-eye])'), addEye);
  }

  /* آخر تحديث دايماً: صفحات البرامج على elgmax.com ملفات ثابتة، والمتصفح ممكن يفتح نسخة من الكاش أو تاب مفتوح من بدري.
     بنسأل السيرفر عن تاريخ آخر نسخة من الصفحة (طلب صغير HEAD) ونقارنه بالنسخة المفتوحة. */
  function updates() {
    if (O.update === false || !window.fetch) return;
    var h = location.hostname; if (h !== 'elgmax.com' && h !== 'www.elgmax.com') return;
    var mine = Date.parse(document.lastModified) || 0, t0 = Date.now(), last = 0, bar = null, KEY = 'elg_upd:' + location.pathname;
    if (!mine) return;
    function typing() { var a = document.activeElement; return !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && a.value); }
    function fresh() { return fetch(location.pathname, { cache: 'reload', credentials: 'same-origin' }).catch(function () {}).then(function () { location.reload(); }); }
    function show() {
      if (bar) return;
      bar = document.createElement('div'); bar.id = 'elg-upd'; bar.setAttribute('dir', 'rtl');
      bar.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483600;background:#0f172a;color:#fff;font:14px Cairo,Tahoma,Arial,sans-serif;padding:10px 14px;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.35);display:flex;gap:10px;align-items:center;max-width:92vw';
      bar.innerHTML = '<span>فيه تحديث جديد للبرنامج</span><button type="button" style="background:#29A8E0;color:#fff;border:0;border-radius:8px;padding:6px 12px;font:inherit;cursor:pointer">تحديث الآن</button><button type="button" aria-label="إغلاق" style="background:transparent;color:#94a3b8;border:0;font:18px Arial;cursor:pointer">×</button>';
      var b = bar.querySelectorAll('button');
      b[0].onclick = function () { b[0].disabled = true; b[0].textContent = '...'; fresh(); };
      b[1].onclick = function () { bar.remove(); bar = null; last = Date.now() + 30 * 60 * 1000; };
      document.body.appendChild(bar);
    }
    function check() {
      if (Date.now() - last < 60000 || document.hidden) return; last = Date.now();
      fetch(location.pathname, { method: 'HEAD', cache: 'no-store', credentials: 'same-origin' }).then(function (r) {
        var lm = Date.parse(r.headers.get('last-modified') || '') || 0;
        if (!r.ok || !lm || lm - mine < 2000) return;
        var seen = ''; try { seen = sessionStorage.getItem(KEY) || ''; } catch (e) {}
        // أول ما الصفحة تفتح ومحدش بيكتب: نحدّث على طول (مرة واحدة بس، علشان مانلفّش لو الكاش عنيد)
        if (Date.now() - t0 < 10000 && !typing() && seen !== String(lm)) { try { sessionStorage.setItem(KEY, String(lm)); } catch (e) {} fresh(); return; }
        show();
      }).catch(function () {});
    }
    setTimeout(check, 1200);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
    window.addEventListener('focus', check);
    setInterval(check, 10 * 60 * 1000);
  }

  var t = 0;
  function run() { if (!ONLY) { try { replaceOld(); login(); footer(); beside(); } catch (e) {} } try { eyes(); } catch (e) {} }
  function scan() { clearTimeout(t); t = setTimeout(run, 150); }
  function start() {
    try { updates(); } catch (e) {}
    run();
    if (!ONLY) { try { splash(); } catch (e) {} }
    try { new MutationObserver(function () { if (!ONLY) { try { replaceOld(); } catch (e) {} } scan(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
    if (EYE_ON) {
      window.addEventListener('resize', scan);
      document.addEventListener('transitionend', scan, true); document.addEventListener('animationend', scan, true);
      window.addEventListener('load', scan);
      setInterval(function () { if (EYES.length) try { EYES.forEach(place); } catch (e) {} }, 900);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

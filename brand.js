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
 * إعدادات اختيارية قبل السطر:  window.ELG_BRAND = { splash:false, login:false, footer:false };
 */
(function () {
  if (window.__elgBrand) return; window.__elgBrand = 1;
  var O = window.ELG_BRAND || {};
  var B = 'https://cdn.jsdelivr.net/gh/Mohamedelgazar-13/elgmax-site@main/';
  var SITE = 'https://elgmax.com';
  var IMG = { banner: B + 'banner.jpg', logo: B + 'logo.png', icon: B + 'icon.png' };

  /* اللوجوهات القديمة اللي بتتبدّل */
  var OLD_BIG = '#egmax-splash .egm-logo,.elgmark,.elgbig,#splash #sp1 > svg,#splash #sp1 > .big,#splash #sp1 > .line,#splash #sp1 > .sptag';
  var OLD_SMALL = 'span.elg,.elgtxt';
  var OLD_IMG = 'img[alt="ELG"],img[alt="ELG MAX"],img.brandlogo';
  var MARKS = '.elg-co,.elg-new,.elg-login-logo,.elg-pw,' + OLD_SMALL + ',' + OLD_IMG;

  function css(t) { var s = document.createElement('style'); s.textContent = t; (document.head || document.documentElement).appendChild(s); }
  /* بيتحط فوراً (الملف في الـ head) علشان اللوجو القديم مايبانش ولا لحظة */
  css(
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
    var pw = [].filter.call(document.querySelectorAll('input[type=password]'), visible);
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

  var t = 0;
  function run() { try { replaceOld(); login(); footer(); beside(); } catch (e) {} }
  function scan() { clearTimeout(t); t = setTimeout(run, 150); }
  function start() {
    run();
    try { splash(); } catch (e) {}
    try { new MutationObserver(function () { try { replaceOld(); } catch (e) {} scan(); }).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

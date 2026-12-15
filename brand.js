/*
 * ELG MAX — هوية موحّدة لكل البرامج
 * كل برنامج بيحمّل الملف ده سطر واحد:
 *   <script src="https://cdn.jsdelivr.net/gh/Mohamedelgazar-13/elgmax-site@main/brand.js" defer></script>
 * أي تعديل هنا (اللوجو، الصور، شاشة الافتتاح) بيظهر في كل البرامج من غير ما نلمسها.
 *
 * إعدادات اختيارية في البرنامج قبل السطر ده:
 *   window.ELG_BRAND = { splash:false, login:false, footer:false };
 */
(function () {
  if (window.__elgBrand) return; window.__elgBrand = 1;
  var O = window.ELG_BRAND || {};
  var B = 'https://cdn.jsdelivr.net/gh/Mohamedelgazar-13/elgmax-site@main/';
  var SITE = 'https://elgmax.com';
  var IMG = { banner: B + 'banner.jpg', logo: B + 'logo.png', icon: B + 'icon.png' };

  function css(t) { var s = document.createElement('style'); s.textContent = t; (document.head || document.documentElement).appendChild(s); }
  css(
    '#elg-sp{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at center,#111b33,#060913);transition:opacity .5s,visibility .5s;cursor:pointer}' +
    '#elg-sp.out{opacity:0;visibility:hidden}' +
    '#elg-sp img{width:min(620px,88vw);height:auto;border-radius:16px;box-shadow:0 0 45px rgba(56,189,248,.25)}' +
    '.elg-login-logo{display:block;margin:0 auto 14px;text-align:center;line-height:0}' +
    '.elg-login-logo img{max-width:min(240px,70%);height:auto;border-radius:12px}' +
    '.elg-pw{display:flex;align-items:center;justify-content:center;gap:8px;padding:10px 8px;font:600 12px/1.2 Arial,sans-serif;color:#94a3b8;text-decoration:none;opacity:.9;direction:ltr}' +
    '.elg-pw img{width:22px;height:22px;border-radius:6px;display:block}' +
    '.elg-pw b{color:#38bdf8;font-weight:800}' +
    '@media (prefers-reduced-motion:reduce){#elg-sp{transition:none}}'
  );

  /* 1) شاشة الافتتاح */
  function splash() {
    if (O.splash === false) return;
    var old = document.getElementById('egmax-splash'); if (old) old.style.display = 'none';
    var d = document.createElement('div'); d.id = 'elg-sp'; d.setAttribute('aria-hidden', 'true');
    var im = new Image(); im.src = IMG.banner; im.alt = ''; d.appendChild(im);
    var done = false, hide = function () { if (done) return; done = true; d.className = 'out'; setTimeout(function () { d.remove(); }, 600); };
    d.addEventListener('click', hide); im.onerror = hide;
    (document.body || document.documentElement).appendChild(d);
    setTimeout(hide, O.splashMs || 1500);
  }

  /* 2) لوجو شاشة الدخول */
  function visible(el) { return !!(el && el.offsetParent !== null && el.getClientRects().length); }
  function login() {
    if (O.login === false) return;
    var pw = [].filter.call(document.querySelectorAll('input[type=password]'), visible);
    if (pw.length !== 1) return;
    var p = pw[0];
    if (p.closest('dialog,[role=dialog],.modal')) return;
    var box = p.closest('form,.login,.card,.box,[class*="login"],[id*="login"]') || (p.parentElement && p.parentElement.parentElement);
    if (!box || box.querySelector('.elg-login-logo')) return;
    var user = box.querySelector('input[type=text],input[type=email],input:not([type])');
    if (!user) return;
    var a = document.createElement('a'); a.className = 'elg-login-logo'; a.href = SITE; a.target = '_blank'; a.rel = 'noopener'; a.title = 'ELG MAX';
    var im = new Image(); im.src = IMG.logo; im.alt = 'ELG MAX'; im.onerror = function () { a.remove(); }; a.appendChild(im);
    box.insertBefore(a, box.firstChild);
  }

  /* 3) Powered by أسفل القائمة الجانبية */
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
      if (!visible(el) || best) return;
      var r = el.getBoundingClientRect();
      if (r.height >= H * 0.6 && r.width >= 140 && r.width <= 380) best = el;
    });
    if (best) best.appendChild(badge());
  }

  var t = 0;
  function scan() { clearTimeout(t); t = setTimeout(function () { try { login(); footer(); } catch (e) {} }, 300); }
  function start() {
    try { splash(); } catch (e) {}
    scan();
    try { new MutationObserver(scan).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

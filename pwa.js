/*
 * ELG MAX — تثبيت البرنامج على الموبايل كأيقونة (زي «الرفيق»)
 * بيتحمّل في كل برامج elgmax.com:
 *   - صفحات البرامج اللي على جوجل (الرابط الأساسي): سطر  <script src="/pwa.js" defer></script>
 *   - الصفحات السريعة اللي بتحمّل brand.js: brand.js بيحمّله لوحده (من غير ما نلمس كود البرنامج).
 * بيعمل إيه:
 *   - يربط الصفحة بملف manifest.webmanifest اللي في نفس الفولدر (اسم البرنامج + لوجو ELG MAX) وأيقونة الآيفون.
 *   - يسجّل sw.js بتاع البرنامج (مابيحفظش صفحات ولا بيانات — البرنامج يفضل على آخر تحديث).
 *   - يظهر زرار صغير «📲 ثبّت البرنامج» (أندرويد/كمبيوتر)، أو إرشاد الآيفون، ويختفي بعد التثبيت أو لما يتقفل.
 * صفحة مش في القايمة تحت ← الملف مابيعملش حاجة.
 */
(function () {
  if (window.__elgPwa) return; window.__elgPwa = 1;
  var h = location.hostname; if (h !== 'elgmax.com' && h !== 'www.elgmax.com') return;

  // الصفحات اللي بتتثبّت. sw:false ← من غير service worker (المصنع: داخل تشغيل فعلي، ملفات تثبيت بس)
  var PAGES = {
    '/croptech/': 1, '/delta/': 1, '/delta/beta/': 1, '/edu/': 1, '/elassal/': 1,
    '/elhoda/': 1, '/elhoda/beta/': 1, '/feasibility/': 1, '/khairmisr/': 1, '/poa/': 1,
    '/porto/': 1, '/porto/beta/': 1, '/quickpack/': { sw: false }, '/quickpack/beta/': { sw: false },
    '/quickpack-reels/': 1, '/quickpack-reports/': 1, '/retail/': 1, '/sportx/': 1, '/sportx/beta/': 1,
    '/tarawy/': 1, '/tarawy/beta/': 1, '/xoxo/xo/': 1
  };
  var dir = location.pathname.replace(/[^\/]*$/, '');
  var cfg = PAGES[dir]; if (!cfg) return;
  var top = '/' + dir.split('/')[1] + '/';
  var KEY = 'elg_inst_off' + dir;

  function add(tag, attrs) {
    var el = document.createElement(tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    (document.head || document.documentElement).appendChild(el);
  }
  function has(sel) { return !!document.querySelector(sel); }

  // 1) الربط بالـ manifest وأيقونة الآيفون (لو الصفحة مش مربوطة أصلاً)
  if (!has('link[rel="manifest"]')) add('link', { rel: 'manifest', href: dir + 'manifest.webmanifest' });
  if (!has('link[rel="apple-touch-icon"]')) add('link', { rel: 'apple-touch-icon', href: '/icons/apple-touch-icon.png' });
  if (!has('meta[name="theme-color"]')) add('meta', { name: 'theme-color', content: '#0b1120' });
  if (!has('meta[name="apple-mobile-web-app-capable"]')) add('meta', { name: 'apple-mobile-web-app-capable', content: 'yes' });
  if (!has('meta[name="mobile-web-app-capable"]')) add('meta', { name: 'mobile-web-app-capable', content: 'yes' });
  if (!has('meta[name="apple-mobile-web-app-title"]')) {
    fetch(dir + 'manifest.webmanifest').then(function (r) { return r.json(); }).then(function (m) {
      if (m && m.short_name) add('meta', { name: 'apple-mobile-web-app-title', content: m.short_name });
    }).catch(function () {});
  }

  // 2) service worker البرنامج (التجزئة عندها واحد بتاعها في نفس المكان)
  if (cfg.sw !== false && 'serviceWorker' in navigator) {
    var reg = function () { navigator.serviceWorker.register(top + 'sw.js', { scope: top }).catch(function () {}); };
    if (document.readyState === 'complete') reg(); else window.addEventListener('load', reg);
  }

  // 3) زرار التثبيت
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone) return;
  var ua = navigator.userAgent;
  var isIOS = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var inApp = /FBAN|FBAV|FB_IAB|Instagram|Line\/|Snapchat|TikTok|musical_ly|; wv\)/i.test(ua);
  try { var off = +localStorage.getItem(KEY) || 0; if (off && Date.now() - off < 14 * 864e5) return; } catch (e) {}

  var evt = null, box = null, tip = null, timer = 0;
  function css() {
    var s = document.createElement('style');
    s.textContent =
      '#elg-inst{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:2147483600;display:flex;align-items:center;gap:2px;' +
      'background:#0b1120;color:#e2e8f0;border:1px solid #38bdf8;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.35);font:700 13px/1 Tahoma,Arial,sans-serif;direction:rtl}' +
      '#elg-inst button{all:unset;cursor:pointer;padding:9px 12px;display:flex;align-items:center;gap:6px}' +
      '#elg-inst img{width:20px;height:20px;border-radius:5px;display:block}' +
      '#elg-inst .x{padding:9px 10px 9px 12px;color:#94a3b8;font-size:15px;border-inline-start:1px solid #1e293b}' +
      '#elg-tip{position:fixed;left:12px;right:12px;bottom:calc(60px + env(safe-area-inset-bottom,0px));z-index:2147483600;max-width:420px;padding:12px 14px;' +
      'background:#0b1120;color:#e2e8f0;border:1px solid #38bdf8;border-radius:14px;box-shadow:0 8px 24px rgba(0,0,0,.4);font:14px/1.7 Tahoma,Arial,sans-serif;direction:rtl;text-align:right}' +
      '@media print{#elg-inst,#elg-tip{display:none!important}}';
    document.head.appendChild(s);
  }
  function hide(forever) {
    if (box) box.remove(); if (tip) tip.remove(); box = tip = null; clearTimeout(timer);
    if (forever) try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
  }
  function say(txt) {
    if (tip) tip.remove();
    tip = document.createElement('div'); tip.id = 'elg-tip'; tip.textContent = txt; tip.onclick = function () { tip.remove(); tip = null; };
    document.body.appendChild(tip); clearTimeout(timer); timer = setTimeout(function () { if (tip) { tip.remove(); tip = null; } }, 15000);
  }
  function go() {
    if (evt) { evt.prompt(); evt.userChoice.then(function (c) { evt = null; if (c && c.outcome === 'accepted') hide(true); }); return; }
    if (isIOS) say('على الآيفون: افتح اللينك في Safari، دوس زرار المشاركة ⬆️ تحت، واختار «إضافة إلى الشاشة الرئيسية».');
    else if (inApp) say('علشان تثبّته: افتح اللينك في Chrome (⋮ فوق ← «فتح في Chrome»)، وبعدين «تثبيت التطبيق».');
    else say('من قائمة المتصفح (⋮ فوق) اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».');
  }
  function show() {
    if (box || !document.body) return;
    css();
    box = document.createElement('div'); box.id = 'elg-inst';
    var b = document.createElement('button'); b.type = 'button'; b.title = 'ثبّت البرنامج على الموبايل كأيقونة';
    var i = new Image(); i.src = '/icons/icon-192.png'; i.alt = '';
    b.appendChild(i); b.appendChild(document.createTextNode('ثبّت البرنامج')); b.onclick = go;
    var x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = '×'; x.title = 'إخفاء';
    x.onclick = function () { hide(true); };
    box.appendChild(b); box.appendChild(x); document.body.appendChild(box);
    // مايفضلش فوق شاشة البرنامج: بيختفي لوحده بعد دقيقة، ويرجع المرة الجاية
    setTimeout(function () { if (box && !tip) hide(false); }, 60000);
  }
  function whenReady(f) { if (document.body) f(); else document.addEventListener('DOMContentLoaded', f); }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); evt = e; whenReady(show); });
  window.addEventListener('appinstalled', function () { hide(true); });
  if (isIOS || inApp) whenReady(function () { setTimeout(show, 2500); });
})();

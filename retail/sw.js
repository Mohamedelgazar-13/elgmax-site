/* ELG MAX — برنامج مبيعات التجزئة: تشغيل أوفلاين
   الصفحة بتتحمّل من النت الأول (عشان تفضل على آخر تحديث)، ولو مفيش نت بتفتح من النسخة المحفوظة على الجهاز.
   الخطوط والمكتبات بتتحفظ بعد أول مرة. Supabase وسيرفر جوجل مابيعدوش على هنا. */
var CACHE = 'elg-retail-v1';
var PAGES = ['/retail/beta/', '/retail/'];
var LIBS = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com)\//;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return Promise.all(PAGES.map(function (u) { return fetch(u, { cache: 'no-store' }).then(function (r) { if (r.ok) return c.put(u, r); }).catch(function () {}); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('elg-retail-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
function pageKey(url) { var p = new URL(url).pathname; return p === '/retail/beta/' || p === '/retail/beta/index.html' ? '/retail/beta/' : p === '/retail/' || p === '/retail/index.html' ? '/retail/' : null; }
self.addEventListener('fetch', function (e) {
  var req = e.request; if (req.method !== 'GET') return;
  var url = req.url, key = new URL(url).origin === self.location.origin ? pageKey(url) : null;
  if (key) { // الصفحة: من النت الأول (٤ ثواني)، وإلا النسخة المحفوظة
    e.respondWith(new Promise(function (resolve) {
      var done = false, fromCache = function () { return caches.match(key).then(function (r) { return r || caches.match('/retail/beta/'); }); };
      var t = setTimeout(function () { fromCache().then(function (r) { if (r && !done) { done = true; resolve(r); } }); }, 4000);
      fetch(url, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) {
        if (r && r.redirected) { clearTimeout(t); if (!done) { done = true; resolve(Response.redirect(r.url, 302)); } return; }
        if (r && r.ok) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(key, cp); }); }
        clearTimeout(t); if (!done) { done = true; resolve(r); }
      }).catch(function () { clearTimeout(t); fromCache().then(function (r) { if (!done) { done = true; resolve(r || Response.error()); } }); });
    }));
    return;
  }
  if (LIBS.test(url)) { // الخطوط والمكتبات: من المحفوظ فورًا، وبتتحدّث في الخلفية
    e.respondWith(caches.open(CACHE).then(function (c) {
      return c.match(req).then(function (hit) {
        var net = fetch(req).then(function (r) { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(function () { return hit; });
        return hit || net;
      });
    }));
  }
});

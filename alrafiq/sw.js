// خدمة التشغيل من غير نت — ختمة القرآن
const VERSION = 'khatma-v41';
const SHELL = ['./', './index.html', './i18n.js', './tasbih.js', './looks.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  './icons/apple-touch-icon.png', './icons/favicon.png', './hisn.json', './logo.png',
  './sec/khatma.png', './sec/read.png', './sec/learn.png', './sec/listen.png', './sec/tafsir.png', './sec/hifz.png', './sec/dua.png', './sec/adhkar.png', './sec/wird.png', './sec/tasmee.png'];
const KEEP = [VERSION, 'quran-pages', 'quran-full', 'fonts', 'audio'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => KEEP.indexOf(k) === -1).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms)); }

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // صفحة التطبيق: من النت لو متاح (علشان التحديثات)، ولو مفيش نت من النسخة المحفوظة
  if (req.mode === 'navigate' && url.origin === location.origin) {
    // cache: 'reload' = ما ناخدش الصفحة من ذاكرة المتصفح القديمة، علشان أي تحديث يوصل على طول
    e.respondWith(Promise.race([fetch(new Request(req.url, { cache: 'reload', credentials: 'same-origin' })), timeout(6000)]).then(res => {
      const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); return res;
    }).catch(() => caches.match('./index.html', { ignoreSearch: true })));
    return;
  }
  // باقي ملفات التطبيق (الأيقونات وغيرها)
  if (url.origin === location.origin) {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res;
    })));
    return;
  }
  // الخطوط: من المحفوظ فورًا وتتحدث في الخلفية
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('fonts').then(c => c.match(req).then(hit => {
      const net = fetch(req).then(res => { c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
    return;
  }
  // صفحات المصحف والتفسير: أي صفحة اتفتحت مرة بتتحفظ وتفتح بعد كده من غير نت
  if (url.hostname === 'api.alquran.cloud' && (url.pathname.indexOf('/v1/page/') === 0 || url.pathname.indexOf('/v1/surah/') === 0)) {
    e.respondWith(caches.open('quran-pages').then(c => c.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) c.put(req, res.clone()); return res;
    }))));
    return;
  }
  // التلاوة والـ API بتاع الشيت: من النت مباشرة
});

// الضغط على إشعار التذكير (الصلاة / السحور / الإفطار) بيفتح التطبيق على صفحة المواقيت
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    for (const w of ws) if (w.url.indexOf(self.registration.scope) === 0 && 'focus' in w) return w.focus();
    return clients.openWindow(url);
  }));
});

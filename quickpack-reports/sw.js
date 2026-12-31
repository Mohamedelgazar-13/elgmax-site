/* ELG MAX — تثبيت البرنامج على الموبايل (quickpack-reports)
   مابيحفظش أي صفحة ولا بيانات: كل حاجة بتيجي من النت مباشرة، علشان البرنامج يفضل دايمًا على آخر تحديث.
   بس لو مفيش نت خالص بيظهر رسالة «مفيش اتصال» بدل صفحة الخطأ بتاعة المتصفح. Supabase وجوجل مابيعدوش على هنا. */
var OFFLINE = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>مفيش اتصال</title><style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0b1120;color:#e2e8f0;font:16px/1.7 Tahoma,Arial,sans-serif;text-align:center}' +
  'button{margin-top:14px;padding:10px 22px;border:0;border-radius:10px;background:#38bdf8;color:#0b1120;font:700 15px Tahoma,Arial,sans-serif}</style></head>' +
  '<body><div><div style="font-size:42px">📡</div><b>مفيش اتصال بالنت</b><br>البرنامج محتاج نت علشان يجيب آخر بيانات.<br><button onclick="location.reload()">جرّب تاني</button></div></body></html>';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('elg-app-') === 0; }).map(function (k) { return caches.delete(k); })); })
    .then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.mode !== 'navigate' || req.method !== 'GET') return; // أي طلب تاني (بيانات، صور، Supabase): من النت عادي من غير ما نلمسه
  e.respondWith(fetch(req).catch(function () {
    return new Response(OFFLINE, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
  }));
});

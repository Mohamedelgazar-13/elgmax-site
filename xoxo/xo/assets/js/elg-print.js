/* ================================================================
   ELG MAX — نموذج تنسيق الطباعة الموحّد (EPK) v1
   بيانات الشركة + تنسيق طباعة كل مستند (العنوان، المقاس، الخط، النسخ،
   الحقول اللي تظهر، الملاحظة، التوقيعات) + معاينة وطباعة تجربة + اختيار
   لكل جهاز. نفس الملف في كل برامج ELG MAX؛ كل برنامج بيعرّف مستنداته
   وطريقة الحفظ بـ EPK.init({...}).
   الحقول الاختيارية في جسم المستند بتتعلّم بكلاس pf-<field> وبتستخبى لو
   الحقل مقفول (مثال: <tr class="pf-disc">).
   ================================================================ */
(function (W) {
  'use strict';
  if (W.EPK && W.EPK.ver) return;
  var FIELDS = [
    ['logo', 'اللوجو'], ['co', 'اسم الشركة'], ['slogan', 'السطر تحت الاسم'], ['addr', 'العنوان والتليفون'], ['tax', 'الرقم الضريبي والسجل'],
    ['branch', 'الفرع / المخزن'], ['party', 'العميل / المورد / الموظف'], ['user', 'المستخدم / الكاشير'], ['status', 'حالة المستند'],
    ['unit', 'الوحدة'], ['price', 'الأسعار والقيم'], ['disc', 'الخصم'], ['pays', 'المدفوع والمتبقي'], ['notes', 'الملاحظات'],
    ['sig', 'التوقيعات'], ['printedBy', 'اسم اللي طبع ووقت الطباعة'], ['elg', 'تطوير وتشغيل ELG MAX']
  ];
  var FMTS = [['a4', 'A4 طولي'], ['a4l', 'A4 عرضي'], ['a5', 'A5'], ['r80', 'إيصال 80mm'], ['r58', 'إيصال 58mm']];
  var DEF = {
    v: 1,
    co: { name: '', nameEn: '', slogan: '', address: '', phones: '', wa: '', email: '', tax: '', cr: '', footer: '' },
    def: { fmt: 'a4', font: 13, copies: 1, head: 'side', color: '', note: '', logo: 'm', lgw: 60, bot: 3, show: { logo: 1, co: 1, slogan: 1, addr: 1, tax: 1, branch: 1, party: 1, user: 1, status: 1, unit: 1, price: 1, disc: 1, pays: 1, notes: 1, sig: 1, printedBy: 1, elg: 1 } },
    docs: {}
  };
  var O = { app: 'app', docs: [], get: null, save: null, logo: null, coDefault: null, color: null, canEdit: null, sample: null, user: null, groups: null };
  var S = { cfg: null, sel: '', ed: null };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clone(o) { return JSON.parse(JSON.stringify(o == null ? null : o)); }
  function isObj(o) { return o && typeof o === 'object' && !Array.isArray(o); }
  function merge(a, b) { var r = clone(a) || {}; if (!isObj(b)) return r; Object.keys(b).forEach(function (k) { r[k] = isObj(b[k]) && isObj(r[k]) ? merge(r[k], b[k]) : clone(b[k]); }); return r; }
  function lsGet(k) { try { return JSON.parse(W.localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function lsSet(k, v) { try { W.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function fnv(f, d) { try { return typeof f === 'function' ? f() : (f == null ? d : f); } catch (e) { return d; } }
  function parse(x) { if (!x) return {}; if (typeof x === 'string') { try { return JSON.parse(x) || {}; } catch (e) { return {}; } } return x; }
  function sig0(x) { try { return typeof x === 'string' ? x : JSON.stringify(x == null ? null : x); } catch (e) { return String(x); } }
  function docDef(k) { for (var i = 0; i < O.docs.length; i++) if (O.docs[i].k === k) return O.docs[i]; return null; }
  function devKey() { return 'epk:' + O.app + ':dev'; }
  function dev() { return lsGet(devKey()) || {}; }

  /* الإعدادات الكاملة = الافتراضي + بيانات البرنامج القديمة + المحفوظ */
  function cfg() {
    if (S.cfg) return S.cfg;
    var g0 = fnv(O.get, null), raw = parse(g0);
    if (O._saved) { if (sig0(g0) === O._stale) raw = O._saved; else O._saved = null; }
    var base = clone(DEF), cd = fnv(O.coDefault, {}) || {};
    Object.keys(cd).forEach(function (k) { if (cd[k] != null && cd[k] !== '') base.co[k] = String(cd[k]); });
    var c = merge(base, raw);
    S.cfg = c; return c;
  }
  function reset(raw) { S.cfg = null; if (raw !== undefined) O._raw = raw; return cfg(); }

  /* الإعداد الفعلي لمستند: الافتراضي ← افتراضي المستند في البرنامج ← المحفوظ للمستند ← اختيار الجهاز */
  function doc(k, c) {
    c = c || cfg(); var d = docDef(k) || {}, sv = (c.docs && c.docs[k]) || {}, dv = dev(), base = c.def || DEF.def;
    var show = merge(merge(base.show || {}, d.show || {}), sv.show || {});
    var r = {
      k: k, title: sv.title || d.t || '', fmt: sv.fmt || d.fmt || base.fmt || 'a4', font: Number(sv.font || d.font || base.font) || 13,
      copies: Math.max(1, Math.min(5, Number(sv.copies || d.copies || base.copies) || 1)), head: sv.head || d.head || base.head || 'side',
      note: sv.note != null && sv.note !== '' ? sv.note : (d.note || base.note || ''), sig: sv.sig != null ? sv.sig : (d.sig || []), show: show,
      color: base.color || fnv(O.color, '') || '#1f6feb', logo: base.logo || 'm', lgw: Math.max(15, Math.min(100, Number(base.lgw) || ({ s: 28, m: 42, l: 60, xl: 80 }[base.logo] || 60))), bot: base.bot == null || base.bot === '' ? 3 : Math.max(0, Math.min(30, Number(base.bot) || 0)), fields: d.fields || null
    };
    if (typeof r.sig === 'string') r.sig = r.sig.split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean);
    var df = (dv.docs && dv.docs[k]) || dv.fmt; if (df) r.fmt = df;
    if (dv.copies) r.copies = Math.max(1, Math.min(5, Number(dv.copies) || r.copies));
    if (r.fmt === 'r80' || r.fmt === 'r58') r.head = 'center';
    return r;
  }
  function title(k, fallback) { var d = doc(k), sv = (cfg().docs || {})[k] || {}; return sv.title || fallback || d.title || ''; }
  /* اللوجو من غير الفراغ الأبيض/الشفاف اللي حواليه — بيتعمل مرة ويتحفظ */
  var LGT = {};
  function trimLogo(src) {
    if (!src || /^data:image\/svg/i.test(src)) return src; if (LGT[src]) return LGT[src] === 1 ? src : LGT[src]; LGT[src] = 1;
    try {
      var im = new Image(); if (!/^data:/i.test(src)) im.crossOrigin = 'anonymous';
      im.onload = function () {
        try {
          var Wd = im.naturalWidth, Ht = im.naturalHeight; if (!Wd || !Ht) return; var c = document.createElement('canvas'); c.width = Wd; c.height = Ht; var x = c.getContext('2d'); x.drawImage(im, 0, 0);
          var d = x.getImageData(0, 0, Wd, Ht).data, t = Ht, b = -1, l = Wd, r = -1;
          for (var yy = 0; yy < Ht; yy++) for (var xx = 0; xx < Wd; xx++) { var k = (yy * Wd + xx) * 4; if (d[k + 3] > 20 && (d[k] < 235 || d[k + 1] < 235 || d[k + 2] < 235)) { if (yy < t) t = yy; if (yy > b) b = yy; if (xx < l) l = xx; if (xx > r) r = xx; } }
          if (b < 0 || ((r - l + 1) * (b - t + 1)) > Wd * Ht * 0.92) return;
          var pd = Math.round(Math.max(r - l, b - t) * 0.03), L = Math.max(0, l - pd), T = Math.max(0, t - pd), w = Math.min(Wd, r + pd + 1) - L, h = Math.min(Ht, b + pd + 1) - T;
          var c2 = document.createElement('canvas'); c2.width = w; c2.height = h; c2.getContext('2d').drawImage(c, L, T, w, h, 0, 0, w, h); LGT[src] = c2.toDataURL('image/png');
          if (S.root && S.root.isConnected !== false) try { preview(); } catch (e) { }
        } catch (e) { }
      };
      im.src = src;
    } catch (e) { }
    return src;
  }
  function logoUrl() { return trimLogo(fnv(O.logo, '') || ''); }
  function isRc(f) { return f === 'r80' || f === 'r58'; }

  /* رأس المستند */
  function head(k, ttl, opt) {
    opt = opt || {}; var c = opt.cfg || cfg(), d = opt.d || doc(k, c), co = c.co || {}, s = d.show, lg = logoUrl(), t = title(k, ttl);
    if (opt.cfg) t = ((opt.cfg.docs || {})[k] || {}).title || ttl || d.title;
    var info = [];
    if (s.addr && co.address) info.push(esc(co.address));
    if (s.addr && co.phones) info.push('ت: ' + esc(co.phones));
    if (s.addr && co.wa) info.push('واتساب: ' + esc(co.wa));
    if (s.addr && co.email) info.push(esc(co.email));
    var tx = [];
    if (s.tax && co.tax) tx.push('رقم ضريبي: ' + esc(co.tax));
    if (s.tax && co.cr) tx.push('سجل تجاري: ' + esc(co.cr));
    var nm = s.co ? '<div class="epk-co">' + esc(co.name || '') + '</div>' + (co.nameEn && !isRc(d.fmt) ? '<div class="epk-en">' + esc(co.nameEn) + '</div>' : '') : '';
    var sl = s.slogan && co.slogan ? '<div class="epk-sl">' + esc(co.slogan) + '</div>' : '';
    var ln = (info.length ? '<div class="epk-in">' + info.join(' • ') + '</div>' : '') + (tx.length ? '<div class="epk-in">' + tx.join(' • ') + '</div>' : '');
    var im = s.logo && lg ? '<img class="epk-lg" src="' + esc(lg) + '" alt="">' : '';
    var h = d.head === 'center'
      ? '<div class="epk-hd epk-c">' + im + nm + sl + ln + '</div>'
      : '<div class="epk-hd epk-s"><div class="epk-hi">' + nm + sl + ln + '</div>' + im + '</div>';
    return h + (t ? '<div class="epk-tt">' + esc(t) + '</div>' : '');
  }
  function sig(k, defs, opt) {
    opt = opt || {}; var d = opt.d || doc(k, opt.cfg), L = (d.sig && d.sig.length ? d.sig : (defs || []));
    if (!d.show.sig || !L.length) return '';
    return '<div class="epk-sig">' + L.map(function (x) { return '<div>' + esc(x) + '</div>'; }).join('') + '</div>';
  }
  function foot(k, opt) {
    opt = opt || {}; var c = opt.cfg || cfg(), d = opt.d || doc(k, c), co = c.co || {}, s = d.show, out = '';
    if (!opt.noSig) out += sig(k, opt.sig, { d: d });
    if (d.note) out += '<div class="epk-nt">' + esc(d.note).replace(/\n/g, '<br>') + '</div>';
    if (co.footer) out += '<div class="epk-ft">' + esc(co.footer).replace(/\n/g, '<br>') + '</div>';
    var u = fnv(O.user, ''), meta = [];
    if (s.printedBy) meta.push((u ? esc(u) + ' • ' : '') + esc(new Date().toLocaleString('ar-EG-u-nu-latn')));
    if (s.elg) meta.push('تطوير وتشغيل ELG MAX');
    if (meta.length) out += '<div class="epk-mt">' + meta.join(' — ') + '</div>';
    return out;
  }
  /* CSS الطباعة حسب المقاس والحقول */
  function css(k, opt) {
    opt = opt || {}; var d = opt.d || doc(k, opt.cfg), f = d.fmt, col = d.color, fs = d.font, rc = isRc(f), w = f === 'r58' ? 48 : 72;
    var page = f === 'a4l' ? '@page{size:A4 landscape;margin:10mm}' : f === 'a5' ? '@page{size:A5;margin:8mm}' : rc ? '' : '@page{size:A4;margin:12mm}';
    var hide = FIELDS.map(function (x) { return x[0]; }).filter(function (x) { return !d.show[x]; }).map(function (x) { return '.pf-' + x; });
    var s = page + '.epk-doc{font-size:' + (rc ? Math.round(fs * (f === 'r58' ? 0.85 : 0.92)) : fs) + 'px;color:#111}' +
      '.epk-hd{margin-bottom:8px}.epk-s{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:3px solid ' + col + ';padding-bottom:8px}' +
      '.epk-c{text-align:center;border-bottom:1px dashed #333;padding-bottom:6px}.epk-c .epk-lg{display:block;margin:0 auto 4px}' +
      '.epk-lg{width:' + (rc ? d.lgw : Math.round(d.lgw * 0.4)) + '%;height:auto;max-height:' + (rc ? 60 : 40) + 'mm;object-fit:contain}' + (rc ? '.epk-lg{filter:grayscale(1) contrast(1.3)}' : '') + '.epk-s .epk-lg{width:auto;max-width:' + Math.round(d.lgw * 0.5) + '%;max-height:' + Math.round(14 + d.lgw * 0.35) + 'mm}' +
      '.epk-co{font-size:1.45em;font-weight:700;color:' + (rc ? '#000' : col) + ';line-height:1.3}.epk-en{font-size:.95em;color:#444}.epk-sl{font-size:.95em;color:#333}.epk-in{font-size:.85em;color:#333;margin-top:2px}' +
      '.epk-tt{text-align:center;font-weight:700;font-size:1.25em;margin:8px 0 10px}' +
      '.epk-sig{display:flex;justify-content:space-between;gap:12px;margin-top:' + (rc ? 24 : 54) + 'px}.epk-sig div{flex:1;text-align:center;border-top:1px solid #333;padding-top:5px;font-size:.9em}' +
      '.epk-nt{margin-top:12px;font-size:.9em;border-top:1px solid #ccc;padding-top:6px}.epk-ft{margin-top:8px;text-align:center;font-size:.95em}.epk-mt{margin-top:10px;text-align:center;font-size:.75em;color:#666}' +
      (rc ? '.epk-doc{width:' + w + 'mm;margin:0 auto;padding:1mm 0 ' + d.bot + 'mm}.epk-c{padding-bottom:4px}.epk-tt{margin:4px 0 6px}.epk-mt{margin-top:6px}.epk-doc table{width:100%;border-collapse:collapse;font-size:.92em}.epk-doc th,.epk-doc td{padding:2px 3px!important;border:0!important;border-bottom:1px dotted #999!important}' +
        '.epk-doc .meta,.epk-doc .epk-meta{display:block!important}.epk-doc .meta>div,.epk-doc .epk-meta>div{display:flex;justify-content:space-between}' : '') +
      (hide.length ? hide.join(',') + '{display:none!important}' : '');
    return s;
  }
  function wrapBody(k, ttl, body, opt) {
    opt = opt || {}; var d = opt.d || doc(k, opt.cfg), one = '<div class="epk-doc">' + (opt.noHead ? '' : head(k, ttl, opt)) + body + (opt.noFoot ? '' : foot(k, opt)) + '</div>', n = opt.copies || d.copies, a = [];
    for (var i = 0; i < n; i++) a.push(one);
    return a.join(isRc(d.fmt) ? '<div style="height:10mm;border-bottom:1px dashed #999;margin-bottom:6mm"></div>' : '<div style="page-break-after:always"></div>');
  }
  /* صفحة طباعة كاملة */
  function page(k, ttl, body, opt) {
    opt = opt || {}; var d = opt.d || doc(k, opt.cfg), rc = isRc(d.fmt), w = d.fmt === 'r58' ? 58 : 80;
    var fit = rc ? '<script>(function(){function go(){var h=Math.ceil(document.body.scrollHeight*25.4/96)+8;var s=document.createElement("style");s.textContent="@page{size:' + w + 'mm "+Math.max(h,60)+"mm;margin:0}";document.head.appendChild(s);' + (opt.noAuto ? '' : 'setTimeout(function(){window.print();},120);') + '}' +
      'var im=[].slice.call(document.images).filter(function(i){return !i.complete});if(!im.length)setTimeout(go,150);else{var n=im.length,t=setTimeout(go,1200);im.forEach(function(i){i.onload=i.onerror=function(){if(--n===0){clearTimeout(t);setTimeout(go,60);}};});}})();<\/script>'
      : (opt.noAuto ? '' : '<script>window.addEventListener("load",function(){setTimeout(function(){window.print();},350);});<\/script>');
    return '<!DOCTYPE html><html dir="rtl" lang="ar"><head><meta charset="utf-8"><title>' + esc(title(k, ttl)) + '</title>' +
      '<link href="https:\/\/fonts.googleapis.com/css2?family=Cairo:wght@400;700&display=swap" rel="stylesheet"><style>body{font-family:Cairo,Tahoma,Arial;margin:' + (rc ? 0 : '16px') + ';background:#fff}' +
      (rc ? '' : 'table{width:100%;border-collapse:collapse;margin-top:8px}th,td{border:1px solid #999;padding:5px 7px;text-align:start}th{background:#eee}.n,.num{text-align:end}.meta,.epk-meta{display:grid;grid-template-columns:repeat(3,1fr);gap:4px 16px;margin:10px 0}') +
      css(k, { d: d }) + (opt.css || '') + '</style></head><body>' + wrapBody(k, ttl, body, opt) + fit + '</body></html>';
  }
  /* الطباعة: نافذة جديدة، ولو المتصفح منعها نطبع في إطار مخفي */
  function print(k, ttl, body, opt) {
    var html = page(k, ttl, body, opt), w = null;
    try { w = W.open('', '_blank'); } catch (e) { w = null; }
    if (w && w.document) { w.document.open(); w.document.write(html); w.document.close(); return w; }
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:-9999px;top:0;width:900px;height:1200px;border:0';
    document.body.appendChild(f); var dd = f.contentWindow.document; dd.open(); dd.write(html.replace(/window\.print\(\)/g, 'window.focus();window.print()')); dd.close();
    setTimeout(function () { try { f.remove(); } catch (e) { } }, 60000); return f.contentWindow;
  }

  /* ===================== شاشة بيانات الشركة وتنسيق الطباعة ===================== */
  function opts(list, v) { return list.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(v) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function canEdit() { var r = fnv(O.canEdit, true); return r !== false; }
  var CSS = '.epk-w{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:14px;align-items:start}.epk-w .epk-card{background:var(--card,#fff);border:1px solid var(--line,#e3e8ef);border-radius:12px;padding:14px 16px;margin-bottom:14px}' +
    '.epk-w h3{margin:0 0 10px;font-size:17px}.epk-g2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 12px}.epk-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px 12px}' +
    '.epk-w label.f{display:flex;flex-direction:column;font-size:12.5px;color:var(--mu,#667);gap:3px}.epk-w label.f input,.epk-w label.f select,.epk-w label.f textarea{font:inherit;font-size:14px;color:var(--tx,#111);padding:7px 9px;border:1px solid var(--line,#d5dbe3);border-radius:8px;background:var(--in,#fff)}' +
    '.epk-cks{display:flex;flex-wrap:wrap;gap:6px 14px;margin:10px 0}.epk-cks label{display:flex;align-items:center;gap:5px;font-size:13.5px;cursor:pointer}.epk-mu{color:var(--mu,#778);font-size:12.5px;margin:6px 0 0}' +
    '.epk-dl{display:flex;flex-direction:column;gap:2px;max-height:360px;overflow:auto;border:1px solid var(--line,#e3e8ef);border-radius:10px;padding:4px}.epk-dl .gh{font-size:12px;color:var(--mu,#778);padding:6px 8px 2px;font-weight:700}' +
    '.epk-dl button{all:unset;cursor:pointer;padding:6px 10px;border-radius:8px;display:flex;justify-content:space-between;gap:8px;font-size:14px}.epk-dl button:hover{background:rgba(0,0,0,.05)}.epk-dl button.on{background:var(--acc,#1f6feb);color:#fff}.epk-dl small{opacity:.75}' +
    '.epk-pv{position:sticky;top:8px}.epk-pvb{border:1px dashed #bbb;border-radius:8px;background:#fff;color:#111;padding:10px;max-height:72vh;overflow:auto;direction:rtl}.epk-pvb .epk-doc{margin:0 auto}' +
    '.epk-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}.epk-btn{cursor:pointer;border:0;border-radius:8px;padding:8px 16px;font:inherit;font-size:14px;background:var(--acc,#1f6feb);color:#fff}.epk-btn.alt{background:transparent;color:var(--acc,#1f6feb);border:1px solid var(--acc,#1f6feb)}' +
    '.epk-rg b{color:var(--acc,#1f6feb);font-weight:700}.epk-rg input[type=range]{height:28px;accent-color:var(--acc,#1f6feb);border:0!important}.epk-bar{position:sticky;top:8px;z-index:20;display:flex;justify-content:space-between;gap:12px;align-items:center;flex-wrap:wrap;margin:0 0 12px;background:var(--card,#fff);border:1px solid var(--line,#e3e8ef);border-radius:12px;padding:10px 14px;box-shadow:0 2px 10px rgba(0,0,0,.08)}.epk-bar.dirty{border-color:#f59e0b;background:#fffbeb}.epk-bar.dirty .epk-mu{color:#b45309;font-weight:700}.epk-bar .epk-btn{font-size:15px;padding:10px 22px}' +
    '.epk-dd{display:grid;grid-template-columns:200px minmax(0,1fr);gap:12px}@media(max-width:1000px){.epk-w{grid-template-columns:1fr}.epk-pv{position:static}.epk-dd{grid-template-columns:1fr}.epk-g3{grid-template-columns:repeat(2,minmax(0,1fr))}}';

  function rng(id, t, v, mn, mx, st, u) {
    return '<label class="f epk-rg">' + esc(t) + ' <b id="' + id + '_v">' + v + esc(u || '') + '</b><span style="display:flex;gap:6px;align-items:center"><input type="range" id="' + id + '_r" min="' + mn + '" max="' + mx + '" step="' + st + '" value="' + v + '" data-epk data-rg="' + id + '" data-u="' + esc(u || '') + '" style="flex:1;padding:0">' +
      '<input type="number" id="' + id + '" min="' + mn + '" max="' + mx + '" step="' + st + '" value="' + v + '" data-epk data-rg="' + id + '" data-u="' + esc(u || '') + '" style="width:74px"></span></label>';
  }
  function inp(id, t, v, ph) { return '<label class="f">' + esc(t) + '<input id="' + id + '" value="' + esc(v || '') + '" placeholder="' + esc(ph || '') + '" data-epk></label>'; }
  function groupsOf() { var g = [], m = {}; O.docs.forEach(function (d) { var k = d.g || 'المستندات'; if (!m[k]) { m[k] = []; g.push([k, m[k]]); } m[k].push(d); }); return g; }

  function screen(el, opt) {
    opt = opt || {}; if (typeof el === 'string') el = document.getElementById(el); if (!el) return;
    S.root = el; S.ed = clone(cfg()); S.ed.docs = S.ed.docs || {}; if (!S.sel || !docDef(S.sel)) S.sel = O.docs.length ? O.docs[0].k : '';
    var c = S.ed, co = c.co, p = c.def, dv = dev(), ro = !canEdit();
    var ck = function (k, t, on) { return '<label><input type="checkbox" data-epk-sh="' + k + '"' + (on ? ' checked' : '') + '> ' + esc(t) + '</label>'; };
    el.innerHTML = '<style>' + CSS + '</style>' + (opt.title === false ? '' : '<h2 style="margin:0 0 10px">' + esc(opt.title || 'بيانات الشركة وتنسيق الطباعة') + '</h2>') + (ro ? '<p class="epk-mu">الحفظ للمدير بس.</p>' : '<div class="epk-bar"><span id="epk_msg" class="epk-mu">أي تعديل بيظهر في المعاينة على طول، وبيتطبق على الطباعة بعد «حفظ الإعدادات».</span><button class="epk-btn" id="epk_save">💾 حفظ الإعدادات</button></div>') +
      '<div class="epk-w"><div>' +
      '<div class="epk-card"><h3>بيانات الشركة (بتظهر في كل المستندات)</h3><div class="epk-g2">' +
      inp('epk_name', 'اسم الشركة', co.name) + inp('epk_en', 'الاسم بالإنجليزي (اختياري)', co.nameEn) + inp('epk_slg', 'سطر تحت الاسم (النشاط / الشعار)', co.slogan) + inp('epk_adr', 'العنوان', co.address) +
      inp('epk_ph', 'التليفونات', co.phones) + inp('epk_wa', 'واتساب', co.wa) + inp('epk_em', 'الإيميل', co.email) + inp('epk_tax', 'الرقم الضريبي', co.tax) + inp('epk_cr', 'السجل التجاري', co.cr) +
      '<label class="f">رسالة آخر المستند<textarea id="epk_ft" rows="2" data-epk>' + esc(co.footer || '') + '</textarea></label></div>' +
      '<p class="epk-mu">' + esc(opt.logoHint || 'اللوجو بيتاخد من إعدادات الشكل واللوجو في البرنامج.') + '</p></div>' +
      '<div class="epk-card"><h3>التنسيق الافتراضي لكل المستندات</h3><div class="epk-g3">' +
      '<label class="f">المقاس<select id="epk_fmt" data-epk>' + opts(FMTS, p.fmt) + '</select></label>' +
      rng('epk_font', 'حجم الخط (تكبير وتصغير الكلام)', p.font || 13, 9, 22, 0.5, '') +
      '<label class="f">عدد النسخ<select id="epk_cp" data-epk>' + opts([[1, 1], [2, 2], [3, 3], [4, 4], [5, 5]], p.copies || 1) + '</select></label>' +
      '<label class="f">شكل الرأس<select id="epk_head" data-epk>' + opts([['side', 'الاسم يمين واللوجو شمال'], ['center', 'في النص']], p.head) + '</select></label>' +
      rng('epk_lgw', 'عرض اللوجو (% من عرض الإيصال)', Number(p.lgw) || ({ s: 28, m: 42, l: 60, xl: 80 }[p.logo] || 60), 15, 100, 1, '%') + rng('epk_bot', 'مسافة بعد آخر الإيصال (مم)', p.bot == null || p.bot === '' ? 3 : p.bot, 0, 30, 1, ' مم') +
      '<label class="f">لون الخط تحت الرأس<input type="color" id="epk_col" value="' + esc(p.color || fnv(O.color, '') || '#1f6feb') + '" data-epk></label></div>' +
      '<div class="epk-cks" id="epk_dsh">' + FIELDS.map(function (f) { return ck(f[0], f[1], p.show[f[0]]); }).join('') + '</div>' +
      '<label class="f">ملاحظة أسفل المستندات (شروط / استرجاع)<input id="epk_note" value="' + esc(p.note || '') + '" data-epk></label></div>' +
      '<div class="epk-card"><h3>تنسيق كل مستند</h3><div class="epk-dd"><div class="epk-dl" id="epk_dl"></div><div id="epk_de"></div></div>' +
      '<p class="epk-mu">أي خانة فاضية في المستند بتاخد من التنسيق الافتراضي.</p></div>' +
      '<div class="epk-card"><h3>على الجهاز ده بس</h3><div class="epk-g3">' +
      '<label class="f">مقاس الطباعة على الجهاز ده<select id="epk_dfmt">' + opts([['', 'زي إعدادات البرنامج']].concat(FMTS), dv.fmt || '') + '</select></label>' +
      '<label class="f">عدد النسخ على الجهاز ده<select id="epk_dcp">' + opts([['', 'زي إعدادات البرنامج'], [1, 1], [2, 2], [3, 3]], dv.copies || '') + '</select></label></div>' +
      '<p class="epk-mu">مفيد لجهاز الكاشير اللي عليه طابعة إيصالات، والأجهزة التانية تفضل A4. بيتحفظ على الجهاز فوراً.</p></div>' +
      
      '</div><div class="epk-card epk-pv"><h3>معاينة: <span id="epk_pvt"></span></h3><div class="epk-pvb" id="epk_pv"></div>' +
      '<div class="epk-row"><button class="epk-btn alt" id="epk_test">طباعة تجربة</button></div></div></div>';
    drawList(); drawDoc();
    el.addEventListener('input', onInput); el.addEventListener('change', onInput);
    el.querySelector('#epk_test').onclick = function () { readForm(); var b = sampleBody(S.sel); print(S.sel, docTitle(S.sel), b.body, { cfg: S.ed, d: doc(S.sel, S.ed), noSig: b.noSig, sig: b.sig }); };
    var sv = el.querySelector('#epk_save'); if (sv) sv.onclick = doSave; var sv2 = el.querySelector('#epk_save2'); if (sv2) sv2.onclick = doSave; S.dirty = false;
    el.querySelector('#epk_dfmt').onchange = el.querySelector('#epk_dcp').onchange = function () {
      var d = dev(); d.fmt = el.querySelector('#epk_dfmt').value; d.copies = el.querySelector('#epk_dcp').value; lsSet(devKey(), d); preview();
    };
    preview();
  }
  function docTitle(k) { var d = docDef(k) || {}, sv = S.ed.docs[k] || {}; return sv.title || d.t || ''; }
  function drawList() {
    var box = S.root.querySelector('#epk_dl');
    box.innerHTML = groupsOf().map(function (g) {
      return '<div class="gh">' + esc(g[0]) + '</div>' + g[1].map(function (d) {
        var sv = S.ed.docs[d.k] || {}, f = sv.fmt || d.fmt || ''; return '<button data-k="' + esc(d.k) + '"' + (d.k === S.sel ? ' class="on"' : '') + '><span>' + esc(sv.title || d.t) + '</span><small>' + esc(f ? (FMTS.filter(function (x) { return x[0] === f; })[0] || ['', ''])[1] : '') + '</small></button>';
      }).join('');
    }).join('');
    Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) { b.onclick = function () { readForm(); S.sel = b.getAttribute('data-k'); drawList(); drawDoc(); preview(); }; });
  }
  function drawDoc() {
    var box = S.root.querySelector('#epk_de'), d = docDef(S.sel); if (!d) { box.innerHTML = ''; return; }
    var sv = S.ed.docs[S.sel] || {}, sh = sv.show || {}, fl = d.fields || FIELDS.map(function (f) { return f[0]; });
    var tri = function (k, t) {
      var v = sh[k] == null ? '' : (sh[k] ? '1' : '0');
      return '<label class="f" style="flex-direction:row;align-items:center;gap:6px;color:inherit"><select data-epk-dsh="' + k + '" style="padding:3px 4px;font-size:12.5px">' + opts([['', 'افتراضي'], ['1', 'يظهر'], ['0', 'مخفي']], v) + '</select>' + esc(t) + '</label>';
    };
    box.innerHTML = '<div class="epk-g2">' + '<label class="f">عنوان المستند في الطباعة<input id="epk_dt" value="' + esc(sv.title || '') + '" placeholder="' + esc(d.t) + '" data-epk></label>' +
      '<label class="f">المقاس<select id="epk_dfm" data-epk>' + opts([['', 'افتراضي']].concat(FMTS), sv.fmt || '') + '</select></label>' +
      '<label class="f">حجم الخط<input type="number" id="epk_dfo" min="0" max="22" value="' + (sv.font || '') + '" placeholder="افتراضي" data-epk></label>' +
      '<label class="f">عدد النسخ<select id="epk_dco" data-epk>' + opts([['', 'افتراضي'], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5]], sv.copies || '') + '</select></label>' +
      '<label class="f">التوقيعات (بفاصلة)<input id="epk_dsg" value="' + esc(Array.isArray(sv.sig) ? sv.sig.join('، ') : (sv.sig || '')) + '" placeholder="' + esc((d.sig || []).join('، ')) + '" data-epk></label>' +
      '<label class="f">ملاحظة أسفل المستند ده<input id="epk_dnt" value="' + esc(sv.note || '') + '" placeholder="' + esc(d.note || 'زي الافتراضي') + '" data-epk></label></div>' +
      '<div class="epk-cks">' + FIELDS.filter(function (f) { return fl.indexOf(f[0]) > -1 || ['logo', 'co', 'slogan', 'addr', 'tax', 'sig', 'printedBy', 'elg'].indexOf(f[0]) > -1; }).map(function (f) { return tri(f[0], f[1]); }).join('') + '</div>' +
      '<div class="epk-row"><button class="epk-btn alt" id="epk_dclr" type="button">رجّع المستند ده للافتراضي</button></div>';
    box.querySelector('#epk_dclr').onclick = function () { delete S.ed.docs[S.sel]; S.dirty = true; dirtyMark(); drawList(); drawDoc(); preview(); };
  }
  function val(id) { var e = S.root.querySelector('#' + id); return e ? e.value : ''; }
  function readForm() {
    if (!S.root || !S.root.querySelector('#epk_name')) return S.ed;
    var c = S.ed; c.co = { name: val('epk_name'), nameEn: val('epk_en'), slogan: val('epk_slg'), address: val('epk_adr'), phones: val('epk_ph'), wa: val('epk_wa'), email: val('epk_em'), tax: val('epk_tax'), cr: val('epk_cr'), footer: val('epk_ft') };
    var sh = {}; Array.prototype.forEach.call(S.root.querySelectorAll('[data-epk-sh]'), function (e) { sh[e.getAttribute('data-epk-sh')] = e.checked ? 1 : 0; });
    c.def = { fmt: val('epk_fmt'), font: Number(val('epk_font')) || 13, copies: Number(val('epk_cp')) || 1, head: val('epk_head'), lgw: Math.max(15, Math.min(100, Number(val('epk_lgw')) || 60)), bot: Math.max(0, Math.min(30, Number(val('epk_bot')) || 0)), color: val('epk_col'), note: val('epk_note'), show: sh };
    if (S.sel && S.root.querySelector('#epk_dt')) {
      var ds = {}; Array.prototype.forEach.call(S.root.querySelectorAll('[data-epk-dsh]'), function (e) { if (e.value !== '') ds[e.getAttribute('data-epk-dsh')] = Number(e.value); });
      var o = { title: val('epk_dt').trim(), fmt: val('epk_dfm'), font: Number(val('epk_dfo')) || 0, copies: Number(val('epk_dco')) || 0, sig: val('epk_dsg').trim(), note: val('epk_dnt'), show: ds }, keep = {};
      Object.keys(o).forEach(function (k) { var v = o[k]; if (k === 'show' ? Object.keys(v).length : (v !== '' && v !== 0)) keep[k] = v; });
      if (keep.sig) keep.sig = keep.sig.split(/[,،]/).map(function (x) { return x.trim(); }).filter(Boolean);
      if (Object.keys(keep).length) c.docs[S.sel] = keep; else delete c.docs[S.sel];
    }
    return c;
  }
  var tmr = null;
  function dirtyMark() { if (!S.root) return; var m = S.root.querySelector('#epk_msg'), b = S.root.querySelector('.epk-bar'); if (b) b.classList.toggle('dirty', !!S.dirty); if (m && S.dirty) m.textContent = '⚠️ فيه تغييرات لسه ما اتحفظتش — اضغط «حفظ الإعدادات» علشان الطباعة تمشي عليها'; }
  function onInput(e) { if (!e.target || (!e.target.hasAttribute('data-epk') && !e.target.hasAttribute('data-epk-sh') && !e.target.hasAttribute('data-epk-dsh'))) return; var rg = e.target.getAttribute('data-rg'); if (rg) { var a = S.root.querySelector('#' + rg), b = S.root.querySelector('#' + rg + '_r'), lb = S.root.querySelector('#' + rg + '_v'); if (a && e.target !== a) a.value = e.target.value; if (b && e.target !== b) b.value = e.target.value; if (lb) lb.textContent = e.target.value + (e.target.getAttribute('data-u') || ''); }
    S.dirty = true; dirtyMark(); clearTimeout(tmr); tmr = setTimeout(function () { readForm(); if (e.target.id === 'epk_dt' || e.target.id === 'epk_dfm') drawList(); preview(); }, 120); }
  function sampleBody(k) {
    var d = docDef(k) || {}, r = fnv(function () { return O.sample ? O.sample(k, d) : null; }, null);
    if (typeof r === 'string') return { body: r };
    if (r && r.body) return r;
    return { body: genericSample(d) };
  }
  function genericSample(d) {
    var party = d.party || 'العميل', money = !d.noPrice;
    return '<div class="epk-meta meta"><div><b>رقم:</b> ' + esc((d.prefix || 'DOC') + '-1001') + '</div><div><b>التاريخ:</b> ' + new Date().toISOString().slice(0, 10) + '</div>' +
      '<div class="pf-status"><b>الحالة:</b> معتمد</div><div class="pf-party"><b>' + esc(party) + ':</b> شركة النور للتجارة</div><div class="pf-branch"><b>الفرع:</b> الفرع الرئيسي</div><div class="pf-user"><b>المستخدم:</b> أحمد</div></div>' +
      '<table><thead><tr><th>#</th><th>البيان</th><th class="pf-unit">الوحدة</th><th class="n">الكمية</th>' + (money ? '<th class="n pf-price">السعر</th><th class="n pf-price">القيمة</th>' : '') + '</tr></thead><tbody>' +
      [['صنف تجريبي 1', 'كرتونة', 2, 150], ['صنف تجريبي 2', 'قطعة', 5, 40], ['صنف تجريبي 3', 'كيلو', 1.5, 60]].map(function (x, i) { return '<tr><td>' + (i + 1) + '</td><td>' + x[0] + '</td><td class="pf-unit">' + x[1] + '</td><td class="n">' + x[2] + '</td>' + (money ? '<td class="n pf-price">' + x[3].toFixed(2) + '</td><td class="n pf-price">' + (x[2] * x[3]).toFixed(2) + '</td>' : '') + '</tr>'; }).join('') +
      '</tbody></table>' + (money ? '<table class="pf-price" style="width:auto;margin-inline-start:auto;margin-top:8px"><tr><td>الإجمالي</td><td class="n">590.00</td></tr><tr class="pf-disc"><td>الخصم</td><td class="n">10.00</td></tr><tr><td><b>الصافي</b></td><td class="n"><b>580.00</b></td></tr><tr class="pf-pays"><td>المدفوع</td><td class="n">500.00</td></tr><tr class="pf-pays"><td>المتبقي</td><td class="n">80.00</td></tr></table>' : '') +
      '<div class="pf-notes" style="margin-top:8px">ملاحظات: مثال للملاحظات على المستند.</div>';
  }
  function preview() {
    if (!S.root) return; var k = S.sel, b = sampleBody(k), d = doc(k, S.ed), pv = S.root.querySelector('#epk_pv');
    S.root.querySelector('#epk_pvt').textContent = docTitle(k);
    var base = isRc(d.fmt) ? '' : '.epk-pvb table{width:100%;border-collapse:collapse;margin-top:8px}.epk-pvb th,.epk-pvb td{border:1px solid #999;padding:4px 6px;text-align:start}.epk-pvb th{background:#eee}.epk-pvb .n{text-align:end}.epk-pvb .meta,.epk-pvb .epk-meta{display:grid;grid-template-columns:repeat(2,1fr);gap:3px 12px;margin:8px 0}';
    var sc = css(k, { d: d }).replace(/@page\{[^}]*\}/g, '').replace(/(^|\})\s*([^{}@]+)\{/g, function (m, a, sel) { return a + sel.split(',').map(function (s) { return '.epk-pvb ' + s.trim(); }).join(',') + '{'; });
    pv.innerHTML = '<style>' + base + sc + '</style>' + wrapBody(k, docTitle(k), b.body, { cfg: S.ed, d: d, copies: 1, noSig: b.noSig, sig: b.sig });
  }
  function doSave() {
    var c = readForm(), out = clone(c), msg = S.root.querySelector('#epk_msg'), btn = S.root.querySelector('#epk_save') || {}, b2 = S.root.querySelector('#epk_save2') || {};
    if (!O.save) return;
    btn.disabled = b2.disabled = true; msg.textContent = 'جاري الحفظ…';
    Promise.resolve().then(function () { return O.save(out); }).then(function () { saved(out); S.dirty = false; dirtyMark(); btn.disabled = b2.disabled = false; msg.textContent = '✔ اتحفظت — كل الطباعة من دلوقتي بالإعدادات دي على كل الأجهزة.'; toastMsg('✔ اتحفظت إعدادات الطباعة'); if (O.onSaved) fnv(function () { O.onSaved(out); }); })
      .catch(function (e) { btn.disabled = b2.disabled = false; msg.textContent = 'ما اتحفظتش: ' + ((e && e.message) || e); });
  }

  function toastMsg(t) { try { var d = document.createElement('div'); d.textContent = t; d.style.cssText = 'position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#16a34a;color:#fff;padding:10px 22px;border-radius:10px;z-index:99999;font:inherit;font-size:15px;box-shadow:0 6px 20px rgba(0,0,0,.2)'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2600); } catch (e) { } }
  function init(o) { Object.keys(o || {}).forEach(function (k) { O[k] = o[k]; }); S.cfg = null; try { setTimeout(logoUrl, 0); } catch (e) { } return api; }
  function saved(c) { O._stale = sig0(fnv(O.get, null)); O._saved = c ? clone(c) : null; S.cfg = null; }
  var api = {
    ver: 1, init: init, saved: saved, cfg: cfg, reset: reset, doc: doc, title: title, head: head, foot: foot, sig: sig, css: css, wrap: wrapBody, page: page, print: print, screen: screen,
    esc: esc, FIELDS: FIELDS, FMTS: FMTS, isReceipt: function (k) { return isRc(doc(k).fmt); }, docs: function () { return O.docs; }
  };
  W.EPK = api;
})(typeof window !== 'undefined' ? window : this);

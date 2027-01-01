/* الرفيق — المسبحة الرقمية: العد بالضغط أو بالصوت. كل حاجة محفوظة على الجهاز بس */
var TSB = (function(){
  var K = 'kh_tsb';
  // [المعرّف, نص الذكر, النوع, كلمات العد بالصوت (بعد التطبيع)]
  var PRE = [
    ['sub', 'سبحان الله', 'تسبيح', ['سبحان']],
    ['ham', 'الحمد لله', 'تحميد', ['الحمد|الحمدلله']],
    ['akb', 'الله أكبر', 'تكبير', ['اكبر']],
    ['lil', 'لا إله إلا الله', 'تهليل', ['الا الله|الا اله|الاالله', 'لا اله|لاله']],
    ['ast', 'أستغفر الله', 'استغفار', ['استغفر|استغفرالله']],
    ['sal', 'اللهم صلِّ وسلم على نبينا محمد', 'الصلاة على النبي ﷺ', ['صل|صلي']],
    ['sbh', 'سبحان الله وبحمده', 'تسبيح', ['بحمده']],
    ['hwl', 'لا حول ولا قوة إلا بالله', 'حوقلة', ['حول', 'قوه']]
  ];
  var AFTER = [['sub', 33], ['ham', 33], ['akb', 33], ['tah', 1]];
  var TAH = ['tah', 'لا إله إلا الله وحده لا شريك له، له الملك وله الحمد، وهو على كل شيء قدير', 'تهليل (تمام المائة)', ['شريك', 'قدير']];
  var $v = null, st = null, rec = null, sess = null, lock = null, actx = null, msgT = 0;

  function today(){ var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function load(){
    var s = lsGet(K, null) || {};
    s.cur = s.cur || 'sub'; s.goal = s.goal == null ? 33 : s.goal; s.cnt = s.cnt || {}; s.days = s.days || {}; s.all = s.all || 0;
    s.custom = s.custom || []; s.snd = s.snd == null ? 1 : s.snd; s.seq = s.seq || null;
    var ks = Object.keys(s.days).sort(); while (ks.length > 60) delete s.days[ks.shift()];   // آخر شهرين بس
    return s;
  }
  function save(){ lsSet(K, st); }
  function list(){ return PRE.concat(((st && st.custom) || []).map(function(c){ return [c.id, c.t, 'ذكر من اختيارك', null]; })); }
  function find(id){ if (id === 'tah') return TAH; var L = list(); for (var i = 0; i < L.length; i++) if (L[i][0] === id) return L[i]; return PRE[0]; }
  function goal(){ return st.seq ? AFTER[st.seq.i][1] : st.goal; }

  // ===== تطبيع الكلام العربي علشان نطابق الذكر =====
  function norm(t){
    return String(t || '').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[^\u0621-\u064A0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function keysOf(d){
    if (d[3]) return d[3];
    // ذكر من اختيارك: أطول كلمة فيه (غير لفظ الجلالة) هي اللي بنعدها
    var w = norm(d[1]).split(' ').filter(function(x){ return x !== 'الله' && x.length > 1; }).sort(function(a, b){ return b.length - a.length; });
    return [w[0] || norm(d[1])];
  }
  // عدد مرات الذكر في الكلام: كل مجموعة كلمات بتتعد لوحدها وبناخد الأكتر (علشان «لا إله إلا الله» متتعدش مرتين)
  function countIn(text, d){
    var t = ' ' + norm(text).replace(/ /g, '  ') + ' ', best = 0;
    keysOf(d).forEach(function(k){
      var rx = new RegExp('(^|\\s)[وفب]?(?:' + k.replace(/ /g, '\\s+') + ')(?=\\s)', 'g'), m = t.match(rx), n = m ? m.length : 0;
      if (n > best) best = n;
    });
    return best;
  }

  // ===== الصوت والاهتزاز =====
  function beep(f, len, vol){
    if (!st.snd) return;
    try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume();
      var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime; o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + len + 0.05); } catch(e){}
  }
  function vib(p){ try { navigator.vibrate && navigator.vibrate(p); } catch(e){} }
  function done(){ vib([180, 90, 180]); beep(660, 0.35, 0.2); setTimeout(function(){ beep(880, 0.5, 0.2); }, 180); }

  // ===== العد =====
  function add(n){
    if (n <= 0) return;
    var id = st.seq ? AFTER[st.seq.i][0] : st.cur, g = goal(), before = st.cnt[id] || 0, day = today();
    st.cnt[id] = before + n; st.all += n;
    var D = st.days[day] = st.days[day] || {}; D[id] = (D[id] || 0) + n;
    var hit = g && Math.floor(before / g) < Math.floor(st.cnt[id] / g);
    if (hit){
      done();
      if (st.seq){
        if (st.seq.i < AFTER.length - 1){ st.seq.i++; st.cnt[AFTER[st.seq.i][0]] = 0; say('✓ تم — ' + find(AFTER[st.seq.i][0])[1]); resetSess(); }
        else { say('✓ تقبل الله — خلصت تسبيح بعد الصلاة'); st.seq = null; st.cur = 'sub'; stopVoice(); }
      } else say('✓ تم ' + st.cnt[id] + ' — تقبل الله');
    } else if (g && st.cnt[id] % g !== 0 && (st.cnt[id] % 10 === 0)) { vib(25); beep(520, 0.08, 0.06); }
    else vib(12);
    save(); paint();
  }
  function say(t){ var m = $v && $v.querySelector('.tsb-msg'); if (!m) return; m.textContent = t; m.style.display = 'block'; clearTimeout(msgT); msgT = setTimeout(function(){ m.style.display = 'none'; }, 3500); }

  // ===== العد بالصوت (التعرف على الكلام في المتصفح) =====
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  function curD(){ return find(st.seq ? AFTER[st.seq.i][0] : st.cur); }
  function resetSess(){ if (sess){ sess.id = null; } }
  function feed(text){
    var d = curD(), m;
    if (!sess) return;
    if (sess.id !== d[0]){ sess.id = d[0]; sess.done = countIn(text, d); return; }   // ذكر جديد: اللي اتقال قبل كده ميتحسبش عليه
    m = countIn(text, d);
    if (m > sess.done){ var n = m - sess.done; sess.done = m; add(n); }
  }
  function startVoice(){
    if (!SR){ say('المتصفح ده مش بيدعم العد بالصوت — جرّب جوجل كروم، أو عدّ بالضغط'); return; }
    if (!navigator.onLine){ say('العد بالصوت محتاج نت'); return; }
    if (rec) return;
    var r = new SR(); rec = r; r.lang = 'ar-EG'; r.continuous = false; r.interimResults = true; r.maxAlternatives = 1;
    sess = { id: curD()[0], done: 0 };
    r.onresult = function(e){
      var tx = ''; for (var i = 0; i < e.results.length; i++) tx += ' ' + e.results[i][0].transcript;
      var lv = $v && $v.querySelector('.tsb-live'); if (lv) lv.textContent = '🎙 ' + tx.trim().split(' ').slice(-8).join(' ');
      feed(tx);
    };
    r.onerror = function(e){
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed'){ say('اسمح للتطبيق يستخدم المايك من إعدادات المتصفح'); stopVoice(); }
      else if (e.error === 'network'){ say('العد بالصوت محتاج نت'); stopVoice(); }
    };
    // بعد كل جملة المتصفح بيقف — بنبدأ من جديد على طول علشان العد يكمّل
    r.onend = function(){ if (rec === r){ sess = { id: curD()[0], done: 0 }; try { r.start(); } catch(x){ stopVoice(); } } };
    try { r.start(); } catch(x){ rec = null; say('مقدرناش نشغّل المايك — جرّب تاني'); return; }
    try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function(l){ lock = l; }).catch(function(){}); } catch(e){}
    paint();
  }
  function stopVoice(){
    var r = rec; rec = null; sess = null;
    if (r){ try { r.onend = null; r.stop(); } catch(e){} }
    if (lock){ try { lock.release(); } catch(e){} lock = null; }
    if ($v) paint();
  }

  // ===== الشاشة =====
  function e(tag, cls, txt){ return el(tag, cls, txt); }
  function paint(){
    if (!$v) return;
    var d = curD(), id = d[0], n = st.cnt[id] || 0, g = goal(), D = st.days[today()] || {}, tot = 0;
    Object.keys(D).forEach(function(k){ tot += D[k]; });
    var q = function(s){ return $v.querySelector(s); };
    q('.tsb-dk').textContent = d[1]; q('.tsb-kind').textContent = d[2] + (st.seq ? ' • تسبيح بعد الصلاة ' + (st.seq.i + 1) + ' من ' + AFTER.length : '');
    q('.tsb-n').textContent = n;
    q('.tsb-g').textContent = g ? 'من ' + g + (n >= g ? ' • كمّلت ' + Math.floor(n / g) + ' مرة' : '') : '';
    var full = !!(g && n > 0 && n % g === 0), pct = g ? (full ? 1 : (n % g) / g) : 0;
    q('.tsb-ring').style.background = 'conic-gradient(var(--a) ' + (pct * 360) + 'deg, var(--l) 0)';
    q('.tsb-tap').classList.toggle('full', full);
    var mic = q('.tsb-mic'); mic.classList.toggle('on', !!rec); mic.textContent = rec ? '⏹ وقّف العد بالصوت' : '🎙 عدّ بصوتك';
    if (!rec) q('.tsb-live').textContent = '';
    q('.tsb-today').textContent = 'النهارده: ' + tot + '  •  الإجمالي: ' + st.all;
    // الأذكار
    var G = q('.tsb-list'); G.innerHTML = '';
    list().forEach(function(x){
      var b = e('button', 'tsb-c' + (!st.seq && x[0] === st.cur ? ' on' : '')), dn = D[x[0]] || 0;
      b.setAttribute('data-nt', ''); b.append(e('b', null, x[1]), e('small', null, (dn ? dn + ' النهارده' : x[2])));
      b.onclick = function(){ st.seq = null; st.cur = x[0]; save(); resetSess(); paint(); };
      if (x[0].indexOf('c') === 0 && x[0].length > 3){ var rm = e('span', 'tsb-rm', '✕'); rm.title = 'امسح الذكر ده';
        rm.onclick = function(ev){ ev.stopPropagation(); if (!confirm('تمسح «' + x[1] + '» من أذكارك؟')) return;
          st.custom = st.custom.filter(function(c){ return c.id !== x[0]; }); if (st.cur === x[0]) st.cur = 'sub'; save(); paint(); }; b.append(rm); }
      G.append(b);
    });
    // الهدف
    $v.querySelectorAll('.tsb-goals button').forEach(function(b){ var v = +b.getAttribute('data-g'); b.classList.toggle('on', !st.seq && (v === -1 ? [0, 33, 100, 1000].indexOf(st.goal) < 0 : v === st.goal)); });
    q('.tsb-seq').classList.toggle('on', !!st.seq);
    q('.tsb-snd').checked = !!st.snd;
    // آخر 7 أيام
    var W = q('.tsb-week'); W.innerHTML = '';
    var days = [], mx = 1;
    for (var i = 6; i >= 0; i--){ var dt = new Date(); dt.setDate(dt.getDate() - i); var k = dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2) + '-' + ('0' + dt.getDate()).slice(-2), s = 0, O = st.days[k] || {};
      Object.keys(O).forEach(function(z){ s += O[z]; }); days.push([dt, s]); if (s > mx) mx = s; }
    days.forEach(function(x){ var c = e('div', 'tsb-day'), bar = e('i'); bar.style.height = Math.max(3, Math.round(x[1] / mx * 60)) + 'px';
      c.append(e('small', null, x[1] || ''), bar, e('span', null, x[0].toLocaleDateString(window.LOC || 'ar-EG', { weekday: 'short' }))); W.append(c); });
  }
  function build(){
    $v.innerHTML = '';
    var C = e('div', 'card tsb');
    C.append(e('div', 'tsb-kind'), (function(){ var x = e('div', 'tsb-dk'); x.setAttribute('data-nt', ''); return x; })());
    var ring = e('div', 'tsb-ring'), tap = e('button', 'tsb-tap'); tap.append(e('b', 'tsb-n', '0'), e('small', 'tsb-g'));
    tap.setAttribute('aria-label', 'سبّح'); ring.append(tap); C.append(ring);
    // ضغطة بتعد واحدة — pointerdown علشان تبقى سريعة ومتستناش
    var last = 0;
    tap.addEventListener('pointerdown', function(ev){ ev.preventDefault(); var t = Date.now(); if (t - last < 60) return; last = t; tap.classList.add('pr'); add(1); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function(x){ tap.addEventListener(x, function(){ tap.classList.remove('pr'); }); });
    tap.addEventListener('keydown', function(ev){ if (ev.key === 'Enter' || ev.key === ' '){ ev.preventDefault(); add(1); } });
    C.append(e('div', 'tsb-msg'));
    var row = e('div', 'tsb-acts'), un = e('button', 'btn', '↩ رجّع واحدة'), rs = e('button', 'btn', '⟲ صفّر العداد'), mic = e('button', 'btn btn-p tsb-mic');
    un.onclick = function(){ var id = curD()[0]; if ((st.cnt[id] || 0) > 0){ st.cnt[id]--; st.all = Math.max(0, st.all - 1); var D = st.days[today()]; if (D && D[id] > 0) D[id]--; save(); paint(); } };
    rs.onclick = function(){ var id = curD()[0]; if (!(st.cnt[id] > 0)) return; if (!confirm('تصفّر عداد «' + curD()[1] + '»؟ (إجمالي النهارده بيفضل محفوظ)')) return; st.cnt[id] = 0; save(); resetSess(); paint(); };
    mic.onclick = function(){ if (rec) stopVoice(); else startVoice(); };
    row.append(mic, un, rs); C.append(row, e('div', 'tsb-live'));
    C.append(e('div', 'muted tsb-note', 'العد بالصوت: قول الذكر بصوت واضح والتطبيق يعد وراك (محتاج نت). ممكن يفوّت مرة لو قلت بسرعة أوي — العد بالضغط دايمًا مظبوط.'));
    C.append(e('div', 'muted tsb-today'));
    $v.append(C);
    // اختيار الذكر
    var C2 = e('div', 'card'); C2.append(e('h2', null, '📿 اختار الذكر'), e('div', 'tsb-list'));
    var seq = e('button', 'btn tsb-seq', '🕌 تسبيح بعد الصلاة: ٣٣ تسبيح + ٣٣ تحميد + ٣٣ تكبير + تهليل');
    seq.onclick = function(){ st.seq = { i: 0 }; AFTER.forEach(function(a){ st.cnt[a[0]] = 0; }); save(); resetSess(); paint(); say('ابدأ: سبحان الله ٣٣ مرة — والتطبيق ينقلك للي بعده لوحده'); };
    var addRow = e('div', 'tsb-add'), inp = e('input'), ab = e('button', 'btn btn-p', '+ أضف');
    inp.placeholder = 'ذكر من اختيارك… مثلًا: سبحان الله العظيم';
    ab.onclick = function(){ var t = inp.value.trim().replace(/\s+/g, ' ').slice(0, 120); if (!t) return;
      var id = 'c' + Date.now().toString(36); st.custom.push({ id: id, t: t }); st.cur = id; st.seq = null; inp.value = ''; save(); resetSess(); paint(); };
    inp.onkeydown = function(ev){ if (ev.key === 'Enter') ab.onclick(); };
    addRow.append(inp, ab); C2.append(seq, addRow); $v.append(C2);
    // الهدف والإعدادات
    var C3 = e('div', 'card'); C3.append(e('h2', null, '🎯 العدد المطلوب'));
    var gs = e('div', 'tsb-goals');
    [[33, '٣٣'], [100, '١٠٠'], [1000, '١٠٠٠'], [0, 'من غير حد'], [-1, 'عدد تاني']].forEach(function(x){
      var b = e('button', null, x[1]); b.setAttribute('data-g', x[0]);
      b.onclick = function(){ var v = x[0];
        if (v === -1){ var a = prompt('اكتب العدد اللي عايزه', st.goal || 7); if (a == null) return; v = parseInt(digitsOnly(a), 10); if (!(v > 0)) return; }
        st.goal = v; st.seq = null; save(); paint(); };
      gs.append(b); });
    var snd = e('label', 'sw2'), ci = e('input'); ci.type = 'checkbox'; ci.className = 'tsb-snd'; ci.onchange = function(){ st.snd = ci.checked ? 1 : 0; save(); };
    snd.append(ci, ' صوت خفيف لما العدد يكمل (والموبايل بيهتز)');
    C3.append(gs, snd); $v.append(C3);
    // آخر أسبوع
    var C4 = e('div', 'card'); C4.append(e('h2', null, '📊 تسبيحك آخر ٧ أيام'), e('div', 'tsb-week'), e('div', 'muted', 'العدادات محفوظة على موبايلك بس.'));
    $v.append(C4);
  }
  function open(){
    $v = document.getElementById('vTasbih'); if (!$v) return; st = load();
    baseLook(); heroSet('المسبحة', 'سبّح بالضغط أو بصوتك');
    build(); paint();
  }
  function close(){ stopVoice(); }
  document.addEventListener('visibilitychange', function(){ if (document.hidden && rec) stopVoice(); });

  // التنسيق
  var css = document.createElement('style');
  css.textContent = '.tsb{text-align:center}.tsb-kind{color:var(--mut);font-size:13px;min-height:18px}' +
    '.tsb-dk{font-family:var(--tf);font-size:26px;color:var(--d);margin:4px 0 12px;line-height:1.6}' +
    '.tsb-ring{width:min(72vw,260px);height:min(72vw,260px);margin:6px auto 10px;border-radius:50%;padding:12px;transition:background .2s}' +
    '.tsb-tap{width:100%;height:100%;border-radius:50%;border:0;background:radial-gradient(circle at 35% 30%,var(--p),var(--d));color:#fff;cursor:pointer;' +
    'display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 8px 22px #0003;font-family:inherit;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;transition:transform .08s}' +
    '.tsb-tap.pr{transform:scale(.96)}.tsb-tap.full{background:radial-gradient(circle at 35% 30%,#c99a3a,#8a6420)}' +
    '.tsb-n{font-size:64px;line-height:1;font-variant-numeric:tabular-nums}.tsb-g{font-size:15px;opacity:.85;margin-top:6px;min-height:18px}' +
    '.tsb-msg{display:none;background:var(--al);color:var(--d);border-radius:10px;padding:8px 10px;margin:6px 0;font-weight:700}' +
    '.tsb-acts{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:8px 0}.tsb-acts .btn{background:var(--l);color:var(--d)}' +
    '.tsb-acts .tsb-mic{background:var(--p);color:#fff;flex-basis:100%}.tsb-mic.on{background:#9b2c2c}' +
    '.tsb-live{color:var(--mut);font-size:14px;min-height:20px}.tsb-note{font-size:12.5px;margin-top:4px}.tsb-today{margin-top:8px;font-weight:700;color:var(--d)}' +
    '.tsb-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:8px;margin-bottom:10px}' +
    '.tsb-c{position:relative;border:1.5px solid var(--line);background:#fff;border-radius:12px;padding:10px 8px;font-family:inherit;cursor:pointer;text-align:center}' +
    '.tsb-c b{display:block;font-family:var(--tf);font-size:17px;color:var(--d)}.tsb-c small{color:var(--mut);font-size:12px}' +
    '.tsb-c.on{border-color:var(--p);background:var(--l)}.tsb-rm{position:absolute;top:2px;left:6px;color:#9b2c2c;font-size:13px;padding:2px}' +
    '.tsb-seq{width:100%;background:var(--al);color:var(--d);margin-bottom:10px}.tsb-seq.on{outline:2px solid var(--a)}' +
    '.tsb-add{display:flex;gap:8px}.tsb-add input{flex:1;min-width:0;border:1.5px solid var(--line);border-radius:10px;padding:10px;font-family:inherit;font-size:15px}' +
    '.tsb-goals{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}.tsb-goals button{border:1.5px solid var(--line);background:#fff;border-radius:20px;padding:8px 14px;font-family:inherit;font-weight:700;cursor:pointer}' +
    '.tsb-goals button.on{background:var(--p);color:#fff;border-color:var(--p)}' +
    '.tsb-week{display:flex;align-items:flex-end;justify-content:space-between;gap:4px;height:100px;margin:8px 0}' +
    '.tsb-day{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px}.tsb-day i{display:block;width:70%;max-width:28px;background:var(--a);border-radius:6px 6px 2px 2px}' +
    '.tsb-day small{font-size:11px;color:var(--d)}.tsb-day span{font-size:11px;color:var(--mut)}';
  document.head.appendChild(css);

  return { open: open, close: close, countIn: countIn, norm: norm, find: find };
})();

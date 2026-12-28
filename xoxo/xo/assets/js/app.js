/* ELG MAX — مسئولي الدورة المستندية (موديول مشترك لكل البرامج)
   بيحدد مين يسجل ومين يراجع ومين يعتمد ومين يرحّل لكل نوع مستند.
   القيمة المحفوظة: {"*":{"reg":[],"rev":[],"app":[],"post":[]},"SI":{...}}
   - صف «*» = كل المستندات (افتراضي)، وصف المستند لو فيه أسماء بيغطي على الافتراضي.
   - المرحلة الفاضية = أي حد عنده صلاحية الشاشة (زي الأول).
   - مدير النظام مسموح له دايماً. */
(function(){
  var ST=[['reg','التسجيل','📝'],['rev','المراجعة','🔍'],['app','الاعتماد','✅'],['post','الترحيل','📤']];
  function parse(v){ if(!v) return {}; if(typeof v==='object') return v; try{ var o=JSON.parse(v); return o&&typeof o==='object'?o:{}; }catch(e){ return {}; } }
  function low(s){ return String(s==null?'':s).trim().toLowerCase(); }
  function list(map,type,stage){ map=parse(map); var a=(map[type]&&map[type][stage])||[]; if(!a.length) a=(map['*']&&map['*'][stage])||[]; return a; }
  function allowed(map,type,stage,user,isAdmin){ if(isAdmin) return true; var a=list(map,type,stage); if(!a.length) return true; var u=low(user); return a.some(function(x){ return low(x)===u; }); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  var CSS='.elst{direction:rtl;font-family:inherit}.elst .elst-note{background:color-mix(in srgb,var(--p,#29A8E0) 8%,transparent);border:1px solid color-mix(in srgb,var(--p,#29A8E0) 30%,transparent);border-radius:12px;padding:10px 14px;margin-bottom:12px;font-size:13px;line-height:1.8}'+
  '.elst table{width:100%;border-collapse:separate;border-spacing:0;font-size:13px}.elst th,.elst td{padding:8px;border-bottom:1px solid rgba(127,127,127,.18);vertical-align:top;text-align:right}.elst th{position:sticky;top:0;background:var(--card,#fff);z-index:1;white-space:nowrap}'+
  '.elst tr.def td{background:color-mix(in srgb,var(--p,#29A8E0) 6%,transparent)}.elst td.tn{font-weight:700;white-space:nowrap}.elst td.tn small{display:block;font-weight:400;opacity:.65}'+
  '.elst .cell{display:flex;flex-wrap:wrap;gap:4px;align-items:center;min-width:120px}.elst .ch{display:inline-flex;align-items:center;gap:4px;background:var(--p,#29A8E0);color:#fff;border-radius:99px;padding:2px 9px;font-size:12px}.elst .ch b{cursor:pointer;opacity:.8}'+
  '.elst .any{opacity:.55;font-size:12px}.elst .add{border:1px dashed var(--p,#29A8E0);color:var(--p,#29A8E0);background:none;border-radius:99px;padding:1px 9px;cursor:pointer;font:inherit;font-size:12px}'+
  '.elst .pop{position:absolute;z-index:9999;background:var(--card,#fff);color:inherit;border:1px solid rgba(127,127,127,.3);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:8px;max-height:280px;overflow:auto;min-width:200px}.elst .pop label{display:flex;gap:8px;align-items:center;padding:5px 6px;border-radius:8px;cursor:pointer}.elst .pop label:hover{background:rgba(127,127,127,.1)}'+
  '.elst .bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:12px 0}.elst .bar button{font:inherit;cursor:pointer;border-radius:10px;padding:7px 16px;border:0;background:var(--p,#29A8E0);color:#fff}.elst .bar button.gh{background:none;color:inherit;border:1px solid rgba(127,127,127,.35)}.elst .tw{overflow:auto;max-height:65vh}'+
  '.elst-lock{font-size:12px;opacity:.75}';
  function css(){ if(document.getElementById('elst-css')) return; var s=document.createElement('style'); s.id='elst-css'; s.textContent=CSS; document.head.appendChild(s); }
  /* opts: {types:[[code,name,group]], users:[[username,name]], stages:['reg','rev','app','post'], value, onSave:function(obj){return Promise}, note} */
  function render(el,opts){
    css(); var val=parse(opts.value); val=JSON.parse(JSON.stringify(val));
    var stages=ST.filter(function(s){ return !opts.stages||opts.stages.indexOf(s[0])>-1; });
    var users=(opts.users||[]).filter(function(u){ return u&&u[0]; });
    var uname={}; users.forEach(function(u){ uname[low(u[0])]=u[1]||u[0]; });
    var rows=[['*','كل المستندات','الافتراضي لأي مستند ملهوش صف']].concat(opts.types||[]);
    function cell(t,s){ var a=(val[t]&&val[t][s])||[];
      var h=a.map(function(x){ return '<span class="ch">'+esc(uname[low(x)]||x)+'<b data-rm="'+esc(t)+'|'+s+'|'+esc(x)+'" title="شيل">×</b></span>'; }).join('');
      if(!a.length) h='<span class="any">'+(t==='*'?'أي حد معاه صلاحية الشاشة':'زي «كل المستندات»')+'</span>';
      return '<div class="cell">'+h+'<button class="add" data-add="'+esc(t)+'|'+s+'">＋</button></div>'; }
    function draw(){
      el.innerHTML='<div class="elst"><div class="elst-note">'+(opts.note||'')+'اختار لكل مستند مين يقدر يعمل كل مرحلة. المرحلة الفاضية يقدر يعملها أي حد معاه صلاحية الشاشة. صف «كل المستندات» بيتطبق على أي مستند ملهوش أسماء في صفه. مدير النظام يقدر يعمل كل المراحل.</div>'+
        '<div class="tw"><table><thead><tr><th>المستند</th>'+stages.map(function(s){ return '<th>'+s[2]+' '+s[1]+'</th>'; }).join('')+'</tr></thead><tbody>'+
        rows.map(function(r){ return '<tr class="'+(r[0]==='*'?'def':'')+'"><td class="tn">'+esc(r[1])+(r[2]?'<small>'+esc(r[2])+'</small>':'')+'</td>'+stages.map(function(s){ return '<td>'+cell(r[0],s[0])+'</td>'; }).join('')+'</tr>'; }).join('')+
        '</tbody></table></div><div class="bar"><button data-sv>💾 حفظ المسئولين</button><button class="gh" data-clr>مسح الكل</button><span class="elst-msg"></span></div></div>';
    }
    function closePop(){ var p=document.querySelector('.elst .pop'); if(p) p.remove(); }
    el.onclick=function(e){
      var b=e.target.closest('[data-rm]'); if(b){ var q=b.getAttribute('data-rm').split('|'); var t=q[0],s=q[1],x=q.slice(2).join('|'); if(val[t]&&val[t][s]) val[t][s]=val[t][s].filter(function(y){ return y!==x; }); draw(); return; }
      b=e.target.closest('[data-add]'); if(b){ e.stopPropagation(); closePop(); var k=b.getAttribute('data-add').split('|'), t2=k[0], s2=k[1]; var cur=(val[t2]&&val[t2][s2])||[];
        var p=document.createElement('div'); p.className='pop';
        p.innerHTML=users.length?users.map(function(u){ return '<label><input type="checkbox" value="'+esc(u[0])+'" '+(cur.some(function(c){ return low(c)===low(u[0]); })?'checked':'')+'> '+esc(u[1]||u[0])+(u[1]&&u[1]!==u[0]?' <small style="opacity:.6">('+esc(u[0])+')</small>':'')+'</label>'; }).join(''):'<div class="any">مفيش مستخدمين</div>';
        el.querySelector('.elst').appendChild(p); var r=b.getBoundingClientRect(), r0=el.querySelector('.elst').getBoundingClientRect();
        p.style.top=(r.bottom-r0.top+4)+'px'; p.style.right=Math.max(0,r0.right-r.right)+'px';
        if(getComputedStyle(el.querySelector('.elst')).position==='static') el.querySelector('.elst').style.position='relative';
        p.onclick=function(ev){ ev.stopPropagation(); };
        p.onchange=function(){ var sel=[].slice.call(p.querySelectorAll('input:checked')).map(function(i){ return i.value; }); val[t2]=val[t2]||{}; val[t2][s2]=sel; var td=b.closest('td'); td.innerHTML=cell(t2,s2); };
        return; }
      if(e.target.closest('[data-clr]')){ if(confirm('مسح كل المسئولين؟ كل المراحل هترجع لأي حد معاه صلاحية الشاشة.')){ val={}; draw(); } return; }
      if(e.target.closest('[data-sv]')){ var clean={}; Object.keys(val).forEach(function(t){ var o={}; stages.forEach(function(s){ var a=(val[t]&&val[t][s[0]])||[]; if(a.length) o[s[0]]=a; }); if(Object.keys(o).length) clean[t]=o; });
        var m=el.querySelector('.elst-msg'); m.textContent='جاري الحفظ…';
        Promise.resolve(opts.onSave(clean)).then(function(){ m.textContent='✔ اتحفظ'; }).catch(function(err){ m.textContent='⚠ '+(err&&err.message?err.message:err); }); return; }
      closePop();
    };
    if(!window.__elstDoc){ window.__elstDoc=1; document.addEventListener("click",closePop); }
    draw();
  }
  function lockNote(map,type,stage){ var a=list(map,type,stage); return a.length?'المسئول: '+a.join('، '):''; }
  window.ElgStages={STAGES:ST,parse:parse,list:list,allowed:allowed,render:render,lockNote:lockNote};
})();

/* ELG MAX ERP — الواجهة (المرحلة 1): قائمة جانبية قابلة للطي/الفرد، عرض قائمة أو مربعات، ثيمات، موبايل، صندوق الوارد */
(function () {
  "use strict";
  const LOC = (localStorage.getItem("elg_lang") === "en") ? "en-US" : "ar-EG";
  const $ = (s, r = document) => r.querySelector(s);
  const CFG = window.ELG_CONFIG;
  const DEMO = new URLSearchParams(location.search).has("demo");

  /* ───── أيقونات خطوط رفيعة ───── */
  const P = {
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    cart: '<circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/><path d="M2 3h3l2.4 11.5a1 1 0 001 .8h9.2a1 1 0 001-.8L20 7H6"/>',
    bag: '<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/>',
    box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M17 14c2.2 0 4 1.8 4 4"/>',
    pos: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M16 15h0"/>',
    truck: '<path d="M2 6h11v10H2zM13 9h4l4 3v4h-8"/><circle cx="6" cy="18" r="1.7"/><circle cx="17" cy="18" r="1.7"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
    book: '<path d="M4 4h10a4 4 0 014 4v12H8a4 4 0 01-4-4V4z"/><path d="M8 4v16"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6H3v-6z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-5M12 16V8M16 16v-8"/>',
    hr: '<circle cx="12" cy="7" r="3.2"/><path d="M5 21c0-3.9 3.1-7 7-7s7 3.1 7 7"/><path d="M17 4l1.2 1.2L20.5 3"/>',
    mega: '<path d="M4 10v4l12 5V5L4 10z"/><path d="M7 15l1 5h3l-1-4.5"/>',
    headset: '<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/><path d="M19 20c0 1.5-2 2-5 2"/>',
    building: '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/>',
    plug: '<path d="M9 3v5M15 3v5M6 8h12v4a6 6 0 01-12 0V8zM12 18v3"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r=".8"/><circle cx="4" cy="12" r=".8"/><circle cx="4" cy="18" r=".8"/>',
    expand: '<path d="M7 9l5 5 5-5"/><path d="M7 4l5 5 5-5" opacity=".5"/>',
    collapse: '<path d="M7 15l5-5 5 5"/><path d="M7 20l5-5 5 5" opacity=".5"/>',
    panel: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
    logout: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
    dot: '<circle cx="12" cy="12" r="2"/>',
    file: '<path d="M6 3h8l4 4v14H6V3z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    scale: '<path d="M12 4v16M6 20h12M5 8h14"/><path d="M5 8l-2.5 6a3 3 0 005 0L5 8zM19 8l-2.5 6a3 3 0 005 0L19 8z"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    wallet: '<path d="M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"/><path d="M3 7l12-3v3M17 14h2"/>',
    ret: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>'
  };
  const icon = (n, c = "") => `<svg class="ic ${c}" data-ic="${n}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || P.dot}</svg>`;

  /* ───── هيكل القوائم ───── */
  const MENU = [
    { id: "dash", t: "الرئيسية", i: "home", page: true },
    { id: "inbox", t: "صندوق الوارد (الاعتمادات)", i: "inbox", page: true },
    { id: "track", t: "متابعة الدورة المستندية", i: "list", page: true },
    { id: "sales", t: "المبيعات", i: "cart", c: [
      ["sales-issue", "أمر صرف مخزني", "truck"], ["sales-inv", "فواتير البيع", "file"], ["sales-ord", "طلبات الموقع (Shopify)", "bag"], ["sales-ret", "مرتجعات المبيعات", "ret"], ["customers", "العملاء", "users"], ["price", "قوائم الأسعار", "tag"]] },
    { id: "buy", t: "المشتريات والتوريد", i: "bag", c: [
      ["buy-recv", "أمر توريد مخزني", "truck"], ["buy-inv", "فواتير الشراء", "file"], ["buy-cons", "بيع بالأمانة", "scale"], ["buy-drop", "بيع على المكشوف", "truck"], ["suppliers", "الموردون", "users"], ["buy-ret", "مرتجعات المشتريات", "ret"]] },
    { id: "pos", t: "نقطة البيع", i: "pos", c: [["pos-sale", "شاشة الكاشير", "pos"], ["pos-shift", "الورديات", "wallet"], ["pos-pay", "المدفوعات", "card"]] },
    { id: "stock", t: "المخازن والأصناف", i: "box", c: [
      ["items", "الأصناف", "tag"], ["cats", "التصنيفات (أصناف/عملاء/موردين)", "tag"], ["wh", "المخازن", "building"], ["moves", "حركة المخزون", "box"], ["count", "الجرد", "list"], ["transfer", "تحويلات بين المخازن", "ret"]] },
    { id: "sellers", t: "السيلر والموردون", i: "users", c: [
      ["sellers", "السيلرز", "users"], ["seller-items", "منتجات السيلرز", "box"], ["seller-recv", "استلام بضاعة السيلر", "truck"], ["seller-stock", "مخزون السيلرز", "box"], ["seller-app", "تطبيق السيلر", "users"], ["seller-stm", "كشوف حساب السيلر", "file"], ["seller-set", "التسويات والعمولات", "scale"]] },
    { id: "ship", t: "الشحن", i: "truck", c: [["ship-co", "شركات الشحن", "truck"], ["ship-ord", "الشحنات", "box"], ["ship-cod", "تحصيل COD وتسويته", "wallet"]] },
    { id: "pay", t: "المدفوعات", i: "card", c: [["pay-co", "شركات الدفع", "card"], ["pay-tx", "العمليات", "list"], ["pay-set", "تسويات الدفع", "scale"]] },
    { id: "acc", t: "المحاسبة", i: "book", c: [
      ["coa", "دليل الحسابات", "book"], ["journal", "القيود اليومية", "file"], ["receipt", "سندات القبض", "wallet"], ["payment", "سندات الصرف", "wallet"], ["cheques", "حافظة الشيكات", "wallet"], ["adjust", "التسويات", "scale"], ["periods", "الفترات المحاسبية", "list"]] },
    { id: "rep", t: "التقارير", i: "chart", c: [
      ["tb", "ميزان المراجعة", "scale"], ["bs", "الميزانية العمومية", "scale"], ["is", "قائمة الدخل", "chart"], ["an-sales", "تحليل المبيعات", "chart"], ["an-buy", "تحليل المشتريات", "chart"], ["an-inv", "تقرير تفصيلي بأرقام الفواتير", "file"]] },
    { id: "hr", t: "الموارد البشرية", i: "hr", c: [["emp", "الموظفون", "users"], ["payroll", "المرتبات", "wallet"], ["attend", "الحضور", "list"]] },
    { id: "mkt", t: "التسويق", i: "mega", c: [["camp", "الحملات", "mega"], ["coupon", "الكوبونات والعروض", "tag"]] },
    { id: "cs", t: "خدمة العملاء", i: "headset", c: [["tickets", "التذاكر", "headset"], ["cs-ret", "طلبات الاسترجاع", "ret"]] },
    { id: "org", t: "الهيكل التنظيمي", i: "building", c: [["cc", "مراكز التكلفة", "scale"], ["dept", "الأقسام", "building"], ["branches", "الفروع", "building"]] },
    { id: "integ", t: "الربط والتكامل", i: "plug", c: [["i-shopify", "Shopify", "bag"], ["i-ship", "شركات الشحن", "truck"], ["i-pay", "شركات الدفع", "card"], ["i-seller", "حسابات الشركاء والسيلر", "users"], ["i-daftra", "دفترة (سحب البيانات)", "book"]] },
    { id: "set", t: "الإعدادات", i: "gear", c: [["users", "المستخدمون والصلاحيات", "shield"], ["stage-own", "مسئولي الدورة المستندية", "users"], ["company", "بيانات الشركة والهوية", "building"], ["print-set", "بيانات الشركة وتنسيق الطباعة", "file"], ["acc-map", "ربط الحسابات", "book"], ["audit", "سجل التدقيق", "list"]] }
  ];
  const find = id => { for (const g of MENU) { if (g.id === id) return { g }; for (const c of g.c || []) if (c[0] === id) return { g, c }; } return null; };

  /* تصنيف شاشات كل إدارة: إضافات / عمليات / تقارير */
  const KINDS = [["a", "إضافات", "plus"], ["o", "عمليات", "file"], ["r", "تقارير", "chart"]];
  const KIND_OF = {};
  "customers price suppliers items cats wh sellers seller-items ship-co pay-co coa emp camp coupon cc dept branches".split(" ").forEach(i => (KIND_OF[i] = "a"));
  "sales-issue sales-inv sales-ord sales-ret buy-recv buy-inv buy-cons buy-drop buy-ret pos-sale pos-shift pos-pay count transfer seller-recv seller-app seller-set ship-ord ship-cod pay-tx pay-set journal receipt payment cheques adjust periods payroll attend tickets cs-ret".split(" ").forEach(i => (KIND_OF[i] = "o"));
  "moves seller-stock seller-stm tb bs is an-sales an-buy an-inv".split(" ").forEach(i => (KIND_OF[i] = "r"));
  const DEPT_GROUPS = new Set("sales buy pos stock sellers ship pay acc hr mkt cs".split(" "));
  const REP_EXTRA = { sales: ["an-sales", "an-inv"], buy: ["an-buy", "an-inv"], acc: ["tb", "bs", "is"], stock: [], pos: ["an-sales"] };
  const DEPT_TRACK = { sales: "المبيعات", pos: "المبيعات", buy: "المشتريات", stock: "المخازن", ship: "المخازن", sellers: "المخازن", acc: "المحاسبة والخزينة", pay: "المحاسبة والخزينة" };
  const kindItems = (g, k) => {
    const own = (g.c || []).filter(c => KIND_OF[c[0]] === k);
    const ext = k === "r" ? (REP_EXTRA[g.id] || []).map(id => { const f = find(id); return f && f.c; }).filter(Boolean) : [];
    return [...own, ...ext].filter(c => can(c[0]));
  };

  const toast = (m, bad) => { let t = document.getElementById("toast"); if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); } t.textContent = m; t.className = "toast show" + (bad ? " bad" : ""); clearTimeout(toast._t); toast._t = setTimeout(() => (t.className = "toast"), bad ? 7000 : 3500); };
  /* ───── الحالة والتفضيلات ───── */
  const LS = { get: (k, d) => { try { return JSON.parse(localStorage.getItem("elg." + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem("elg." + k, JSON.stringify(v)); } catch {} } };
  const S = { open: new Set(), mode: LS.get("mode", "list"), rail: LS.get("rail", false), session: null, company: null, companies: [], memberRoles: {}, isAdmin: false, perms: null, role: null, sb: null,
    demoInbox: [
      { id: "d1", source: "shopify", external_id: "#1042", status: "pending", received_at: new Date().toISOString(), payload: { total: 1250, customer: "منى أحمد", items: 3 } },
      { id: "d2", source: "shipping:2go", external_id: "SH-77812", status: "pending", received_at: new Date().toISOString(), payload: { status: "delivered", cod: 640 } },
      { id: "d3", source: "payment", external_id: "TX-5501", status: "approved", received_at: new Date().toISOString(), payload: { amount: 980 } }
    ] };

  /* ───── القائمة الجانبية ───── */
  const DONE = new Set("dash inbox coa journal receipt payment cheques tb bs is an-sales an-buy an-inv track buy-recv buy-inv buy-ret sales-issue sales-inv sales-ret customers suppliers items cats wh cc dept branches price users company print-set acc-map i-daftra sellers seller-items seller-recv seller-stock ship-co pay-co ship-ord ship-cod pay-tx pay-set".split(" "));
  function renderNav() {
    const cur = (location.hash.match(/^#\/(?:p|g)\/(.+)$/) || [])[1];
    const f = cur && (cur.includes(":") ? { g: { id: cur.split(":")[0] } } : find(cur));
    $("#nav").innerHTML = MENU.map(g => {
      if (g.page || !g.c) return !can(g.id) ? "" : `<a class="n-item ${cur === g.id || (!cur && g.id === "dash") ? "active" : ""}" href="#/p/${g.id}" title="${g.t}">${icon(g.i)}<span class="lbl">${g.t}</span></a>`;
      const kids = visChildren(g); if (!kids.length) return "";
      const open = S.open.has(g.id), act = f && f.g.id === g.id;
      const href = S.mode === "tiles" || S.rail ? ` data-hub="${g.id}"` : "";
      const isDept = DEPT_GROUPS.has(g.id), curK = cur && cur.includes(":") ? cur.split(":")[1] : (f && f.c ? KIND_OF[f.c[0]] : "");
      const body = isDept
        ? `<a class="n-item ${cur === g.id + ":t" ? "active" : ""}" href="#/g/${g.id}:t">${icon("list")}<span class="lbl">متابعة الدورة المستندية</span></a>` + KINDS.filter(k => kindItems(g, k[0]).length).map(k => `<a class="n-item ${act && curK === k[0] ? "active" : ""}" href="#/g/${g.id}:${k[0]}">${icon(k[2])}<span class="lbl">${k[1]}</span></a>`).join("")
        : kids.map(c => `<a class="n-item ${cur === c[0] ? "active" : ""} ${DONE.has(c[0]) ? "" : "soon-item"}" href="#/p/${c[0]}">${icon(c[2] || "dot")}<span class="lbl">${c[1]}</span>${DONE.has(c[0]) ? "" : `<em class="soon-tag">قريباً</em>`}</a>`).join("");
      return `<div class="group ${open ? "open" : ""} ${act ? "has-active" : ""}">
        <button class="g-head" data-g="${g.id}"${href} title="${g.t}">${icon(g.i)}<span class="lbl">${g.t}</span><span class="pm">${icon(open ? "minus" : "plus")}</span></button>
        <div class="g-body">${body}</div></div>`;
    }).join("");
  }
  function applyLayout() {
    const a = $("#app");
    a.classList.toggle("rail", S.rail); a.classList.toggle("tiles", S.mode === "tiles");
    $("#vmList").classList.toggle("on", S.mode === "list"); $("#vmTiles").classList.toggle("on", S.mode === "tiles");
    renderNav();
  }

  /* ───── الصفحات ───── */
  const esc = s => String(s ?? "").replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m]));
  function route() {
    const h = location.hash || "#/"; const m = h.match(/^#\/(p|g)\/(.+)$/);
    $("#app").classList.remove("drawer"); if (S.company && !/#\/p\/company$/.test(h)) applyBranding(savedBranding());
    let id = m ? m[2] : "dash", kind = m ? m[1] : "p";
    { const bb = $("#backBtn"); let to = "";
      if (kind === "p") { const ff = find(id); if (ff && ff.g && ff.c) to = DEPT_GROUPS.has(ff.g.id) ? `#/g/${ff.g.id}${KIND_OF[id] ? ":" + KIND_OF[id] : ""}` : `#/g/${ff.g.id}`; else if (id !== "dash") to = "#/"; }
      else if (kind === "g" && id.includes(":")) to = "#/g/" + id.split(":")[0]; else if (kind === "g") to = "#/";
      if (bb) { bb.classList.toggle("hidden", !to); if (to) bb.setAttribute("href", to); } }
    if (kind === "g") return hub(id);
    if (id === "dash") return dash();
    if (!can(id)) { setCrumb("غير مصرح"); $("#view").innerHTML = `<div class="soon">ليس لديك صلاحية مشاهدة هذه الشاشة.</div>`; return renderNav(); }
    if (id === "users") return usersPage();
    if (id === "stage-own") return stageOwnPage();
    if (id === "i-daftra") return daftraPage();
    if (id === "coa") return coaPage();
    if (MASTERS[id]) return mastersPage(id);
    if (id === "ship-cod" || id === "pay-set") return settlePage(id);
    if (id === "ship-ord" || id === "pay-tx") return collectorDocsPage(id);
    if (DT[id]) return docsPage(id);
    if (id === "receipt" || id === "payment") return cashPage(id);
    if (id === "cheques") return chequesPage();
    if (id === "journal") return journalPage();
    if (id === "seller-recv") return sellerRecvPage();
    if (id === "seller-stock") return sellerStockPage();
    if (id === "an-sales" || id === "an-buy") return analyticsPage(id);
    if (id === "an-inv") return invReportPage();
    if (id === "track") return trackPage();
    if (id === "price") return pricePage();
    if (id === "tb" || id === "is" || id === "bs") return reportPage(id);
    if (id === "acc-map") return accMapPage();
    if (id === "company") return brandingPage();
    if (id === "print-set") return printSetPage();
    if (S.company) applyBranding(savedBranding());
    if (id === "inbox") return inbox();
    const f = find(id); if (!f) return dash();
    if (f.c) { setCrumb(f.g.t, f.c[1]); $("#view").innerHTML = `<h2>${f.c[1]}</h2><p class="sub">${f.g.t}</p><div class="soon big-soon">${icon(f.c[2] || "dot")}<h3>قريباً</h3><p>هذه الشاشة قيد التجهيز وستتاح في تحديث قادم.</p></div>`; }
    else hub(f.g.id);
    renderNav();
  }
  function setCrumb(a, b) { $("#crumb").innerHTML = b ? `${esc(a)} / <b>${esc(b)}</b>` : `<b>${esc(a)}</b>`; }
  const TILE_PICK = () => { const cur = localStorage.getItem("elg_tile") || "wide"; return `<div class="tile-pick noprint">${[["square", "مربعات"], ["round", "دائري"], ["wide", "بطاقات عريضة"], ["glass", "زجاجي"]].map(x => `<button type="button" data-tile-set="${x[0]}" class="${cur === x[0] ? "on" : ""}">${x[1]}</button>`).join("")}</div>`; };
  function hub(id) {
    const [gid, kk] = id.split(":");
    const g = MENU.find(x => x.id === gid); if (!g || !g.c) return dash();
    const tile = c => `<a class="card tile big ${DONE.has(c[0]) ? "" : "soon-item"}" href="#/p/${c[0]}"><span class="tic">${icon(c[2] || "dot")}</span><span class="tt">${c[1]}</span></a>`;
    if (kk === "t" && DEPT_GROUPS.has(gid)) { renderNav(); return trackPage(DEPT_TRACK[gid] || "none", g.t, gid); }
    if (!DEPT_GROUPS.has(gid)) {
      setCrumb(g.t);
      $("#view").innerHTML = `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h2 style="margin:0">${g.t}</h2>${TILE_PICK()}</div><p class="sub">اختر الشاشة المطلوبة</p><div class="grid">${visChildren(g).map(tile).join("")}</div>`;
    } else {
      const ks = KINDS.filter(k => kindItems(g, k[0]).length), show = kk ? ks.filter(k => k[0] === kk) : ks;
      setCrumb(g.t, kk ? (KINDS.find(k => k[0] === kk) || [])[1] : "");
      $("#view").innerHTML = `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h2 style="margin:0">${g.t}</h2>${TILE_PICK()}</div><div class="noprint tabs"><a class="btn sm" href="#/g/${gid}:t">متابعة الدورة المستندية</a>${ks.map(k => `<a class="btn sm ${kk === k[0] ? "primary" : ""}" href="#/g/${gid}:${k[0]}">${k[1]}</a>`).join("")}<a class="btn sm ${!kk ? "primary" : ""}" href="#/g/${gid}">الكل</a></div>` +
        `<h3 style="margin:18px 0 10px;font-weight:400">متابعة الدورة المستندية</h3><div class="grid"><a class="card tile big" href="#/g/${gid}:t"><span class="tic">${icon("list")}</span><span class="tt">متابعة الدورة المستندية — ${g.t}</span></a></div>` +
        show.map(k => `<h3 style="margin:18px 0 10px;font-weight:400">${k[1]}</h3><div class="grid">${kindItems(g, k[0]).map(tile).join("")}</div>`).join("");
    }
    renderNav();
  }
  function dash() {
    setCrumb("الرئيسية");
    const pend = pendingCount();
    const kp = [["k1", "مبيعات اليوم"], ["k2", "مبيعات الشهر"], ["k3", "مشتريات الشهر"], ["k4", "رصيد الخزينة"], ["k5", "مستندات قيد التنفيذ"], ["k6", "شيكات مستحقة خلال 7 أيام"], ["k7", "منتجات سيلر منخفضة / نافدة"], ["k8", "طلبات بانتظار الاعتماد"]];
    $("#view").innerHTML = `<h2>مرحباً${S.name ? "، " + esc(S.name) : ""}</h2><p class="sub">${esc(S.company?.name || "")}</p>
      <div class="grid kpis">${kp.map(k => `<div class="card kpi"><div class="k">${k[1]}</div><div class="v" id="${k[0]}">${k[0] === "k8" ? String(pend) : (DEMO ? "—" : "…")}</div><div class="kh" id="${k[0]}h"></div></div>`).join("")}</div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:28px 0 12px"><h3 style="margin:0;font-weight:400">كل الأقسام</h3>${TILE_PICK()}</div>
      <div class="grid">${MENU.filter(g => g.c && visChildren(g).length).map(g => `<a class="card tile" href="#/g/${g.id}"><span class="tic">${icon(g.i)}</span><span class="tt">${g.t}</span></a>`).join("")}</div>`;
    renderNav();
    if (!DEMO && S.company) dashStats();
  }
  async function dashStats() {
    const co = S.company.id, today = new Date().toISOString().slice(0, 10), m1 = today.slice(0, 8) + "01", in7 = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10), thr = Number(S.company?.settings?.seller_low_stock ?? 5);
    const set = (id, v, h) => { const e = $("#" + id); if (e) e.textContent = v; const x = $("#" + id + "h"); if (x && h) x.textContent = h; };
    const f2 = v => Number(v || 0).toLocaleString(LOC, { minimumFractionDigits: 0, maximumFractionDigits: 0 });
    const sum = async (type, from) => ((await S.sb.from("documents").select("total").eq("company_id", co).eq("doc_type", type).eq("status", "posted").gte("doc_date", from)).data || []).reduce((t, r) => t + Number(r.total || 0), 0);
    try {
      const [s1, s2, p2] = await Promise.all([sum("sales_invoice", today), sum("sales_invoice", m1), sum("purchase_invoice", m1)]);
      set("k1", f2(s1)); set("k2", f2(s2)); set("k3", f2(p2));
    } catch (e) { set("k1", "—"); set("k2", "—"); set("k3", "—"); }
    try {
      const am = (await S.sb.from("account_map").select("account_id").eq("company_id", co).eq("key", "cash").maybeSingle()).data;
      if (am) { const tb = (await S.sb.rpc("trial_balance", { p_company: co, p_from: null, p_to: null })).data || []; const r = tb.find(x => x.account_id === am.account_id); set("k4", f2(r ? Number(r.debit) - Number(r.credit) : 0)); } else set("k4", "—", "حدد ربط الحسابات");
    } catch (e) { set("k4", "—"); }
    try { const c = await S.sb.from("documents").select("id", { count: "exact", head: true }).eq("company_id", co).neq("status", "posted"); set("k5", String(c.count ?? 0)); } catch (e) { set("k5", "—"); }
    try { const r = (await S.sb.from("cheques").select("amount").eq("company_id", co).in("status", ["in_portfolio", "issued"]).lte("due_date", in7)).data || []; set("k6", String(r.length), r.length ? f2(r.reduce((t, x) => t + Number(x.amount), 0)) + " جنيه" : ""); } catch (e) { set("k6", "—"); }
    try { const c = await S.sb.from("seller_stock_view").select("item_id", { count: "exact", head: true }).eq("company_id", co).lte("available", thr); set("k7", String(c.count ?? 0)); } catch (e) { set("k7", "—"); }
  }
  function pendingCount() {
    if (S.inboxSum) return S.inboxSum.filter(x => x.status === "pending").reduce((t, x) => t + Number(x.n), 0);
    return (S.inboxCache || (DEMO ? S.demoInbox : [])).filter(x => x.status === "pending").length;
  }
  function setBadge() { const b = $("#inboxBadge"), n = pendingCount(); b.textContent = n > 999 ? "999+" : n; b.classList.toggle("hidden", !n); }

  let inboxFilter = "pending", inboxSource = "", inboxQ = "";
  const LIMIT = 100;
  async function loadInbox() {
    if (DEMO) {
      S.inboxCache = S.demoInbox;
      const m = {}; S.demoInbox.forEach(x => { const k = x.source + "|" + x.status; m[k] = (m[k] || 0) + 1; });
      S.inboxSum = Object.entries(m).map(([k, n]) => ({ source: k.split("|")[0], status: k.split("|")[1], n })); return;
    }
    const sum = await S.sb.rpc("inbox_summary", { p_company: S.company.id });
    S.inboxSum = sum.data || [];
    let q = S.sb.from("inbox_items").select("*").eq("company_id", S.company.id).order("received_at", { ascending: false }).limit(LIMIT);
    if (inboxFilter !== "all") q = q.eq("status", inboxFilter);
    if (inboxSource) q = q.eq("source", inboxSource);
    if (inboxQ) { const t = inboxQ.replace(/[%,()]/g, " "); q = q.or(`payload->>name.ilike.%${t}%,payload->>code.ilike.%${t}%,payload->>business_name.ilike.%${t}%,external_id.eq.${t}`); }
    const { data, error } = await q;
    if (error) { alert("تعذر تحميل صندوق الوارد: " + error.message); return; }
    S.inboxCache = data;
  }
  // عرض مختصر للسجل بدل الـ JSON الخام
  function brief(r) {
    const p = r.payload || {};
    const pick = (...k) => k.map(x => p[x]).filter(v => v != null && typeof v !== "object" && v !== "").join(" — ");
    let t = "";
    if (r.source === "daftra:accounts") t = pick("code", "name");
    else if (r.source === "daftra:account_groups") t = pick("id", "code", "name", "parent_id");
    else if (r.source === "daftra:clients" || r.source === "daftra:suppliers") t = pick("client_number", "business_name", "first_name", "last_name", "phone1");
    else if (r.source === "daftra:products") t = pick("product_code", "name", "unit_price");
    else if (/invoices$/.test(r.source)) t = pick("no", "date", "summary_total", "client_business_name");
    if (!t) t = Object.entries(p).filter(([, v]) => v != null && typeof v !== "object").slice(0, 5).map(([k, v]) => k + ": " + v).join(" · ");
    return t;
  }
  const SRC = { "daftra:account_groups": "دفترة — مجموعات الحسابات", "daftra:accounts": "دفترة — الدليل المحاسبي", "daftra:clients": "دفترة — العملاء", "daftra:suppliers": "دفترة — الموردون", "daftra:products": "دفترة — الأصناف", "daftra:invoices": "دفترة — فواتير البيع", "daftra:purchase_invoices": "دفترة — فواتير الشراء", "daftra:journals": "دفترة — القيود" };
  async function inbox() {
    setCrumb("صندوق الوارد");
    await loadInbox(); setBadge();
    const rows = S.inboxCache || [];
    const lbl = { pending: "معلق", approved: "معتمد", rejected: "مرفوض" };
    const canA = can("inbox", "approve");
    const by = {}; (S.inboxSum || []).forEach(x => { (by[x.source] = by[x.source] || { pending: 0, approved: 0, rejected: 0 })[x.status] = Number(x.n); });
    const sums = Object.entries(by);
    $("#view").innerHTML = `<h2>صندوق الوارد</h2>
      <p class="sub">أي بيانات قادمة من برنامج مرتبط (Shopify، شحن، مدفوعات، سيلر، دفترة) تظهر هنا معلقة، ولا تؤثر على الحسابات أو المخزون إلا بعد اعتمادها.</p>
      ${sums.length ? `<div class="card" style="padding:6px 14px;overflow:auto;margin-bottom:14px"><table><thead><tr><th>المصدر</th><th>معلق</th><th>معتمد</th><th>مرفوض</th><th>إجراء جماعي</th></tr></thead><tbody>${sums.map(([src, c]) => `<tr>
        <td><a href="#" data-src="${esc(src)}">${esc(SRC[src] || src)}</a></td><td>${c.pending}</td><td>${c.approved}</td><td>${c.rejected}</td>
        <td>${canA ? `<div class="row-actions">${c.pending ? `<button class="btn sm primary" data-b="approved" data-src="${esc(src)}">اعتماد الكل (${c.pending})</button><button class="btn sm bad" data-b="rejected" data-src="${esc(src)}">رفض الكل</button>` : ""}${src === "daftra:accounts" && c.approved ? `<button class="btn sm" data-imp="1">تحويل المعتمد إلى دليل الحسابات</button>` : ""}${["daftra:clients", "daftra:suppliers", "daftra:products"].includes(src) && c.approved ? `<button class="btn sm" data-impm="1">تحويل المعتمد إلى ${src === "daftra:clients" ? "العملاء" : src === "daftra:suppliers" ? "الموردين" : "الأصناف"}</button>` : ""}</div>` : ""}</td></tr>`).join("")}</tbody></table></div>` : ""}
      <div class="tabs">${[["pending", "معلق"], ["approved", "معتمد"], ["rejected", "مرفوض"], ["all", "الكل"]].map(t => `<button data-f="${t[0]}" class="${inboxFilter === t[0] ? "on" : ""}">${t[1]}</button>`).join("")}
        <input id="ibQ" placeholder="بحث بالاسم أو الكود…" value="${esc(inboxQ)}" style="margin-inline-start:12px;max-width:240px">${inboxSource ? `<button class="btn sm" id="ibClr">إلغاء تصفية المصدر (${esc(SRC[inboxSource] || inboxSource)})</button>` : ""}</div>
      <div class="card" style="padding:6px 14px;overflow:auto">${rows.length ? `<table><thead><tr><th>المصدر</th><th>المرجع</th><th>البيانات</th><th>الحالة</th><th></th></tr></thead><tbody>${rows.map(r => `<tr>
        <td>${esc(SRC[r.source] || r.source)}</td><td>${esc(r.external_id)}</td>
        <td>${esc(brief(r))}<details><summary class="sub" style="margin:4px 0;font-size:12px;cursor:pointer">التفاصيل</summary><pre class="payload">${esc(JSON.stringify(r.payload, null, 1))}</pre></details></td>
        <td><span class="tag ${r.status}">${lbl[r.status]}</span>${r.reject_reason ? `<div class="sub" style="margin:4px 0 0;font-size:12px">${esc(r.reject_reason)}</div>` : ""}</td>
        <td>${r.status === "pending" && canA ? `<div class="row-actions"><button class="btn sm primary" data-a="approved" data-id="${r.id}">اعتماد</button><button class="btn sm bad" data-a="rejected" data-id="${r.id}">رفض</button></div>` : ""}</td></tr>`).join("")}</tbody></table>${rows.length >= LIMIT ? `<div class="sub" style="padding:8px 0">يُعرض أول ${LIMIT} عنصر. استخدم البحث أو الإجراء الجماعي.</div>` : ""}` : `<div class="soon" style="margin:14px 0">لا توجد عناصر.</div>`}</div>`;
    const qEl = $("#ibQ"); if (qEl) qEl.onchange = () => { inboxQ = qEl.value.trim(); inbox(); };
    const clr = $("#ibClr"); if (clr) clr.onclick = () => { inboxSource = ""; inbox(); };
    renderNav();
  }
  async function reviewBatch(src, decision) {
    let reason = null;
    if (decision === "rejected") { reason = prompt("سبب رفض كل العناصر المعلقة من هذا المصدر (مطلوب):"); if (!reason || !reason.trim()) return; }
    else if (!confirm("اعتماد كل العناصر المعلقة من «" + (SRC[src] || src) + "»؟ (قرار جماعي، ويُسجل في سجل التدقيق)")) return;
    if (DEMO) { S.demoInbox.filter(x => x.source === src && x.status === "pending").forEach(x => { x.status = decision; x.reject_reason = reason; }); }
    else { const { data, error } = await S.sb.rpc("review_inbox_batch", { p_company: S.company.id, p_source: src, p_decision: decision, p_reason: reason }); if (error) { alert(error.message); return; } alert("تم: " + data + " عنصر"); }
    inbox();
  }
  async function importAccounts() {
    if (!confirm("تحويل حسابات دفترة المعتمدة إلى الدليل المحاسبي للشركة؟ (لا يتكرر ما سبق استيراده)")) return;
    if (DEMO) { alert("وضع المعاينة: لا يتم التنفيذ."); return; }
    const { data, error } = await S.sb.rpc("import_daftra_accounts", { p_company: S.company.id });
    if (error) { alert(error.message); return; }
    const lk = await S.sb.rpc("build_daftra_tree", { p_company: S.company.id });
    alert(`تم الاستيراد: ${data.inserted} حساب جديد، ${data.skipped} تم تخطيه (بدون كود أو اسم). الشجرة: ${lk.error ? "تعذر (" + lk.error.message + ")" : lk.data.groups_added + " مجموعة جديدة، " + lk.data.accounts_linked + " حساب اتربط بمجموعته"}. (لو الشجرة ناقصة: اعتمد «مجموعات الحسابات» أولاً ثم اضغط الزرار تاني)`);
    inbox();
  }
  async function importMasters() {
    if (!confirm("تحويل العملاء والموردين والأصناف المعتمدة إلى البيانات الأساسية؟ (لا يتكرر ما سبق استيراده)")) return;
    if (DEMO) { alert("وضع المعاينة: لا يتم التنفيذ."); return; }
    const { data, error } = await S.sb.rpc("import_daftra_masters", { p_company: S.company.id });
    if (error) { alert(error.message); return; }
    alert(`تم: ${data.customers} عميل جديد، ${data.suppliers} مورد جديد، ${data.items} صنف جديد.`);
  }
  async function review(id, decision) {
    let reason = null;
    if (decision === "rejected") { reason = prompt("سبب الرفض (مطلوب):"); if (!reason || !reason.trim()) return; }
    else if (!confirm("اعتماد هذا العنصر وإدخاله في عمليات البرنامج؟")) return;
    if (DEMO) { const it = S.demoInbox.find(x => x.id === id); it.status = decision; it.reject_reason = reason; }
    else { const { error } = await S.sb.rpc("review_inbox_item", { p_item: id, p_decision: decision, p_reason: reason }); if (error) { alert(error.message); return; } }
    inbox();
  }



  /* ───── دليل الحسابات (شجرة) ───── */
  const ACC_TYPE = { asset: "أصول", liability: "خصوم", equity: "حقوق ملكية", revenue: "إيرادات", expense: "مصروفات" };
  async function loadAccounts() {
    if (DEMO) return [{ id: "1", code: "1", name: "الأصول", parent_id: null, type: "asset", is_postable: false }, { id: "2", code: "11", name: "النقدية", parent_id: "1", type: "asset", is_postable: true }, { id: "3", code: "5", name: "المصروفات", parent_id: null, type: "expense", is_postable: false }];
    let all = [], from = 0;
    for (;;) {
      const { data, error } = await S.sb.from("accounts").select("id,code,name,parent_id,type,is_postable,is_active").eq("company_id", S.company.id).order("code").range(from, from + 999);
      if (error) { alert("تعذر تحميل الدليل: " + error.message); break; }
      all = all.concat(data); if (data.length < 1000) break; from += 1000;
    }
    return all;
  }
  async function coaPage() {
    setCrumb("المحاسبة", "دليل الحسابات");
    $("#view").innerHTML = `<h2>دليل الحسابات</h2><p class="sub">المحاسبة</p><div class="soon">جارٍ التحميل…</div>`;
    const accs = await loadAccounts();
    const kids = {}, byId = {}; accs.forEach(a => { byId[a.id] = a; (kids[a.parent_id || "root"] = kids[a.parent_id || "root"] || []).push(a); });
    const row = (a, lvl) => `<div class="coa-row" data-id="${a.id}" style="padding-inline-start:${lvl * 22}px">
      ${(kids[a.id] || []).length ? `<button class="coa-t" data-t="${a.id}" data-l="${lvl}">+</button>` : `<span class="coa-t" style="visibility:hidden">+</span>`}
      <span class="coa-c">${esc(a.code)}</span><span class="coa-n">${esc(a.name)}</span>
      <span class="tag">${ACC_TYPE[a.type] || a.type}</span>${a.is_postable ? "" : '<span class="sub" style="margin:0 8px;font-size:12px">تجميعي</span>'}</div><div class="coa-k" id="k-${a.id}"></div>`;
    const roots = kids.root || [];
    $("#view").innerHTML = `<h2>دليل الحسابات</h2><p class="sub">المحاسبة · ${accs.length.toLocaleString(LOC)} حساب</p>
      ${accs.length ? `<div class="tabs"><input id="coaQ" placeholder="بحث بالكود أو الاسم…" style="max-width:300px"><button class="btn sm" id="coaAll">فتح الكل (المستوى الأول)</button>${can("inbox", "approve") ? '<button class="btn sm" id="coaLink">بناء الشجرة من مجموعات دفترة</button>' : ""}</div>
      <div class="card" id="coaBox" style="padding:10px 14px;overflow:auto">${roots.map(a => row(a, 0)).join("")}</div>`
      : `<div class="soon">لا توجد حسابات بعد. اسحب الدليل من دفترة (الربط والتكامل)، ثم اعتمده من صندوق الوارد، ثم اضغط «تحويل المعتمد إلى دليل الحسابات».</div>`}`;
    if (!accs.length) return renderNav();
    const box = $("#coaBox");
    const toggle = b => { const id = b.dataset.t, k = $("#k-" + id); if (b.textContent === "−") { k.innerHTML = ""; b.textContent = "+"; return; } k.innerHTML = (kids[id] || []).map(a => row(a, Number(b.dataset.l) + 1)).join(""); b.textContent = "−"; };
    box.onclick = e => { const b = e.target.closest("button[data-t]"); if (b) toggle(b); };
    const lkb = $("#coaLink"); if (lkb) lkb.onclick = async () => { if (DEMO) return; lkb.disabled = true; const r = await S.sb.rpc("build_daftra_tree", { p_company: S.company.id }); if (r.error) { alert(r.error.message); lkb.disabled = false; return; } alert("المجموعات الجديدة: " + r.data.groups_added + " · حسابات اتربطت: " + r.data.accounts_linked); coaPage(); };
    $("#coaAll").onclick = () => box.querySelectorAll(":scope > .coa-row button[data-t]").forEach(b => { if (b.textContent === "+") toggle(b); });
    $("#coaQ").oninput = e => {
      const q = e.target.value.trim(); if (!q) { box.innerHTML = roots.map(a => row(a, 0)).join(""); return; }
      const hit = accs.filter(a => a.code.includes(q) || a.name.includes(q)); const path = a => { const n = []; let c = a; while (c && n.length < 8) { n.unshift(c.name); c = byId[c.parent_id]; } return n.join(" ‹ "); };
      box.innerHTML = hit.slice(0, 300).map(a => `<div class="coa-row"><span class="coa-c">${esc(a.code)}</span><span class="coa-n">${esc(a.name)}</span><span class="tag">${ACC_TYPE[a.type] || a.type}</span><span class="sub" style="margin:0 10px;font-size:12px">${esc(path(byId[a.parent_id] || a))}</span></div>`).join("") + (hit.length > 300 ? `<div class="sub">يُعرض أول 300 من ${hit.length}</div>` : "") || `<div class="soon">لا نتائج.</div>`;
    };
    renderNav();
  }


  /* ───── البيانات الأساسية (محرك عام: قائمة بحث وترقيم + إضافة وتعديل) ───── */
  const MASTERS = {
    branches: { table: "branches", title: "الفروع", group: "الهيكل التنظيمي", cols: [["code", "الكود"], ["name", "الاسم"]], fields: [["code", "الكود", "text", 1], ["name", "الاسم", "text", 1]] },
    dept: { table: "departments", title: "الأقسام", group: "الهيكل التنظيمي", cols: [["code", "الكود"], ["name", "الاسم"], ["branch_id", "الفرع", "ref:branches"]], fields: [["code", "الكود", "text", 1], ["name", "الاسم", "text", 1], ["branch_id", "الفرع", "ref:branches"]] },
    cc: { table: "cost_centers", title: "مراكز التكلفة", group: "الهيكل التنظيمي", cols: [["code", "الكود"], ["name", "الاسم"]], fields: [["code", "الكود", "text", 1], ["name", "الاسم", "text", 1]] },
    wh: { table: "warehouses", title: "المخازن", group: "المخازن والأصناف", cols: [["code", "الكود"], ["name", "الاسم"], ["branch_id", "الفرع", "ref:branches"]], fields: [["code", "الكود", "text", 1], ["name", "الاسم", "text", 1], ["branch_id", "الفرع", "ref:branches"]] },
    cats: { table: "categories", title: "التصنيفات", group: "المخازن والأصناف", cols: [["kind", "النوع", "kind"], ["name", "الاسم"]], fields: [["kind", "النوع", "kind", 1], ["name", "الاسم", "text", 1]], order: "kind" },
    customers: { table: "parties", filter: { kind: "customer" }, title: "العملاء", group: "المبيعات", catKind: "customer", join: "party_categories", fk: "party_id",
      cols: [["code", "الكود"], ["name", "الاسم"], ["phone", "الهاتف"], ["credit_limit", "حد الائتمان", "num"], ["credit_days", "مدة الائتمان (يوم)"]],
      fields: [["code", "الكود", "text", 1], ["name", "الاسم", "text", 1], ["phone", "الهاتف", "text"], ["email", "البريد", "text"], ["address", "العنوان", "text"], ["credit_limit", "حد الائتمان", "number"], ["credit_days", "مدة الائتمان (يوم)", "number"], ["cats", "التصنيفات", "multi"]] },
    sellers: { table: "sellers", title: "السيلرز", group: "السيلر والموردون", order: "code",
      cols: [["code", "الكود"], ["name", "الاسم"], ["accounting_model", "النموذج", "sel:wholesale=جملة|commission=عمولة"], ["commission_pct", "العمولة %", "num"], ["status", "الحالة", "sel:active=نشط|inactive=غير نشط"]],
      fields: [["code", "كود السيلر (لا يتكرر ولا يُعاد استخدامه)", "text", 1], ["name", "الاسم", "text", 1], ["phone", "الهاتف", "text"], ["email", "البريد", "text"], ["accounting_model", "نموذج المحاسبة", "sel:commission=عمولة|wholesale=جملة"], ["commission_pct", "نسبة العمولة %", "number"], ["storage_applicable", "رسوم التخزين تنطبق", "sel:false=لا|true=نعم"], ["storage_rate", "رسوم التخزين (جنيه / قطعة / شهر)", "number"], ["status", "الحالة", "sel:active=نشط|inactive=غير نشط"], ["notes", "ملاحظات", "text"]] },
    "seller-items": { table: "items", notNull: "seller_id", title: "منتجات السيلرز", group: "السيلر والموردون",
      cols: [["code", "SKU"], ["name", "الاسم"], ["brand", "الماركة"], ["seller_id", "السيلر", "ref:sellers"], ["settlement_price", "سعر التسوية", "num"], ["sale_price", "سعر البيع", "num"]],
      fields: [["code", "SKU (فريد في النظام)", "text", 1], ["name", "اسم المنتج", "text", 1], ["brand", "الماركة", "text", 1], ["seller_id", "السيلر", "ref:sellers", 1], ["settlement_price", "سعر التسوية للسيلر", "number"], ["sale_price", "سعر البيع (داخلي)", "number"], ["hidden_xoxo", "مخفي من جهة XOXO", "sel:false=ظاهر|true=مخفي"]] },
    "ship-co": { table: "parties", filter: { kind: "shipper" }, title: "شركات الشحن", group: "الشحن",
      cols: [["code", "الكود"], ["name", "الاسم"], ["phone", "الهاتف"]],
      fields: [["code", "الكود", "text", 1], ["name", "الاسم", "text", 1], ["phone", "الهاتف", "text"], ["email", "البريد", "text"], ["address", "العنوان", "text"]] },
    "pay-co": { table: "parties", filter: { kind: "gateway" }, title: "شركات الدفع", group: "المدفوعات",
      cols: [["code", "الكود"], ["name", "الاسم"], ["phone", "الهاتف"]],
      fields: [["code", "الكود", "text", 1], ["name", "الاسم", "text", 1], ["phone", "الهاتف", "text"], ["email", "البريد", "text"], ["address", "العنوان", "text"]] },
    suppliers: { table: "parties", filter: { kind: "supplier" }, title: "الموردون", group: "المشتريات والتوريد", catKind: "supplier", join: "party_categories", fk: "party_id",
      cols: [["code", "الكود"], ["name", "الاسم"], ["phone", "الهاتف"], ["credit_limit", "حد الائتمان", "num"], ["credit_days", "مدة الائتمان (يوم)"]],
      fields: [["code", "الكود", "text", 1], ["name", "الاسم", "text", 1], ["phone", "الهاتف", "text"], ["email", "البريد", "text"], ["address", "العنوان", "text"], ["credit_limit", "حد الائتمان", "number"], ["credit_days", "مدة الائتمان (يوم)", "number"], ["cats", "التصنيفات", "multi"]] },
    items: { table: "items", title: "الأصناف", group: "المخازن والأصناف", catKind: "item", join: "item_categories", fk: "item_id",
      cols: [["image_url", "الصورة", "img"], ["code", "الكود"], ["name", "الاسم"], ["barcode", "الباركود"], ["sale_price", "سعر البيع", "num"], ["cost_price", "التكلفة", "num"]],
      fields: [["code", "الكود", "text", 1], ["name", "الاسم", "text", 1], ["barcode", "الباركود", "text"], ["unit", "الوحدة", "text"], ["sale_price", "سعر البيع", "number"], ["cost_price", "التكلفة", "number"], ["cats", "التصنيفات", "multi"]] }
  };
  const KIND_L = { item: "أصناف", customer: "عملاء", supplier: "موردون" };
  const mState = {};
  async function mastersPage(id) {
    const M = MASTERS[id], st = (mState[id] = mState[id] || { page: 0, q: "", kindF: "" }), PS = 50;
    setCrumb(M.group, M.title);
    if (DEMO) { $("#view").innerHTML = `<h2>${M.title}</h2><p class="sub">${M.group}</p><div class="soon">وضع المعاينة: لا توجد بيانات.</div>`; return renderNav(); }
    const refs = {};
    for (const f of [...M.fields, ...M.cols]) if (/^ref:/.test(f[2] || "") && !refs[f[2]]) { const t = f[2].slice(4); const r = await S.sb.from(t).select("id,name").eq("company_id", S.company.id).order("name"); refs[f[2]] = r.data || []; }
    let q = S.sb.from(M.table).select("*", { count: "exact" }).eq("company_id", S.company.id);
    Object.entries(M.filter || {}).forEach(([k, v]) => (q = q.eq(k, v)));
    if (id === "cats" && st.kindF) q = q.eq("kind", st.kindF);
    if (M.notNull) q = q.not(M.notNull, "is", null);
    if (st.q) { const t = st.q.replace(/[%,()]/g, " "); q = q.or(M.cols.some(c => c[0] === "code") ? `code.ilike.%${t}%,name.ilike.%${t}%` : `name.ilike.%${t}%`); }
    const { data, count, error } = await q.order(M.order || "code", { ascending: true, nullsFirst: false }).range(st.page * PS, st.page * PS + PS - 1);
    if (error) { $("#view").innerHTML = `<h2>${M.title}</h2><div class="soon">${esc(error.message)}</div>`; return renderNav(); }
    const canC = can(id, "create"), canE = can(id, "edit"), pages = Math.max(1, Math.ceil((count || 0) / PS));
    const val = (r, c) => { const v = r[c[0]]; if (v == null || v === "") return ""; if (c[2] === "num") return Number(v).toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 }); if (c[2] === "kind") return KIND_L[v] || v; if (/^sel:/.test(c[2] || "")) return (c[2].slice(4).split("|").map(o => o.split("=")).find(o => o[0] === String(v)) || [])[1] || v; if (/^ref:/.test(c[2] || "")) return (refs[c[2]].find(x => x.id === v) || {}).name || ""; return v; };
    $("#view").innerHTML = `<h2>${M.title}</h2><p class="sub">${M.group} · ${(count || 0).toLocaleString(LOC)} سجل</p>
      <div class="tabs"><input id="mQ" placeholder="بحث…" value="${esc(st.q)}" style="max-width:260px">
        ${id === "cats" ? `<select id="mKind" class="sel" style="max-width:160px"><option value="">كل الأنواع</option>${Object.entries(KIND_L).map(([k, v]) => `<option value="${k}" ${st.kindF === k ? "selected" : ""}>${v}</option>`).join("")}</select>` : ""}
        ${canC ? `<button class="btn primary sm" id="mAdd">+ إضافة</button>` : ""}</div>
      <div id="mForm"></div>
      <div class="card" style="padding:6px 14px;overflow:auto">${data.length ? `<table><thead><tr>${M.cols.map(c => `<th>${c[1]}</th>`).join("")}<th>الحالة</th><th></th></tr></thead><tbody>${data.map(r => `<tr>${M.cols.map(c => `<td${/^(phone|barcode|code)$/.test(c[0]) ? ' dir="ltr" style="text-align:right"' : ""}>${c[2] === "img" ? (r[c[0]] ? `<img src="${esc(r[c[0]])}" style="height:38px;border-radius:6px">` : "") : esc(val(r, c))}</td>`).join("")}<td>${r.is_active === false ? '<span class="tag">موقوف</span>' : '<span class="tag approved">نشط</span>'}</td><td>${canE ? `<button class="btn sm" data-me="${r.id}">تعديل</button>` : ""}</td></tr>`).join("")}</tbody></table>` : `<div class="soon" style="margin:14px 0">لا توجد سجلات.</div>`}</div>
      <div class="row-actions" style="margin-top:10px"><button class="btn sm" id="mPrev" ${st.page ? "" : "disabled"}>السابق</button><span class="sub" style="margin:0 8px">صفحة ${st.page + 1} من ${pages}</span><button class="btn sm" id="mNext" ${st.page + 1 >= pages ? "disabled" : ""}>التالي</button></div>`;
    $("#mQ").onchange = e => { st.q = e.target.value.trim(); st.page = 0; mastersPage(id); };
    const kf = $("#mKind"); if (kf) kf.onchange = e => { st.kindF = e.target.value; st.page = 0; mastersPage(id); };
    $("#mPrev").onclick = () => { st.page--; mastersPage(id); }; $("#mNext").onclick = () => { st.page++; mastersPage(id); };
    const open = async row => {
      let cats = [], sel = new Set();
      if (M.catKind) { cats = (await S.sb.from("categories").select("id,name").eq("company_id", S.company.id).eq("kind", M.catKind).order("name")).data || []; if (row) (((await S.sb.from(M.join).select("category_id").eq(M.fk, row.id)).data) || []).forEach(x => sel.add(x.category_id)); }
      const v = row || {};
      $("#mForm").innerHTML = `<div class="card" style="max-width:640px;display:flex;flex-direction:column;gap:12px;margin-bottom:14px"><b>${row ? "تعديل" : "إضافة"} — ${M.title}</b>
        ${M.fields.map(f => f[2] === "multi" ? `<div><div class="sub" style="margin:0 0 6px">${f[1]} (يمكن اختيار أكثر من تصنيف)</div>${cats.length ? cats.map(c => `<label style="display:inline-flex;gap:6px;margin:0 14px 6px 0"><input type="checkbox" data-cat="${c.id}" ${sel.has(c.id) ? "checked" : ""}>${esc(c.name)}</label>`).join("") : '<span class="sub" style="margin:0">لا توجد تصنيفات بعد — أضفها من «التصنيفات».</span>'}</div>`
          : `<label>${f[1]}${f[3] ? " *" : ""}${f[2] === "kind" ? `<select data-f="${f[0]}" class="sel">${Object.entries(KIND_L).map(([k, l]) => `<option value="${k}" ${v[f[0]] === k ? "selected" : ""}>${l}</option>`).join("")}</select>`
            : /^sel:/.test(f[2]) ? `<select data-f="${f[0]}" class="sel">${f[2].slice(4).split("|").map(o => o.split("=")).map(o => `<option value="${o[0]}" ${String(v[f[0]] ?? f[2].slice(4).split("|")[0].split("=")[0]) === o[0] ? "selected" : ""}>${o[1]}</option>`).join("")}</select>`
            : /^ref:/.test(f[2]) ? `<select data-f="${f[0]}" class="sel"><option value="">—</option>${refs[f[2]].map(o => `<option value="${o.id}" ${v[f[0]] === o.id ? "selected" : ""}>${esc(o.name)}</option>`).join("")}</select>`
            : `<input data-f="${f[0]}" type="${f[2] === "number" ? "number" : "text"}" ${f[2] === "number" ? 'step="0.01"' : ""} value="${esc(v[f[0]] ?? "")}">`}</label>`).join("")}
        ${id === "items" ? `<label>صورة الصنف ${v.image_url ? `<img src="${esc(v.image_url)}" style="height:60px;border-radius:8px;display:block;margin:4px 0">` : ""}<input type="file" id="mImg" accept="image/*"></label>` : ""}
        <label style="flex-direction:row;display:flex;gap:8px;align-items:center"><input type="checkbox" id="mAct" ${v.is_active === false ? "" : "checked"}> نشط</label>
        <div class="row-actions"><button class="btn primary" id="mSave">حفظ</button><button class="btn" id="mCancel">إلغاء</button></div><div id="mMsg" class="sub" style="margin:0"></div></div>`;
      $("#mCancel").onclick = () => ($("#mForm").innerHTML = "");
      $("#mSave").onclick = async () => {
        const rec = { company_id: S.company.id, ...(M.filter || {}), is_active: $("#mAct").checked };
        for (const f of M.fields) { if (f[2] === "multi") continue; const el = document.querySelector(`#mForm [data-f="${f[0]}"]`); let x = el.value.trim(); if (f[3] && !x) { $("#mMsg").textContent = "أكمل الحقول المطلوبة (*)"; return; } rec[f[0]] = f[2] === "number" ? Number(x || 0) : (x === "" ? null : x); }
        const r = row ? await S.sb.from(M.table).update(rec).eq("id", row.id).select().single() : await S.sb.from(M.table).insert(rec).select().single();
        if (r.error) { $("#mMsg").textContent = /duplicate key/.test(r.error.message) ? "الكود أو الاسم مكرر" : /row-level security/.test(r.error.message) ? "غير مصرح لك بهذه العملية" : r.error.message; return; }
        const imf = $("#mImg") && $("#mImg").files[0];
        if (imf) {
          const ext = (imf.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, ""), path = `${S.company.id}/${r.data.id}.${ext}`;
          const up = await S.sb.storage.from("item-images").upload(path, imf, { upsert: true, contentType: imf.type });
          if (up.error) { $("#mMsg").textContent = "تم حفظ الصنف لكن فشل رفع الصورة: " + up.error.message; return; }
          await S.sb.from("items").update({ image_url: S.sb.storage.from("item-images").getPublicUrl(path).data.publicUrl + "?v=" + Date.now() }).eq("id", r.data.id);
        }
        if (M.catKind) { await S.sb.from(M.join).delete().eq(M.fk, r.data.id); const ids = [...document.querySelectorAll("#mForm [data-cat]:checked")].map(x => x.dataset.cat); if (ids.length) await S.sb.from(M.join).insert(ids.map(c => ({ [M.fk]: r.data.id, category_id: c }))); }
        mastersPage(id);
      };
    };
    const add = $("#mAdd"); if (add) add.onclick = () => open(null);
    document.querySelectorAll("[data-me]").forEach(b => (b.onclick = () => open(data.find(x => x.id === b.dataset.me))));
    renderNav();
  }


  /* ───── أداة الاختيار بالبحث (قائمة منسدلة ديناميكية) ───── */
  function bindPicker(input, table, filter, fmt, onPick) {
    input.setAttribute("autocomplete", "off");
    const box = document.createElement("div"); box.className = "pk-list"; box.style.display = "none"; document.body.appendChild(box);
    let items = [], t, seq = 0;
    const place = () => { const r = input.getBoundingClientRect(); box.style.top = r.bottom + window.scrollY + 2 + "px"; box.style.left = r.left + window.scrollX + "px"; box.style.minWidth = Math.max(r.width, 260) + "px"; };
    const hide = () => { box.style.display = "none"; };
    const run = async () => {
      const q = input.value.trim().replace(/[%,()]/g, " "), my = ++seq;
      let r = S.sb.from(table).select("*").eq("company_id", S.company.id); Object.entries(filter || {}).forEach(([k, v]) => (r = Array.isArray(v) ? r.in(k, v) : r.eq(k, v)));
      if (q) r = r.or(`code.ilike.%${q}%,name.ilike.%${q}%`);
      const { data } = await r.order("code").limit(30); if (my !== seq) return;
      items = data || []; if (!box.isConnected) document.body.appendChild(box); place();
      box.innerHTML = items.length ? items.map((x, i) => `<div class="pk-i" data-i="${i}">${x.image_url ? `<img src="${esc(x.image_url)}" style="height:28px;width:28px;object-fit:cover;border-radius:5px;vertical-align:middle;margin-inline-end:8px">` : ""}${esc(fmt(x))}</div>`).join("") : `<div class="pk-e">لا توجد نتائج</div>`;
      box.style.display = "block";
    };
    box.addEventListener("mousedown", e => { const d = e.target.closest(".pk-i"); if (!d) return; e.preventDefault(); const x = items[Number(d.dataset.i)]; input.value = fmt(x); onPick(x); hide(); });
    input.addEventListener("focus", () => { input.select(); run(); });
    input.addEventListener("input", () => { clearTimeout(t); t = setTimeout(run, 200); });
    input.addEventListener("blur", () => { setTimeout(() => { hide(); if (!input.value.trim()) onPick(null); box.remove(); }, 150); });
  }
  const lbl = x => (x ? `${x.code} — ${x.name}` : "");

  /* ───── ربط الحسابات ───── */
  const MAPK = [["inventory", "حساب المخزون"], ["sales", "حساب المبيعات (إيراد)"], ["cogs", "تكلفة البضاعة المباعة"], ["receivable", "العملاء (مدينون)"], ["payable", "الموردون (دائنون)"], ["cash", "الخزينة / النقدية"], ["cheques_recv", "أوراق القبض (شيكات تحت التحصيل)"], ["cheques_pay", "أوراق الدفع (شيكات صادرة)"], ["fees", "رسوم شركات الشحن والدفع (مصروف)"]];
  async function accMapPage() {
    setCrumb("الإعدادات", "ربط الحسابات");
    if (DEMO) { $("#view").innerHTML = `<h2>ربط الحسابات</h2><div class="soon">وضع المعاينة.</div>`; return renderNav(); }
    const cur = (await S.sb.from("account_map").select("key,account:accounts(id,code,name)").eq("company_id", S.company.id)).data || [];
    const m = {}; cur.forEach(r => (m[r.key] = r.account));
    $("#view").innerHTML = `<h2>ربط الحسابات</h2><p class="sub">الحسابات التي تُولَّد عليها القيود التلقائية عند ترحيل الفواتير. اكتب كود أو اسم الحساب واختره من القائمة.</p>
      <div class="card" style="max-width:640px;display:flex;flex-direction:column;gap:12px">${MAPK.map(k => `<label>${k[1]}<input data-k="${k[0]}" value="${esc(lbl(m[k[0]]))}" placeholder="ابحث بالكود أو الاسم…"></label>`).join("")}
      <div><button class="btn primary" id="amSave" ${S.isAdmin || S.role === "owner" ? "" : "disabled"}>حفظ</button> <span id="amMsg" class="sub" style="margin:0 8px"></span></div></div>`;
    const sel = {}; document.querySelectorAll("#view input[data-k]").forEach(inp => { sel[inp.dataset.k] = m[inp.dataset.k]?.id || null; bindPicker(inp, "accounts", { is_postable: true }, lbl, x => (sel[inp.dataset.k] = x ? x.id : null)); });
    $("#amSave").onclick = async () => {
      const rows = Object.entries(sel).filter(([, v]) => v).map(([key, account_id]) => ({ company_id: S.company.id, key, account_id }));
      const { error } = await S.sb.from("account_map").upsert(rows, { onConflict: "company_id,key" });
      $("#amMsg").textContent = error ? error.message : "تم الحفظ ✓";
    };
    renderNav();
  }

  /* ───── المستندات: فواتير الشراء والبيع ───── */
  const DT = { "buy-recv": { type: "goods_receipt", t: "أوامر التوريد المخزني", g: "المشتريات والتوريد", one: "أمر توريد مخزني", party: "supplier", partyL: "المورد", price: "cost_price", inv: "buy-inv", invL: "فاتورة شراء", goods: true },
               "sales-issue": { type: "goods_issue", t: "أوامر الصرف المخزني", g: "المبيعات", one: "أمر صرف مخزني", party: "customer", partyL: "العميل", price: "sale_price", inv: "sales-inv", invL: "فاتورة بيع", goods: true },
               "sales-ret": { type: "sales_return", t: "مرتجعات المبيعات", g: "المبيعات", one: "مرتجع مبيعات", party: "customer", partyL: "العميل", price: "sale_price", noch: true },
               "buy-ret": { type: "purchase_return", t: "مرتجعات المشتريات", g: "المشتريات والتوريد", one: "مرتجع مشتريات", party: "supplier", partyL: "المورد", price: "cost_price", noch: true },
               "buy-inv": { type: "purchase_invoice", t: "فواتير الشراء", g: "المشتريات والتوريد", one: "فاتورة شراء", party: "supplier", partyL: "المورد", price: "cost_price", src: "goods_receipt", srcL: "أمر توريد" },
               "sales-inv": { type: "sales_invoice", t: "فواتير البيع", g: "المبيعات", one: "فاتورة بيع", party: "customer", partyL: "العميل", price: "sale_price", src: "goods_issue", srcL: "أمر صرف" } };
  const ST = { draft: "مسجل (مسودة)", reviewed: "تمت المراجعة", approved: "معتمد", posted: "مرحّل" };
  const dS = {};
  const num = v => Number(v || 0), money = v => num(v).toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  async function docsPage(id, openId) {
    const D = DT[id], st = (dS[id] = dS[id] || { page: 0, q: "", status: "" });
    if (openId !== undefined) return docForm(id, openId);
    setCrumb(D.g, D.t);
    if (DEMO) { $("#view").innerHTML = `<h2>${D.t}</h2><div class="soon">وضع المعاينة.</div>`; return renderNav(); }
    const PS = 30;
    let q = S.sb.from("documents").select("*, party:parties!documents_party_id_fkey(code,name)", { count: "exact" }).eq("company_id", S.company.id).eq("doc_type", D.type);
    if (st.status) q = q.eq("status", st.status);
    if (st.q) q = q.ilike("number", `%${st.q.replace(/[%,()]/g, " ")}%`);
    const { data, count, error } = await q.order("number", { ascending: false }).range(st.page * PS, st.page * PS + PS - 1);
    if (error) { $("#view").innerHTML = `<h2>${D.t}</h2><div class="soon">${esc(error.message)}</div>`; return renderNav(); }
    const pages = Math.max(1, Math.ceil((count || 0) / PS));
    let srcOpts = [];
    if (D.src) {
      const used = ((await S.sb.from("documents").select("source_id").eq("company_id", S.company.id).not("source_id", "is", null)).data || []).map(r => r.source_id);
      srcOpts = ((await S.sb.from("documents").select("id,number,total,party:parties!documents_party_id_fkey(name)").eq("company_id", S.company.id).eq("doc_type", D.src).eq("status", "posted").order("number", { ascending: false }).limit(100)).data || []).filter(o => !used.includes(o.id));
    }
    $("#view").innerHTML = `<h2>${D.t}</h2><p class="sub">${D.g} · ${(count || 0).toLocaleString(LOC)} مستند</p>
      <div class="tabs"><input id="dQ" placeholder="رقم المستند…" value="${esc(st.q)}" style="max-width:200px">
        <select id="dSt" class="sel" style="max-width:180px"><option value="">كل الحالات</option>${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${st.status === k ? "selected" : ""}>${v}</option>`).join("")}</select>
        ${can(id, "create") ? `<button class="btn primary sm" id="dNew">+ ${D.one} جديدة</button>` : ""}
        ${D.src && can(id, "create") ? `<select id="dSrc" class="sel" style="max-width:260px"><option value="">استدعاء من ${D.srcL} مُرحَّل…</option>${srcOpts.map(o => `<option value="${o.id}">${esc(o.number)} — ${esc(o.party ? o.party.name : "")} — ${money(o.total)}</option>`).join("")}</select>` : ""}</div>
      <div class="card" style="padding:6px 14px;overflow:auto">${data.length ? `<table><thead><tr><th>الرقم</th><th>التاريخ</th><th>${D.partyL}</th><th>الإجمالي</th><th>الحالة</th><th></th></tr></thead><tbody>${data.map(r => `<tr><td dir="ltr" style="text-align:right">${esc(r.number)}</td><td>${esc(r.doc_date)}</td><td>${esc(r.party ? lbl(r.party) : "")}</td><td>${money(r.total)}</td><td><span class="tag ${r.status === "posted" ? "approved" : r.status === "draft" ? "pending" : ""}">${ST[r.status]}</span></td><td><button class="btn sm" data-open="${r.id}">فتح</button></td></tr>`).join("")}</tbody></table>` : `<div class="soon" style="margin:14px 0">لا توجد مستندات.</div>`}</div>
      <div class="row-actions" style="margin-top:10px"><button class="btn sm" id="dPrev" ${st.page ? "" : "disabled"}>السابق</button><span class="sub" style="margin:0 8px">صفحة ${st.page + 1} من ${pages}</span><button class="btn sm" id="dNext" ${st.page + 1 >= pages ? "disabled" : ""}>التالي</button></div>`;
    $("#dQ").onchange = e => { st.q = e.target.value.trim(); st.page = 0; docsPage(id); };
    $("#dSt").onchange = e => { st.status = e.target.value; st.page = 0; docsPage(id); };
    $("#dPrev").onclick = () => { st.page--; docsPage(id); }; $("#dNext").onclick = () => { st.page++; docsPage(id); };
    const nw = $("#dNew"); if (nw) nw.onclick = () => docForm(id, null);
    const ds = $("#dSrc"); if (ds) ds.onchange = async () => { if (!ds.value) return; const { data, error } = await S.sb.rpc("doc_from_source", { p_src: ds.value }); if (error) { alert(error.message); return; } docForm(id, data); };
    document.querySelectorAll("[data-open]").forEach(b => (b.onclick = () => docForm(id, b.dataset.open)));
    renderNav();
  }
  async function docForm(id, docId, copyFrom) {
    const D = DT[id]; setCrumb(D.g, D.t);
    const lists = await Promise.all(["warehouses", "branches", "cost_centers"].map(t => S.sb.from(t).select("id,name").eq("company_id", S.company.id).eq("is_active", true).order("name").then(r => r.data || [])));
    const [whs, brs, ccs] = lists;
    let cur = { id: null, number: "(جديد)", status: "draft", doc_date: new Date().toISOString().slice(0, 10), party: null, collector: null, tracking_no: "", warehouse_id: whs[0]?.id || "", branch_id: "", cost_center_id: "", notes: "", discount: 0, lines: [], charges: [] };
    if (docId) {
      const { data: d } = await S.sb.from("documents").select("*, party:parties!documents_party_id_fkey(id,code,name), collector:parties!documents_collector_id_fkey(id,code,name)").eq("id", docId).single();
      const ls = (await S.sb.from("document_lines").select("*, item:items(id,code,name)").eq("document_id", docId).order("line_no")).data || [];
      const cs = (await S.sb.from("document_charges").select("*, account:accounts(id,code,name)").eq("document_id", docId)).data || [];
      cur = { ...d, party: d.party, collector: d.collector, tracking_no: d.tracking_no || "", branch_id: d.branch_id || "", cost_center_id: d.cost_center_id || "", warehouse_id: d.warehouse_id || "", discount: num(d.discount),
        lines: ls.map(l => ({ item: l.item, location: l.location || "", description: l.description || "", qty: num(l.qty), unit_price: num(l.unit_price), discount: num(l.discount) })),
        charges: cs.map(c => ({ kind: c.kind, account: c.account, description: c.description || "", amount: num(c.amount) })) };
    }
    const mem = {}; ((await S.sb.from("company_members").select("user_id,full_name,role").eq("company_id", S.company.id)).data || []).forEach(m => (mem[m.user_id] = m.full_name || m.role));
    const who = u => (u ? mem[u] || "مستخدم" : "");
    let locMap = {};
    if (D.type === "goods_issue" && cur.warehouse_id) ((await S.sb.from("item_locations").select("item_id,location").eq("company_id", S.company.id).eq("warehouse_id", cur.warehouse_id)).data || []).forEach(x => (locMap[x.item_id] = x.location));
    let link = null;
    if (cur.id && D.goods && cur.status === "posted") { const r = (await S.sb.from("documents").select("id,number").eq("source_id", cur.id).limit(1)).data || []; link = { inv: r[0] || null }; }
    if (cur.id && D.src && cur.source_id) { const r = (await S.sb.from("documents").select("number").eq("id", cur.source_id).single()).data; link = { src: r ? r.number : "" }; }
    const lock = !!cur.source_id;
    const ro = cur.status !== "draft", total = () => cur.lines.reduce((t, l) => t + num(l.qty) * num(l.unit_price) - num(l.discount), 0);
    const draw = () => {
      const sub = total(), chg = cur.charges.reduce((t, c) => t + num(c.amount), 0), dis = ro ? 0 : 0;
      $("#view").innerHTML = `<div class="noprint tabs" style="gap:6px"><button class="btn sm" id="dList">‹ القائمة</button>
          <button class="btn sm" data-nav="first" ${cur.id ? "" : "disabled"} title="الأول">⏮</button><button class="btn sm" data-nav="prev" ${cur.id ? "" : "disabled"}>◀ السابق</button><button class="btn sm" data-nav="next" ${cur.id ? "" : "disabled"}>التالي ▶</button><button class="btn sm" data-nav="last" ${cur.id ? "" : "disabled"} title="الأخير">⏭</button>
          ${cur.id && can(id, "create") ? `<button class="btn sm" id="dDup">نسخة مماثلة</button>` : ""}<button class="btn sm" id="dPrint">طباعة / PDF</button></div>
        <h2>${D.one} <span dir="ltr">${esc(cur.number)}</span> <span class="tag ${cur.status === "posted" ? "approved" : cur.status === "draft" ? "pending" : ""}">${ST[cur.status]}</span></h2>
        <div class="stepper noprint">${[["draft", "تسجيل"], ["reviewed", "مراجعة"], ["approved", "اعتماد"], ["posted", "ترحيل"]].map((x, n, a) => { const cs = a.findIndex(y => y[0] === cur.status); return `<span class="stp ${n < cs ? "done" : n === cs ? "cur" : ""}"><i>${n < cs ? "✓" : n + 1}</i>${x[1]}</span>`; }).join("")}</div>
        ${cur.id ? `<div class="card noprint" style="margin-bottom:12px;display:flex;flex-wrap:wrap;gap:6px 22px;font-size:13px">${[["سُجّل", cur.created_at, cur.created_by], ["روجع", cur.reviewed_at, cur.reviewed_by], ["اعتُمد", cur.approved_at, cur.approved_by], ["رُحّل", cur.posted_at, cur.posted_by], ...(D.type === "goods_issue" ? [["التقاط", cur.pick_at, cur.pick_by], ["تجهيز", cur.pack_at, cur.pack_by], ["تسليم للعميل", cur.deliver_at, cur.deliver_by]] : [])].map(x => `<span><b>${x[0]}:</b> ${x[1] ? new Date(x[1]).toLocaleString(LOC) + (x[2] ? " — " + esc(who(x[2])) : "") : "<i style='color:#999'>لم يتم</i>"}</span>`).join("")}</div>` : ""}
        ${link && link.src ? `<p class="sub">مرتبطة بـ ${D.srcL} <b dir="ltr">${esc(link.src)}</b> — الكميات مثبتة من الأمر المخزني.</p>` : ""}
        ${link && link.inv ? `<p class="sub">تم عمل ${D.invL} <b dir="ltr">${esc(link.inv.number)}</b> من هذا الأمر.</p>` : ""}
        <div class="card" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-bottom:12px">
          <label>التاريخ<input id="fDate" type="date" value="${esc(cur.doc_date)}" ${ro ? "disabled" : ""}></label>
          <label>${D.partyL}<input id="fParty" value="${esc(cur.party ? lbl(cur.party) : "")}" placeholder="ابحث بالكود أو الاسم…" ${ro ? "disabled" : ""}></label>
          ${D.type === "sales_invoice" || D.type === "goods_issue" ? `<label>شركة الشحن / التحصيل<input id="fCol" value="${esc(cur.collector ? lbl(cur.collector) : "")}" placeholder="اختياري: شحن أو دفع…" ${ro ? "disabled" : ""}></label><label>رقم التتبع / العملية<input id="fTrk" value="${esc(cur.tracking_no || "")}" ${ro ? "disabled" : ""}></label>` : ""}
          <label>المخزن<select id="fWh" class="sel" ${ro ? "disabled" : ""}>${whs.map(w => `<option value="${w.id}" ${cur.warehouse_id === w.id ? "selected" : ""}>${esc(w.name)}</option>`).join("")}</select></label>
          <label>الفرع<select id="fBr" class="sel" ${ro ? "disabled" : ""}><option value="">—</option>${brs.map(w => `<option value="${w.id}" ${cur.branch_id === w.id ? "selected" : ""}>${esc(w.name)}</option>`).join("")}</select></label>
          <label>مركز التكلفة<select id="fCc" class="sel" ${ro ? "disabled" : ""}><option value="">—</option>${ccs.map(w => `<option value="${w.id}" ${cur.cost_center_id === w.id ? "selected" : ""}>${esc(w.name)}</option>`).join("")}</select></label>
          <label style="grid-column:1/-1">ملاحظات<input id="fNotes" value="${esc(cur.notes || "")}" ${ro ? "disabled" : ""}></label></div>
        <div class="card" style="padding:6px 14px;overflow:auto;margin-bottom:12px"><table><thead><tr><th style="min-width:260px">الصنف</th><th>الوصف</th>${D.type === "goods_receipt" || D.type === "goods_issue" ? "<th>مكان التسكين</th>" : ""}<th>الكمية</th><th>السعر</th><th>خصم</th><th>الإجمالي</th><th></th></tr></thead><tbody>
          ${cur.lines.map((l, i) => `<tr><td><input data-l="${i}" data-k="item" value="${esc(l.item ? lbl(l.item) : "")}" placeholder="ابحث بالكود أو الاسم…" ${ro || lock ? "disabled" : ""}></td>
            <td><input data-l="${i}" data-k="description" value="${esc(l.description)}" ${ro ? "disabled" : ""}></td>
            ${D.type === "goods_receipt" ? `<td><input data-l="${i}" data-k="location" value="${esc(l.location || "")}" placeholder="مثال: ممر 2 / رف 3" style="width:130px" ${ro ? "disabled" : ""}></td>` : D.type === "goods_issue" ? `<td>${esc((l.item && locMap[l.item.id]) || "—")}</td>` : ""}
            <td><input data-l="${i}" data-k="qty" type="number" step="0.001" value="${l.qty}" style="width:90px" ${ro || lock ? "disabled" : ""}></td>
            <td><input data-l="${i}" data-k="unit_price" type="number" step="0.01" value="${l.unit_price}" style="width:110px" ${ro ? "disabled" : ""}></td>
            <td><input data-l="${i}" data-k="discount" type="number" step="0.01" value="${l.discount}" style="width:90px" ${ro ? "disabled" : ""}></td>
            <td id="lt${i}">${money(num(l.qty) * num(l.unit_price) - num(l.discount))}</td><td>${ro || lock ? "" : `<button class="btn sm bad" data-dl="${i}">حذف</button>`}</td></tr>`).join("")}</tbody></table>
          ${ro || lock ? "" : `<button class="btn sm" id="addLine" style="margin:8px 0">+ بند</button>`}</div>
        ${D.goods || D.noch ? "" : `        <div class="card" style="padding:6px 14px;overflow:auto;margin-bottom:12px"><b>مصروفات / إيرادات على الفاتورة</b><div class="sub" style="margin:2px 0 6px">المبلغ بالموجب يزيد إجمالي الفاتورة (مثل مصاريف شحن)، وبالسالب يخصم منه.</div>
          <table><tbody>${cur.charges.map((c, i) => `<tr><td><select data-c="${i}" data-k="kind" class="sel" ${ro ? "disabled" : ""}><option value="expense" ${c.kind === "expense" ? "selected" : ""}>مصروف</option><option value="income" ${c.kind === "income" ? "selected" : ""}>إيراد</option></select></td>
            <td style="min-width:240px"><input data-c="${i}" data-k="account" value="${esc(c.account ? lbl(c.account) : "")}" placeholder="الحساب…" ${ro ? "disabled" : ""}></td>
            <td><input data-c="${i}" data-k="description" value="${esc(c.description)}" placeholder="البيان" ${ro ? "disabled" : ""}></td>
            <td><input data-c="${i}" data-k="amount" type="number" step="0.01" value="${c.amount}" style="width:110px" ${ro ? "disabled" : ""}></td><td>${ro ? "" : `<button class="btn sm bad" data-dc="${i}">حذف</button>`}</td></tr>`).join("")}</tbody></table>
          ${ro ? "" : `<button class="btn sm" id="addChg" style="margin:8px 0">+ مصروف / إيراد</button>`}</div>`}
        <div class="card" style="max-width:360px;margin-inline-start:0"><div class="row-actions" style="justify-content:space-between"><span>المجموع</span><b id="tSub">${money(sub)}</b></div>
          <div class="row-actions" style="justify-content:space-between"><span>الخصم</span><input id="fDisc" type="number" step="0.01" value="${cur.discount}" style="width:120px" ${ro ? "disabled" : ""}></div>
          <div class="row-actions" style="justify-content:space-between"><span>المصروفات/الإيرادات</span><b id="tChg">${money(chg)}</b></div>
          <div class="row-actions" style="justify-content:space-between;border-top:1px solid var(--line);margin-top:6px;padding-top:6px"><span>الإجمالي</span><b id="tTot">${money(sub - num(cur.discount) + chg)}</b></div></div>
        <div class="noprint row-actions" style="margin-top:14px;gap:8px">
          ${stageBar()}
          <div style="flex-basis:100%;height:0"></div>
          ${(cur.status === "reviewed" || cur.status === "approved") && can(id, "review") ? `<button class="btn bad" data-go="draft">إرجاع لمسودة</button>` : ""}
          ${cur.id && D.type === "goods_issue" && cur.status === "posted" && can("wh", "edit") ? (!cur.pick_at ? `<button class="btn" data-st="pick">بدء الالتقاط</button>` : !cur.pack_at ? `<button class="btn" data-st="pack">تم التجهيز</button>` : !cur.deliver_at ? `<button class="btn primary" data-st="deliver">تم التسليم للعميل</button>` : "") : ""}
          ${link && D.goods && !link.inv && can(D.inv, "create") ? `<button class="btn primary" id="mkInv">إنشاء ${D.invL} من هذا الأمر</button>` : ""}
          <span id="dMsg" class="sub" style="margin:0 8px"></span></div>`;
      bind();
    };
    const stageBar = () => {
      const ST = ["draft", "reviewed", "approved", "posted"], cs = cur.id ? ST.indexOf(cur.status) : -1;
      const meta = [[cur.created_at, cur.created_by], [cur.reviewed_at, cur.reviewed_by], [cur.approved_at, cur.approved_by], [cur.posted_at, cur.posted_by]];
      const need = [cur.id ? "edit" : "create", "review", "approve", "post"], names = ["التسجيل", "المراجعة", "الاعتماد", "الترحيل"], verbs = ["حفظ", "مراجعة", "اعتماد", "ترحيل"];
      return `<div class="stages">${ST.map((st, i) => {
        const done = i <= cs && (i > 0 || cur.id) , ok = can(id, need[i]);
        const ready = i === 0 ? (!ro && ok) : (cs === i - 1 && cur.id && ok);
        const who_ = meta[i][0] && done ? `<div class="by">${esc(who(meta[i][1]) || "")}<small>${new Date(meta[i][0]).toLocaleString(LOC)}</small></div>` : "";
        let note = "", btn;
        if (i === 0) btn = `<button class="btn ${ready ? "primary" : ""}" id="dSave" ${ready ? "" : "disabled"}>${cur.id ? "حفظ التعديل" : "حفظ وتسجيل"}</button>`;
        else btn = `<button class="btn ${ready ? "primary" : ""}" ${ready ? `data-go="${st}"` : "disabled"}>${verbs[i]}</button>`;
        if (!done && !ok) note = S.perms && (S.perms[id] || S.perms["*"] || {})[need[i]] && !stageOk(id, need[i]) ? "المسئول: " + esc(stageWho(id, need[i])) : "لا تملك صلاحية هذه المرحلة"; else if (!done && !ready) note = "بانتظار المرحلة السابقة";
        if (i === 0 && done && !ready) note = ro ? "" : "لا تملك صلاحية التعديل";
        return `<div class="stage ${done ? "done" : ""} ${ready ? "ready" : ""} ${!done && !ok ? "locked" : ""}"><div class="sh"><i>${done ? "✓" : i + 1}</i>${names[i]}</div>${who_}${note ? `<div class="nt">${note}</div>` : ""}${btn}</div>`;
      }).join("")}</div>`;
    };
    const recalc = () => {
      const sub = total(), chg = cur.charges.reduce((t, c) => t + num(c.amount), 0);
      cur.lines.forEach((l, i) => { const e = $("#lt" + i); if (e) e.textContent = money(num(l.qty) * num(l.unit_price) - num(l.discount)); });
      $("#tSub").textContent = money(sub); $("#tChg").textContent = money(chg); $("#tTot").textContent = money(sub - num(cur.discount) + chg);
    };
    const bind = () => {
      $("#dList").onclick = () => docsPage(id);
      $("#dPrint").onclick = () => { hdr(); const nmOf = (L, v) => (L.find(x => x.id === v) || {}).name || ""; epkPrint(id, D.one, docPrintBody(D, cur, { wh: nmOf(whs, cur.warehouse_id), br: nmOf(brs, cur.branch_id), cc: nmOf(ccs, cur.cost_center_id), who, loc: locMap, link: link && link.src ? D.srcL + " " + link.src : link && link.inv ? D.invL + " " + link.inv.number : "" }), { sig: (EPK_DOCS.find(x => x.k === id) || {}).sig }); };
      const hdr = () => { cur.doc_date = $("#fDate").value; cur.warehouse_id = $("#fWh").value; cur.branch_id = $("#fBr").value; cur.cost_center_id = $("#fCc").value; cur.notes = $("#fNotes").value; if ($("#fTrk")) cur.tracking_no = $("#fTrk").value; };
      if (!ro) {
        bindPicker($("#fParty"), "parties", { kind: D.party }, lbl, x => (cur.party = x));
        if ($("#fCol")) bindPicker($("#fCol"), "parties", { kind: ["shipper", "gateway"] }, lbl, x => (cur.collector = x));
        $("#fDisc").oninput = e => { cur.discount = num(e.target.value); recalc(); };
        document.querySelectorAll("[data-l]").forEach(el => {
          const i = Number(el.dataset.l), k = el.dataset.k;
          if (k === "item") bindPicker(el, "items", null, lbl, x => { cur.lines[i].item = x; if (x) { cur.lines[i].unit_price = num(x[D.price]); const pe = document.querySelector(`[data-l="${i}"][data-k="unit_price"]`); pe.value = cur.lines[i].unit_price; recalc(); } });
          else el.oninput = () => { cur.lines[i][k] = k === "description" || k === "location" ? el.value : num(el.value); recalc(); };
        });
        document.querySelectorAll("[data-c]").forEach(el => {
          const i = Number(el.dataset.c), k = el.dataset.k;
          if (k === "account") bindPicker(el, "accounts", { is_postable: true }, lbl, x => (cur.charges[i].account = x));
          else el.oninput = () => { cur.charges[i][k] = k === "amount" ? num(el.value) : el.value; recalc(); };
        });
        document.querySelectorAll("[data-dl]").forEach(b => (b.onclick = () => { hdr(); cur.lines.splice(Number(b.dataset.dl), 1); draw(); }));
        document.querySelectorAll("[data-dc]").forEach(b => (b.onclick = () => { hdr(); cur.charges.splice(Number(b.dataset.dc), 1); draw(); }));
        if ($("#addLine")) $("#addLine").onclick = () => { hdr(); cur.lines.push({ item: null, description: "", qty: 1, unit_price: 0, discount: 0 }); draw(); };
        if ($("#addChg")) $("#addChg").onclick = () => { hdr(); cur.charges.push({ kind: "expense", account: null, description: "", amount: 0 }); draw(); };
        const sv = $("#dSave"); if (sv) sv.onclick = async () => {
          hdr();
          if (!cur.lines.length || cur.lines.some(l => !l.item)) { toast("أضف بنداً واحداً على الأقل واختر الصنف لكل بند.", 1); return; }
          if (cur.charges.some(c => !c.account)) { toast("اختر الحساب لكل مصروف/إيراد.", 1); return; }
          const payload = { id: cur.id, company_id: S.company.id, doc_type: D.type, doc_date: cur.doc_date, party_id: cur.party?.id || null, warehouse_id: cur.warehouse_id || null, branch_id: cur.branch_id || null, cost_center_id: cur.cost_center_id || null, notes: cur.notes, discount: num(cur.discount), collector_id: cur.collector?.id || null, tracking_no: cur.tracking_no || null,
            lines: cur.lines.map(l => ({ item_id: l.item.id, description: l.description, qty: l.qty, unit_price: l.unit_price, discount: l.discount })), charges: cur.charges.map(c => ({ kind: c.kind, account_id: c.account.id, description: c.description, amount: c.amount })) };
          sv.disabled = true; const { data, error } = await S.sb.rpc("doc_save", { p: payload });
          if (error) { toast("لم يتم الحفظ: " + error.message, 1); sv.disabled = false; return; }
          if (D.type === "goods_receipt") { const o = {}; cur.lines.forEach((l, i) => (o[i + 1] = l.location || "")); await S.sb.rpc("doc_set_locations", { p_doc: data, p_locs: o }); }
          docForm(id, data); toast("تم الحفظ ✓ — الخطوة التالية: اضغط «مراجعة» ثم «اعتماد» ثم «ترحيل»");
        };
      }
      document.querySelectorAll("[data-go]").forEach(b => (b.onclick = async () => {
        const to = b.dataset.go; if (to === "posted" && !confirm("الترحيل يولّد القيد وحركة المخزون ولا يمكن تعديله بعدها. متابعة؟")) return;
        b.disabled = true; const { error } = await S.sb.rpc("doc_transition", { p_doc: cur.id, p_to: to });
        if (error) { toast("تعذّر التنفيذ: " + error.message, 1); b.disabled = false; return; } docForm(id, cur.id);
        const nx = { reviewed: "تمت المراجعة ✓ — الخطوة التالية: «اعتماد»", approved: "تم الاعتماد ✓ — الخطوة التالية: «ترحيل»", posted: "تم الترحيل ✓ — اتولّد القيد وحركة المخزون", draft: "رجع المستند مسودة" }[to]; toast(nx);
      }));
      document.querySelectorAll("[data-st]").forEach(b => (b.onclick = async () => { b.disabled = true; const { error } = await S.sb.rpc("doc_stage", { p_doc: cur.id, p_stage: b.dataset.st }); if (error) { $("#dMsg").textContent = error.message; b.disabled = false; return; } docForm(id, cur.id); }));
      const mk = $("#mkInv"); if (mk) mk.onclick = async () => { mk.disabled = true; const { data, error } = await S.sb.rpc("doc_from_source", { p_src: cur.id }); if (error) { $("#dMsg").textContent = error.message; mk.disabled = false; return; } docForm(D.inv, data); };
      const dup = $("#dDup"); if (dup) dup.onclick = async () => { const { data, error } = await S.sb.rpc("doc_duplicate", { p_doc: cur.id }); if (error) { $("#dMsg").textContent = error.message; return; } docForm(id, data); };
      document.querySelectorAll("[data-nav]").forEach(b => (b.onclick = async () => {
        const k = b.dataset.nav; let q = S.sb.from("documents").select("id").eq("company_id", S.company.id).eq("doc_type", D.type);
        if (k === "prev") q = q.lt("number", cur.number).order("number", { ascending: false }); else if (k === "next") q = q.gt("number", cur.number).order("number", { ascending: true });
        else q = q.order("number", { ascending: k === "first" });
        const { data } = await q.limit(1); if (data && data[0]) docForm(id, data[0].id); else $("#dMsg").textContent = "لا يوجد مستند " + (k === "prev" || k === "last" ? "أقدم" : "أحدث");
      }));
    };
    draw(); renderNav();
  }


  /* ───── سندات القبض والصرف ───── */
  const CD = { receipt: { type: "cash_receipt", t: "سندات القبض", one: "سند قبض", party: ["customer", "shipper", "gateway"], partyL: "من (عميل / شركة شحن / شركة دفع)" }, payment: { type: "cash_payment", t: "سندات الصرف", one: "سند صرف", party: ["supplier", "shipper", "gateway"], partyL: "إلى (مورد / شركة شحن / شركة دفع)" } };
  const METH = { cash: "نقدي", cheque: "شيك", bank: "تحويل بنكي" };
  async function cashPage(id, openId) {
    const D = CD[id]; setCrumb("الحسابات العامة", D.t);
    if (DEMO) { $("#view").innerHTML = `<h2>${D.t}</h2><div class="soon">وضع المعاينة.</div>`; return renderNav(); }
    if (openId !== undefined) return cashForm(id, openId);
    const { data, error } = await S.sb.from("documents").select("*, party:parties!documents_party_id_fkey(code,name)").eq("company_id", S.company.id).eq("doc_type", D.type).order("number", { ascending: false }).limit(100);
    if (error) { $("#view").innerHTML = `<div class="soon">${esc(error.message)}</div>`; return renderNav(); }
    $("#view").innerHTML = `<h2>${D.t}</h2><p class="sub">آخر 100 سند</p><div class="tabs">${can(id, "create") ? `<button class="btn primary sm" id="cNew">+ ${D.one} جديد</button>` : ""}</div>
      <div class="card" style="padding:6px 14px;overflow:auto">${data.length ? `<table><thead><tr><th>الرقم</th><th>التاريخ</th><th>${D.partyL}</th><th>الطريقة</th><th>المبلغ</th><th>الحالة</th><th></th></tr></thead><tbody>${data.map(r => `<tr><td dir="ltr" style="text-align:right">${esc(r.number)}</td><td>${esc(r.doc_date)}</td><td>${esc(r.party ? lbl(r.party) : "")}</td><td>${METH[r.method] || ""}</td><td>${money(r.total)}</td><td><span class="tag ${r.status === "posted" ? "approved" : r.status === "draft" ? "pending" : ""}">${ST[r.status]}</span></td><td><button class="btn sm" data-o="${r.id}">فتح</button></td></tr>`).join("")}</tbody></table>` : `<div class="soon" style="margin:14px 0">لا توجد سندات.</div>`}</div>`;
    const n = $("#cNew"); if (n) n.onclick = () => cashForm(id, null);
    document.querySelectorAll("[data-o]").forEach(b => (b.onclick = () => cashForm(id, b.dataset.o)));
    renderNav();
  }
  async function cashForm(id, docId) {
    const D = CD[id]; setCrumb("الحسابات العامة", D.t);
    let cur = { id: null, number: "(جديد)", status: "draft", doc_date: new Date().toISOString().slice(0, 10), party: null, counter: null, total: "", fee_amount: 0, method: "cash", cheque_no: "", cheque_bank: "", cheque_due: "", notes: "" };
    if (docId) { const { data: d } = await S.sb.from("documents").select("*, party:parties!documents_party_id_fkey(id,code,name), counter:accounts!documents_counter_account_id_fkey(id,code,name)").eq("id", docId).single(); cur = { ...d, total: num(d.total), fee_amount: num(d.fee_amount), cheque_no: d.cheque_no || "", cheque_bank: d.cheque_bank || "", cheque_due: d.cheque_due || "", notes: d.notes || "" }; }
    const ro = cur.status !== "draft";
    $("#view").innerHTML = `<div class="noprint tabs"><button class="btn sm" id="cBack">‹ القائمة</button><button class="btn sm" id="cPrint">طباعة / PDF</button></div>
      <h2>${D.one} <span dir="ltr">${esc(cur.number)}</span> <span class="tag ${cur.status === "posted" ? "approved" : cur.status === "draft" ? "pending" : ""}">${ST[cur.status]}</span></h2>
      <div class="card" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;max-width:900px">
        <label>التاريخ<input id="cDate" type="date" value="${esc(cur.doc_date)}" ${ro ? "disabled" : ""}></label>
        <label>${D.partyL}<input id="cParty" value="${esc(cur.party ? lbl(cur.party) : "")}" placeholder="ابحث…" ${ro ? "disabled" : ""}></label>
        <label>المبلغ<input id="cAmt" type="number" step="0.01" value="${cur.total}" ${ro ? "disabled" : ""}></label>
        ${id === "receipt" ? `<label>رسوم تُخصم (عمولة الشحن/الدفع)<input id="cFee" type="number" step="0.01" value="${cur.fee_amount || 0}" ${ro ? "disabled" : ""}></label>` : ""}
        <label>الطريقة<select id="cMeth" class="sel" ${ro ? "disabled" : ""}>${Object.entries(METH).map(([k, v]) => `<option value="${k}" ${cur.method === k ? "selected" : ""}>${v}</option>`).join("")}</select></label>
        <div id="cChq" style="display:${cur.method === "cheque" ? "contents" : "none"}"><label>رقم الشيك<input id="cNo" value="${esc(cur.cheque_no)}" ${ro ? "disabled" : ""}></label><label>البنك<input id="cBank" value="${esc(cur.cheque_bank)}" ${ro ? "disabled" : ""}></label><label>تاريخ الاستحقاق<input id="cDue" type="date" value="${esc(cur.cheque_due)}" ${ro ? "disabled" : ""}></label></div>
        <label>حساب مقابل (اختياري — بدل العملاء/الموردين)<input id="cAcc" value="${esc(cur.counter ? lbl(cur.counter) : "")}" placeholder="مثلاً حساب إيراد/مصروف" ${ro ? "disabled" : ""}></label>
        <label style="grid-column:1/-1">ملاحظات<input id="cNotes" value="${esc(cur.notes)}" ${ro ? "disabled" : ""}></label></div>
      <div class="noprint row-actions" style="margin-top:14px;gap:8px">
        ${!ro && (cur.id ? can(id, "edit") : can(id, "create")) ? `<button class="btn primary" id="cSave">حفظ</button>` : ""}
        ${cur.id && cur.status === "draft" && can(id, "review") ? `<button class="btn" data-go="reviewed">مراجعة</button>` : ""}
        ${cur.status === "reviewed" && can(id, "approve") ? `<button class="btn" data-go="approved">اعتماد</button>` : ""}
        ${cur.status === "approved" && can(id, "post") ? `<button class="btn primary" data-go="posted">ترحيل</button>` : ""}
        ${(cur.status === "reviewed" || cur.status === "approved") && can(id, "review") ? `<button class="btn bad" data-go="draft">إرجاع لمسودة</button>` : ""}
        <span id="cMsg" class="sub" style="margin:0 8px"></span></div>`;
    $("#cBack").onclick = () => cashPage(id);
    $("#cPrint").onclick = () => { const v = s => { const e = $(s); return e ? e.value : ""; };
      const c = ro ? cur : { ...cur, doc_date: v("#cDate"), total: num(v("#cAmt")), fee_amount: num(v("#cFee")), method: v("#cMeth"), cheque_no: v("#cNo"), cheque_bank: v("#cBank"), cheque_due: v("#cDue"), notes: v("#cNotes") };
      epkPrint(id, D.one, cashPrintBody(id, D, c)); };
    if (!ro) {
      bindPicker($("#cParty"), "parties", { kind: D.party }, lbl, x => (cur.party = x));
      bindPicker($("#cAcc"), "accounts", { is_postable: true }, lbl, x => (cur.counter = x));
      $("#cMeth").onchange = e => { $("#cChq").style.display = e.target.value === "cheque" ? "contents" : "none"; };
    }
    const sv = $("#cSave"); if (sv) sv.onclick = async () => {
      const payload = { id: cur.id, company_id: S.company.id, doc_type: D.type, doc_date: $("#cDate").value, party_id: cur.party?.id || null, amount: num($("#cAmt").value), method: $("#cMeth").value,
        cheque_no: $("#cNo").value, cheque_bank: $("#cBank").value, cheque_due: $("#cDue").value || null, counter_account_id: cur.counter?.id || null, notes: $("#cNotes").value, fee_amount: $("#cFee") ? num($("#cFee").value) : 0 };
      if (!payload.party_id && !payload.counter_account_id) { $("#cMsg").textContent = "اختر " + D.partyL + " أو حساباً مقابلاً."; return; }
      sv.disabled = true; const { data, error } = await S.sb.rpc("cash_save", { p: payload });
      if (error) { $("#cMsg").textContent = error.message; sv.disabled = false; return; } cashForm(id, data);
    };
    document.querySelectorAll("[data-go]").forEach(b => (b.onclick = async () => {
      if (b.dataset.go === "posted" && !confirm("الترحيل يولّد القيد ولا يمكن تعديله بعدها. متابعة؟")) return;
      b.disabled = true; const { error } = await S.sb.rpc("doc_transition", { p_doc: cur.id, p_to: b.dataset.go });
      if (error) { $("#cMsg").textContent = error.message; b.disabled = false; return; } cashForm(id, cur.id);
    }));
    renderNav();
  }

  /* ───── حافظة الشيكات ───── */
  const CHS = { in_portfolio: "في الحافظة", collected: "تم التحصيل", bounced: "مرتد", issued: "صادر", paid: "تم الصرف", returned: "مرتجع" };
  async function chequesPage() {
    setCrumb("الحسابات العامة", "حافظة الشيكات");
    if (DEMO) { $("#view").innerHTML = `<h2>حافظة الشيكات</h2><div class="soon">وضع المعاينة.</div>`; return renderNav(); }
    const { data, error } = await S.sb.from("cheques").select("*, party:parties(code,name)").eq("company_id", S.company.id).order("due_date").limit(300);
    if (error) { $("#view").innerHTML = `<div class="soon">${esc(error.message)}</div>`; return renderNav(); }
    const tab = chequesPage.tab || "in", rows = data.filter(r => r.direction === tab), sum = rows.filter(r => r.status === "in_portfolio" || r.status === "issued").reduce((t, r) => t + num(r.amount), 0);
    $("#view").innerHTML = `<h2>حافظة الشيكات</h2><div class="tabs"><button class="btn sm ${tab === "in" ? "primary" : ""}" data-t="in">شيكات واردة (قبض)</button><button class="btn sm ${tab === "out" ? "primary" : ""}" data-t="out">شيكات صادرة (دفع)</button></div>
      <p class="sub">إجمالي المعلّق: <b>${money(sum)}</b></p>
      <div class="card" style="padding:6px 14px;overflow:auto">${rows.length ? `<table><thead><tr><th>رقم الشيك</th><th>البنك</th><th>الاستحقاق</th><th>الطرف</th><th>المبلغ</th><th>الحالة</th><th></th></tr></thead><tbody>${rows.map(r => `<tr><td dir="ltr" style="text-align:right">${esc(r.number || "")}</td><td>${esc(r.bank || "")}</td><td>${esc(r.due_date || "")}</td><td>${esc(r.party ? lbl(r.party) : "")}</td><td>${money(r.amount)}</td><td>${CHS[r.status]}</td>
        <td>${can("cheques", "post") ? (r.status === "in_portfolio" ? `<button class="btn sm" data-c="${r.id}" data-to="collected">تحصيل</button> <button class="btn sm bad" data-c="${r.id}" data-to="bounced">ارتداد</button>` : r.status === "issued" ? `<button class="btn sm" data-c="${r.id}" data-to="paid">صرف</button> <button class="btn sm bad" data-c="${r.id}" data-to="returned">إرجاع</button>` : "") : ""}</td></tr>`).join("")}</tbody></table>` : `<div class="soon" style="margin:14px 0">لا توجد شيكات.</div>`}</div><p class="sub" id="chMsg"></p>`;
    document.querySelectorAll("[data-t]").forEach(b => (b.onclick = () => { chequesPage.tab = b.dataset.t; chequesPage(); }));
    document.querySelectorAll("[data-c]").forEach(b => (b.onclick = async () => {
      b.disabled = true; const { error } = await S.sb.rpc("cheque_set_status", { p_id: b.dataset.c, p_to: b.dataset.to });
      if (error) { $("#chMsg").textContent = error.message; b.disabled = false; return; } chequesPage();
    }));
    renderNav();
  }

  /* ───── التقارير المالية: ميزان المراجعة / قائمة الدخل / الميزانية ───── */
  async function reportPage(id) {
    const T = { tb: "ميزان المراجعة", is: "قائمة الدخل", bs: "الميزانية العمومية" };
    setCrumb("التقارير", T[id]);
    if (DEMO) { $("#view").innerHTML = `<h2>${T[id]}</h2><div class="soon">وضع المعاينة.</div>`; return renderNav(); }
    const f = (reportPage.f = reportPage.f || { from: "", to: "" });
    $("#view").innerHTML = `<h2>${T[id]}</h2><div class="noprint tabs"><label>من <input id="rF" type="date" value="${f.from}" style="width:160px"></label><label>إلى <input id="rT" type="date" value="${f.to}" style="width:160px"></label><button class="btn sm" id="rGo">عرض</button><button class="btn sm" id="rXl">Excel</button><button class="btn sm" id="rPr">طباعة / PDF</button></div><div id="rOut" class="card" style="padding:10px 14px;overflow:auto">جارٍ التحميل…</div>`;
    const { data, error } = await S.sb.rpc("trial_balance", { p_company: S.company.id, p_from: f.from || null, p_to: f.to || null });
    if (error) { $("#rOut").textContent = error.message; return renderNav(); }
    const rows = data.map(r => ({ ...r, debit: num(r.debit), credit: num(r.credit) }));
    const bal = r => (r.type === "asset" || r.type === "expense" ? r.debit - r.credit : r.credit - r.debit);
    let html = "", exp = [];
    const tbl = (head, body, foot) => `<table><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${body}</tbody>${foot ? `<tfoot>${foot}</tfoot>` : ""}</table>`;
    const sec = (title, list, sign = 1) => { const t = list.reduce((a, r) => a + bal(r) * sign, 0); return { t, h: `<tr><td colspan="3"><b>${title}</b></td></tr>` + list.map(r => `<tr><td dir="ltr" style="text-align:right">${esc(r.code)}</td><td>${esc(r.name)}</td><td>${money(bal(r) * sign)}</td></tr>`).join("") + `<tr><td></td><td><b>إجمالي ${title}</b></td><td><b>${money(t)}</b></td></tr>` }; };
    if (id === "tb") {
      const td = rows.reduce((a, r) => a + r.debit, 0), tc = rows.reduce((a, r) => a + r.credit, 0);
      html = tbl(["الكود", "الحساب", "مدين", "دائن"], rows.map(r => `<tr><td dir="ltr" style="text-align:right">${esc(r.code)}</td><td>${esc(r.name)}</td><td>${money(r.debit)}</td><td>${money(r.credit)}</td></tr>`).join(""), `<tr><td></td><td><b>الإجمالي</b></td><td><b>${money(td)}</b></td><td><b>${money(tc)}</b></td></tr>`) + (Math.abs(td - tc) > 0.005 ? `<p class="sub" style="color:#c0392b">الميزان غير متوازن!</p>` : `<p class="sub">الميزان متوازن ✓</p>`);
      exp = [["الكود", "الحساب", "مدين", "دائن"], ...rows.map(r => [r.code, r.name, r.debit, r.credit])];
    } else if (id === "is") {
      const rv = sec("الإيرادات", rows.filter(r => r.type === "revenue")), ex = sec("المصروفات", rows.filter(r => r.type === "expense")), net = rv.t - ex.t;
      html = tbl(["الكود", "البند", "المبلغ"], rv.h + ex.h + `<tr><td></td><td><b>${net >= 0 ? "صافي الربح" : "صافي الخسارة"}</b></td><td><b>${money(net)}</b></td></tr>`);
      exp = [["الكود", "البند", "المبلغ"], ...rows.filter(r => r.type === "revenue" || r.type === "expense").map(r => [r.code, r.name, bal(r)]), ["", "صافي الربح", net]];
    } else {
      const net = rows.filter(r => r.type === "revenue").reduce((a, r) => a + bal(r), 0) - rows.filter(r => r.type === "expense").reduce((a, r) => a + bal(r), 0);
      const as = sec("الأصول", rows.filter(r => r.type === "asset")), li = sec("الخصوم", rows.filter(r => r.type === "liability")), eq = sec("حقوق الملكية", rows.filter(r => r.type === "equity"));
      const eqT = eq.t + net;
      html = tbl(["الكود", "البند", "المبلغ"], as.h + li.h + eq.h + `<tr><td></td><td>أرباح (خسائر) الفترة</td><td>${money(net)}</td></tr><tr><td></td><td><b>إجمالي حقوق الملكية</b></td><td><b>${money(eqT)}</b></td></tr><tr><td></td><td><b>إجمالي الخصوم وحقوق الملكية</b></td><td><b>${money(li.t + eqT)}</b></td></tr>`) + (Math.abs(as.t - li.t - eqT) > 0.005 ? `<p class="sub" style="color:#c0392b">الأصول لا تساوي الخصوم + حقوق الملكية (فرق ${money(as.t - li.t - eqT)}).</p>` : `<p class="sub">الميزانية متوازنة ✓</p>`);
      exp = [["الكود", "البند", "المبلغ"], ...rows.filter(r => ["asset", "liability", "equity"].includes(r.type)).map(r => [r.code, r.name, bal(r)])];
    }
    $("#rOut").innerHTML = rows.length ? html : `<div class="soon">لا توجد حركة مرحّلة بعد.</div>`;
    $("#rGo").onclick = () => { f.from = $("#rF").value; f.to = $("#rT").value; reportPage(id); };
    $("#rPr").onclick = () => epkPrint("fin", T[id], (f.from || f.to ? epkMeta([["الفترة", (f.from ? "من " + esc(f.from) + " " : "") + (f.to ? "إلى " + esc(f.to) : "")]]) : "") + $("#rOut").innerHTML);
    $("#rXl").onclick = () => { const csv = "\ufeff" + exp.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = T[id] + ".csv"; a.click(); };
    renderNav();
  }


  /* ───── القيود اليومية (يدوي/افتتاحي) ───── */
  async function journalPage(showForm) {
    setCrumb("المحاسبة", "القيود اليومية");
    if (DEMO) { $("#view").innerHTML = `<h2>القيود اليومية</h2><div class="soon">وضع المعاينة.</div>`; return renderNav(); }
    const { data, error } = await S.sb.from("journal_entries").select("id,number,entry_date,description,document_id,lines:journal_lines(debit,credit,account:accounts(code,name))").eq("company_id", S.company.id).order("number", { ascending: false }).limit(100);
    if (error) { $("#view").innerHTML = `<div class="soon">${esc(error.message)}</div>`; return renderNav(); }
    $("#view").innerHTML = `<h2>القيود اليومية</h2><p class="sub">آخر 100 قيد. القيود التلقائية تنشأ من ترحيل المستندات، واليدوي مخصص للقيد الافتتاحي والتسويات.</p>
      <div class="tabs">${can("journal", "post") ? `<button class="btn primary sm" id="jNew">+ قيد يدوي / افتتاحي</button>` : ""}</div><div id="jForm"></div>
      <div class="card" style="padding:6px 14px;overflow:auto">${data.length ? data.map((e, ei) => `<details style="border-bottom:1px solid var(--line);padding:6px 0"><summary><b dir="ltr">#${e.number}</b> — ${esc(e.entry_date)} — ${esc(e.description || "")} <span class="tag">${e.document_id ? "تلقائي" : "يدوي"}</span> — ${money(e.lines.reduce((t, l) => t + num(l.debit), 0))}</summary>
        <table><thead><tr><th>الحساب</th><th>مدين</th><th>دائن</th></tr></thead><tbody>${e.lines.map(l => `<tr><td>${esc(l.account ? lbl(l.account) : "")}</td><td>${money(l.debit)}</td><td>${money(l.credit)}</td></tr>`).join("")}</tbody></table><div class="noprint" style="margin:6px 0"><button class="btn sm" data-jp="${ei}">طباعة القيد</button></div></details>`).join("") : `<div class="soon" style="margin:14px 0">لا توجد قيود.</div>`}</div>`;
    document.querySelectorAll("[data-jp]").forEach(b => (b.onclick = () => epkPrint("journal", "قيد يومية", journalPrintBody(data[Number(b.dataset.jp)]))));
    const nb = $("#jNew"); if (nb) nb.onclick = () => {
      const L = [{ acc: null, debit: 0, credit: 0 }, { acc: null, debit: 0, credit: 0 }];
      const draw = () => {
        $("#jForm").innerHTML = `<div class="card" style="margin-bottom:14px"><b>قيد جديد</b><div style="display:flex;gap:12px;margin:8px 0"><label>التاريخ<input id="jD" type="date" value="${new Date().toISOString().slice(0, 10)}"></label><label style="flex:1">البيان<input id="jT" placeholder="مثال: قيد افتتاحي"></label></div>
          <table><thead><tr><th style="min-width:260px">الحساب</th><th>مدين</th><th>دائن</th><th></th></tr></thead><tbody>${L.map((l, i) => `<tr><td><input data-a="${i}" value="${esc(l.acc ? lbl(l.acc) : "")}" placeholder="ابحث…"></td><td><input data-d="${i}" type="number" step="0.01" value="${l.debit}" style="width:120px"></td><td><input data-c="${i}" type="number" step="0.01" value="${l.credit}" style="width:120px"></td><td><button class="btn sm bad" data-x="${i}">حذف</button></td></tr>`).join("")}</tbody></table>
          <button class="btn sm" id="jAdd" style="margin:8px 0">+ سطر</button><div class="row-actions"><b id="jB"></b></div><div class="row-actions"><button class="btn primary" id="jSave">حفظ وترحيل</button><button class="btn" id="jCancel">إلغاء</button><span id="jM" class="sub" style="margin:0 8px"></span></div></div>`;
        const upd = () => { const d = L.reduce((t, l) => t + num(l.debit), 0), c = L.reduce((t, l) => t + num(l.credit), 0); $("#jB").textContent = `مدين ${money(d)} — دائن ${money(c)} — ${Math.abs(d - c) < 0.005 && d > 0 ? "متوازن ✓" : "غير متوازن (الفرق " + money(d - c) + ")"}`; }; upd();
        document.querySelectorAll("[data-a]").forEach(el => bindPicker(el, "accounts", { is_postable: true }, lbl, x => (L[Number(el.dataset.a)].acc = x)));
        document.querySelectorAll("[data-d]").forEach(el => (el.oninput = () => { L[Number(el.dataset.d)].debit = num(el.value); upd(); }));
        document.querySelectorAll("[data-c]").forEach(el => (el.oninput = () => { L[Number(el.dataset.c)].credit = num(el.value); upd(); }));
        document.querySelectorAll("[data-x]").forEach(b => (b.onclick = () => { L.splice(Number(b.dataset.x), 1); draw(); }));
        $("#jAdd").onclick = () => { L.push({ acc: null, debit: 0, credit: 0 }); draw(); }; $("#jCancel").onclick = () => ($("#jForm").innerHTML = "");
        $("#jSave").onclick = async () => {
          if (L.some(l => !l.acc)) { $("#jM").textContent = "اختر الحساب لكل سطر."; return; }
          const { error } = await S.sb.rpc("journal_save", { p: { company_id: S.company.id, entry_date: $("#jD").value, description: $("#jT").value, lines: L.map(l => ({ account_id: l.acc.id, debit: l.debit, credit: l.credit })) } });
          if (error) { $("#jM").textContent = error.message; return; } journalPage();
        };
      }; draw();
    };
    renderNav();
  }

  /* ───── تحليلات المبيعات والمشتريات بالرسوم ───── */
  const AG = [["party", "العميل/المورد"], ["item", "الصنف"], ["day", "اليوم"], ["month", "الشهر"], ["dept", "القسم (تصنيف الصنف)"], ["branch", "الفرع"], ["cc", "مركز التكلفة"]];
  async function analyticsPage(id) {
    const kind = id === "an-buy" ? "buy" : "sales", T = kind === "buy" ? "تحليل المشتريات" : "تحليل المبيعات";
    setCrumb("التقارير", T);
    if (DEMO) { $("#view").innerHTML = `<h2>${T}</h2><div class="soon">وضع المعاينة.</div>`; return renderNav(); }
    const f = (analyticsPage[kind] = analyticsPage[kind] || { g: "month", from: new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10), to: new Date().toISOString().slice(0, 10), cmp: false });
    $("#view").innerHTML = `<h2>${T}</h2><div class="noprint tabs"><label>حسب <select id="aG" class="sel">${AG.map(([k, v]) => `<option value="${k}" ${f.g === k ? "selected" : ""}>${v === "العميل/المورد" ? (kind === "buy" ? "المورد" : "العميل") : v}</option>`).join("")}</select></label>
      <label>من <input id="aF" type="date" value="${f.from}" style="width:150px"></label><label>إلى <input id="aT" type="date" value="${f.to}" style="width:150px"></label>
      <label style="flex-direction:row;display:flex;gap:6px;align-items:center"><input type="checkbox" id="aC" ${f.cmp ? "checked" : ""}> قارن بالفترة السابقة</label><button class="btn sm" id="aGo">عرض</button><button class="btn sm" id="aXl">Excel</button><button class="btn sm" id="aPr">طباعة / PDF</button></div><div id="aOut" class="card" style="padding:12px 16px">جارٍ التحميل…</div>`;
    const call = (a, b) => S.sb.rpc("analytics", { p_company: S.company.id, p_kind: kind, p_group: f.g, p_from: a, p_to: b });
    const cur = await call(f.from, f.to); if (cur.error) { $("#aOut").textContent = cur.error.message; return renderNav(); }
    let prev = null;
    if (f.cmp) { const d = Math.round((new Date(f.to) - new Date(f.from)) / 864e5) + 1, pt = new Date(new Date(f.from) - 864e5), pf = new Date(pt - (d - 1) * 864e5); prev = await call(pf.toISOString().slice(0, 10), pt.toISOString().slice(0, 10)); }
    let rows = (cur.data || []).map(r => ({ label: r.label, qty: num(r.qty), amount: num(r.amount), docs: num(r.docs) }));
    if (f.g === "day" || f.g === "month") rows.sort((a, b) => a.label.localeCompare(b.label)); else rows = rows.slice(0, 30);
    const pm = {}; ((prev && prev.data) || []).forEach(r => (pm[r.label] = num(r.amount)));
    const tot = rows.reduce((t, r) => t + r.amount, 0), mx = Math.max(1, ...rows.map(r => r.amount)), ptot = Object.values(pm).reduce((t, x) => t + x, 0);
    $("#aOut").innerHTML = rows.length ? `<div class="row-actions" style="gap:24px;margin-bottom:10px"><span>الإجمالي: <b>${money(tot)}</b></span><span>عدد المستندات: <b>${rows.reduce((t, r) => t + r.docs, 0)}</b></span>${f.cmp ? `<span>الفترة السابقة: <b>${money(ptot)}</b> (${ptot ? ((tot - ptot) / ptot * 100).toFixed(1) + "%" : "—"})</span>` : ""}</div>
      <div style="display:flex;flex-direction:column;gap:6px;margin-bottom:16px">${rows.map(r => `<div style="display:flex;align-items:center;gap:8px"><div style="width:170px;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(r.label)}">${esc(r.label)}</div><div style="flex:1;background:var(--brand-soft);border-radius:6px;height:20px"><div style="width:${(r.amount / mx * 100).toFixed(1)}%;background:var(--brand);height:100%;border-radius:6px"></div></div><div style="width:110px;font-size:13px">${money(r.amount)}</div></div>`).join("")}</div>
      <table><thead><tr><th>${AG.find(a => a[0] === f.g)[1]}</th><th>الكمية</th><th>القيمة</th><th>النسبة</th><th>عدد المستندات</th>${f.cmp ? "<th>الفترة السابقة</th><th>التغيّر</th>" : ""}</tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r.label)}</td><td>${r.qty.toLocaleString(LOC)}</td><td>${money(r.amount)}</td><td>${tot ? (r.amount / tot * 100).toFixed(1) : 0}%</td><td>${r.docs}</td>${f.cmp ? `<td>${money(pm[r.label] || 0)}</td><td>${pm[r.label] ? ((r.amount - pm[r.label]) / pm[r.label] * 100).toFixed(1) + "%" : "جديد"}</td>` : ""}</tr>`).join("")}</tbody></table>` : `<div class="soon">لا توجد مستندات مرحّلة في هذه الفترة.</div>`;
    const rd = () => { f.g = $("#aG").value; f.from = $("#aF").value; f.to = $("#aT").value; f.cmp = $("#aC").checked; analyticsPage(id); };
    $("#aGo").onclick = rd;
    $("#aPr").onclick = () => { const cs = getComputedStyle(document.documentElement), g = AG.find(a => a[0] === f.g);
      epkPrint("analytics", T, epkMeta([["الفترة", "من " + esc(f.from) + " إلى " + esc(f.to)], ["حسب", esc(g ? (g[0] === "party" ? (kind === "buy" ? "المورد" : "العميل") : g[1]) : "")]]) + $("#aOut").innerHTML,
        { css: `.epk-doc{--brand:${cs.getPropertyValue("--brand").trim() || DEFAULT_COLOR};--brand-soft:${cs.getPropertyValue("--brand-soft").trim() || "#e5f4fb"};-webkit-print-color-adjust:exact;print-color-adjust:exact}` }); };
    $("#aXl").onclick = () => { const csv = "\ufeff" + [["البند", "الكمية", "القيمة", "عدد المستندات"], ...rows.map(r => [r.label, r.qty, r.amount, r.docs])].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = T + ".csv"; a.click(); };
    renderNav();
  }

  /* ───── تقرير تفصيلي بأرقام الفواتير ───── */
  async function invReportPage() {
    setCrumb("التقارير", "تقرير تفصيلي بأرقام الفواتير");
    if (DEMO) { $("#view").innerHTML = `<h2>تقرير تفصيلي بأرقام الفواتير</h2><div class="soon">وضع المعاينة.</div>`; return renderNav(); }
    const f = (invReportPage.f = invReportPage.f || { t: "sales_invoice", from: new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10), to: new Date().toISOString().slice(0, 10) });
    $("#view").innerHTML = `<h2>تقرير تفصيلي بأرقام الفواتير</h2><div class="noprint tabs"><select id="iT" class="sel" style="max-width:160px"><option value="sales_invoice" ${f.t === "sales_invoice" ? "selected" : ""}>فواتير البيع</option><option value="purchase_invoice" ${f.t === "purchase_invoice" ? "selected" : ""}>فواتير الشراء</option></select>
      <label>من <input id="iF" type="date" value="${f.from}" style="width:150px"></label><label>إلى <input id="iE" type="date" value="${f.to}" style="width:150px"></label><button class="btn sm" id="iGo">عرض</button><button class="btn sm" id="iXl">Excel</button><button class="btn sm" id="iPr">طباعة / PDF</button></div><div id="iOut" class="card" style="padding:6px 14px;overflow:auto">جارٍ التحميل…</div>`;
    const { data, error } = await S.sb.from("document_lines").select("qty,unit_price,discount,line_total,item:items(code,name),doc:documents!inner(number,doc_date,doc_type,status,company_id,party:parties!documents_party_id_fkey(name))")
      .eq("doc.company_id", S.company.id).eq("doc.doc_type", f.t).eq("doc.status", "posted").gte("doc.doc_date", f.from).lte("doc.doc_date", f.to).limit(2000);
    if (error) { $("#iOut").textContent = error.message; return renderNav(); }
    const rows = data.sort((a, b) => a.doc.number.localeCompare(b.doc.number));
    $("#iOut").innerHTML = rows.length ? `<table><thead><tr><th>رقم الفاتورة</th><th>التاريخ</th><th>الطرف</th><th>الصنف</th><th>الكمية</th><th>السعر</th><th>خصم</th><th>الإجمالي</th></tr></thead><tbody>${rows.map(r => `<tr><td dir="ltr" style="text-align:right">${esc(r.doc.number)}</td><td>${esc(r.doc.doc_date)}</td><td>${esc(r.doc.party ? r.doc.party.name : "")}</td><td>${esc(r.item ? lbl(r.item) : "")}</td><td>${num(r.qty)}</td><td>${money(r.unit_price)}</td><td>${money(r.discount)}</td><td>${money(r.line_total)}</td></tr>`).join("")}</tbody><tfoot><tr><td colspan="7"><b>الإجمالي</b></td><td><b>${money(rows.reduce((t, r) => t + num(r.line_total), 0))}</b></td></tr></tfoot></table>` : `<div class="soon" style="margin:14px 0">لا توجد فواتير مرحّلة.</div>`;
    $("#iGo").onclick = () => { f.t = $("#iT").value; f.from = $("#iF").value; f.to = $("#iE").value; invReportPage(); };
    $("#iPr").onclick = () => epkPrint("an-inv", "تقرير تفصيلي بأرقام الفواتير — " + (f.t === "purchase_invoice" ? "فواتير الشراء" : "فواتير البيع"), epkMeta([["الفترة", "من " + esc(f.from) + " إلى " + esc(f.to)]]) +
      (rows.length ? `<table><thead><tr><th>رقم الفاتورة</th><th>التاريخ</th><th class="pf-party">الطرف</th><th>الصنف</th><th class="n">الكمية</th><th class="n pf-price">السعر</th><th class="n pf-price pf-disc">خصم</th><th class="n pf-price">الإجمالي</th></tr></thead><tbody>${rows.map(r => `<tr><td dir="ltr" style="text-align:right">${esc(r.doc.number)}</td><td>${esc(r.doc.doc_date)}</td><td class="pf-party">${esc(r.doc.party ? r.doc.party.name : "")}</td><td>${esc(r.item ? lbl(r.item) : "")}</td><td class="n">${num(r.qty)}</td><td class="n pf-price">${money(r.unit_price)}</td><td class="n pf-price pf-disc">${money(r.discount)}</td><td class="n pf-price">${money(r.line_total)}</td></tr>`).join("")}</tbody><tfoot class="pf-price"><tr><td colspan="7"><b>الإجمالي</b></td><td class="n"><b>${money(rows.reduce((t, r) => t + num(r.line_total), 0))}</b></td></tr></tfoot></table>` : `<p>لا توجد فواتير مرحّلة.</p>`));
    $("#iXl").onclick = () => { const csv = "\ufeff" + [["رقم الفاتورة", "التاريخ", "الطرف", "الصنف", "الكمية", "السعر", "خصم", "الإجمالي"], ...rows.map(r => [r.doc.number, r.doc.doc_date, r.doc.party ? r.doc.party.name : "", r.item ? lbl(r.item) : "", r.qty, r.unit_price, r.discount, r.line_total])].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "تفصيلي-الفواتير.csv"; a.click(); };
    renderNav();
  }

  /* ───── تتبع دورة المستندات: الإذن واقف عند مين؟ ───── */
  const TL = { purchase_invoice: ["فاتورة شراء", "buy-inv"], sales_invoice: ["فاتورة بيع", "sales-inv"], goods_receipt: ["أمر توريد", "buy-recv"], goods_issue: ["أمر صرف", "sales-issue"], sales_return: ["مرتجع مبيعات", "sales-ret"], purchase_return: ["مرتجع مشتريات", "buy-ret"], cash_receipt: ["سند قبض", "receipt"], cash_payment: ["سند صرف", "payment"] };
  async function trackPage(lock, gname, gid) {
    setCrumb(gname || "متابعة الدورة المستندية", gname ? "متابعة الدورة المستندية" : "");
    if (DEMO) { $("#view").innerHTML = `<h2>متابعة الدورة المستندية</h2><div class="soon">وضع المعاينة.</div>`; return renderNav(); }
    const mem = {}; ((await S.sb.from("company_members").select("user_id,full_name,role").eq("company_id", S.company.id)).data || []).forEach(m => (mem[m.user_id] = m.full_name || m.role));
    const sel = "id,doc_type,number,doc_date,status,total,created_at,created_by,reviewed_at,reviewed_by,approved_at,approved_by,posted_at,posted_by,pick_at,pick_by,pack_at,pack_by,deliver_at,deliver_by,party:parties!documents_party_id_fkey(name)";
    const a = (await S.sb.from("documents").select(sel).eq("company_id", S.company.id).neq("status", "posted").order("created_at").limit(300)).data || [];
    const b = (await S.sb.from("documents").select(sel).eq("company_id", S.company.id).eq("doc_type", "goods_issue").eq("status", "posted").is("deliver_at", null).order("created_at").limit(200)).data || [];
    const done = (await S.sb.from("documents").select("created_at,pick_at,pack_at,deliver_at").eq("company_id", S.company.id).eq("doc_type", "goods_issue").not("deliver_at", "is", null).order("deliver_at", { ascending: false }).limit(100)).data || [];
    const stageOf = d => {
      if (d.status === "draft") return { st: "مسجل — بانتظار المراجعة", act: "review", at: d.created_at, by: d.created_by };
      if (d.status === "reviewed") return { st: "تمت المراجعة — بانتظار الاعتماد", act: "approve", at: d.reviewed_at, by: d.reviewed_by };
      if (d.status === "approved") return { st: "معتمد — بانتظار الترحيل", act: "post", at: d.approved_at, by: d.approved_by };
      if (!d.pick_at) return { st: "مرحّل — بانتظار الالتقاط من المخزن", act: "edit", wh: 1, at: d.posted_at, by: d.posted_by };
      if (!d.pack_at) return { st: "تم الالتقاط — بانتظار التجهيز", act: "edit", wh: 1, at: d.pick_at, by: d.pick_by };
      return { st: "تم التجهيز — بانتظار التسليم للعميل", act: "edit", wh: 1, at: d.pack_at, by: d.pack_by };
    };
    const age = t => { const h = (Date.now() - new Date(t)) / 36e5; return h < 1 ? Math.round(h * 60) + " دقيقة" : h < 48 ? h.toFixed(1) + " ساعة" : (h / 24).toFixed(1) + " يوم"; };
    const all = [...a, ...b].map(d => ({ d, ...stageOf(d) })).sort((x, y) => new Date(x.at) - new Date(y.at));
    const mine = all.filter(r => can(r.wh ? "wh" : TL[r.d.doc_type][1], r.act));
    const avg = (f, g) => { const v = done.filter(x => x[f] && x[g]).map(x => (new Date(x[g]) - new Date(x[f])) / 6e4); return v.length ? Math.round(v.reduce((t, y) => t + y, 0) / v.length) + " دقيقة" : "—"; };
    const DEPT = { sales_invoice: "المبيعات", sales_return: "المبيعات", purchase_invoice: "المشتريات", purchase_return: "المشتريات", goods_receipt: "المخازن", goods_issue: "المخازن", cash_receipt: "المحاسبة والخزينة", cash_payment: "المحاسبة والخزينة" };
    const NEED = { review: "صلاحية المراجعة", approve: "صلاحية الاعتماد", post: "صلاحية الترحيل", edit: "أمين المخزن" };
    const depts = ["المبيعات", "المشتريات", "المخازن", "المحاسبة والخزينة"];
    const fDept = lock && lock !== "none" ? lock : lock === "none" ? "__none" : (S.trackDept || ""), fMine = !!S.trackMine;
    const canAct = r => can(r.wh ? "wh" : TL[r.d.doc_type][1], r.act);
    let list = all; if (fDept) list = list.filter(r => DEPT[r.d.doc_type] === fDept); if (fMine) list = list.filter(canAct);
    const row = r => `<tr><td>${DEPT[r.d.doc_type]}</td><td>${TL[r.d.doc_type][0]}</td><td dir="ltr" style="text-align:right">${esc(r.d.number)}</td><td>${esc(r.d.party ? r.d.party.name : "")}</td><td>${r.st}</td><td>${esc(mem[r.by] || "—")}</td><td>${age(r.at)}</td><td>${NEED[r.act]}</td><td><button class="btn sm ${canAct(r) ? "primary" : ""}" data-o="${r.d.id}" data-t="${r.d.doc_type}">${canAct(r) ? "استكمال" : "عرض"}</button></td></tr>`;
    const tbl = l => l.length ? `<table><thead><tr><th>القسم</th><th>النوع</th><th>الرقم</th><th>الطرف</th><th>واقف عند</th><th>آخر إجراء بواسطة</th><th>متوقف منذ</th><th>المرحلة تحتاج</th><th></th></tr></thead><tbody>${l.map(row).join("")}</tbody></table>` : `<div class="soon" style="margin:12px 0">لا توجد مستندات.</div>`;
    const cnt = d => all.filter(r => DEPT[r.d.doc_type] === d).length, cntMine = d => all.filter(r => DEPT[r.d.doc_type] === d && canAct(r)).length;
    $("#view").innerHTML = `<h2>${gname ? "متابعة الدورة المستندية — " + gname : "متابعة الدورة المستندية"}</h2><p class="sub">${lock === "none" ? "لا توجد مستندات مرتبطة بهذه الإدارة حالياً. " : ""}كل مستند لم يكتمل: في أي قسم، وعند أي مرحلة، ومنذ متى. اضغط «استكمال» لفتح المستند وتنفيذ المرحلة المسموحة لك.</p>
      ${gid ? `<div class="noprint tabs"><a class="btn sm primary" href="#/g/${gid}:t">متابعة الدورة المستندية</a>${KINDS.filter(k => kindItems(MENU.find(x => x.id === gid), k[0]).length).map(k => `<a class="btn sm" href="#/g/${gid}:${k[0]}">${k[1]}</a>`).join("")}<a class="btn sm" href="#/g/${gid}">الكل</a></div>` : ""}
      <div class="grid kpis" style="margin-bottom:12px;${lock ? "display:none" : ""}">${depts.map(d => `<a class="card kpi" href="javascript:void 0" data-dept="${d}" style="cursor:pointer;${fDept === d ? "border-color:var(--brand)" : ""}"><div class="k">${d}</div><div class="v">${cnt(d)}</div><div class="kh">بانتظارك: ${cntMine(d)}</div></a>`).join("")}</div>
      <div class="noprint tabs">${lock ? "" : `<button class="btn sm ${!fDept ? "primary" : ""}" data-dept="">كل الأقسام (${all.length})</button>`}<button class="btn sm ${fMine ? "primary" : ""}" id="tMine">بانتظاري فقط (${mine.length})</button></div>
      <div class="card" style="margin-bottom:12px;display:flex;flex-wrap:wrap;gap:6px 26px"><span>متوسط الصرف ← الالتقاط: <b>${avg("created_at", "pick_at")}</b></span><span>الالتقاط ← التجهيز: <b>${avg("pick_at", "pack_at")}</b></span><span>التجهيز ← التسليم: <b>${avg("pack_at", "deliver_at")}</b></span><span>من التسجيل حتى التسليم: <b>${avg("created_at", "deliver_at")}</b></span></div>
      <div class="card" style="padding:6px 14px;overflow:auto">${tbl(list)}</div>`;
    document.querySelectorAll("[data-dept]").forEach(x => (x.onclick = () => { S.trackDept = x.dataset.dept === S.trackDept ? "" : x.dataset.dept; trackPage(lock, gname, gid); }));
    $("#tMine").onclick = () => { S.trackMine = !S.trackMine; trackPage(lock, gname, gid); };
    document.querySelectorAll("[data-o]").forEach(x => (x.onclick = () => { const t = x.dataset.t, rid = TL[t][1]; if (t === "cash_receipt" || t === "cash_payment") cashForm(rid, x.dataset.o); else docForm(rid, x.dataset.o); }));
    renderNav();
  }


  /* ───── تسوية شركات الشحن / الدفع (الأرصدة + تحصيل بخصم الرسوم) ───── */
  async function settlePage(id) {
    const kind = id === "ship-cod" ? "shipper" : "gateway", T = id === "ship-cod" ? "تحصيل COD وتسويته" : "تسويات الدفع";
    setCrumb(id === "ship-cod" ? "الشحن" : "المدفوعات", T);
    if (DEMO) { $("#view").innerHTML = `<h2>${T}</h2><div class="soon">وضع المعاينة.</div>`; return renderNav(); }
    const { data, error } = await S.sb.rpc("party_balances", { p_company: S.company.id, p_kind: kind });
    if (error) { $("#view").innerHTML = `<div class="soon">${esc(error.message)}</div>`; return renderNav(); }
    const tot = (data || []).reduce((t, r) => t + num(r.balance), 0);
    $("#view").innerHTML = `<h2>${T}</h2><p class="sub">الرصيد = ما تم بيعه عن طريق الشركة ولم يُحصَّل منها بعد. عند استلام مبلغ منها: <b>سندات القبض ← + سند قبض</b> واختر الشركة، وسجّل الرسوم المخصومة في خانة الرسوم.</p>
      <div class="card" style="margin-bottom:12px">إجمالي المستحق على الشركات: <b>${money(tot)}</b></div>
      <div class="card" style="padding:6px 14px;overflow:auto">${(data || []).length ? `<table><thead><tr><th>الكود</th><th>الشركة</th><th>إجمالي المبيعات عليها</th><th>إجمالي المحصَّل</th><th>الرصيد المستحق</th></tr></thead><tbody>${data.map(r => `<tr><td dir="ltr" style="text-align:right">${esc(r.code)}</td><td>${esc(r.name)}</td><td>${money(r.debit)}</td><td>${money(r.credit)}</td><td><b>${money(r.balance)}</b></td></tr>`).join("")}</tbody></table>` : `<div class="soon" style="margin:14px 0">لا توجد شركات. أضفها من ${id === "ship-cod" ? "شركات الشحن" : "شركات الدفع"}.</div>`}</div>`;
    renderNav();
  }
  async function collectorDocsPage(id) {
    const kind = id === "ship-ord" ? "shipper" : "gateway", T = id === "ship-ord" ? "الشحنات" : "عمليات الدفع";
    setCrumb(id === "ship-ord" ? "الشحن" : "المدفوعات", T);
    if (DEMO) { $("#view").innerHTML = `<h2>${T}</h2><div class="soon">وضع المعاينة.</div>`; return renderNav(); }
    const { data, error } = await S.sb.from("documents").select("id,doc_type,number,doc_date,status,total,tracking_no,pick_at,pack_at,deliver_at,party:parties!documents_party_id_fkey(name),col:parties!documents_collector_id_fkey!inner(name,kind)").eq("company_id", S.company.id).eq("col.kind", kind).in("doc_type", ["goods_issue", "sales_invoice"]).order("created_at", { ascending: false }).limit(200);
    if (error) { $("#view").innerHTML = `<div class="soon">${esc(error.message)}</div>`; return renderNav(); }
    $("#view").innerHTML = `<h2>${T}</h2><p class="sub">أوامر الصرف والفواتير المرتبطة بشركة ${kind === "shipper" ? "شحن" : "دفع"}.</p><div class="card" style="padding:6px 14px;overflow:auto">${data.length ? `<table><thead><tr><th>النوع</th><th>الرقم</th><th>التاريخ</th><th>العميل</th><th>الشركة</th><th>رقم التتبع</th><th>المبلغ</th><th>الحالة</th><th></th></tr></thead><tbody>${data.map(r => `<tr><td>${TL[r.doc_type][0]}</td><td dir="ltr" style="text-align:right">${esc(r.number)}</td><td>${esc(r.doc_date)}</td><td>${esc(r.party ? r.party.name : "")}</td><td>${esc(r.col.name)}</td><td dir="ltr" style="text-align:right">${esc(r.tracking_no || "")}</td><td>${money(r.total)}</td><td>${r.doc_type === "goods_issue" && r.status === "posted" ? (r.deliver_at ? "تم التسليم" : r.pack_at ? "تم التجهيز" : r.pick_at ? "تم الالتقاط" : "مرحّل") : ST[r.status]}</td><td><button class="btn sm" data-o="${r.id}" data-t="${r.doc_type}">فتح</button></td></tr>`).join("")}</tbody></table>` : `<div class="soon" style="margin:14px 0">لا توجد سجلات.</div>`}</div>`;
    document.querySelectorAll("[data-o]").forEach(x => (x.onclick = () => docForm(TL[x.dataset.t][1], x.dataset.o)));
    renderNav();
  }


  /* ───── استلام بضاعة السيلر ───── */
  const SRS = { draft: "مسودة", confirmed: "مؤكد", cancelled: "ملغي" };
  async function sellerRecvPage(openId) {
    setCrumb("السيلر والموردون", "استلام بضاعة السيلر");
    if (DEMO) { $("#view").innerHTML = `<h2>استلام بضاعة السيلر</h2><div class="soon">وضع المعاينة.</div>`; return renderNav(); }
    if (openId !== undefined) return sellerRecvForm(openId);
    const { data, error } = await S.sb.from("seller_receivings").select("id,number,recv_date,ref_no,status,seller:sellers(code,name)").eq("company_id", S.company.id).order("number", { ascending: false }).limit(100);
    if (error) { $("#view").innerHTML = `<div class="soon">${esc(error.message)}</div>`; return renderNav(); }
    $("#view").innerHTML = `<h2>استلام بضاعة السيلر</h2><p class="sub">الموظف يؤكد الاستلام مباشرة (بدون موافقة مدير) بعد مطابقته مع مرجع المخزن. التأكيد يزيد «المتاح».</p>
      <div class="tabs">${can("seller-recv", "create") ? `<button class="btn primary sm" id="rNew">+ استلام جديد</button>` : ""}</div>
      <div class="card" style="padding:6px 14px;overflow:auto">${data.length ? `<table><thead><tr><th>الرقم</th><th>التاريخ</th><th>السيلر</th><th>المرجع</th><th>الحالة</th><th></th></tr></thead><tbody>${data.map(r => `<tr><td dir="ltr" style="text-align:right">${esc(r.number)}</td><td>${esc(r.recv_date)}</td><td>${esc(r.seller ? lbl(r.seller) : "")}</td><td>${esc(r.ref_no || "")}</td><td><span class="tag ${r.status === "confirmed" ? "approved" : r.status === "draft" ? "pending" : ""}">${SRS[r.status]}</span></td><td><button class="btn sm" data-o="${r.id}">فتح</button></td></tr>`).join("")}</tbody></table>` : `<div class="soon" style="margin:14px 0">لا توجد استلامات.</div>`}</div>`;
    const n = $("#rNew"); if (n) n.onclick = () => sellerRecvForm(null);
    document.querySelectorAll("[data-o]").forEach(b => (b.onclick = () => sellerRecvForm(b.dataset.o)));
    renderNav();
  }
  async function sellerRecvForm(docId) {
    let cur = { id: null, number: "(جديد)", status: "draft", recv_date: new Date().toISOString().slice(0, 10), seller: null, ref_no: "", notes: "", lines: [] };
    if (docId) {
      const { data: d } = await S.sb.from("seller_receivings").select("*, seller:sellers(id,code,name)").eq("id", docId).single();
      const ls = (await S.sb.from("seller_receiving_lines").select("*, item:items(id,code,name,settlement_price)").eq("receiving_id", docId).order("line_no")).data || [];
      cur = { ...d, ref_no: d.ref_no || "", notes: d.notes || "", lines: ls.map(l => ({ item: l.item, isNew: !l.item_id || (!!l.new_code && !l.item), new_code: l.new_code || "", new_name: l.new_name || "", new_brand: l.new_brand || "", qty: num(l.qty), shipment_price: l.shipment_price ?? "", treatment: l.treatment || "" })) };
      cur.lines.forEach(l => { if (l.item) { l.isNew = false; } else l.isNew = true; });
    }
    const ro = cur.status !== "draft";
    const draw = () => {
      $("#view").innerHTML = `<div class="noprint tabs"><button class="btn sm" id="vBack">‹ القائمة</button></div>
        <h2>استلام بضاعة <span dir="ltr">${esc(cur.number)}</span> <span class="tag ${cur.status === "confirmed" ? "approved" : cur.status === "draft" ? "pending" : ""}">${SRS[cur.status]}</span></h2>
        <div class="card" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:12px">
          <label>السيلر<input id="vSel" value="${esc(cur.seller ? lbl(cur.seller) : "")}" placeholder="ابحث…" ${ro || cur.lines.length ? "disabled" : ""}></label>
          <label>تاريخ الاستلام<input id="vDate" type="date" value="${esc(cur.recv_date)}" ${ro ? "disabled" : ""}></label>
          <label>رقم الفاتورة / المرجع<input id="vRef" value="${esc(cur.ref_no)}" ${ro ? "disabled" : ""}></label>
          <label style="grid-column:1/-1">ملاحظات<input id="vNotes" value="${esc(cur.notes)}" ${ro ? "disabled" : ""}></label></div>
        <div class="card" style="padding:6px 14px;overflow:auto"><table><thead><tr><th style="min-width:260px">المنتج</th><th>الكمية</th><th>سعر التسوية الحالي</th><th>سعر الشحنة الجديد</th><th>معاملة السعر</th><th></th></tr></thead><tbody>
          ${cur.lines.map((l, i) => `<tr><td>${l.isNew ? `<div style="display:flex;gap:6px;flex-wrap:wrap"><input data-l="${i}" data-k="new_code" placeholder="SKU" value="${esc(l.new_code)}" style="width:110px" ${ro ? "disabled" : ""}><input data-l="${i}" data-k="new_name" placeholder="اسم المنتج" value="${esc(l.new_name)}" style="width:150px" ${ro ? "disabled" : ""}><input data-l="${i}" data-k="new_brand" placeholder="الماركة" value="${esc(l.new_brand)}" style="width:100px" ${ro ? "disabled" : ""}></div><span class="tag">منتج جديد</span>` : `<input data-l="${i}" data-k="item" value="${esc(l.item ? lbl(l.item) : "")}" placeholder="ابحث بالـ SKU أو الاسم…" ${ro ? "disabled" : ""}>`}</td>
            <td><input data-l="${i}" data-k="qty" type="number" step="1" value="${l.qty}" style="width:90px" ${ro ? "disabled" : ""}></td><td>${l.item ? money(l.item.settlement_price) : "—"}</td>
            <td><input data-l="${i}" data-k="shipment_price" type="number" step="0.01" value="${l.shipment_price}" style="width:110px" ${ro ? "disabled" : ""}></td>
            <td><select data-l="${i}" data-k="treatment" class="sel" ${ro ? "disabled" : ""}><option value="">—</option><option value="shipment_only" ${l.treatment === "shipment_only" ? "selected" : ""}>للشحنة فقط</option><option value="agreement_change" ${l.treatment === "agreement_change" ? "selected" : ""}>تعديل الاتفاق</option></select></td>
            <td>${ro ? "" : `<button class="btn sm bad" data-x="${i}">حذف</button>`}</td></tr>`).join("")}</tbody></table>
          ${ro ? "" : `<button class="btn sm" id="vAdd" style="margin:8px 0">+ منتج موجود</button> <button class="btn sm" id="vAddN" style="margin:8px 0">+ منتج جديد</button>`}</div>
        <div class="noprint row-actions" style="margin-top:14px;gap:8px">${!ro && (cur.id ? can("seller-recv", "edit") : can("seller-recv", "create")) ? `<button class="btn primary" id="vSave">حفظ</button>` : ""}
          ${cur.id && cur.status === "draft" && can("seller-recv", "post") ? `<button class="btn" data-go="confirmed">تأكيد الاستلام</button>` : ""}${cur.id && cur.status === "draft" && can("seller-recv", "edit") ? `<button class="btn bad" data-go="cancelled">إلغاء</button>` : ""}<span id="vMsg" class="sub" style="margin:0 8px"></span></div>`;
      bind();
    };
    const hdr = () => { cur.recv_date = $("#vDate").value; cur.ref_no = $("#vRef").value; cur.notes = $("#vNotes").value; };
    const bind = () => {
      $("#vBack").onclick = () => sellerRecvPage();
      if (!ro) {
        bindPicker($("#vSel"), "sellers", null, lbl, x => (cur.seller = x));
        document.querySelectorAll("[data-l]").forEach(el => {
          const i = Number(el.dataset.l), k = el.dataset.k;
          if (k === "item") bindPicker(el, "items", cur.seller ? { seller_id: cur.seller.id } : { seller_id: "00000000-0000-0000-0000-000000000000" }, lbl, x => { cur.lines[i].item = x; });
          else el.oninput = () => { cur.lines[i][k] = ["qty"].includes(k) ? num(el.value) : el.value; };
          if (k === "treatment") el.onchange = () => { cur.lines[i][k] = el.value; };
        });
        document.querySelectorAll("[data-x]").forEach(b => (b.onclick = () => { hdr(); cur.lines.splice(Number(b.dataset.x), 1); draw(); }));
        const need = () => { hdr(); if (!cur.seller) { $("#vMsg").textContent = "اختر السيلر أولاً."; return false; } return true; };
        $("#vAdd").onclick = () => { if (!need()) return; cur.lines.push({ item: null, isNew: false, qty: 1, shipment_price: "", treatment: "" }); draw(); };
        $("#vAddN").onclick = () => { if (!need()) return; cur.lines.push({ item: null, isNew: true, new_code: "", new_name: "", new_brand: "", qty: 1, shipment_price: "", treatment: "" }); draw(); };
        const sv = $("#vSave"); if (sv) sv.onclick = async () => {
          hdr(); if (!cur.seller) { $("#vMsg").textContent = "اختر السيلر."; return; }
          if (!cur.lines.length || cur.lines.some(l => (l.isNew ? !l.new_code || !l.new_name : !l.item))) { $("#vMsg").textContent = "أكمل بيانات كل بند."; return; }
          const payload = { id: cur.id, company_id: S.company.id, seller_id: cur.seller.id, recv_date: cur.recv_date, ref_no: cur.ref_no, notes: cur.notes,
            lines: cur.lines.map(l => ({ item_id: l.isNew ? null : l.item.id, new_code: l.isNew ? l.new_code : null, new_name: l.isNew ? l.new_name : null, new_brand: l.isNew ? l.new_brand : null, qty: l.qty, shipment_price: l.shipment_price === "" ? null : l.shipment_price, treatment: l.treatment || null })) };
          sv.disabled = true; const { data, error } = await S.sb.rpc("seller_recv_save", { p: payload });
          if (error) { $("#vMsg").textContent = error.message; sv.disabled = false; return; } sellerRecvForm(data);
        };
      }
      document.querySelectorAll("[data-go]").forEach(b => (b.onclick = async () => {
        if (b.dataset.go === "confirmed" && !confirm("تأكيد الاستلام يزيد المخزون المتاح ولا يمكن تعديله بعدها. متابعة؟")) return;
        b.disabled = true; const { error } = await S.sb.rpc("seller_recv_confirm", { p_id: cur.id, p_to: b.dataset.go });
        if (error) { $("#vMsg").textContent = error.message; b.disabled = false; return; } sellerRecvForm(cur.id);
      }));
    };
    draw(); renderNav();
  }

  /* ───── مخزون السيلرز (متاح / محجوز / تالف) ───── */
  async function sellerStockPage() {
    setCrumb("السيلر والموردون", "مخزون السيلرز");
    if (DEMO) { $("#view").innerHTML = `<h2>مخزون السيلرز</h2><div class="soon">وضع المعاينة.</div>`; return renderNav(); }
    const st = (sellerStockPage.st = sellerStockPage.st || { q: "", f: "", page: 0 }), PS = 50, thr = num(S.company?.settings?.seller_low_stock ?? 5);
    let q = S.sb.from("seller_stock_view").select("*", { count: "exact" }).eq("company_id", S.company.id);
    if (st.q) { const t = st.q.replace(/[%,()]/g, " "); q = q.or(`code.ilike.%${t}%,name.ilike.%${t}%,brand.ilike.%${t}%`); }
    if (st.f === "out") q = q.lte("available", 0); else if (st.f === "low") q = q.gt("available", 0).lte("available", thr); else if (st.f === "damaged") q = q.gt("damaged", 0);
    const { data, count, error } = await q.order("code").range(st.page * PS, st.page * PS + PS - 1);
    if (error) { $("#view").innerHTML = `<div class="soon">${esc(error.message)}</div>`; return renderNav(); }
    const pages = Math.max(1, Math.ceil((count || 0) / PS)), state = r => (num(r.available) <= 0 ? ["نفد", "bad"] : num(r.available) <= thr ? ["منخفض", "pending"] : ["متاح", "approved"]);
    $("#view").innerHTML = `<h2>مخزون السيلرز</h2><p class="sub">${(count || 0).toLocaleString(LOC)} منتج · حد التنبيه (مخزون منخفض): <b>${thr}</b> قطعة ${can("seller-set", "edit") ? `<button class="btn sm" id="sThr" style="margin-inline-start:8px">تغيير الحد</button>` : ""}</p>
      <div class="tabs"><input id="sQ" placeholder="SKU / اسم / ماركة…" value="${esc(st.q)}" style="max-width:240px"><select id="sF" class="sel" style="max-width:180px">${[["", "الكل"], ["low", "مخزون منخفض"], ["out", "نفد"], ["damaged", "به تالف"]].map(o => `<option value="${o[0]}" ${st.f === o[0] ? "selected" : ""}>${o[1]}</option>`).join("")}</select></div>
      <div class="card" style="padding:6px 14px;overflow:auto">${data.length ? `<table><thead><tr><th>SKU</th><th>المنتج</th><th>الماركة</th><th>السيلر</th><th>متاح</th><th>محجوز</th><th>تالف</th><th>الحالة</th><th>سعر التسوية</th></tr></thead><tbody>${data.map(r => { const s2 = state(r); return `<tr><td dir="ltr" style="text-align:right">${esc(r.code)}</td><td>${esc(r.name)}</td><td>${esc(r.brand || "")}</td><td>${esc(r.seller_name)}</td><td><b>${num(r.available)}</b></td><td>${num(r.reserved)}</td><td>${num(r.damaged)}</td><td><span class="tag ${s2[1]}">${s2[0]}</span></td><td>${money(r.settlement_price)}</td></tr>`; }).join("")}</tbody></table>` : `<div class="soon" style="margin:14px 0">لا توجد منتجات.</div>`}</div>
      <div class="row-actions" style="margin-top:10px"><button class="btn sm" id="sPrev" ${st.page ? "" : "disabled"}>السابق</button><span class="sub" style="margin:0 8px">صفحة ${st.page + 1} من ${pages}</span><button class="btn sm" id="sNext" ${st.page + 1 >= pages ? "disabled" : ""}>التالي</button></div>`;
    $("#sQ").onchange = e => { st.q = e.target.value.trim(); st.page = 0; sellerStockPage(); }; $("#sF").onchange = e => { st.f = e.target.value; st.page = 0; sellerStockPage(); };
    $("#sPrev").onclick = () => { st.page--; sellerStockPage(); }; $("#sNext").onclick = () => { st.page++; sellerStockPage(); };
    const tb = $("#sThr"); if (tb) tb.onclick = async () => {
      const v = prompt("حد المخزون المنخفض (قطع):", String(thr)); if (v === null) return; const n = Number(v); if (!(n >= 0)) return;
      const ns = { ...(S.company.settings || {}), seller_low_stock: n }; const { error: e2 } = await S.sb.from("companies").update({ settings: ns }).eq("id", S.company.id);
      if (e2) { alert(e2.message); return; } S.company.settings = ns; sellerStockPage();
    };
    renderNav();
  }

  /* ───── قوائم الأسعار: تحديث جماعي ───── */
  async function pricePage() {
    setCrumb("المبيعات", "قوائم الأسعار");
    $("#view").innerHTML = `<h2>قوائم الأسعار</h2><p class="sub">دفترة لا تحمل سعر بيع للأصناف، فيمكنك هنا تسعير الأصناف دفعة واحدة من التكلفة + هامش ربح. وتعديل السعر لصنف واحد من شاشة الأصناف.</p>
      <div class="card" style="max-width:520px;display:flex;flex-direction:column;gap:12px"><label>هامش الربح على التكلفة %<input id="pM" type="number" step="0.1" value="30"></label>
      <label style="flex-direction:row;display:flex;gap:8px;align-items:center"><input type="checkbox" id="pZ" checked> تسعير الأصناف التي سعر بيعها صفر فقط</label>
      <div><button class="btn primary" id="pGo" ${can("price", "edit") ? "" : "disabled"}>تطبيق</button> <span id="pMsg" class="sub" style="margin:0 8px"></span></div></div>`;
    $("#pGo").onclick = async () => {
      if (!confirm("سيتم تعديل أسعار البيع للأصناف المطابقة. متابعة؟")) return;
      const { data, error } = await S.sb.rpc("bulk_price_markup", { p_company: S.company.id, p_margin: num($("#pM").value), p_only_zero: $("#pZ").checked });
      $("#pMsg").textContent = error ? error.message : `تم تحديث ${data} صنف ✓`;
    };
    renderNav();
  }

  /* ───── الصلاحيات ───── */
  const ACTIONS = [["view", "مشاهدة"], ["create", "تسجيل"], ["edit", "تعديل"], ["review", "مراجعة"], ["post", "ترحيل"], ["approve", "اعتماد"]];
  // S.perms === null يعني كل الصلاحيات (المالك أو مدير المنصة أو المعاينة)
  /* مسئولي الدورة المستندية: لو المرحلة ليها أسماء، هما بس (والمالك) اللي يعملوها */
  const STAGE_OF = { create: "reg", edit: "reg", review: "rev", approve: "app", post: "post" }, STAGE_RES = ["buy-recv", "sales-issue", "sales-ret", "buy-ret", "buy-inv", "sales-inv", "receipt", "payment"];
  const stageOk = (res, act) => { const st = STAGE_OF[act]; if (!st || !S.stageOwn) return true; let a = (S.stageOwn[res] || {})[st] || []; if (!a.length && STAGE_RES.includes(res)) a = (S.stageOwn["*"] || {})[st] || []; return !a.length || a.includes(S.session && S.session.user.id); };
  const stageWho = (res, act) => { const st = STAGE_OF[act]; let a = ((S.stageOwn || {})[res] || {})[st] || []; if (!a.length) a = ((S.stageOwn || {})["*"] || {})[st] || []; return a.map(u => (S.memberNames || {})[u] || "مستخدم").join("، "); };
  const can = (res, act = "view") => { if (res === "dash") return true; if (S.perms === null) return true; const p = S.perms[res] || S.perms["*"]; return !!(p && p[act]) && stageOk(res, act); };
  const visChildren = g => (g.c || []).filter(c => can(c[0]));
  async function loadPerms() {
    S.perms = null; S.stageOwn = null;
    if (DEMO || S.isAdmin || S.role === "owner") return;
    try { const so = await S.sb.from("stage_owners").select("resource, stage, user_id").eq("company_id", S.company.id); if (!so.error) { S.stageOwn = {}; (so.data || []).forEach(r => { ((S.stageOwn[r.resource] = S.stageOwn[r.resource] || {})[r.stage] = S.stageOwn[r.resource][r.stage] || []).push(r.user_id); }); }
      const mm = await S.sb.from("company_members").select("user_id, full_name, email").eq("company_id", S.company.id); S.memberNames = {}; (mm.data || []).forEach(m => (S.memberNames[m.user_id] = m.full_name || m.email)); } catch (e) {}
    const { data } = await S.sb.from("user_permissions").select("*").eq("company_id", S.company.id).eq("user_id", S.session.user.id);
    S.perms = {};
    (data || []).forEach(r => { S.perms[r.resource] = { view: r.can_view, create: r.can_create, edit: r.can_edit, review: r.can_review, post: r.can_post, approve: r.can_approve }; });
  }
  const ALL_SCREENS = () => MENU.flatMap(g => g.c ? g.c.map(c => ({ id: c[0], t: c[1], g: g.t })) : (g.id === "inbox" ? [{ id: "inbox", t: g.t, g: "عام" }] : []));

  let usersState = { members: [], sel: null, perms: {} };
  async function stageOwnPage() {
    setCrumb("الإعدادات", "مسئولي الدورة المستندية");
    const v = $("#view"); v.innerHTML = `<div class="card"><h3 style="margin-top:0">مسئولي الدورة المستندية</h3><div id="stOw">جاري التحميل…</div></div>`;
    let members = [], rows = [];
    if (DEMO) { members = [{ user_id: "u1", full_name: "مستخدم تجريبي" }, { user_id: "u2", full_name: "موظف مبيعات" }]; }
    else {
      const m = await S.sb.from("company_members").select("user_id, full_name, email, role").eq("company_id", S.company.id).order("created_at"); members = m.data || [];
      const r = await S.sb.from("stage_owners").select("resource, stage, user_id").eq("company_id", S.company.id);
      if (r.error) { $("#stOw").innerHTML = `<div class="soon">لازم يتشغل ملف قاعدة البيانات 0016_stage_owners.sql الأول.<br><small>${esc(r.error.message)}</small></div>`; return; }
      rows = r.data || [];
    }
    const val = {}; rows.forEach(x => { ((val[x.resource] = val[x.resource] || {})[x.stage] = val[x.resource][x.stage] || []).push(x.user_id); });
    const own = S.isAdmin || S.role === "owner";
    window.ElgStages.render($("#stOw"), {
      types: STAGE_RES.map(k => [k, (DT[k] && DT[k].t) || (k === "receipt" ? "سندات القبض" : k === "payment" ? "سندات الصرف" : k), (DT[k] && DT[k].g) || "الخزينة"]),
      users: members.filter(x => x.role !== "owner").map(x => [x.user_id, x.full_name || x.email || "مستخدم"]),
      value: val,
      note: own ? "" : "الحفظ لمالك الشركة بس. ",
      onSave: async o => { if (DEMO) return; const { error } = await S.sb.rpc("set_stage_owners", { p_company: S.company.id, p_owners: o }); if (error) throw new Error(error.message); toast && toast("اتحفظ المسئولين"); }
    });
  }
  async function usersPage() {
    setCrumb("الإعدادات", "المستخدمون والصلاحيات");
    let members;
    if (DEMO) members = [{ user_id: "u1", full_name: "مستخدم تجريبي", email: "demo@example.com", role: "owner" }, { user_id: "u2", full_name: "موظف مبيعات", email: "sales@example.com", role: "employee" }];
    else { const { data, error } = await S.sb.from("company_members").select("user_id, full_name, email, role").eq("company_id", S.company.id).order("created_at"); if (error) { $("#view").innerHTML = `<div class="soon">${esc(error.message)}</div>`; return; } members = data; }
    usersState.members = members;
    const roles = { owner: "مالك", manager: "مدير", accountant: "محاسب", employee: "موظف", viewer: "مشاهد", external: "خارجي (سيلر/شركة)" };
    $("#view").innerHTML = `<h2>المستخدمون والصلاحيات</h2><p class="sub">لكل مستخدم صلاحيات على كل شاشة وتقرير: مشاهدة، تسجيل، تعديل، مراجعة، ترحيل، اعتماد. المالك يملك كل الصلاحيات تلقائياً.</p>
      <div class="card" style="padding:6px 14px;overflow:auto"><table><thead><tr><th>الاسم</th><th>البريد</th><th>الدور</th><th></th></tr></thead><tbody>${members.map(m => `<tr><td>${esc(m.full_name || "-")}</td><td style="direction:ltr;text-align:right">${esc(m.email || "-")}</td><td>${roles[m.role] || m.role}</td><td>${m.role === "owner" ? '<span class="sub" style="margin:0">كل الصلاحيات</span>' : `<button class="btn sm" data-perm="${m.user_id}">الصلاحيات</button> <button class="btn sm" data-pw="${m.user_id}">كلمة مرور جديدة</button>`}</td></tr>`).join("")}</tbody></table></div>
      <h3 style="margin:26px 0 10px;font-weight:400">إضافة مستخدم</h3>
      <div class="card" style="max-width:560px;display:flex;flex-direction:column;gap:12px">
        <p class="sub" style="margin:0">اكتب البريد وكلمة مرور مؤقتة (8 أحرف على الأقل) وسلّمها للمستخدم، وهو يغيّرها بعد أول دخول. بعد الإضافة اضغط «الصلاحيات» لتحديد ما يراه.</p>
        <label>البريد<input id="amEmail" type="email" dir="ltr"></label><label>كلمة المرور<input id="amPw" type="text" dir="ltr" autocomplete="off"></label><label>الاسم<input id="amName"></label>
        <label>الدور<select id="amRole" class="sel">${Object.entries(roles).filter(r => r[0] !== "owner").map(r => `<option value="${r[0]}">${r[1]}</option>`).join("")}</select></label>
        <div class="row-actions"><button id="amAdd" class="btn primary">إضافة</button></div><div id="amMsg" class="sub" style="margin:0"></div></div>
      <div id="permBox"></div>`;
    $("#amAdd").onclick = async () => {
      const email = $("#amEmail").value.trim(); if (!email) return;
      if (DEMO) { $("#amMsg").textContent = "وضع المعاينة: لا يتم الحفظ."; return; }
      const pw = $("#amPw").value;
      const r = pw ? await S.sb.functions.invoke("swift-service", { body: { company_id: S.company.id, email, password: pw, role: $("#amRole").value, name: $("#amName").value.trim() || null } })
        : await S.sb.rpc("add_member", { p_company: S.company.id, p_email: email, p_role: $("#amRole").value, p_name: $("#amName").value.trim() || null });
      const err = r.error ? (await (r.error.context?.json?.().catch(() => null)))?.error || r.error.message : (r.data && r.data.error) || null;
      if (err) { $("#amMsg").textContent = err; return; } usersPage();
    };
    renderNav();
  }
  async function openPerms(uid) {
    const m = usersState.members.find(x => x.user_id === uid); usersState.sel = uid;
    let cur = {};
    if (!DEMO) { const { data } = await S.sb.from("user_permissions").select("*").eq("company_id", S.company.id).eq("user_id", uid); (data || []).forEach(r => { cur[r.resource] = { view: r.can_view, create: r.can_create, edit: r.can_edit, review: r.can_review, post: r.can_post, approve: r.can_approve }; }); }
    usersState.perms = cur;
    const screens = ALL_SCREENS(); let lastG = "";
    $("#permBox").innerHTML = `<h3 style="margin:26px 0 10px;font-weight:400">صلاحيات: ${esc(m.full_name || m.email)}</h3>
      <div class="card" style="padding:6px 14px;overflow:auto"><table class="perm"><thead><tr><th>الشاشة / التقرير</th>${ACTIONS.map(a => `<th style="text-align:center"><label style="flex-direction:row;gap:4px;align-items:center;justify-content:center;color:inherit"><input type="checkbox" data-col="${a[0]}"> ${a[1]}</label></th>`).join("")}<th style="text-align:center">الكل</th></tr></thead><tbody>
      ${screens.map(s => { const head = s.g !== lastG ? `<tr><td colspan="8" style="background:var(--brand-soft);color:var(--brand-ink)">${esc(s.g)}</td></tr>` : ""; lastG = s.g;
        return head + `<tr data-res="${s.id}"><td>${esc(s.t)}</td>${ACTIONS.map(a => `<td style="text-align:center"><input type="checkbox" data-a="${a[0]}" ${cur[s.id]?.[a[0]] ? "checked" : ""}></td>`).join("")}<td style="text-align:center"><input type="checkbox" data-row></td></tr>`; }).join("")}
      </tbody></table></div><div class="row-actions" style="margin-top:14px"><button id="pmSave" class="btn primary">حفظ الصلاحيات</button><span id="pmMsg" class="sub" style="margin:0;align-self:center"></span></div>`;
    $("#permBox").scrollIntoView({ behavior: "smooth" });
    $("#permBox").onclick = async e => {
      const t = e.target;
      if (t.dataset.col) document.querySelectorAll(`#permBox input[data-a="${t.dataset.col}"]`).forEach(x => (x.checked = t.checked));
      if (t.hasAttribute("data-row")) t.closest("tr").querySelectorAll("input[data-a]").forEach(x => (x.checked = t.checked));
      if (t.id === "pmSave") {
        const out = [...document.querySelectorAll("#permBox tr[data-res]")].map(tr => { const o = { resource: tr.dataset.res }; tr.querySelectorAll("input[data-a]").forEach(x => (o[x.dataset.a] = x.checked)); return o; }).filter(o => ACTIONS.some(a => o[a[0]]));
        if (DEMO) { $("#pmMsg").textContent = "وضع المعاينة: لا يتم الحفظ."; return; }
        const { error } = await S.sb.rpc("set_user_permissions", { p_company: S.company.id, p_user: uid, p_perms: out });
        $("#pmMsg").textContent = error ? error.message : "تم الحفظ.";
      }
    };
  }

  /* ───── نموذج تنسيق الطباعة الموحّد (EPK — assets/js/elg-print.js): بيانات الشركة + تنسيق كل مستند ─────
     الإعدادات بتتحفظ في companies.settings->'print' بدالة set_company_print (ملف 0017_print_settings.sql)،
     ولو الملف لسه ما اتشغلش بتتحفظ على الجهاز ده بس لحد ما يتشغل. */
  const EPK_DOCS = [
    { k: "sales-inv", t: "فاتورة بيع", g: "المبيعات", party: "العميل", prefix: "SI", fields: ["branch", "party", "user", "status", "price", "disc", "notes"], sig: ["المحاسب", "المستلم"] },
    { k: "sales-issue", t: "أمر صرف مخزني", g: "المبيعات", party: "العميل", prefix: "GI", fields: ["branch", "party", "user", "status", "price", "disc", "notes"], sig: ["أمين المخزن", "المستلم"] },
    { k: "sales-ret", t: "مرتجع مبيعات", g: "المبيعات", party: "العميل", prefix: "SR", fields: ["branch", "party", "user", "status", "price", "disc", "notes"], sig: ["المحاسب", "العميل"] },
    { k: "buy-inv", t: "فاتورة شراء", g: "المشتريات والتوريد", party: "المورد", prefix: "PI", fields: ["branch", "party", "user", "status", "price", "disc", "notes"], sig: ["المحاسب", "المورد"] },
    { k: "buy-recv", t: "أمر توريد مخزني", g: "المشتريات والتوريد", party: "المورد", prefix: "GR", fields: ["branch", "party", "user", "status", "price", "disc", "notes"], sig: ["أمين المخزن", "المورد"] },
    { k: "buy-ret", t: "مرتجع مشتريات", g: "المشتريات والتوريد", party: "المورد", prefix: "PR", fields: ["branch", "party", "user", "status", "price", "disc", "notes"], sig: ["المحاسب", "المورد"] },
    { k: "receipt", t: "سند قبض", g: "الخزينة والبنوك", party: "من", prefix: "CR", fields: ["party", "user", "status", "price", "notes"], sig: ["المحاسب", "أمين الخزينة", "المستلم منه"] },
    { k: "payment", t: "سند صرف", g: "الخزينة والبنوك", party: "إلى", prefix: "CP", fields: ["party", "user", "status", "price", "notes"], sig: ["المحاسب", "أمين الخزينة", "المستلم"] },
    { k: "journal", t: "قيد يومية", g: "الحسابات", prefix: "JE", noPrice: true, fields: ["user", "notes"], sig: ["المحاسب", "المراجع"] },
    { k: "fin", t: "القوائم المالية (ميزان المراجعة / الدخل / الميزانية)", g: "التقارير", fields: [] },
    { k: "analytics", t: "تحليل المبيعات والمشتريات", g: "التقارير", fields: [] },
    { k: "an-inv", t: "تقرير تفصيلي بأرقام الفواتير", g: "التقارير", fields: ["party", "price", "disc"] },
    { k: "report", t: "التقارير والجداول (عام)", g: "التقارير", fmt: "a4l", fields: [] }
  ];
  const epkKey = () => "print." + ((S.company && S.company.id) || "demo");
  const epkBrand = () => { try { return getComputedStyle(document.documentElement).getPropertyValue("--brand").trim(); } catch (e) { return ""; } };
  function epkReady() {
    const E = window.EPK; if (!E) return null;
    E.init({
      app: "xoxo", docs: EPK_DOCS,
      get: () => (S.company && S.company.settings && S.company.settings.print) || LS.get(epkKey(), null),
      save: async c => {
        if (DEMO || !S.sb || !S.company || !S.company.id) { LS.set(epkKey(), c); return; }
        const { error } = await S.sb.rpc("set_company_print", { p_company: S.company.id, p_print: c });
        if (error) {
          if (/PGRST202|42883/.test(error.code || "") || /could not find the function|does not exist/i.test(error.message || "")) {
            LS.set(epkKey(), c); toast("اتحفظ على الجهاز ده بس — علشان يتطبق على كل الأجهزة لازم يتشغل ملف قاعدة البيانات 0017_print_settings.sql", 1); return;
          }
          throw new Error(error.message);
        }
        S.company.settings = { ...(S.company.settings || {}), print: c }; try { localStorage.removeItem("elg." + epkKey()); } catch (e) {}
      },
      logo: () => savedBranding().logo || "",
      coDefault: () => ({ name: (S.company && S.company.name) || "" }),
      color: () => savedBranding().color || epkBrand() || DEFAULT_COLOR,
      user: () => S.name || "",
      canEdit: () => DEMO || S.isAdmin || S.role === "owner",
      sample: epkSample
    });
    return E;
  }
  /* كل الطباعة بتعدي من هنا: k = مفتاح المستند في EPK_DOCS */
  function epkPrint(k, title, body, opt) {
    const E = epkReady(); if (!E) { window.print(); return; }
    E.print(k, title, body, opt);
  }
  const epkMeta = rows => `<div class="epk-meta meta">${rows.filter(Boolean).map(r => `<div${r[2] ? ` class="pf-${r[2]}"` : ""}><b>${r[0]}:</b> ${r[1]}</div>`).join("")}</div>`;
  /* جسم الفاتورة / الأمر المخزني / المرتجع — نفس بيانات شاشة المستند */
  function docPrintBody(D, cur, nm) {
    nm = nm || {};
    const goods = D.type === "goods_receipt" || D.type === "goods_issue", lines = cur.lines || [], charges = cur.charges || [];
    const sub = lines.reduce((t, l) => t + num(l.qty) * num(l.unit_price) - num(l.discount), 0), chg = charges.reduce((t, c) => t + num(c.amount), 0), tot = sub - num(cur.discount) + chg;
    const st = [["سُجّل", cur.created_at, cur.created_by], ["روجع", cur.reviewed_at, cur.reviewed_by], ["اعتُمد", cur.approved_at, cur.approved_by], ["رُحّل", cur.posted_at, cur.posted_by]].filter(x => x[1]);
    let h = epkMeta([["الرقم", `<span dir="ltr">${esc(cur.number)}</span>`], ["التاريخ", esc(cur.doc_date || "")], ["الحالة", esc(ST[cur.status] || ""), "status"],
      [esc(D.partyL), esc(cur.party ? lbl(cur.party) : "—"), "party"],
      cur.collector ? ["شركة الشحن / التحصيل", esc(lbl(cur.collector)), "party"] : null, cur.tracking_no ? ["رقم التتبع", `<span dir="ltr">${esc(cur.tracking_no)}</span>`] : null,
      nm.wh ? ["المخزن", esc(nm.wh), "branch"] : null, nm.br ? ["الفرع", esc(nm.br), "branch"] : null, nm.cc ? ["مركز التكلفة", esc(nm.cc), "branch"] : null,
      nm.link ? ["مرتبط بـ", esc(nm.link)] : null]);
    h += `<table><thead><tr><th>#</th><th>الصنف</th><th>الوصف</th>${goods ? "<th>مكان التسكين</th>" : ""}<th class="n">الكمية</th><th class="n pf-price">السعر</th><th class="n pf-price pf-disc">خصم</th><th class="n pf-price">الإجمالي</th></tr></thead><tbody>` +
      lines.map((l, i) => `<tr><td>${i + 1}</td><td>${esc(l.item ? lbl(l.item) : "")}</td><td>${esc(l.description || "")}</td>${goods ? `<td>${esc(l.location || (nm.loc && l.item && nm.loc[l.item.id]) || "")}</td>` : ""}<td class="n">${num(l.qty).toLocaleString(LOC)}</td><td class="n pf-price">${money(l.unit_price)}</td><td class="n pf-price pf-disc">${money(l.discount)}</td><td class="n pf-price">${money(num(l.qty) * num(l.unit_price) - num(l.discount))}</td></tr>`).join("") + `</tbody></table>`;
    if (!D.goods && !D.noch && charges.length) h += `<table class="pf-price"><thead><tr><th>مصروفات / إيرادات على الفاتورة</th><th>الحساب</th><th>البيان</th><th class="n">المبلغ</th></tr></thead><tbody>${charges.map(c => `<tr><td>${c.kind === "income" ? "إيراد" : "مصروف"}</td><td>${esc(c.account ? lbl(c.account) : "")}</td><td>${esc(c.description || "")}</td><td class="n">${money(c.amount)}</td></tr>`).join("")}</tbody></table>`;
    h += `<table class="pf-price" style="width:auto;min-width:260px;margin-inline-start:auto;margin-top:8px"><tr><td>المجموع</td><td class="n">${money(sub)}</td></tr><tr class="pf-disc"><td>الخصم</td><td class="n">${money(cur.discount)}</td></tr>${chg ? `<tr><td>المصروفات/الإيرادات</td><td class="n">${money(chg)}</td></tr>` : ""}<tr><td><b>الإجمالي</b></td><td class="n"><b>${money(tot)}</b></td></tr></table>`;
    if (cur.notes) h += `<div class="pf-notes" style="margin-top:8px"><b>ملاحظات:</b> ${esc(cur.notes)}</div>`;
    if (st.length) h += `<div class="pf-user" style="margin-top:8px;font-size:.88em;color:#444">${st.map(x => `<span style="margin-inline-end:16px"><b>${x[0]}:</b> ${new Date(x[1]).toLocaleString(LOC)}${x[2] && nm.who ? " — " + esc(nm.who(x[2])) : ""}</span>`).join("")}</div>`;
    return h;
  }
  /* جسم سند القبض / الصرف */
  function cashPrintBody(id, D, c) {
    const fee = id === "receipt" ? num(c.fee_amount) : 0;
    let h = epkMeta([["الرقم", `<span dir="ltr">${esc(c.number)}</span>`], ["التاريخ", esc(c.doc_date || "")], ["الحالة", esc(ST[c.status] || ""), "status"],
      [esc(D.partyL), esc(c.party ? lbl(c.party) : "—"), "party"], ["الطريقة", esc(METH[c.method] || "")],
      c.method === "cheque" && c.cheque_no ? ["رقم الشيك", `<span dir="ltr">${esc(c.cheque_no)}</span>`] : null, c.method === "cheque" && c.cheque_bank ? ["البنك", esc(c.cheque_bank)] : null, c.method === "cheque" && c.cheque_due ? ["تاريخ الاستحقاق", esc(c.cheque_due)] : null,
      c.counter ? ["حساب مقابل", esc(lbl(c.counter))] : null]);
    h += `<table class="pf-price" style="margin-top:10px"><tr><td style="width:40%"><b>المبلغ</b></td><td class="n" style="font-size:1.3em"><b>${money(c.total)}</b></td></tr>${fee ? `<tr><td>رسوم تُخصم</td><td class="n">${money(fee)}</td></tr><tr><td><b>الصافي</b></td><td class="n"><b>${money(num(c.total) - fee)}</b></td></tr>` : ""}</table>`;
    if (c.notes) h += `<div class="pf-notes" style="margin-top:8px"><b>البيان / ملاحظات:</b> ${esc(c.notes)}</div>`;
    if (c.created_at) h += `<div class="pf-user" style="margin-top:8px;font-size:.88em;color:#444"><b>سُجّل:</b> ${new Date(c.created_at).toLocaleString(LOC)}${c.posted_at ? ` <b style="margin-inline-start:14px">رُحّل:</b> ${new Date(c.posted_at).toLocaleString(LOC)}` : ""}</div>`;
    return h;
  }
  /* جسم القيد اليومي */
  function journalPrintBody(e) {
    const L = e.lines || [], d = L.reduce((t, l) => t + num(l.debit), 0), c = L.reduce((t, l) => t + num(l.credit), 0);
    return epkMeta([["رقم القيد", `<span dir="ltr">#${esc(e.number)}</span>`], ["التاريخ", esc(e.entry_date || "")], ["النوع", e.document_id ? "تلقائي (من مستند)" : "يدوي"], e.description ? ["البيان", esc(e.description), "notes"] : null]) +
      `<table><thead><tr><th>الحساب</th><th class="n">مدين</th><th class="n">دائن</th></tr></thead><tbody>${L.map(l => `<tr><td>${esc(l.account ? lbl(l.account) : "")}</td><td class="n">${money(l.debit)}</td><td class="n">${money(l.credit)}</td></tr>`).join("")}</tbody><tfoot><tr><td><b>الإجمالي</b></td><td class="n"><b>${money(d)}</b></td><td class="n"><b>${money(c)}</b></td></tr></tfoot></table>`;
  }
  /* معاينة شاشة الإعدادات بنفس دوال الطباعة الحقيقية وبيانات تجريبية */
  function epkSample(k) {
    const it = (code, name) => ({ id: code, code, name }), now = new Date().toISOString(), today = now.slice(0, 10);
    const D = DT[k];
    if (D) return docPrintBody(D, { number: (EPK_DOCS.find(x => x.k === k) || {}).prefix + "-000123", doc_date: today, status: "approved", party: it("C-001", D.party === "supplier" ? "شركة النور للتوريدات" : "منى أحمد"), discount: 10, notes: "مثال للملاحظات على المستند.", created_at: now, approved_at: now,
      collector: D.type === "sales_invoice" ? it("SH-01", "شركة شحن تجريبية") : null, tracking_no: D.type === "sales_invoice" ? "TRK-5501" : "",
      lines: [{ item: it("SKU-101", "كريم مرطب 50 مل"), description: "", location: "ممر 2 / رف 3", qty: 2, unit_price: 150, discount: 0 }, { item: it("SKU-205", "أحمر شفاه"), description: "لون 12", location: "ممر 1 / رف 1", qty: 5, unit_price: 40, discount: 20 }],
      charges: D.goods || D.noch ? [] : [{ kind: "expense", account: it("4105", "مصاريف شحن"), description: "شحن", amount: 50 }] }, { wh: "المخزن الرئيسي", br: "الفرع الرئيسي", who: () => S.name || "أحمد" });
    if (CD[k]) return cashPrintBody(k, CD[k], { number: (k === "receipt" ? "CR" : "CP") + "-000045", doc_date: today, status: "posted", party: it("C-001", "منى أحمد"), method: "cash", total: 1250, fee_amount: k === "receipt" ? 25 : 0, notes: "سداد فاتورة SI-000123", created_at: now, posted_at: now });
    if (k === "journal") return journalPrintBody({ number: 128, entry_date: today, description: "قيد تسوية تجريبي", lines: [{ account: it("1101", "الخزينة"), debit: 500, credit: 0 }, { account: it("4101", "إيرادات المبيعات"), debit: 0, credit: 500 }] });
    return null;
  }
  function printSetPage() {
    setCrumb("الإعدادات", "بيانات الشركة وتنسيق الطباعة");
    const E = epkReady();
    $("#view").innerHTML = `<div id="epkBox" style="--acc:var(--brand);--mu:var(--muted);--tx:var(--ink);--in:var(--card)"></div>`;
    if (!E) { $("#epkBox").innerHTML = `<div class="soon">ملف الطباعة ما اتحمّلش — حدّث الصفحة.</div>`; return renderNav(); }
    E.screen($("#epkBox"), { logoHint: "اللوجو ولون الهوية بيتاخدوا من «بيانات الشركة والهوية». الحفظ لمالك الشركة أو مدير المنصة." });
    renderNav();
  }

  /* ───── الطباعة والتصدير (Excel / Google Sheets / PDF) لأي جدول داخل الشاشة ───── */
  function tableData(tbl) {
    const heads = [...tbl.querySelectorAll("thead th")]; const keep = heads.map(h => h.textContent.trim() !== "");
    const clean = c => c.innerText.replace(/\s+/g, " ").trim();
    const rows = [...tbl.querySelectorAll("tbody tr")].filter(tr => tr.children.length === heads.length).map(tr => [...tr.children].filter((_, i) => keep[i]).map(clean));
    return { head: heads.filter((_, i) => keep[i]).map(clean), rows };
  }
  const fname = () => ((($("#crumb").textContent || "تقرير").replace(/[\\/:*?"<>|]/g, "-").replace(/\s+/g, "_")) + "_" + new Date().toISOString().slice(0, 10));
  function printTable(d) {
    const t = ($("#crumb").textContent || "تقرير").trim();
    epkPrint("report", t.split(" / ").pop() || t, `<table><thead><tr>${d.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${d.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
  }
  function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function download(name, blob) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }
  const csv = d => "\ufeff" + [d.head, ...d.rows].map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\r\n");
  async function exportExcel(d) {
    try {
      if (!window.XLSX) await loadScript("https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js");
      const ws = XLSX.utils.aoa_to_sheet([d.head, ...d.rows]); ws["!cols"] = d.head.map(() => ({ wch: 20 }));
      const wb = XLSX.utils.book_new(); wb.Workbook = { Views: [{ RTL: true }] }; XLSX.utils.book_append_sheet(wb, ws, "تقرير"); XLSX.writeFile(wb, fname() + ".xlsx");
    } catch { download(fname() + ".csv", new Blob([csv(d)], { type: "text/csv;charset=utf-8" })); }
  }
  async function exportSheets(d) {
    const tsv = [d.head, ...d.rows].map(r => r.join("\t")).join("\n");
    try { await navigator.clipboard.writeText(tsv); alert("تم نسخ الجدول. سيفتح Google Sheets، اضغط داخل الخلية A1 ثم Ctrl+V للصق."); }
    catch { download(fname() + ".csv", new Blob([csv(d)], { type: "text/csv;charset=utf-8" })); alert("تم تنزيل الملف. في Google Sheets اختر File ← Import لرفعه."); }
    window.open("https://sheets.new", "_blank");
  }
  const expTable = v => [...v.querySelectorAll("table:not(.perm)")].find(t => !t.closest(".epk-w"));
  function decorateExport() {
    const v = $("#view"), t = expTable(v);
    const bar = v.querySelector(".xbar");
    if (!t) { if (bar) bar.remove(); return; }
    if (bar) return;
    const el = document.createElement("div"); el.className = "xbar";
    el.innerHTML = `<button data-x="print">${icon("file")}طباعة</button><button data-x="pdf">${icon("file")}PDF</button><button data-x="xlsx">${icon("chart")}Excel</button><button data-x="gs">${icon("grid")}Google Sheets</button>`;
    const anchor = v.querySelector(".tabs") || v.querySelector("p.sub") || v.firstChild; anchor.after ? anchor.after(el) : v.prepend(el);
    el.onclick = e => {
      const b = e.target.closest("button"); if (!b) return; const d = tableData(expTable(v));
      if (!d.rows.length) { alert("لا توجد بيانات للتصدير."); return; }
      ({ print: () => printTable(d), pdf: () => { alert("في نافذة الطباعة اختر الوجهة: Save as PDF (حفظ بصيغة PDF)."); printTable(d); }, xlsx: () => exportExcel(d), gs: () => exportSheets(d) })[b.dataset.x]();
    };
  }


  /* ───── ربط دفترة: فحص وسحب (قراءة فقط) إلى صندوق الوارد ───── */
  function daftraPage() {
    setCrumb("الربط والتكامل", "دفترة (سحب البيانات)");
    const res = [["account_groups", "مجموعات الحسابات (للشجرة)"], ["accounts", "الدليل المحاسبي"], ["clients", "العملاء"], ["suppliers", "الموردون"], ["products", "الأصناف"], ["invoices", "فواتير المبيعات"], ["purchase_invoices", "فواتير المشتريات"], ["journals", "القيود"]];
    $("#view").innerHTML = `<h2>ربط دفترة</h2><p class="sub">قراءة فقط. كل ما يُسحب ينزل في صندوق الوارد معلقاً، ولا يدخل الحسابات إلا بعد الاعتماد.</p>
      <div class="card" style="max-width:640px;display:flex;flex-direction:column;gap:14px">
        <div><button id="dfProbe" class="btn">1) فحص الاتصال والمسارات</button></div>
        <label>المورد المطلوب سحبه<select id="dfRes" class="sel">${res.map(r => `<option value="${r[0]}">${r[1]}</option>`).join("")}</select></label>
        <label>من تاريخ (اختياري، للفواتير والقيود)<input id="dfFrom" type="date"></label>
        <div><button id="dfPull" class="btn primary">2) سحب إلى صندوق الوارد</button></div>
        <pre id="dfOut" class="payload" style="max-width:none;white-space:pre-wrap"></pre>
      </div>`;
    const call = async body => {
      $("#dfOut").textContent = "جارٍ التنفيذ…";
      if (DEMO) { $("#dfOut").textContent = "وضع المعاينة: لا يوجد اتصال."; return; }
      const { data, error } = await S.sb.functions.invoke("daftra-sync", { body: { company_slug: S.company.slug, ...body } });
      let msg = data; if (error && error.context && error.context.json) { try { msg = await error.context.json(); } catch {} } else if (error) msg = { error: error.message };
      $("#dfOut").textContent = JSON.stringify(msg, null, 1);
    };
    $("#dfProbe").onclick = () => call({ action: "probe" });
    $("#dfPull").onclick = () => call({ action: "pull", resource: $("#dfRes").value, from: $("#dfFrom").value || undefined });
    renderNav();
  }
  /* ───── هوية الشركة (لون / خط / شعار) ───── */
  const FONTS = { "Cairo": "Cairo:wght@400;500;600;700", "IBM Plex Sans Arabic": "IBM+Plex+Sans+Arabic:wght@300;400;500;600", "Tajawal": "Tajawal:wght@300;400;500;700", "Noto Kufi Arabic": "Noto+Kufi+Arabic:wght@300;400;500;600", "Almarai": "Almarai:wght@300;400;700" };
  const DEFAULT_COLOR = "#29A8E0", DEFAULT_FONT = "Cairo";
  function mix(hex, to, t) {
    const h = hex.replace("#", ""), c = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16));
    return "#" + c.map((v, i) => Math.round(v + (to[i] - v) * t).toString(16).padStart(2, "0")).join("");
  }
  function applyBranding(b) {
    b = b || {};
    const r = document.documentElement.style, H = document.documentElement;
    const c = /^#[0-9a-f]{6}$/i.test(b.color || "") ? b.color : DEFAULT_COLOR;
    r.setProperty("--brand", c); r.setProperty("--brand-ink", mix(c, [0, 0, 0], 0.25));
    const dk = (localStorage.getItem("elg_mode") || b.mode) === "dark", base = dk ? [24, 32, 43] : [255, 255, 255];
    r.setProperty("--brand-soft", mix(c, base, dk ? 0.78 : 0.88)); r.setProperty("--brand-line", mix(c, base, dk ? 0.6 : 0.65));
    r.setProperty("--sec", /^#[0-9a-f]{6}$/i.test(b.secondary || "") ? b.secondary : "#6B7280");
    r.setProperty("--r", (b.radius != null ? b.radius : 12) + "px");
    if (!localStorage.getItem("elg_fs")) r.setProperty("--fs", (b.fsize || 15) + "px");
    H.dataset.mode = localStorage.getItem("elg_mode") || b.mode || "light";
    H.dataset.sb = ["light", "brand", "dark"].includes(b.sidebar) ? b.sidebar : "light";
    const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = c;
    const f = FONTS[b.font] ? b.font : DEFAULT_FONT;
    loadFont(f); r.setProperty("--font", '"' + f + '"');
    const bt = $(".sb-brand"); if (!bt) return;
    const name = S.company?.name || "ELG MAX";
    renderElgFoot(b.elgLogo || null);
    bt.classList.toggle("big", !!b.logo);
    bt.innerHTML = (b.logo ? `<img class="sb-logo" src="${b.logo}" alt="">` : `<svg viewBox="0 0 64 64" width="28" height="28"><path d="M32 6l22 13v26L32 58 10 45V19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`) + `<span class="sb-brand-text">${esc(S.company ? name : "ELG MAX")}</span>`;
  }
  const savedBranding = () => S.company?.settings?.branding || {};

  const PRESETS = { sportx: ["#29A8E0", "#6B7280"], elg: ["#0F2A4A", "#C9A227"], emerald: ["#059669", "#334155"], violet: ["#7C3AED", "#64748B"], rose: ["#E11D48", "#475569"], orange: ["#EA580C", "#57534E"], teal: ["#0D9488", "#1E293B"], black: ["#111827", "#6B7280"] };
  const PRE_NAME = { sportx: "سبورت إكس", elg: "ELG", emerald: "زمردي", violet: "بنفسجي", rose: "وردي", orange: "برتقالي", teal: "تركواز", black: "أسود" };
  const FONT_NOTE = { "Cairo": "الخط الافتراضي، واضح وعصري", "IBM Plex Sans Arabic": "رسمي وهادئ", "Tajawal": "خفيف ومناسب للجداول", "Noto Kufi Arabic": "كوفي هندسي", "Almarai": "مستدير وودود" };
  const loadFont = f => { const id = "font-" + f.replace(/\W/g, ""); if (FONTS[f] && !document.getElementById(id)) { const l = document.createElement("link"); l.rel = "stylesheet"; l.id = id; l.href = "https://fonts.googleapis.com/css2?family=" + FONTS[f] + "&display=swap"; document.head.appendChild(l); } };
  function brandingPage() {
    setCrumb("الإعدادات", "بيانات الشركة والهوية");
    const b = { ...savedBranding() }; let logo = b.logo || null, sb = b.sidebar || "light", elg = b.elgLogo || null;
    let T = { preset: b.preset || "sportx", color: /^#[0-9a-f]{6}$/i.test(b.color || "") ? b.color : DEFAULT_COLOR, secondary: b.secondary || "#6B7280", mode: b.mode || "light", radius: b.radius != null ? b.radius : 12, fsize: b.fsize || 15, font: FONTS[b.font] ? b.font : DEFAULT_FONT };
    Object.keys(FONTS).forEach(loadFont);
    $("#view").innerHTML = `<h2>بيانات الشركة والهوية</h2><p class="sub">${esc(S.company?.name || "")}، التغييرات تظهر مباشرة على الشاشة، ولا تُحفظ إلا بزر الحفظ.</p>
      <div class="card noprint" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px">${icon("file")}<div style="flex:1;min-width:220px"><b>بيانات الشركة وتنسيق الطباعة</b><div class="sub" style="margin:2px 0 0">العنوان والتليفونات والرقم الضريبي، ومقاس وشكل كل مستند مطبوع (فواتير، أوامر مخزنية، سندات، قيود، تقارير).</div></div><a class="btn primary sm" href="#/p/print-set">فتح ←</a></div>
      <div class="brand-grid">
        <div class="card brand-col">
          <h3>الألوان الجاهزة</h3>
          <div class="pre-sw" id="bPre">${Object.keys(PRESETS).map(k => `<span class="psw" data-k="${k}"><i><b style="background:${PRESETS[k][0]}"></b><b style="background:${PRESETS[k][1]}"></b></i>${PRE_NAME[k]}</span>`).join("")}</div>
          <div class="brand-4">
            <label>اللون الأساسي<input id="bColor" type="color" style="height:42px;padding:3px"></label>
            <label>اللون الثانوي<input id="bSec" type="color" style="height:42px;padding:3px"></label>
            <label>الوضع<div class="mode-sw" id="bMode"><button type="button" data-m="light">فاتح</button><button type="button" data-m="dark">داكن</button></div></label>
            <label class="sld">استدارة الزوايا: <b id="rv"></b><input id="bRad" type="range" min="0" max="22"></label>
          </div>
          <label class="sld" style="max-width:320px">حجم الخط: <b id="fv"></b><input id="bFs" type="range" min="12" max="19"></label>
          <h3>نمط الخط</h3>
          <div class="fonts" id="bFonts">${Object.keys(FONTS).map(f => `<button type="button" class="fcard" data-f="${f}" style="font-family:'${f}'"><b>${f}</b><span>أهلاً بك في ELG MAX — فاتورة بيع رقم ١٢٣٤ بقيمة ٨٥٠٫٥٠ ج.م</span><small>${FONT_NOTE[f] || ""}</small></button>`).join("")}</div>
          <h3>لون القائمة الجانبية</h3>
          <div class="sb-pick" id="bSb">${[["light", "فاتحة", "var(--card)"], ["brand", "بلون الهوية", "linear-gradient(180deg,var(--brand),var(--brand-ink))"], ["dark", "داكنة", "#14222b"]].map(x => `<button type="button" class="sbp" data-sb="${x[0]}"><i style="background:${x[2]}"></i>${x[1]}</button>`).join("")}</div>
          <h3>الشعارات</h3>
          <div class="g2b">
            <label class="drop" id="bDrop"><input id="bLogo" type="file" accept="image/*" hidden><div id="bLogoPrev"></div><span>شعار الشركة العميلة (PNG أو JPG)</span></label>
            <label class="drop"><input id="bElg" type="file" accept="image/*" hidden><div id="bElgPrev"></div><span>شعار ELG (يظهر أسفل القائمة)</span></label>
          </div>
          <div class="row-actions"><button id="bSave" class="btn primary">حفظ</button><button id="bReset" class="btn ghost">رجوع للافتراضي</button><button id="bRmLogo" class="btn ghost">إزالة الشعار</button></div>
        </div>
        <div class="card brand-col"><h3>معاينة</h3>
          <div class="prev"><div class="prev-top"><span class="prev-logo"></span><b>${esc(S.company?.name || "اسم الشركة")}</b></div>
            <div class="prev-body"><div class="kpi" style="min-width:0"><div class="k">مبيعات الشهر</div><div class="v">٨٥٠٬٥٠٠</div></div>
              <div class="row-actions" style="margin:12px 0"><button class="btn primary" type="button">حفظ</button><button class="btn sec" type="button">ثانوي</button><button class="btn" type="button">إلغاء</button><span class="tag approved">معتمد</span><span class="tag pending">مسودة</span></div>
              <table><thead><tr><th>الصنف</th><th>الكمية</th><th>السعر</th></tr></thead><tbody><tr><td>صنف تجريبي</td><td>2</td><td>200</td></tr><tr><td>صنف آخر</td><td>5</td><td>75</td></tr></tbody></table></div></div>
        </div>
      </div>`;
    const cur = () => ({ color: T.color, secondary: T.secondary, mode: T.mode, radius: T.radius, fsize: T.fsize, font: T.font, preset: T.preset, sidebar: sb, ...(logo ? { logo } : {}), ...(elg ? { elgLogo: elg } : {}) });
    const sync = () => {
      applyBranding(cur()); $("#bColor").value = T.color; $("#bSec").value = T.secondary; $("#bRad").value = T.radius; $("#rv").textContent = T.radius; $("#bFs").value = T.fsize; $("#fv").textContent = T.fsize;
      document.querySelectorAll(".psw").forEach(x => x.classList.toggle("on", x.dataset.k === T.preset));
      document.querySelectorAll("#bMode button").forEach(x => x.classList.toggle("on", x.dataset.m === T.mode));
      document.querySelectorAll(".fcard").forEach(x => x.classList.toggle("on", x.dataset.f === T.font));
      document.querySelectorAll(".sbp").forEach(x => x.classList.toggle("on", x.dataset.sb === sb));
      $("#bLogoPrev").innerHTML = logo ? `<img src="${logo}" style="max-height:64px;max-width:200px">` : ""; $("#bElgPrev").innerHTML = elg ? `<img src="${elg}" style="max-height:40px;max-width:120px">` : "";
      const pl = document.querySelector(".prev-logo"); if (pl) pl.innerHTML = logo ? `<img src="${logo}" style="height:26px">` : `<svg viewBox="0 0 64 64" width="24" height="24"><path d="M32 6l22 13v26L32 58 10 45V19z" fill="none" stroke="currentColor" stroke-width="3"/></svg>`;
      renderElgFoot(elg);
    };
    document.querySelectorAll(".psw").forEach(x => (x.onclick = () => { const k = x.dataset.k; T.preset = k; T.color = PRESETS[k][0]; T.secondary = PRESETS[k][1]; sync(); }));
    $("#bColor").oninput = e => { T.color = e.target.value; T.preset = ""; sync(); };
    $("#bSec").oninput = e => { T.secondary = e.target.value; T.preset = ""; sync(); };
    $("#bRad").oninput = e => { T.radius = +e.target.value; sync(); };
    $("#bFs").oninput = e => { T.fsize = +e.target.value; sync(); };
    document.querySelectorAll("#bMode button").forEach(x => (x.onclick = () => { T.mode = x.dataset.m; localStorage.removeItem("elg_mode"); sync(); }));
    document.querySelectorAll(".fcard").forEach(x => (x.onclick = () => { T.font = x.dataset.f; sync(); }));
    document.querySelectorAll(".sbp").forEach(x => (x.onclick = () => { sb = x.dataset.sb; sync(); }));
    const readImg = (inp, set) => { inp.onchange = e => { const file = e.target.files[0]; if (!file) return; const img = new Image(), url = URL.createObjectURL(file); img.onload = () => { const k = Math.min(1, 240 / Math.max(img.width, img.height)), cv = document.createElement("canvas"); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height); set(cv.toDataURL("image/png")); URL.revokeObjectURL(url); sync(); }; img.src = url; }; };
    readImg($("#bLogo"), v => (logo = v)); readImg($("#bElg"), v => (elg = v));
    $("#bRmLogo").onclick = () => { logo = null; sync(); };
    $("#bReset").onclick = () => { T = { preset: "sportx", color: DEFAULT_COLOR, secondary: "#6B7280", mode: "light", radius: 12, fsize: 15, font: DEFAULT_FONT }; sb = "light"; logo = null; sync(); };
    $("#bSave").onclick = async () => {
      const nb = cur();
      if (!DEMO) {
        const { error } = await S.sb.rpc("set_company_branding", { p_company: S.company.id, p_branding: nb });
        if (error) { toast("تعذر الحفظ: " + error.message, 1); return; }
      }
      S.company.settings = { ...(S.company.settings || {}), branding: nb };
      toast("تم حفظ الهوية ✓"); applyBranding(nb);
    };
    sync(); renderNav();
  }
  function renderElgFoot(src) {
    const f = $(".sb-foot"); if (!f) return; let w = f.querySelector(".pw-elg");
    if (!w) { w = document.createElement("div"); w.className = "pw-elg"; f.prepend(w); }
    w.innerHTML = src ? `<span>Powered by</span><img src="${src}" alt="ELG">` : "";
  }

  function renderSwitch() {
    const sel = $("#coSwitch"); sel.classList.toggle("hidden", S.companies.length < 2);
    sel.innerHTML = S.companies.map(c => `<option value="${c.id}" ${c.id === S.company?.id ? "selected" : ""}>${esc(c.name)}</option>`).join("");
  }
  async function switchCompany(id) {
    const c = S.companies.find(x => x.id === id) || S.companies[0]; if (!c) return;
    S.company = c; S.role = S.memberRoles[c.id] || (S.isAdmin ? "مدير المنصة" : ""); LS.set("company", c.id);
    S.inboxCache = null; await loadPerms(); renderNav(); renderSwitch(); applyBranding(savedBranding());
    $("#whoFoot").textContent = c.name + (S.role ? " · " + S.role : "") + " · ELG MAX";
    if (!DEMO) loadInbox().then(() => { setBadge(); }); else setBadge();
    route();
  }

  /* ───── الأحداث ───── */
  function bind() {
    document.querySelectorAll("[data-i]").forEach(b => { b.insertAdjacentHTML("afterbegin", icon(b.dataset.i)); });
    $("#nav").addEventListener("click", e => {
      const h = e.target.closest(".g-head"); if (!h) return;
      const id = h.dataset.g;
      /* الضغط على اسم القسم يفتح شاشة المربعات، وفتح البنود تحته بزرار + بس */
      if (!e.target.closest(".pm") || h.dataset.hub) { location.hash = "#/g/" + id; return; }
      S.open.has(id) ? S.open.delete(id) : S.open.add(id); renderNav();
    });
    $("#btnExpandAll").onclick = () => { MENU.filter(g => g.c).forEach(g => S.open.add(g.id)); renderNav(); };
    $("#btnCollapseAll").onclick = () => { S.open.clear(); renderNav(); };
    $("#btnRail").onclick = () => { S.rail = !S.rail; LS.set("rail", S.rail); applyLayout(); };
    $("#btnDrawer").onclick = () => $("#app").classList.toggle("drawer");
    $("#overlay").onclick = () => $("#app").classList.remove("drawer");
    $("#vmList").onclick = () => { S.mode = "list"; LS.set("mode", "list"); applyLayout(); };
    $("#vmTiles").onclick = () => { S.mode = "tiles"; LS.set("mode", "tiles"); applyLayout(); };
    $("#btnInboxTop").onclick = () => (location.hash = "#/p/inbox");
    $("#view").addEventListener("click", async e => {
      const t = e.target.closest(".tabs button[data-f]"); if (t) { inboxFilter = t.dataset.f; inbox(); return; }
      const bb = e.target.closest("button[data-b]"); if (bb) { reviewBatch(bb.dataset.src, bb.dataset.b); return; }
      if (e.target.closest("button[data-imp]")) { importAccounts(); return; }
      if (e.target.closest("button[data-impm]")) { importMasters(); return; }
      const sl = e.target.closest("a[data-src]"); if (sl) { e.preventDefault(); inboxSource = sl.dataset.src; inboxFilter = "all"; inbox(); return; }
      const pb = e.target.closest("[data-perm]"); if (pb) { openPerms(pb.dataset.perm); return; }
      const wb = e.target.closest("[data-pw]");
      if (wb) {
        const pw = prompt("اكتب كلمة المرور الجديدة (8 أحرف على الأقل):"); if (!pw) return;
        const r = await S.sb.functions.invoke("swift-service", { body: { action: "reset", company_id: S.company.id, user_id: wb.dataset.pw, password: pw } });
        const err = r.error ? (await (r.error.context?.json?.().catch(() => null)))?.error || r.error.message : (r.data && r.data.error) || null;
        alert(err || "تم تغيير كلمة المرور."); return;
      }
      const a = e.target.closest("button[data-a][data-id]"); if (a) review(a.dataset.id, a.dataset.a);
    });
    $("#btnLogout").onclick = logout;
    window.addEventListener("hashchange", route);
    new MutationObserver(() => decorateExport()).observe($("#view"), { childList: true, subtree: true });
    $("#coSwitch").onchange = e => switchCompany(e.target.value);
  }

  /* ───── الدخول ───── */
  /* خروج والدخول بحساب تاني: الجلسة تتقفل على السيرفر (الجهاز ده بس) + مسح مفتاح دخول البرنامج من التخزين، وباقي إعدادات الجهاز زي ما هي */
  async function logout() {
    if (DEMO) { location.href = location.pathname; return; }
    const b = $("#btnLogout"); if (b) b.disabled = true;
    try { await Promise.race([S.sb.auth.signOut({ scope: "local" }), new Promise(r => setTimeout(r, 3000))]); } catch {}
    try {
      const pre = "sb-" + new URL(CFG.SUPABASE_URL).hostname.split(".")[0] + "-auth-token";
      [localStorage, sessionStorage].forEach(st => Object.keys(st).filter(k => k.startsWith(pre)).forEach(k => st.removeItem(k)));
      sessionStorage.setItem("elg_out_msg", "1");
    } catch {}
    location.reload();
  }
  async function enter() {
    $("#login").classList.add("hidden"); $("#app").classList.remove("hidden");
    $("#who").textContent = S.name || ""; $("#whoFoot").textContent = (S.company?.name || "") + (S.role ? " · " + S.role : "") + " · ELG MAX";
    $("#demoBar").classList.toggle("hidden", !DEMO);
    applyLayout(); renderSwitch(); applyBranding(savedBranding()); route();
    if (!DEMO) loadInbox().then(setBadge); else setBadge();
  }
  // الدخول الخاص بشركة: ?c=slug أو أول جزء من الدومين الفرعي (مثل xoxo.elgmax.com) أو آخر شركة دخلت بها هذا الجهاز
  function companySlug() {
    const q = new URLSearchParams(location.search).get("c"); if (q) return q;
    const parts = location.hostname.split("."); if (parts.length >= 3 && !/workers\.dev|pages\.dev/.test(location.hostname) && !["www", "erp", "app"].includes(parts[0])) return parts[0];
    return LS.get("slug", null);
  }
  function clientHero(co, big) {
    const b = co.branding || {};
    return (b.logo ? `<img src="${b.logo}" alt="" style="height:${big ? 84 : 44}px;max-width:220px;object-fit:contain">` : "") + `<div class="${big ? "splash-name" : ""}" style="${big ? "letter-spacing:.1em" : "font-weight:500"}">${esc(co.name)}</div>`;
  }
  async function boot() {
    bind();
    if (DEMO) { setTimeout(() => $("#splash").classList.add("out"), 1300); S.name = "مستخدم تجريبي"; S.company = { name: "شركة تجريبية" }; S.role = "owner"; return setTimeout(enter, 1300); }
    if (!window.supabase) { setTimeout(() => $("#splash").classList.add("out"), 1300); $("#login").classList.remove("hidden"); $("#loginErr").textContent = "تعذر تحميل مكتبة الاتصال. تأكد من الإنترنت."; return; }
    S.sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { db: { schema: "erp" } });
    // 1) شعار ELG ثم 2) شعار العميل ثم 3) شاشة الدخول
    let co = null; const slug = companySlug();
    if (slug) { try { const r = await Promise.race([S.sb.rpc("company_public", { p_slug: slug }), new Promise(r => setTimeout(() => r(null), 1500))]); co = r && r.data; } catch {} }
    let t = 1300;
    if (co) {
      applyBranding(co.branding);
      setTimeout(() => { const sp = $("#splash"); sp.innerHTML = clientHero(co, true); sp.style.animation = "fade .6s ease"; }, 1200);
      $(".login-brand").innerHTML = clientHero(co, false); $(".login-brand").style.flexDirection = "column"; t = 2600;
    }
    setTimeout(() => $("#splash").classList.add("out"), t);
    const { data } = await S.sb.auth.getSession();
    if (data.session) { setTimeout(() => {}, 0); return afterLogin(data.session); }
    let outMsg = false; try { outMsg = sessionStorage.getItem("elg_out_msg") === "1"; sessionStorage.removeItem("elg_out_msg"); } catch {}
    setTimeout(() => { $("#login").classList.remove("hidden"); if (outMsg) { $("#email").value = ""; $("#password").value = ""; try { $("#email").focus(); } catch {} toast("اتسجل الخروج — ادخل بأي حساب"); } }, Math.max(0, t - 300));
    $("#loginForm").onsubmit = async e => {
      e.preventDefault(); $("#loginErr").textContent = "";
      const { data, error } = await S.sb.auth.signInWithPassword({ email: $("#email").value.trim(), password: $("#password").value });
      if (error) { $("#loginErr").textContent = "بيانات الدخول غير صحيحة"; return; }
      afterLogin(data.session);
    };
  }
  async function afterLogin(session) {
    S.session = session;
    const [mem, adm, cos] = await Promise.all([
      S.sb.from("company_members").select("role, full_name, company_id").eq("user_id", session.user.id),
      S.sb.rpc("is_platform_admin"),
      S.sb.from("companies").select("id,name,slug,settings").order("name")
    ]);
    S.isAdmin = adm.data === true; S.companies = cos.data || [];
    S.memberRoles = Object.fromEntries((mem.data || []).map(m => [m.company_id, m.role]));
    if (cos.error || !S.companies.length) {
      $("#login").classList.remove("hidden");
      $("#loginErr").textContent = "هذا المستخدم غير مرتبط بأي شركة. تواصل مع مدير النظام.";
      await S.sb.auth.signOut(); return;
    }
    S.name = (mem.data || []).find(m => m.full_name)?.full_name || session.user.email;
    const want = LS.get("company", null);
    const c = S.companies.find(x => x.id === want) || S.companies[0];
    S.company = c; S.role = S.memberRoles[c.id] || (S.isAdmin ? "مدير المنصة" : "");
    LS.set("slug", c.slug); await loadPerms(); enter();
  }
  if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !DEMO) navigator.serviceWorker.register("sw.js").catch(() => {});
  if (DEMO) window.__S = S;
  boot();
})();

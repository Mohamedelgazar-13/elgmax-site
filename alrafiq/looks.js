// ===== أشكال «الرفيق» حسب السن والنوع =====
// رسومات أصلية (SVG و CSS) حوالين المحتوى بس — نص المصحف والأذكار مش بيتلمس في أي شكل.
// الاختيار محفوظ على الجهاز في kh_look.style
var STY = (function(){
  var PACKS = {
    kids1: { n: 'أطفال صغار', age: 'من ١ لـ ٦ سنين', th: 'st_kids1', tf: 'Baloo Bhaijaan 2', bf: 'Baloo Bhaijaan 2' },
    kids2: { n: 'أطفال', age: 'من ٦ لـ ١٢ سنة', th: 'st_kids2', tf: 'Lemonada', bf: 'Cairo' },
    teen:  { n: 'شباب', age: 'من ١٢ لـ ١٨ سنة', th: 'st_teen', tf: 'Changa', bf: 'Changa' },
    adult: { n: 'الكبار', age: 'من ١٨ سنة وأكتر', th: 'st_adult', tf: 'Amiri', bf: 'Tajawal' },
    men:   { n: 'رجالي', age: 'ألوان هادية وقوية', th: 'st_men', tf: 'Reem Kufi', bf: 'Cairo' },
    women: { n: 'نسائي', age: 'ألوان ناعمة وورد', th: 'st_women', tf: 'El Messiri', bf: 'Almarai' }
  };
  // [أساسي، غامق، فاتح، مميز، مميز فاتح، الخلفية، أول الهيدر، آخر الهيدر، لون كلام الهيدر]
  var TH = {
    st_kids1: ['#ff7a45', '#1f4e79', '#fff1e6', '#2eaa5c', '#e3f7e9', '#fffaf0', '#8fd3ff', '#e3f5ff', '#1f4e79'],
    st_kids2: ['#6a3fd1', '#2e1a6b', '#efe9ff', '#ffb300', '#fff5d6', '#f5f2ff', '#1d1457', '#5a35b8', '#ffffff'],
    st_teen:  ['#4f46e5', '#1e1b4b', '#eceafe', '#06b6d4', '#dcf7fb', '#f4f6fb', '#4338ca', '#0891b2', '#ffffff'],
    st_adult: ['#24456b', '#142a44', '#e8eef5', '#c9a227', '#f7efd6', '#f7f4ec', '#0f2236', '#24456b', '#ffffff'],
    st_men:   ['#2f4858', '#1a2a35', '#e2e9ed', '#c28f2c', '#f4ead3', '#eef1f3', '#1a2a35', '#33586e', '#ffffff'],
    st_women: ['#b5547a', '#7a2e50', '#fbe8f0', '#c29a4e', '#f7eedc', '#fdf6f9', '#fbd3e3', '#fff0f6', '#7a2e50']
  };
  var THN = { st_kids1: 'ألوان الصغار', st_kids2: 'ألوان الأطفال', st_teen: 'ألوان الشباب', st_adult: 'كحلي وذهبي', st_men: 'رمادي رجالي', st_women: 'وردي نسائي' };

  // ---------- الرسومات ----------
  var W = '<svg class="main" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">';
  function cloud(x, y, s, o){ return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="#fff" opacity="' + (o || .92) + '">' +
    '<circle cx="28" cy="30" r="16"/><circle cx="50" cy="20" r="20"/><circle cx="74" cy="27" r="16"/><circle cx="90" cy="34" r="11"/><rect x="14" y="28" width="86" height="20" rx="10"/></g>'; }
  function balloon(x, y, c, d){ return '<g class="fl" style="animation-delay:' + d + 's"><path d="M' + x + ' ' + (y + 19) + ' q-5 12 2 22 t-2 22" stroke="#7a8a99" stroke-width="1.3" fill="none"/>' +
    '<ellipse cx="' + x + '" cy="' + y + '" rx="14" ry="17" fill="' + c + '"/><ellipse cx="' + (x - 5) + '" cy="' + (y - 6) + '" rx="4" ry="6" fill="#fff" opacity=".45"/>' +
    '<path d="M' + (x - 3) + ' ' + (y + 19) + 'h6l-3-3z" fill="' + c + '"/></g>'; }
  function star4(x, y, s, c, d){ return '<path class="tw" style="animation-delay:' + d + 's" fill="' + c + '" d="M' + x + ' ' + (y - s) + 'Q' + x + ' ' + y + ' ' + (x + s) + ' ' + y +
    'Q' + x + ' ' + y + ' ' + x + ' ' + (y + s) + 'Q' + x + ' ' + y + ' ' + (x - s) + ' ' + y + 'Q' + x + ' ' + y + ' ' + x + ' ' + (y - s) + 'Z"/>'; }
  function lantern(x, len, s, d){
    var y = len, g = '<g class="sw" style="transform-origin:' + x + 'px 0px;animation-delay:' + d + 's">';
    g += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="' + y + '" stroke="#ffe08a" stroke-width="1.2" opacity=".8"/>';
    g += '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<circle cx="0" cy="3" r="3" fill="none" stroke="#ffca28" stroke-width="1.5"/>' +
      '<path d="M-10 14 L0 5 L10 14Z" fill="#ffb300"/>' +
      '<circle cx="0" cy="30" r="18" fill="#ffe082" opacity=".28"/>' +
      '<path d="M-12 14 H12 L9 44 H-9Z" fill="#ffb300"/>' +
      '<path d="M-7 18 H7 L5 40 H-5Z" fill="#fff3b0"/>' +
      '<path d="M0 18 V40 M-6 29 H6" stroke="#ffb300" stroke-width="1.4"/>' +
      '<path d="M-9 44 H9 L0 54Z" fill="#ff8f00"/></g></g>';
    return g;
  }
  function rays(cx, cy, r1, r2, n, c){ var s = ''; for (var i = 0; i < n; i++){ var a = i * 2 * Math.PI / n;
      s += '<line x1="' + (cx + r1 * Math.cos(a)).toFixed(1) + '" y1="' + (cy + r1 * Math.sin(a)).toFixed(1) + '" x2="' + (cx + r2 * Math.cos(a)).toFixed(1) + '" y2="' + (cy + r2 * Math.sin(a)).toFixed(1) + '"/>'; }
    return '<g class="spin" style="transform-origin:' + cx + 'px ' + cy + 'px" stroke="' + c + '" stroke-width="5" stroke-linecap="round">' + s + '</g>'; }
  function poly(cx, cy, r1, r2, n, rot){ var p = []; for (var i = 0; i < n * 2; i++){ var r = i % 2 ? r2 : r1, a = (rot || 0) + i * Math.PI / n;
      p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); } return p.join(' '); }
  function rosette(cx, cy, r, c, o){
    return '<g fill="none" stroke="' + c + '" opacity="' + o + '" stroke-width="1.4">' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 1.12).toFixed(1) + '"/>' +
      '<polygon points="' + poly(cx, cy, r, r * .72, 8, -Math.PI / 2) + '"/>' +
      '<rect x="' + (cx - r * .62) + '" y="' + (cy - r * .62) + '" width="' + (r * 1.24) + '" height="' + (r * 1.24) + '"/>' +
      '<rect x="' + (cx - r * .62) + '" y="' + (cy - r * .62) + '" width="' + (r * 1.24) + '" height="' + (r * 1.24) + '" transform="rotate(45 ' + cx + ' ' + cy + ')"/>' +
      '<polygon points="' + poly(cx, cy, r * .42, r * .28, 8, -Math.PI / 2) + '"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * .14).toFixed(1) + '"/></g>'; }
  function hex(cx, cy, r, d){ return '<polygon class="fl" style="animation-delay:' + d + 's" points="' + poly(cx, cy, r, r, 3, Math.PI / 6) + '" fill="none" stroke="#fff" stroke-opacity=".38" stroke-width="2"/>'; }
  function flower(cx, cy, r, c){ var s = '<g>'; for (var i = 0; i < 5; i++) s += '<ellipse cx="' + cx + '" cy="' + (cy - r * .55) + '" rx="' + (r * .42).toFixed(1) + '" ry="' + (r * .62).toFixed(1) + '" fill="' + c + '" transform="rotate(' + (i * 72) + ' ' + cx + ' ' + cy + ')"/>';
    return s + '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * .3).toFixed(1) + '" fill="#e6b85c"/></g>'; }
  function leaf(x, y, a, s){ return '<path d="M0 0 Q6 -7 14 0 Q6 7 0 0Z" fill="#9cc7a4" opacity=".9" transform="translate(' + x + ' ' + y + ') rotate(' + a + ') scale(' + (s || 1) + ')"/>'; }

  var ART = {
    kids1: function(){
      return W + cloud(120, 14, .7) + cloud(250, 62, .55, .85) + cloud(300, 8, .45, .8) +
        rays(50, 74, 36, 48, 12, '#ffc83d') +
        '<circle cx="50" cy="74" r="29" fill="#ffd54f" stroke="#ffb300" stroke-width="3"/>' +
        '<circle cx="40" cy="70" r="3.6" fill="#5d4037"/><circle cx="60" cy="70" r="3.6" fill="#5d4037"/>' +
        '<ellipse cx="34" cy="80" rx="5" ry="3" fill="#ff8a80" opacity=".8"/><ellipse cx="66" cy="80" rx="5" ry="3" fill="#ff8a80" opacity=".8"/>' +
        '<path d="M39 82 Q50 93 61 82" stroke="#5d4037" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        balloon(352, 66, '#ff6f91', 0) + balloon(378, 92, '#4fc3f7', .7) + balloon(328, 104, '#ffd54f', 1.4) +
        '<g class="fl" style="animation-delay:.4s"><ellipse cx="62" cy="150" rx="9" ry="12" fill="#f48fb1" transform="rotate(-25 62 150)"/><ellipse cx="80" cy="150" rx="9" ry="12" fill="#ce93d8" transform="rotate(25 80 150)"/>' +
        '<ellipse cx="65" cy="165" rx="6" ry="8" fill="#f8bbd0" transform="rotate(-35 65 165)"/><ellipse cx="77" cy="165" rx="6" ry="8" fill="#e1bee7" transform="rotate(35 77 165)"/>' +
        '<rect x="69" y="142" width="4" height="28" rx="2" fill="#6d4c41"/><path d="M70 143 q-4 -8 -8 -9 M72 143 q4 -8 8 -9" stroke="#6d4c41" stroke-width="1.5" fill="none"/></g></svg>' +
        '<svg class="btm" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="M0 58 Q80 18 160 52 T320 42 T400 50 V100 H0Z" fill="#aee38a"/><path d="M0 74 Q100 40 200 70 T400 62 V100 H0Z" fill="#7cc95a"/></svg>';
    },
    kids2: function(){
      return W + '<path d="M58 22 A34 34 0 1 0 92 74 A27 27 0 1 1 58 22Z" fill="#ffe082"/>' +
        star4(150, 30, 7, '#fff8c4', 0) + star4(110, 95, 5, '#fff8c4', .8) + star4(260, 22, 6, '#fff8c4', 1.6) + star4(300, 120, 4, '#fff8c4', .4) +
        star4(215, 60, 3.5, '#fff8c4', 1.1) + star4(25, 125, 4.5, '#fff8c4', 1.9) + star4(385, 150, 5, '#fff8c4', 1.3) +
        lantern(332, 38, 1, 0) + lantern(368, 18, .8, .6) +
        '<g fill="#0e0838" opacity=".55"><path d="M30 205 Q30 170 62 162 Q94 170 94 205Z"/><rect x="24" y="203" width="76" height="60"/>' +
        '<rect x="104" y="140" width="10" height="123"/><path d="M101 142 L109 122 L117 142Z"/><rect x="100" y="160" width="18" height="5" rx="2"/>' +
        '<rect x="61" y="146" width="2" height="16"/></g><path d="M66 140 a5 5 0 1 0 0 8 a4 4 0 1 1 0 -8z" fill="#ffe082" opacity=".8"/></svg>';
    },
    teen: function(){
      return W + '<circle cx="30" cy="30" r="70" fill="#fff" opacity=".1"/><circle cx="385" cy="215" r="85" fill="#22d3ee" opacity=".2"/><circle cx="365" cy="30" r="34" fill="#fff" opacity=".08"/>' +
        hex(338, 64, 22, 0) + hex(366, 104, 13, .8) + hex(60, 170, 18, 1.5) + hex(30, 120, 9, .4) +
        '<path d="M0 222 C80 196 140 246 220 222 S360 196 400 214" stroke="#fff" stroke-opacity=".28" stroke-width="2" fill="none"/>' +
        '<path d="M0 238 C90 214 150 258 230 238 S360 214 400 232" stroke="#fff" stroke-opacity=".16" stroke-width="2" fill="none"/>' +
        '<g fill="#fff" opacity=".35"><circle cx="300" cy="170" r="2"/><circle cx="314" cy="170" r="2"/><circle cx="328" cy="170" r="2"/><circle cx="300" cy="184" r="2"/><circle cx="314" cy="184" r="2"/><circle cx="328" cy="184" r="2"/></g></svg>';
    },
    adult: function(){
      return W + rosette(26, 34, 74, '#e0c06a', .45) + rosette(378, 72, 44, '#e0c06a', .4) +
        '<g stroke="#e0c06a" stroke-opacity=".5" fill="none"><path d="M150 14 H250"/><path d="M185 14 L200 6 L215 14 L200 22Z" fill="#e0c06a" fill-opacity=".35"/></g></svg>';
    },
    men: function(){
      return W + '<g fill="none" stroke="#d6a94a" stroke-width="3" opacity=".45"><path d="M0 40 L40 0 M0 70 L70 0 M0 100 L100 0"/><path d="M400 160 L300 260 M400 190 L330 260 M400 220 L360 260"/></g>' +
        '<g fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="2.5"><polygon points="' + poly(350, 70, 46, 46, 4, Math.PI / 4) + '"/><polygon points="' + poly(350, 70, 46, 46, 4, 0) + '"/><circle cx="350" cy="70" r="16"/></g></svg>';
    },
    women: function(){
      return W + '<path d="M0 96 C28 86 40 56 70 44 S110 14 132 0" stroke="#c98aa5" stroke-width="2" fill="none"/>' +
        leaf(20, 88, -30) + leaf(45, 66, -60, .9) + leaf(95, 26, -20, .9) + leaf(112, 14, 200, .8) + leaf(55, 52, 150, .8) +
        flower(70, 44, 14, '#e58fb1') + flower(28, 80, 9, '#f2b6cc') + flower(122, 7, 8, '#e58fb1') +
        '<path d="M400 160 C372 160 356 130 332 126 S300 104 284 110" stroke="#c98aa5" stroke-width="2" fill="none"/>' +
        leaf(356, 146, 160) + leaf(310, 118, 200, .9) + leaf(292, 108, 20, .8) +
        flower(332, 126, 12, '#e58fb1') + flower(378, 156, 8, '#f2b6cc') + flower(288, 110, 6, '#f2b6cc') +
        '<g fill="#e58fb1" opacity=".35"><circle cx="160" cy="40" r="3"/><circle cx="250" cy="28" r="2.5"/><circle cx="300" cy="60" r="3"/><circle cx="100" cy="120" r="2.5"/><circle cx="360" cy="30" r="2"/></g></svg>';
    }
  };

  // ---------- الستايل ----------
  var CSS = [
    '.hero>.st-art{position:absolute;inset:0;pointer-events:none;z-index:0}',
    '.st-art svg,.stc .pv svg{position:absolute}.st-art .main,.stc .pv .main{inset:0;width:100%;height:100%}',
    '.st-art .btm{left:0;right:0;bottom:0;width:100%;height:118px}.stc .pv .btm{left:0;right:0;bottom:0;width:100%;height:34px}',
    '.st-art .fl,.stc .fl{animation:stFl 3.2s ease-in-out infinite}.st-art .tw{animation:stTw 2.4s ease-in-out infinite}',
    '.st-art .spin{animation:stSpin 24s linear infinite}.st-art .sw{animation:stSw 3.6s ease-in-out infinite}',
    '@keyframes stFl{50%{transform:translateY(-6px)}}@keyframes stTw{50%{opacity:.2}}@keyframes stSpin{to{transform:rotate(360deg)}}',
    '@keyframes stSw{0%,100%{transform:rotate(5deg)}50%{transform:rotate(-5deg)}}@keyframes stPop{0%{transform:scale(.9)}60%{transform:scale(1.06)}100%{transform:scale(1)}}',
    '@media(prefers-reduced-motion:reduce){.st-art *,.stc *,[data-st] .bnav *{animation:none!important}}',
    '[data-st=kids1] .hero:before,[data-st=kids2] .hero:before,[data-st=teen] .hero:before,[data-st=women] .hero:before,[data-st=men] .hero:before{display:none}',
    '[data-st] .bism{font-family:\'Amiri Quran\',\'Amiri\',serif}[data-st] .sura .nm{font-family:\'Amiri\',serif}',   // البسملة دايمًا بخط المصحف
    '[data-st=kids1] .hero h1.brand,[data-st=kids2] .hero h1.brand,[data-st=teen] .hero h1.brand,[data-st=women] .hero h1.brand{font-family:var(--tf)}',
    // أطفال صغار
    '[data-st=kids1] body{background-image:radial-gradient(#ffcf9e66 2px,transparent 2.6px),radial-gradient(#9ad9ff55 2px,transparent 2.6px);background-size:26px 26px;background-position:0 0,13px 13px}',
    '[data-st=kids1] .hero{padding-bottom:100px}[data-st=kids1] .hero h1{font-weight:800}',
    '[data-st=kids1] .card{border-radius:26px;border:3px solid #ffe2c7;box-shadow:0 6px 0 #ffe2c7}',
    '[data-st=kids1] h2{font-weight:800}',
    '[data-st=kids1] .secg{grid-template-columns:repeat(2,1fr);gap:14px}',
    '[data-st=kids1] .sec{border-radius:28px;padding:18px 8px 14px;box-shadow:0 6px 0 #00000018}[data-st=kids1] .sec:active{animation:stPop .3s}',
    '[data-st=kids1] .sec:nth-child(6n+1){background:#ffe4e1}[data-st=kids1] .sec:nth-child(6n+2){background:#fff3c4}[data-st=kids1] .sec:nth-child(6n+3){background:#d9f2ff}',
    '[data-st=kids1] .sec:nth-child(6n+4){background:#dff5e1}[data-st=kids1] .sec:nth-child(6n+5){background:#eee0ff}[data-st=kids1] .sec:nth-child(6n){background:#ffe6cc}',
    '[data-st=kids1] .sec .ic{width:86px;height:86px;border-radius:50%;background:#ffffffc0;font-size:46px}[data-st=kids1] .sec .ic img{width:72px;height:72px}',
    '[data-st=kids1] .sec b{font-size:21px;font-weight:800}[data-st=kids1] .sec small{font-size:12.5px}',
    '[data-st=kids1] .btn,[data-st=kids1] .tab,[data-st=kids1] .pins button{border-radius:999px}[data-st=kids1] .btn-p{box-shadow:0 4px 0 #00000026}',
    '[data-st=kids1] .bnav{border-radius:24px 24px 0 0;border-top:3px solid #ffe2c7}[data-st=kids1] .bnav button span{font-size:26px}',
    '[data-st=kids1] .bnav button.on span{animation:stFl 1.6s ease-in-out infinite}',
    // أطفال
    '[data-st=kids2] body{background-image:radial-gradient(#6a3fd124 1.6px,transparent 2px);background-size:30px 30px}',
    '[data-st=kids2] .card{border-radius:22px;border-top:6px solid var(--a)}',
    '[data-st=kids2] .sec{border-radius:22px;border-bottom:5px solid var(--c)}[data-st=kids2] .sec:active{animation:stPop .3s}',
    '[data-st=kids2] .sec:nth-child(6n+1){--c:#6a3fd1}[data-st=kids2] .sec:nth-child(6n+2){--c:#ffb300}[data-st=kids2] .sec:nth-child(6n+3){--c:#26a69a}',
    '[data-st=kids2] .sec:nth-child(6n+4){--c:#ef5350}[data-st=kids2] .sec:nth-child(6n+5){--c:#42a5f5}[data-st=kids2] .sec:nth-child(6n){--c:#ab47bc}',
    '[data-st=kids2] .sec .ic{border-radius:50%;background:radial-gradient(circle at 50% 35%,#fff,#efe9ff)}[data-st=kids2] .sec b{font-weight:700}',
    '[data-st=kids2] .btn,[data-st=kids2] .tab{border-radius:14px}[data-st=kids2] .bnav{border-top:3px solid var(--a)}',
    // شباب
    '[data-st=teen] .card{border-radius:20px;border:1px solid #e3e7f3;box-shadow:0 8px 24px #1e1b4b10}',
    '[data-st=teen] .sec{border-radius:20px;border:1px solid #e3e7f3;box-shadow:0 8px 20px #1e1b4b0e}',
    '[data-st=teen] .sec .ic{border-radius:18px;background:linear-gradient(135deg,#eceafe,#dcf7fb)}[data-st=teen] .sec b{font-weight:700}',
    '[data-st=teen] .btn-p,[data-st=teen] .tab.on{background:linear-gradient(135deg,var(--p),var(--a));border-color:transparent}',
    '[data-st=teen] body{padding-bottom:96px}',
    '[data-st=teen] .bnav{left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));padding:6px 4px;border-radius:22px;border:1px solid #e3e7f3;box-shadow:0 10px 30px #1e1b4b29}',
    // الكبار
    '[data-st=adult] .card{border-radius:14px;border:1px solid #e7dcc0;box-shadow:0 2px 12px #142a440d}',
    '[data-st=adult] .card>h2:first-child{padding-bottom:8px;background:linear-gradient(to left,var(--a),transparent) right bottom/45% 1.5px no-repeat}',
    '[data-st=adult] .sec{border-radius:14px;border:1px solid #e7dcc0;box-shadow:none}',
    '[data-st=adult] .sec .ic{border-radius:50%;background:radial-gradient(circle,#fff 55%,var(--al));box-shadow:0 0 0 1.5px #c9a22766}',
    '[data-st=adult] .bnav{border-top:2px solid var(--a)}',
    // رجالي
    '[data-st=men] .hero{background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'56\' height=\'56\'%3E%3Cg fill=\'none\' stroke=\'%23ffffff\' stroke-opacity=\'.07\' stroke-width=\'2\'%3E%3Cpath d=\'M0 28h56M28 0v56\'/%3E%3Crect x=\'14\' y=\'14\' width=\'28\' height=\'28\' transform=\'rotate(45 28 28)\'/%3E%3C/g%3E%3C/svg%3E"),linear-gradient(160deg,var(--h1),var(--h2) 65%)}',
    '[data-st=men] .card{border-radius:10px;border-inline-start:4px solid var(--a);box-shadow:0 2px 0 #1a2a3514,0 6px 16px #1a2a3512}',
    '[data-st=men] .sec{border-radius:10px;box-shadow:0 3px 0 #1a2a3522}[data-st=men] .sec .ic{border-radius:12px;background:linear-gradient(160deg,#eef2f4,#d3dde2)}',
    '[data-st=men] .sec b,[data-st=men] h2{font-weight:700}[data-st=men] .btn,[data-st=men] .tab{border-radius:8px}',
    '[data-st=men] .bnav{background:var(--d);border-top:2px solid var(--a)}[data-st=men] .bnav button{color:#ffffffa8}[data-st=men] .bnav button.on{color:#f0c46a}',
    // نسائي
    '[data-st=women] body{background-image:radial-gradient(#f3c6d840 3px,transparent 3.6px);background-size:34px 34px}',
    '[data-st=women] .card{border-radius:24px;border:1px solid #f6d9e5;box-shadow:0 8px 22px #b5547a14}',
    '[data-st=women] .sec{border-radius:24px;box-shadow:0 6px 18px #b5547a18}[data-st=women] .sec .ic{border-radius:50%;background:radial-gradient(circle at 50% 35%,#fff,#fbe1ec)}',
    '[data-st=women] .btn,[data-st=women] .tab,[data-st=women] .pins button{border-radius:999px}',
    '[data-st=women] .bnav{border-radius:22px 22px 0 0;border-top:1px solid #f6d9e5}',
    // الاختيار
    '.stg{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin-bottom:8px}',
    '.stc{border:2.5px solid var(--line);border-radius:16px;overflow:hidden;background:#fff;cursor:pointer;padding:0;font-family:inherit;text-align:center;color:var(--ink)}',
    '.stc.on{border-color:var(--p);box-shadow:0 0 0 3px var(--l)}.stc .pv{position:relative;height:80px;overflow:hidden}',
    '.stc .pv b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:20px;z-index:1}',
    '.stc .nm{display:block;font-weight:700;font-size:15px;padding:7px 4px 0}.stc small{display:block;color:var(--mut);font-size:12px;padding:0 4px 9px}',
    '.st-new{margin-top:14px}.st-new .hd{display:flex;align-items:center;gap:8px;margin-bottom:8px}.st-new .hd b{flex:1;color:var(--d);font-size:16px}',
    '.st-new .x{border:0;background:none;font-size:18px;cursor:pointer;color:var(--mut)}',
    '.st-note{position:fixed;left:50%;bottom:calc(86px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:70;background:var(--d);color:#fff;padding:10px 18px;border-radius:22px;font-size:15px;font-weight:700;box-shadow:0 6px 18px #0004;animation:stIn .2s;transition:opacity .4s;white-space:nowrap}.st-note.out{opacity:0}',
    '.st-wel{position:fixed;inset:0;z-index:2147482000;background:#0009;display:flex;align-items:flex-end;justify-content:center;animation:stIn .25s ease-out}',
    '@media(min-width:600px){.st-wel{align-items:center}.st-wel .box{border-radius:24px}}@keyframes stIn{from{opacity:0}}',
    '.st-wel .box{background:#fff;width:100%;max-width:560px;max-height:94vh;overflow:auto;border-radius:24px 24px 0 0;padding:0 14px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -10px 30px #0004}',
    '.st-wel .hd{margin:0 -14px 12px;padding:20px 14px 18px;position:relative;overflow:hidden;text-align:center;transition:background .3s}',
    '.st-wel .hd>*{position:relative;z-index:1}.st-wel .hd>.st-art{position:absolute;inset:0;z-index:0;pointer-events:none}',
    '.st-wel .hd img{width:58px;height:58px;border-radius:15px;box-shadow:0 4px 12px #0003}',
    '.st-wel .hd b{display:block;font-size:23px;margin:6px 0 2px}.st-wel .hd small{display:block;font-size:14px;opacity:.92;line-height:1.6}',
    '.st-wel .go{display:block;width:100%;padding:14px;font-size:17px;border:0;border-radius:14px;background:var(--p);color:#fff;font-family:inherit;font-weight:700;margin-top:4px;cursor:pointer}',
    '.st-wel .skip{display:block;margin:10px auto 0;border:0;background:none;color:var(--mut);font-family:inherit;font-size:14px;text-decoration:underline;cursor:pointer}',
    '.st-new .stg{grid-template-columns:repeat(3,1fr);gap:8px}.st-new .stc .pv{height:56px}.st-new .stc .pv b{font-size:15px}.st-new .stc .nm{font-size:13px}.st-new .stc small{font-size:10.5px}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);

  function get(){ try { return JSON.parse(localStorage.getItem('kh_look') || 'null'); } catch(e){ return null; } }
  function put(U){ var t = JSON.stringify(U);
    if (typeof lsWrite === 'function') return lsWrite('kh_look', t);
    try { localStorage.setItem('kh_look', t); return true; } catch(e){ return false; } }
  function cur(){ var U = get(); return U && U.on && PACKS[U.style] ? U.style : ''; }

  function addThemes(T){ Object.keys(TH).forEach(function(k){ T[k] = TH[k]; }); }

  // بيحط علامة الشكل على الصفحة ويرسم حوالين العنوان
  // لو الصفحة اتقفلت عن التمرير ومفيش حاجة مفتوحة فوقها (المصحف/الكتب/شاشة الترحيب) نرجّع التمرير
  function unlockScroll(){
    var b = document.body; if (!b || b.style.overflow !== 'hidden') return;
    var R = document.getElementById('reader'), K = document.getElementById('bkView');
    if (document.querySelector('.st-wel') || (R && R.style.display === 'flex') || (K && K.style.display === 'flex')) return;
    b.style.overflow = '';
  }
  function apply(){
    unlockScroll();
    var k = cur(), h = document.documentElement;
    if (k) h.setAttribute('data-st', k); else h.removeAttribute('data-st');
    var H = document.querySelector('.hero'); if (!H) return;
    var A = H.querySelector(':scope>.st-art');
    if (!k){ if (A) A.remove(); return; }
    if (A && A.getAttribute('data-k') === k) return;
    if (!A){ A = document.createElement('div'); A.className = 'st-art'; A.setAttribute('aria-hidden', 'true'); H.insertBefore(A, H.firstChild); }
    A.setAttribute('data-k', k); A.innerHTML = ART[k]();
  }

  function fontsOnce(){
    if (document.getElementById('stFonts')) return;
    var fs = {}; Object.keys(PACKS).forEach(function(k){ fs[PACKS[k].tf] = 1; fs[PACKS[k].bf] = 1; });
    var l = document.createElement('link'); l.id = 'stFonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?' + Object.keys(fs).map(function(f){ return 'family=' + f.replace(/ /g, '+') + ':wght@400;700'; }).join('&') + '&display=swap';
    document.head.appendChild(l);
  }

  function pick(k, fromHome){
    var U = get() || { on: false, theme: 'emerald', tfont: 'Amiri', bfont: 'Tajawal' };
    if (k && PACKS[k]){ var p = PACKS[k]; U.style = k; U.on = true; U.theme = p.th; U.tfont = p.tf; U.bfont = p.bf; }
    else { U.style = ''; if (/^st_/.test(U.theme || '')){ U.theme = 'emerald'; U.tfont = 'Amiri'; U.bfont = 'Tajawal'; } }
    if (!put(U)){ note('مقدرتش أحفظ الشكل على الموبايل — جرّب تقفل التطبيق وتفتحه'); return; }
    try { localStorage.setItem('kh_st_seen', '1'); } catch(e){}
    if (typeof appliedLook !== 'undefined') appliedLook = '';
    if (typeof applyLook === 'function') applyLook({ theme: 'emerald', tfont: 'Amiri', bfont: 'Tajawal' });
    apply();
    var n = document.querySelector('.st-new'); if (n) n.remove();
    var V = document.getElementById('vLook');
    if (!fromHome && V && V.classList.contains('on') && typeof openLook === 'function') openLook();
    if (!document.querySelector('.st-wel')){ window.scrollTo({ top: 0, behavior: 'smooth' }); note(k ? 'اتغيّر الشكل لـ «' + PACKS[k].n + '» ✓' : 'رجعنا للشكل الأصلي ✓'); }
  }

  // رسالة صغيرة إن الشكل اتغيّر (علشان يبان حتى لو العنوان مش ظاهر)
  function note(txt){
    var n = document.getElementById('stNote'); if (n) n.remove();
    n = document.createElement('div'); n.id = 'stNote'; n.className = 'st-note'; n.textContent = txt; document.body.append(n);
    setTimeout(function(){ n.classList.add('out'); }, 2200); setTimeout(function(){ n.remove(); }, 2700);
  }
  function card(k, on, onClick){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'stc' + (on ? ' on' : '');
    var t = k ? TH[PACKS[k].th] : ['', '', '', '', '', '', '#133f31', '#1d5c47', '#ffffff'];
    var pv = document.createElement('div'); pv.className = 'pv';
    pv.style.background = 'linear-gradient(160deg,' + t[6] + ',' + t[7] + ' 65%)'; pv.style.color = t[8];
    pv.innerHTML = (k ? ART[k]() : '') + '<b style="font-family:\'' + (k ? PACKS[k].tf : 'Reem Kufi') + '\'">الرفيق</b>';
    var nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = k ? PACKS[k].n : 'الشكل الأصلي';
    var sm = document.createElement('small'); sm.textContent = k ? PACKS[k].age : 'زي ما هو';
    b.append(pv, nm, sm); b.onclick = onClick; return b;
  }
  function grid(box, fromHome){
    var k0 = cur(), G = document.createElement('div'); G.className = 'stg';
    ['', 'kids1', 'kids2', 'teen', 'adult', 'men', 'women'].forEach(function(k){ G.append(card(k, k === k0, function(){ pick(k, fromHome); })); });
    box.append(G);
  }

  // في صفحة المظهر
  function render(box){
    if (!box) return; fontsOnce();
    // لو الصفحة اتفتحت على المظهر على طول ومفيش لون اتطبق لسه
    if (typeof appliedLook !== 'undefined' && !appliedLook && typeof baseLook === 'function') baseLook(); else apply();
    if (window.TH_AR) Object.keys(THN).forEach(function(k){ TH_AR[k] = THN[k]; });
    box.innerHTML = '';
    var h = document.createElement('h3'); h.textContent = 'شكل يناسب السن'; h.style.marginTop = '0';
    var m = document.createElement('div'); m.className = 'muted'; m.style.marginBottom = '10px';
    m.textContent = 'كل شكل بألوانه ورسوماته وخطه — المصحف والأذكار بيفضلوا زي ما هم. وتقدر تغيّر اللون بعدها من تحت.';
    box.append(h, m); grid(box, false);
  }

  // كارت صغير مرة واحدة في الصفحة الرئيسية
  function homeCard(){
    var S = document.getElementById('secGrid'); if (!S || document.querySelector('.st-new')) return;
    var U = get(); if ((U && U.style) || localStorage.getItem('kh_st_seen')) return;
    fontsOnce();
    var C = document.createElement('div'); C.className = 'card st-new';
    var hd = document.createElement('div'); hd.className = 'hd';
    var t = document.createElement('b'); t.textContent = '🎨 جديد: اختار شكل «الرفيق» اللي يناسبك';
    var x = document.createElement('button'); x.className = 'x'; x.textContent = '✕'; x.title = 'مش دلوقتي';
    x.onclick = function(){ try { localStorage.setItem('kh_st_seen', '1'); } catch(e){} C.remove(); };
    hd.append(t, x); C.append(hd); grid(C, true);
    S.parentNode.insertBefore(C, S.nextSibling);   // تحت الأقسام علشان الأقسام تبان على طول
  }

  // شاشة الترحيب: أول مرة يفتح التطبيق يختار شكله قبل ما يدخل (مرة واحدة بس)
  function welcome(){
    var U = get(); if ((U && U.style) || localStorage.getItem('kh_st_seen') || document.querySelector('.st-wel')) return;
    fontsOnce();
    var sel = '', W = document.createElement('div'); W.className = 'st-wel';
    var B = document.createElement('div'); B.className = 'box';
    var hd = document.createElement('div'); hd.className = 'hd';
    var art = document.createElement('div'); art.className = 'st-art'; art.setAttribute('aria-hidden', 'true');
    var im = document.createElement('img'); im.src = 'icons/icon-192.png'; im.alt = '';
    var t = document.createElement('b'); t.textContent = 'أهلاً بيك في «الرفيق»';
    var sm = document.createElement('small'); sm.textContent = 'اختار الشكل اللي يريّحك قبل ما تدخل — وتقدر تغيّره بعدين من «المظهر»';
    hd.append(art, im, t, sm);
    function head(k){ var c = k ? TH[PACKS[k].th] : ['', '', '', '', '', '', '#133f31', '#1d5c47', '#ffffff'];
      hd.style.background = 'linear-gradient(160deg,' + c[6] + ',' + c[7] + ' 65%)'; hd.style.color = c[8];
      t.style.fontFamily = "'" + (k ? PACKS[k].tf : 'Amiri') + "'"; art.innerHTML = k ? ART[k]() : ''; }
    head('');
    var G = document.createElement('div'); G.className = 'stg';
    ['', 'kids1', 'kids2', 'teen', 'adult', 'men', 'women'].forEach(function(k){
      G.append(card(k, k === '', function(){ sel = k; pick(k, true); head(k);
        G.querySelectorAll('.stc').forEach(function(z){ z.classList.remove('on'); }); this.classList.add('on'); })); });
    var go = document.createElement('button'); go.type = 'button'; go.className = 'go'; go.textContent = 'ادخل ←';
    var sk = document.createElement('button'); sk.type = 'button'; sk.className = 'skip'; sk.textContent = 'خليني على الشكل الأصلي';
    function close(){ W.remove(); unlockScroll(); }
    go.onclick = function(){ if (!sel) pick('', true); close(); };
    sk.onclick = function(){ pick('', true); close(); };
    B.append(hd, G, go, sk); W.append(B); document.body.append(W);   // من غير قفل التمرير: الشاشة مغطية كل حاجة لوحدها
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', welcome); else setTimeout(welcome, 0);
  // أي ضغطة على شريط التنقل تحت بترجّع التمرير لو كان متقفل بالغلط
  document.addEventListener('click', function(e){ if (e.target && e.target.closest && e.target.closest('#bnav')) setTimeout(unlockScroll, 0); }, true);

  return { addThemes: addThemes, apply: apply, render: render, homeCard: homeCard, pick: pick, welcome: welcome, PACKS: PACKS };
})();

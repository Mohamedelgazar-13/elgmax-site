/* أيقونات 3D ومربعات ملونة (ELG MAX) */
/* أيقونات ثلاثية الأبعاد (Microsoft Fluent Emoji 3D — رخصة MIT) — لو ماتحمّلتش يرجع للإيموجي العادي */
var X3CDN=function(h){return 'https:'+String.fromCharCode(47,47)+h;};
function x3List(e){var cps=Array.from(String(e)).map(function(c){return c.codePointAt(0).toString(16);}),nf=cps.filter(function(x){return x!=='fe0f';});
 return [X3CDN('cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/')+nf.join('-')+'.webp',X3CDN('registry.npmmirror.com/@lobehub/fluent-emoji-3d/1.1.0/files/assets/')+nf.join('-')+'.webp',X3CDN('cdn.jsdelivr.net/gh/shuding/fluentui-emoji-unicode/assets/')+nf.join('-')+'_3d.png',X3CDN('cdn.jsdelivr.net/gh/shuding/fluentui-emoji-unicode/assets/')+cps.join('-')+'_3d.png'];}
function x3Next(img){var L=x3List(img.getAttribute('data-e')),i=(+img.getAttribute('data-i')||0)+1;if(i<L.length){img.setAttribute('data-i',i);img.src=L[i];}else{var sp=document.createElement('span');sp.className='x3t';sp.textContent=img.getAttribute('data-e');img.parentNode.replaceChild(sp,img);}}
function X3(e,px,cls){return '<img class="x3 '+(cls||'')+'" alt="" loading="lazy" decoding="async" width="'+px+'" height="'+px+'" data-e="'+e+'" data-i="0" src="'+x3List(e)[0]+'" onerror="x3Next(this)">';}
var X3RE=/\p{Extended_Pictographic}/u;
/* أي أيقونة إيموجي في الأماكن دي بتتحول لأيقونة 3D */
function x3Scan(rules){rules.forEach(function(r){document.querySelectorAll(r[0]).forEach(function(el){if(el.getAttribute('data-x3'))return;var t=el.textContent.trim();if(!t||el.children.length||!X3RE.test(t)||t.length>12)return;el.setAttribute('data-x3','1');el.innerHTML=X3(t,r[1]);});});}
function x3Watch(rules){var pend=false,run=function(){pend=false;try{x3Scan(rules);}catch(e){}};var mo=new MutationObserver(function(){if(!pend){pend=true;(window.requestAnimationFrame||setTimeout)(run);}});mo.observe(document.documentElement,{childList:true,subtree:true});run();}

var XEX={home:'🏠',cart:'🛒',bag:'🛍️',box:'📦',users:'👥',pos:'🏪',truck:'🚚',card:'💳',book:'📒',inbox:'📥',chart:'📊',hr:'🧑‍💼',mega:'📣',headset:'🎧',building:'🏢',plug:'🔌',gear:'⚙️',list:'🔄',file:'📄',scale:'⚖️',tag:'🏷️',wallet:'👛',ret:'↩️',shield:'🛡️',grid:'🗂️',dot:'📌'};
var XCOL=['#2563eb','#0d9488','#7c3aed','#d97706','#db2777','#0891b2','#16a34a','#ea580c','#4f46e5','#64748b','#dc2626','#0f766e'];
function xoSwap(){
  document.querySelectorAll('.tile .tic svg[data-ic], #nav .n-item > svg[data-ic], #nav .g-head > svg[data-ic]:first-child, .n-item > svg[data-ic], .g-head > svg[data-ic]:first-child').forEach(function(sv){
    var e=XEX[sv.getAttribute('data-ic')]; if(!e)return; var sp=document.createElement('span'); sp.className='x3e'; sp.textContent=e; sv.parentNode.replaceChild(sp,sv);
  });
  document.querySelectorAll('.grid').forEach(function(g){ var i=0; g.querySelectorAll('.tile').forEach(function(t){ if(!t.style.getPropertyValue('--tc')) t.style.setProperty('--tc',XCOL[i%XCOL.length]); i++; }); });
}
(function(){var pend=false,mo=new MutationObserver(function(){if(!pend){pend=true;setTimeout(function(){pend=false;try{xoSwap();}catch(e){}},0);}});mo.observe(document.documentElement,{childList:true,subtree:true});try{xoSwap();}catch(e){}})();
x3Watch([['.tile .tic .x3e',46],['.n-item .x3e',19],['.g-head .x3e',19]]);

(function(){var st=document.createElement('style');st.textContent=':root{--x3c:var(--brand)}.tile{transition:transform .15s,box-shadow .15s,border-color .15s}.tile:hover{transform:translateY(-3px);box-shadow:0 12px 28px rgba(16,24,40,.1);border-color:color-mix(in srgb,var(--tc,var(--x3c)) 45%,transparent)}.tile .tic{width:70px;height:70px;border-radius:20px;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 30% 25%,color-mix(in srgb,var(--tc,var(--x3c)) 30%,#fff),color-mix(in srgb,var(--tc,var(--x3c)) 10%,#fff) 70%);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 8px 18px color-mix(in srgb,var(--tc,var(--x3c)) 18%,transparent)}.tile .tic img.x3{width:46px;height:46px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.22));transition:transform .2s}.tile:hover .tile .tic img.x3{transform:scale(1.1) rotate(-4deg)}img.x3{display:inline-block;vertical-align:middle;object-fit:contain}.tile .tic .x3e,.n-item .x3e,.g-head .x3e{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}.n-item .x3e,.g-head .x3e{width:22px}.n-item img.x3,.g-head img.x3{width:19px;height:19px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.2))}html[data-tile=round] .tile .tic,html[data-tile=glass] .tile .tic{background:radial-gradient(circle at 30% 25%,color-mix(in srgb,var(--tc,var(--x3c)) 30%,#fff),color-mix(in srgb,var(--tc,var(--x3c)) 10%,#fff) 70%)}';document.head.appendChild(st);})();

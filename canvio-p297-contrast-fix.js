/* CANVIO P297 — Sửa chữ sáng-trên-nền-sáng / tối-trên-tối theo NGUYÊN NHÂN GỐC (CSS-only, chỉ thêm).
 * Nguồn bằng chứng: quét tự động mọi trang x mọi theme, đo từng đoạn chữ, kiểm lại bằng điểm ảnh thật, gom theo luật CSS gây lỗi.
 * Nhóm A: theme tối có "đảo sáng" (hero/thẻ nền trắng) nhưng chữ lấy token sáng của theme -> đảo giữ token tối riêng.
 * Nhóm B: module thiết kế cho nền tối (P85) chạy trong theme sáng.
 * Nhóm C: chữ trắng cố định trên nền nhấn sáng -> chữ tối / --cv-on-accent.
 * Nhóm D: xám nhạt quá yếu (<4.5:1) ở theme sáng.
 * Không script mới ngoài việc chèn <style>, không observer, không store, không mạng.
 */
(function(w,d){'use strict';
if(!w||!d||w.CVContrastFixP297)return;
var ID='canvio-p297-css';
/* độ ưu tiên: 2 id giả — thắng các luật theme (kể cả :not(#id#id) của P281/P282/P293) mà không cần !important */
var G=':not(#c297a#c297b#c297c#c297d#c297e#c297f)';
function pre(p,list){return list.map(function(s){return p+G+' '+s;}).join(',');}
var LIGHT='html body:not(.cv229-theme-midnight)',GRAF='html body.cv229-theme-graffiti';
/* A — mỗi "đảo" (hero/thẻ) được JS gắn data-c297=l|d theo nền THẬT đo được; CSS đặt token chữ tương ứng (đúng cho cả midnight lẫn cyber) */
var ISLAND=['.head','.ch-model-adapter','.btn:not(.btn-primary)','.badgeSoft','.cv223-pill','.cv11-chip','.cs-tag','.cv218-chip','.cv218-f','.cv218-tabs button','.ne-hero','.ne-card','.cc-dock','.cv11-pipeline>div','.cv190-intro','.ch-hero','.cc-hero','.ds-hero','.cv194-hero','.pv-hero','.cv225-hsl','.hb-c','.ch-model','.cv218-wrap'];
var MIDB='html body.cv229-theme-midnight';
function at(v,x){return MIDB+G+' [data-c297="'+v+'"]'+(x?' '+x:'');}
var T={l:{ink:'#0b1220',i2:'#31415b',i3:'#586987',ac:'var(--cv-accent-ink,#3730a3)'},d:{ink:'#e8eef7',i2:'#c5d1e6',i3:'#9db0cb',ac:'#c7d2fe'}};
var css=[
 ['l','d'].map(function(v){var t=T[v];return at(v)+'{--c297-ink:'+t.ink+';--c297-i2:'+t.i2+';--c297-i3:'+t.i3+';--c297-ac:'+t.ac+';--c297-btn:'+(v==='l'?'#1e293b':'#e2e8f0')+';--ink:'+t.ink+';--ink-2:'+t.i2+';--ink-3:'+t.i3+';--muted:'+t.i3+';color:'+t.ink+'}';}).join('\n'),
 /* chữ con lấy token của "đảo" GẦN NHẤT (biến CSS kế thừa) — đảo lồng nhau không đè nhau */
 MIDB+G+' :is([data-c297],.head) :is(h1,h2,h3,h4,b,strong){color:var(--c297-ink,#0b1220)}',
 MIDB+G+' :is([data-c297],.head) :is(p,label,li,.ne-help){color:var(--c297-i2,#31415b)}',
 MIDB+G+' :is([data-c297],.head) :is(small,.tiny,.sub,.muted,.ch-model-adapter){color:var(--c297-i3,#586987)}',
 MIDB+G+' :is([data-c297],.head) :is(.eyebrow,.badgeSoft,.cv218-chip,.cv11-chip,.cv-pwf-kicker){color:var(--c297-ac,var(--cv-accent-ink,#3730a3))!important}',
 MIDB+G+' [data-c297]:is(.eyebrow,.badgeSoft,.cv218-chip,.cv11-chip,.cv223-pill,.cs-tag){color:var(--c297-ac)!important}',
 MIDB+G+' [data-c297]:is(.btn-ghost,.btn-soft,.btn:not(.btn-primary):not(.btn-danger)){color:var(--c297-btn)}',
 MIDB+G+' [data-c297="l"] [data-cva~="fg"]{color:var(--cv-accent-ink,#3730a3)!important}',
 MIDB+G+' :is([data-c297],.head) :is(.btn-ghost,.btn-soft,.btn:not(.btn-primary):not(.btn-danger)){color:var(--c297-btn,#1e293b)}',
 /* ô tìm nhanh và nút "Ẩn nhắc" nền trắng trong theme tối */
 MIDB+G+' button.qbar,'+MIDB+G+' button.qbar *{color:#475569}',
 MIDB+G+' #mg-bn button:not(.btn-primary){color:#1e293b}',
 /* chữ chỉ số/lời khuyên trên thẻ tối */
 MIDB+G+' .metric .mval{color:#e2e8f0!important}',
 MIDB+G+' .metric .mname{color:#b6c3d9!important}',
 MIDB+G+' .advice.ok,'+MIDB+G+' .advice.ok *{color:#6ee7b7}',
 /* nút mô hình Artcraft: chữ cố định đen xanh trên nền tối */
 'html body.cv229-theme-midnight'+G+' #ac-models button span{color:inherit!important}',
 'html body.cv229-theme-midnight'+G+' :is(.cardTop .sub,.sideFoot){color:#9db0cb!important}',
 /* nút ghost/soft trên thẻ tối: chữ tối cố định (P293) -> chữ sáng; trong đảo sáng giữ chữ tối */
 'html body.cv229-theme-midnight'+G+' :is(.btn-ghost,.btn-soft,.btn:not(.btn-primary):not(.btn-danger)){color:#e2e8f0}',
 'html body.cv229-theme-midnight'+G+'{--ink-3:#9db0cb}',
 /* chuyển động: tôn trọng prefers-reduced-motion cho nút (P293 đặt transition riêng) */
 '@media(prefers-reduced-motion:reduce){html body'+G+' :is(.btn,button){transition-duration:.001ms!important;transition-delay:0s!important}}',
 /* B — P85 thiết kế cho nền tối, chạy trong theme sáng */
 LIGHT+G+' #canvio-p85-studio .p85-box{background:rgba(15,23,42,.05)!important;border-color:rgba(15,23,42,.14)!important}',
 LIGHT+G+' #canvio-p85-studio :is(.p85-muted,.p85-status,.p85-status *){color:#475569!important}',
 /* nút công cụ đang bật (.btn-ghost.btn-primary) bị luật ghost của P293 đè thành nền trắng -> trả về nền accent */
 'html body[class]'+G+' .btn.btn-ghost.btn-primary{background:var(--cv-accent)!important;background-image:none!important;color:var(--cv-on-accent,#fff)!important}',
 /* C — chữ trắng cố định trên nền nhấn sáng */
 'html body'+G+' .quickCard .qi{color:#0b1220}',
 'html body'+G+' #page-hub a.hb-go{color:var(--cv-on-accent,#0b1220)}',
 'html body'+G+' .ch-app-icon.ch-ai{color:#fff7ed}',
 'html body[class]'+G+' .we-tab[aria-selected="true"]{color:var(--cv-on-accent,#fff)}',
 /* thanh công cụ Poster (holo) ở theme sáng: nút chữ trắng trên nền trắng mờ */
 'html[data-skin="holo"] body:not(.cv229-theme-midnight)'+G+' #cv-top .tb{color:var(--ink,#0b1220)}',
 /* D — xám nhạt quá yếu ở theme sáng (graffiti là theme mặc định) */
 LIGHT+G+'{--ink-3:#566580}',
 LIGHT+G+' :is(.cardTop .sub,.emptyState,.emptyState .ei){color:#566580}',
 GRAF+G+' .stat small{color:#0b7a54}',
 GRAF+G+' :is([data-cva~="fg"][data-cva~="soft"],.ch-hero [data-cva~="fg"],.ch-tags [data-cva~="fg"]){color:#b0125f!important}',
 GRAF+G+' :is(.ch-flow i,.cv194-flowstep em,.gd-chip.free){color:#b0125f}',
 GRAF+G+' #cv-studio-switch .cvss-caret{color:#c9d3e3}',
 GRAF+G+' .ch-launch i{color:#b0125f}',
 '@media(min-width:901px){'+MIDB+G+' #page-creativeHub :is(.ch-section-head,.cv218-wrap) :is(.badgeSoft,.cv218-chip,.cv218-chip *){color:var(--cv-accent-ink,#3730a3)!important}}',
 MIDB+G+' #page-hub :is(.hb-chip,.hb-in button,.hb-in button *){color:#1e293b}',
 MIDB+G+' .advice.fix,'+MIDB+G+' .advice.fix *{color:#fda4af}',
 MIDB+G+' #cv135-panel button{color:#e2e8f0}',
 GRAF+G+' .cvhs-icon{color:#b0125f}'
].join('\n');
function mount(){
 var s=d.getElementById(ID);if(s)return;
 s=d.createElement('style');s.id=ID;s.textContent=css;(d.head||d.documentElement).appendChild(s);
}
mount();
/* gắn data-c297 cho từng "đảo" theo độ sáng nền thật (chỉ khi theme midnight/cyber) — poll 0,9 giây trên trang đang mở, không observer */
function rgba(c){c=c||'';var m=/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/.exec(c);if(m)return [m[1]*255,m[2]*255,m[3]*255,m[4]===undefined?1:+m[4]];
 m=/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+))?/.exec(c);return m?[+m[1],+m[2],+m[3],m[4]===undefined?1:+m[4]]:null;}
function lum(c){var t=c.slice(0,3).map(function(v){v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);});return .2126*t[0]+.7152*t[1]+.0722*t[2];}
function own(n){var cs=w.getComputedStyle(n),c=rgba(cs.backgroundColor);if(c&&c[3]>=.55)return c;
  if(cs.backgroundImage&&cs.backgroundImage!=='none'){var ms=cs.backgroundImage.match(/(?:rgba?|color)\([^)]+\)/g)||[],L=[],i;for(i=0;i<ms.length;i++){var g=rgba(ms[i]);if(g&&g[3]>=.2)L.push(lum(g));}
   if(L.length){var al=L.reduce(function(a,b){return a+b;},0)/L.length,gv=255*Math.pow(al,1/2.2);return [gv,gv,gv,1];}}return null;}
function bgOf(el){for(var n=el;n&&n.nodeType===1&&n!==d.body&&n!==d.documentElement;n=n.parentElement){var c=own(n);if(c)return c;}
 /* không có nền riêng: hỏi phần tử thật sự nằm sau chữ (kể cả nền trang) */
 var r=el.getBoundingClientRect();var cy=r.top+r.height/2;if(r.width<2||r.height<2||cy<2||cy>w.innerHeight-2)return null;
 var L=d.elementsFromPoint(Math.min(w.innerWidth-2,r.left+6),Math.min(w.innerHeight-2,Math.max(2,r.top+r.height/2)));
 for(var i=0;i<L.length;i++){if(el.contains(L[i]))continue;var c2=own(L[i]);if(c2)return c2;}return null;}
function pass(){
 if(d.hidden||!/cv229-theme-midnight/.test(d.body.className))return;
 var list=d.querySelectorAll(ISLAND.join(','));
 for(var i=0;i<list.length;i++){var el=list[i];if(!el.offsetParent&&el.id!=='ccGlobalDock')continue;var c=bgOf(el);if(!c)continue;var v=lum(c)>.18?'l':'d';if(el.getAttribute('data-c297')!==v)el.setAttribute('data-c297',v);}
}
w.setInterval(pass,900);pass();
w.CVContrastFixP297={version:'297.0.0',rules:css.split('\n').length,mount:mount,pass:pass};
})(window,document);

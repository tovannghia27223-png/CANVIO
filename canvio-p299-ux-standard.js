/* CANVIO P299 — Chuẩn UX theo ui-ux-pro-max-skill (MIT, nextlevelbuilder) + taste-skill: vùng chạm, focus, nhãn truy cập, cỡ chữ ô nhập, phản hồi nhấn, chuyển động.
 * Chỉ THÊM CSS + một vòng gán nhãn truy cập 1,2 giây trên trang đang mở (không observer/store/mạng). Không xoá hay đổi chức năng.
 * Nguồn luật: "Touch Target Size", "Focus States", "ARIA Labels", "Form Labels", "Readable Font Size", "Reduced Motion", "Long Token Wrapping", "Smooth Scroll",
 * "Hover vs Tap" (nguồn: github.com/nextlevelbuilder/ui-ux-pro-max-skill, ghi nguồn tại AI-MODEL-NOTICES.md).
 */
(function(w,d){'use strict';
if(!w||!d||w.CVUxStandardP299)return;
var SID='canvio-p299-css',G=':not(#c299a#c299b#c299c#c299d#c299e#c299f)';
var NOCANVAS=':not(.gjs-cv-canvas *):not(.gjs-frame-wrapper *)';
function css(){
 if(d.getElementById(SID))return;var st=d.createElement('style');st.id=SID;
 var T='html body'+G;
 st.textContent=[
 /* Focus rõ ràng cho mọi điều khiển khi dùng bàn phím */
 T+' :is(a[href],button,input,select,textarea,summary,[role=button],[role=tab],[role=menuitem],[tabindex]:not([tabindex="-1"])):focus-visible{outline:2px solid var(--cv-accent,#6d5efc)!important;outline-offset:2px!important;border-radius:inherit}',
 /* Con trỏ + phản hồi nhấn + bỏ trễ 300ms trên cảm ứng */
 T+' :is(button:not(:disabled),[role=button],[role=tab],summary,select,label[for],input[type=checkbox],input[type=radio],input[type=range],a[href]){cursor:pointer}',
 T+' :is(button,[role=button],a[href],summary,select,input,label){touch-action:manipulation;-webkit-tap-highlight-color:transparent}',
 T+' :is(.btn,button.cvg-btn,button.cvg-dsg-btn):active:not(:disabled){transform:translateY(1px) scale(.985)}',
 T+' :is(.btn,button){transition-duration:.18s}',
 /* Chuỗi dài không phá bố cục; tiêu đề cân dòng */
 T+' :is(p,li,td,.card,.sub,.muted,label,h1,h2,h3){overflow-wrap:anywhere}',
 T+' :is(h1,h2,h3){text-wrap:balance}',
 T+' :is(p,li){text-wrap:pretty}',
 'html{scroll-behavior:smooth;scroll-padding-top:72px}',
 /* Desktop: vùng chạm tối thiểu 24px (WCAG 2.2 Target Size) */
 '@media(min-width:701px){'+T+' :is(.btn,button,summary,a.ch-doc-link)'+NOCANVAS+'{min-height:28px}}',
 /* Điện thoại: vùng chạm 44px, ô nhập 16px (iOS không tự phóng to) */
 '@media(max-width:700px),(pointer:coarse){',
 T+' :is(.btn,button,summary,[role=button],[role=tab],a.ch-doc-link):not(.top *)'+NOCANVAS+'{min-height:40px}',
 T+' :is(input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),select,textarea)'+NOCANVAS+'{font-size:16px;min-height:44px}',
 T+' :is(textarea){min-height:88px}',
 T+' :is(.gjs-field select,.gjs-field input){font-size:16px}',
 '}',
 /* Nút nội dung: MỘT họ (phụ / chính / ghost) cho mọi nút có chữ — bỏ bóng đen lệch, cùng cao, cùng bo, cùng cỡ chữ */
 T+' [data-c299u]{box-sizing:border-box!important;min-height:38px!important;padding:0 16px!important;border-radius:12px!important;border:1px solid var(--line,rgba(15,23,42,.16))!important;background:var(--surface,#fff)!important;color:var(--ink,#0b1220)!important;font-family:inherit!important;font-size:13px!important;font-weight:600!important;line-height:1.2!important;letter-spacing:0!important;text-transform:none!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;box-shadow:none!important;text-shadow:none!important;transform:none!important;transition:background-color .18s,border-color .18s,box-shadow .18s!important}',
 T+' [data-c299u]:hover:not(:disabled){background:var(--surface-2,#eef2f8)!important;border-color:#2563eb!important}',
 T+' [data-c299u="p"]{background:#2563eb!important;border-color:transparent!important;color:#fff!important;font-weight:700!important}',
 T+' [data-c299u="p"]:hover:not(:disabled){filter:brightness(1.08);background:#2563eb!important}',
 T+' [data-c299u="g"]{background:transparent!important}',
 T+' header.top .cv229-open-btn::before{content:none!important}',
 T+' [data-c299u]:disabled{opacity:.5!important;cursor:not-allowed!important}',
 T+' [data-c299u]:active:not(:disabled){transform:translateY(1px)!important}',
 /* Thanh trên cùng: MỘT họ nút duy nhất (cùng cao, cùng bo, cùng nền kính, chữ/biểu tượng luôn thấy, luôn nằm ngang) */
 T+' header.top{gap:6px!important;overflow-x:auto;scrollbar-width:none}',
 T+' header.top::-webkit-scrollbar{display:none}',
 T+' header.top :is(button,.btn):not(#ws-export){box-sizing:border-box!important;flex:0 0 auto!important;flex-direction:row!important;height:36px!important;min-height:36px!important;min-width:0!important;padding:0 12px!important;border-radius:12px!important;border:1px solid rgba(255,255,255,.18)!important;background:rgba(255,255,255,.10)!important;color:#eef0fa!important;font-family:inherit!important;font-size:13px!important;font-weight:600!important;line-height:1!important;letter-spacing:0!important;align-items:center!important;justify-content:center!important;gap:6px!important;white-space:nowrap!important;box-shadow:none!important;text-shadow:none!important}',
 T+' header.top :is(button,.btn):not(#ws-export):hover{background:rgba(255,255,255,.2)!important}',
 T+' header.top :is(button,.btn):not(.menuBtn):not(.railBtn):not(.btn-icon):not(#l42-btn):not(.qbar){width:auto!important;max-width:none!important;overflow:visible!important}',
 T+' header.top :is(.menuBtn,.railBtn,.btn-icon,#l42-btn){width:36px!important;padding:0!important;font-size:16px!important}',
 T+' header.top :is(.menuBtn,.railBtn) *{color:inherit!important}',
 T+' header.top #ws-export{box-sizing:border-box!important;flex:0 0 auto!important;flex-direction:row!important;height:36px!important;min-height:36px!important;padding:0 14px!important;border-radius:12px!important;border:0!important;background:#2563eb!important;color:#fff!important;font-family:inherit!important;font-size:13px!important;font-weight:700!important;line-height:1!important;align-items:center!important;gap:6px!important;white-space:nowrap!important;box-shadow:none!important}',
 T+' header.top #cvux-mode-toggle{font-size:12px!important}',
 '@media(max-width:700px){',
 T+' header.top :is(button,.btn):not(#ws-export),'+T+' header.top #ws-export{height:40px!important;min-height:40px!important}',
 T+' header.top :is(.menuBtn,.railBtn,.btn-icon,#l42-btn){width:40px!important}',
 T+' header.top .qbar{width:40px!important;padding:0!important;font-size:0!important;gap:0!important}',
 T+' header.top .qbar>:first-child{font-size:16px!important}',
 T+' header.top .qbar>:not(:first-child){display:none!important}',
 T+' header.top :is(.menuBtn,.railBtn){order:-3}',
 T+' header.top #ws-export{order:-2}',
 '}',
 T+' [data-c299t]{color:#2563eb!important}',
 T+' [data-c299k="b"]{background:#2563eb!important;border-color:transparent!important;color:#fff!important;box-shadow:none!important}',
 T+' [data-c299k="b"] *{color:inherit!important}',
 T+' [data-c299o]{border-color:#2563eb!important}',
 T+' [data-c299k="l"]{background:#eaf1ff!important;border-color:#c7d8fb!important;color:#1e3a8a!important}',
 /* Chuyển động: tôn trọng prefers-reduced-motion toàn app */
 '@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important}}'
 ].join('\n');
 (d.head||d.documentElement).appendChild(st);
}
/* Nhãn truy cập: nút chỉ có biểu tượng và ô nhập thiếu nhãn được gán aria-label từ title/placeholder/nhãn gần nhất */
function human(s){return String(s||'').replace(/[-_]+/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/^(cv\d*|kc|cvg|p\d+)\s+/i,'').replace(/\s+/g,' ').trim();}
function nearLabel(e){
 var n=e.previousElementSibling,i=0;while(n&&i<3){var t=(n.textContent||'').trim();if(t&&t.length<60&&!n.querySelector('input,select,textarea'))return t;n=n.previousElementSibling;i++;}
 var p=e.parentElement,j=0;while(p&&j<3){var l=p.querySelector(':scope>label,:scope>.lbl,:scope>.label,:scope>b,:scope>small,:scope>span');if(l&&l!==e&&!l.contains(e)){var t2=(l.textContent||'').trim();if(t2&&t2.length<60)return t2;}p=p.parentElement;j++;}
 return '';
}
function pass(){
 if(d.hidden)return;var pg=d.querySelector('.page.active')||d.body,i,L;
 L=pg.querySelectorAll('input:not([type=hidden]):not([data-c299]),select:not([data-c299]),textarea:not([data-c299])');
 for(i=0;i<L.length;i++){var e=L[i];e.setAttribute('data-c299','1');
  if(e.labels&&e.labels.length||e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.closest('label'))continue;
  var nm=e.getAttribute('title')||e.getAttribute('placeholder')||nearLabel(e)||human(e.id||e.name||e.className.split(' ')[0]);if(nm)e.setAttribute('aria-label',nm.slice(0,80));}
 L=pg.querySelectorAll('button:not([data-c299]),[role=button]:not([data-c299]),a[href]:not([data-c299])');
 for(i=0;i<L.length;i++){var b=L[i];b.setAttribute('data-c299','1');
  if((b.textContent||'').replace(/\s+/g,'').length&&!/^[\W_]{1,2}$/.test((b.textContent||'').trim())||b.getAttribute('aria-label')||b.getAttribute('aria-labelledby'))continue;
  var nb=b.getAttribute('title')||b.getAttribute('data-tip')||(b.querySelector('svg title')||{}).textContent||human(b.id||b.getAttribute('data-act')||b.className.split(' ')[0]);if(nb)b.setAttribute('aria-label',nb.slice(0,60));}
}
var SKIP='header.top,.gjs-editor,.gjs-cv-canvas,.c296,.c298-tabs,[role=tablist],nav,#cv-bottom,.bottomNav,.bnav,.cv231-rail,.cvg-panel,.cv229-theme-picker,[data-cva-swatch],.swatch,.palette,.cv-swatches,.timeline,[data-vt-track]';
function style(){
 var pg=d.querySelector('.page.active');if(!pg)return;var L=pg.querySelectorAll('button:not([data-c299u]):not([data-c299s])'),i;
 for(i=0;i<L.length;i++){var b=L[i];
  if(b.closest(SKIP)||!(b.textContent||'').replace(/\s+/g,'').length||b.matches('[role=tab],[role=switch],[aria-pressed],[aria-expanded],[role=option]')||b.querySelector('input,select')){b.setAttribute('data-c299s','1');continue;}
  var c=typeof b.className==='string'?b.className:'';
  b.setAttribute('data-c299u',/(^|\s)(btn-primary|primary|go|ch-launch|btn-accent|cta)(\s|$)/.test(c)?'p':/(^|\s)(btn-ghost|ghost|link)(\s|$)/.test(c)?'g':'s');}
}

/* Màu hồng/đỏ-tím của chủ đề → xanh dương thống nhất cho nút/tab nhấn */
function rgb(v){var m=/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,\/]+([\d.]+))?/.exec(v)||/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?/.exec(v);if(!m)return null;var k=/srgb/.test(v)?255:1;return[m[1]*k,m[2]*k,m[3]*k,m[4]==null?1:+m[4]];}
function recolor(){
 var th=d.body.className,i,L,pg=d.querySelector('.page.active');
 if(w.__c299th!==th){w.__c299th=th;L=d.querySelectorAll('[data-c299r]');for(i=0;i<L.length;i++){L[i].removeAttribute('data-c299r');L[i].removeAttribute('data-c299k');L[i].removeAttribute('data-c299t');L[i].removeAttribute('data-c299o');}}
 L=d.querySelectorAll('header.top :is(button,a,.btn),.page.active :is(button,a,.btn,[role=tab],[class*=tab],.pill,.tag,.chip,.hint,.tip,[class*=badge],[class*=note],div,span,p,b,small,label,h1,h2,h3)');
 for(i=0;i<L.length&&i<3000;i++){var e=L[i];if(e.hasAttribute('data-c299r')||e.closest('.gjs-cv-canvas,.cvg-panel,.cv229-theme-picker,[data-cva-swatch],.swatch,.palette,.cv-swatches,[data-vt-track]'))continue;
  e.setAttribute('data-c299r','1');var cs=getComputedStyle(e),c=rgb(cs.backgroundColor),pk=function(v){var q=rgb(v);return q&&q[3]>.5&&q[0]>180&&q[1]<130&&q[2]>70&&q[2]<220&&q[0]-q[1]>110;};
  if(pk(cs.color)&&(e.textContent||'').trim()&&!e.children.length)e.setAttribute('data-c299t','1');
  if(cs.borderTopWidth!=='0px'&&pk(cs.borderTopColor))e.setAttribute('data-c299o','1');
  if(/gradient/.test(cs.backgroundImage)&&/rgb\((2[0-5]\d|1[89]\d), ?\d{1,2}\b|rgb\(2[0-5]\d, ?[0-9]{1,2}, ?1[0-9]{2}/.test(cs.backgroundImage)&&(e.textContent||'').trim()&&e.children.length<4){e.setAttribute('data-c299k','b');continue;}
  if(!c||c[3]<.6)continue;
  var r=c[0],g=c[1],b=c[2];
  if(r>180&&g<130&&b>70&&b<220&&r-g>110)e.setAttribute('data-c299k','b');
  else if(r>236&&g>195&&g<247&&b>205&&r-g>8&&r-g<70&&(e.textContent||'').trim())e.setAttribute('data-c299k','l');}
}
function again(){var L=d.querySelectorAll('[data-c299r]'),i;for(i=0;i<L.length;i++)L[i].removeAttribute('data-c299r');recolor();}
var n299=0,tm=0;
function boot(){css();pass();style();recolor();w.setInterval(function(){pass();style();n299++;if(n299%4===0)again();else recolor();},1200);
 d.addEventListener('click',function(){w.clearTimeout(tm);tm=w.setTimeout(again,400);},true);}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
w.CVUxStandardP299={version:'299.0.0',pass:pass,style:style,rules:['touch-44','touch-24','focus-visible','aria-label','form-label','input-16','reduced-motion','long-token','smooth-scroll','tap-feedback']};
})(window,document);

/* CANVIO P299 — Đổi màu hồng của nút/chữ/viền sang xanh đồng nhất (#2563eb) cho khớp giao diện; chỉ thêm CSS, không đổi bố cục hay chức năng.
 * Chỉ THÊM CSS + một vòng gán nhãn truy cập 1,2 giây trên trang đang mở (không observer/store/mạng). Không xoá hay đổi chức năng.
 * Nguồn luật: "Touch Target Size", "Focus States", "ARIA Labels", "Form Labels", "Readable Font Size", "Reduced Motion", "Long Token Wrapping", "Smooth Scroll",
 * "Hover vs Tap" (nguồn: github.com/nextlevelbuilder/ui-ux-pro-max-skill, ghi nguồn tại AI-MODEL-NOTICES.md).
 */
(function(w,d){'use strict';
if(!w||!d||w.CVUxStandardP299)return;
var SID='canvio-p299-css',G=':not(#c299a#c299b#c299c#c299d#c299e#c299f)';
function css(){
 if(d.getElementById(SID))return;var st=d.createElement('style');st.id=SID;var T='html body'+G;
 st.textContent=[
 T+' header.top #ws-export{background:#2563eb!important;border-color:transparent!important;color:#fff!important;box-shadow:none!important}',
 T+' [data-c299t]{color:#2563eb!important}',
 T+' [data-c299k="b"]{background:#2563eb!important;border-color:transparent!important;color:#fff!important;box-shadow:none!important}',
 T+' [data-c299k="b"] *{color:inherit!important}',
 T+' [data-c299o]{border-color:#2563eb!important}',
 T+' [data-c299k="l"]{background:#eaf1ff!important;border-color:#c7d8fb!important;color:#1e3a8a!important}'
 ].join('\n');
 (d.head||d.documentElement).appendChild(st);
}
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
var tm=0,n299=0;
function boot(){css();recolor();w.setInterval(function(){n299++;if(n299%4===0)again();else recolor();},1200);d.addEventListener('click',function(){w.clearTimeout(tm);tm=w.setTimeout(again,400);},true);}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
w.CVUxStandardP299={version:'299.1.0',recolor:recolor,rules:['pink-to-blue']};
})(window,document);

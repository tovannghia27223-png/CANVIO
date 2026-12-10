/* CANVIO P299 — Đổi màu hồng của giao diện (theme Graffiti) sang xanh đồng nhất cho khớp phần còn lại.
 * Chỉ ghi đè biến màu của theme; P282 sẽ tự áp màu nhấn này cho mọi nút/viền/chữ. Không đổi bố cục hay chức năng. */
(function(w,d){'use strict';
if(!w||!d||w.CVUxStandardP299)return;
var SID='canvio-p299-css';
function css(){
 if(d.getElementById(SID))return;var st=d.createElement('style');st.id=SID;
 st.textContent='html body.cv229-theme-graffiti[class][class]{--brand:#2563eb!important;--brand-ink:#1e3a8a!important;--brand-soft:#eaf1ff!important;--brand-line:#c7d8fb!important;--violet:#2563eb!important;--kc-a:#2563eb!important;--g-pink:#2563eb!important;--fc:#2563eb!important;--rose:#2563eb!important;--violet-soft:#e8efff!important;--g-purple:#2563eb!important;--cv-accent:#2563eb!important;--cv-accent-2:#2563eb!important;--cv-accent-ink:#1e3a8a!important;--cv-accent-soft:#eaf1ff!important;--cv-accent-line:#c7d8fb!important;--cv-on-accent:#ffffff!important}';
 (d.head||d.documentElement).appendChild(st);
}
css();
w.CVUxStandardP299={version:'299.2.0',css:css,accent:'#2563eb'};
})(window,document);

/* CANVIO P303 — Thu gọn menu = ẩn hẳn thanh icon, nội dung mở rộng hết cỡ màn hình.
 * Nút thu gọn/mở rộng (.railBtn) vẫn nằm ở thanh trên cùng nên luôn mở lại được. Chỉ thêm CSS, không đổi chức năng. */
(function (w, d) {
  'use strict';
  if (!w || !d || w.CVFastShellP303) return;
  var SID = 'canvio-p303-css';
  function css() {
    if (d.getElementById(SID)) return;
    var st = d.createElement('style'); st.id = SID;
    st.textContent =
      'html[data-nav=v16] body.rail #side#side#side{display:none!important}' +
      'html[data-nav=v16] body.rail .app.app.app{grid-template-columns:minmax(0,1fr)!important}' +
      'html[data-nav=v16] body.rail .app>main,html[data-nav=v16] body.rail main.main{max-width:none!important;width:100%!important}' +
      'html[data-nav=v16] body.rail .page.page{max-width:none!important;padding-left:24px;padding-right:24px}' +
      'html[data-nav=v16] body.rail .railBtn{position:relative;z-index:3}';
    (d.head || d.documentElement).appendChild(st);
  }
  css();
  w.CVFastShellP303 = { version: '303.0.0', css: css };
})(window, document);

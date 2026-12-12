/* CANVIO P304 — Gọn chữ: ghi chú mô tả dài được ẩn khỏi giao diện (vẫn nằm trong trang cho trình đọc màn hình).
 * Nội dung hiện khi bấm nút Hướng dẫn (?) ở thanh trên cùng (P305). Bỏ qua vùng trạng thái, lỗi, khung thiết kế, ghi chú có nút/ô nhập. */
(function (w, d) {
  'use strict';
  if (!w || !d || w.CVNoteBadgeP304) return;
  var MIN = 40, SEL = 'section.page.active :is(.tiny,.hint,.note,.muted,small,.help,.sub,.lead,.desc),section.page.active > .head p';
  var NO = '[role=status],[aria-live],[role=alert],.err,.error,.warn-live,#stage,[data-cv-content],svg,canvas,iframe,button,label,th,td,option,.cv304-keep,.cv304-hold,#cv304-pop';
  var WARN = /lưu ý|cảnh báo|chú ý|cẩn thận|rủi ro|không thể|sẽ mất|không hoàn tác|bắt buộc|giới hạn|không nên|đừng /i;
  function css() {
    if (d.getElementById('canvio-p304-css')) return;
    var st = d.createElement('style'); st.id = 'canvio-p304-css';
    st.textContent =
      '.cv304-hold{position:absolute!important;width:1px!important;height:1px!important;margin:-1px!important;padding:0!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;clip-path:inset(50%)!important;white-space:nowrap!important;border:0!important}';
    (d.head || d.documentElement).appendChild(st);
  }
  function text(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function candidate(el) {
    if (el.hasAttribute('data-cv304') || el.closest(NO)) return false;
    if (el.querySelector('button,input,select,textarea,a[href],[contenteditable]')) return false;
    if (el.closest('.cv304-hold')) return false;
    return text(el).length >= MIN;
  }
  function scan() {
    css();
    var list = d.querySelectorAll(SEL), n = 0;
    for (var i = 0; i < list.length; i++) {
      var el = list[i]; if (!candidate(el)) continue;
      el.setAttribute('data-cv304', WARN.test(text(el)) ? 'warn' : 'guide'); el.classList.add('cv304-hold'); n++;
    }
    return n;
  }
  w.CVNoteBadgeP304 = { version: '304.1.0', scan: scan, min: MIN };
  var t = 0;
  function boot() { scan(); w.setInterval(function () { if (!d.hidden) { w.clearTimeout(t); t = w.setTimeout(scan, 0); } }, 1500); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})(window, document);

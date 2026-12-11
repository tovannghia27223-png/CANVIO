/* CANVIO P304 — Gom ghi chú dài thành một nút "!" (cảnh báo hoặc hướng dẫn) thay vì để nhiều chữ trên trang.
 * Bấm "!" để xem nội dung, bấm ra ngoài hoặc Esc để đóng. Ghi chú gốc vẫn nằm trong trang (ẩn bằng CSS, trình đọc màn hình vẫn đọc được).
 * Chỉ thêm nút; không xoá nội dung; bỏ qua vùng trạng thái, lỗi, khung thiết kế và ghi chú có nút/ô nhập. */
(function (w, d) {
  'use strict';
  if (!w || !d || w.CVNoteBadgeP304) return;
  var MIN = 70, SEL = 'section.page.active :is(.tiny,.hint,.note,.muted,small,.help)';
  var NO = '[role=status],[aria-live],[role=alert],.err,.error,.warn-live,#stage,[data-cv-content],svg,canvas,iframe,button,label,th,td,option,.cv304-keep,.cv304-hold,#cv304-pop';
  var WARN = /lưu ý|cảnh báo|chú ý|cẩn thận|rủi ro|không thể|sẽ mất|không hoàn tác|bắt buộc|giới hạn|không nên|đừng /i;
  var pop = null, openFor = null;
  function css() {
    if (d.getElementById('canvio-p304-css')) return;
    var st = d.createElement('style'); st.id = 'canvio-p304-css';
    st.textContent =
      '.cv304-hold{position:absolute!important;width:1px!important;height:1px!important;margin:-1px!important;padding:0!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;clip-path:inset(50%)!important;white-space:nowrap!important;border:0!important}' +
      '.cv304-btn{display:inline-grid;place-items:center;width:24px;height:24px;min-width:24px;margin:0 6px;padding:0;border-radius:50%;border:1px solid var(--cv-accent-line,var(--line));background:var(--cv-accent-soft,var(--surface-2));color:var(--cv-accent-ink,var(--ink));font-size:14px;font-weight:700;line-height:1;cursor:pointer;vertical-align:middle}' +
      '.cv304-btn.cv304-head{width:20px;height:20px;min-width:20px;margin:0 0 0 8px;font-size:12px;vertical-align:2px;opacity:.85}.cv304-btn.cv304-head:hover,.cv304-btn.cv304-head[aria-expanded="true"]{opacity:1}' +
      '.cv304-btn[data-k="warn"]{background:#fff4e0;border-color:#f0c27a;color:#92400e}' +
      '.cv304-btn:hover,.cv304-btn[aria-expanded="true"]{border-color:var(--cv-accent,var(--brand))}' +
      '.cv304-btn[data-k="warn"]:hover,.cv304-btn[data-k="warn"][aria-expanded="true"]{border-color:#d97706}' +
      '#cv304-pop{position:fixed;z-index:400;max-width:min(340px,calc(100vw - 24px));padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--surface,#fff);color:var(--ink,#16202e);box-shadow:0 14px 36px rgba(16,35,62,.18);font-size:14px;line-height:1.5;display:none}' +
      '#cv304-pop.on{display:block}#cv304-pop[data-k="warn"]{border-color:#f0c27a;background:#fffaf0}#cv304-pop p{margin:0}#cv304-pop p+p{margin-top:8px}';
    (d.head || d.documentElement).appendChild(st);
  }
  function text(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function candidate(el) {
    if (el.hasAttribute('data-cv304') || el.closest(NO)) return false;
    if (el.querySelector('button,input,select,textarea,a[href],[contenteditable]')) return false;
    if (el.closest('.cv304-hold')) return false;
    return text(el).length >= MIN;
  }
  function close() { if (pop) pop.classList.remove('on'); if (openFor) openFor.setAttribute('aria-expanded', 'false'); openFor = null; }
  function show(btn, notes) {
    if (!pop) { pop = d.createElement('div'); pop.id = 'cv304-pop'; pop.setAttribute('role', 'note'); d.body.appendChild(pop); }
    if (openFor === btn) return close();
    close();
    pop.textContent = ''; notes.forEach(function (n) { var p = d.createElement('p'); p.textContent = text(n); pop.appendChild(p); });
    pop.setAttribute('data-k', btn.getAttribute('data-k'));
    pop.classList.add('on'); openFor = btn; btn.setAttribute('aria-expanded', 'true');
    var r = btn.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    var left = Math.max(12, Math.min(r.left, w.innerWidth - pw - 12)), top = r.bottom + 8;
    if (top + ph > w.innerHeight - 12) top = Math.max(12, r.top - ph - 8);
    pop.style.left = left + 'px'; pop.style.top = top + 'px';
  }
  var CARD = '.card,.panel,[class*="card"],[id$="-card"],section.page > div';
  var HEAD = 'h1,h2,h3,h4,.h,.title,.card-title,[class$="-title"],[class*="-title "]';
  function headOf(note) {
    var c = note.closest(CARD);
    if (!c) return { c: c, h: null };
    var hs = c.querySelectorAll(HEAD);
    for (var i = 0; i < hs.length; i++) { var h = hs[i]; if (!h.closest('.cv304-hold,#cv304-pop') && h.textContent.trim().length > 1 && h.textContent.length < 90 && !h.querySelector('input,select,textarea') && (h.compareDocumentPosition(note) & 4)) return { c: c, h: h }; }
    return { c: c, h: null };
  }
  function group(notes) {
    var k = notes.some(function (n) { return WARN.test(text(n)); }) ? 'warn' : 'guide';
    var b = d.createElement('button'); b.type = 'button'; b.className = 'cv304-btn cv304-keep'; b.setAttribute('data-k', k);
    b.textContent = '!'; b.setAttribute('aria-label', k === 'warn' ? 'Xem cảnh báo' : 'Xem hướng dẫn'); b.setAttribute('aria-expanded', 'false');
    b.title = k === 'warn' ? 'Cảnh báo' : 'Hướng dẫn';
    b.addEventListener('click', function (e) { e.stopPropagation(); show(b, notes); });
    notes.forEach(function (n) { n.setAttribute('data-cv304', k); n.classList.add('cv304-hold'); });
    return b;
  }
  function scan() {
    css();
    var list = d.querySelectorAll(SEL), groups = [], n = 0;
    for (var i = 0; i < list.length; i++) {
      var el = list[i]; if (!candidate(el)) continue;
      var ho = headOf(el), g = null;
      if (ho.h) for (var j = 0; j < groups.length; j++) if (groups[j].h === ho.h) g = groups[j];
      if (!g) { g = { h: ho.h, notes: [] }; groups.push(g); }
      g.notes.push(el);
    }
    groups.forEach(function (g) {
      var b = group(g.notes); n += g.notes.length;
      if (g.h) { b.classList.add('cv304-head'); g.h.appendChild(b); }
      else g.notes[0].parentNode.insertBefore(b, g.notes[0]);
    });
    return n;
  }
  d.addEventListener('click', function (e) { if (openFor && !(e.target.closest && e.target.closest('#cv304-pop,.cv304-btn'))) close(); }, true);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openFor) { var b = openFor; close(); b.focus(); } });
  w.addEventListener('resize', close);
  w.CVNoteBadgeP304 = { version: '304.0.0', scan: scan, close: close, min: MIN };
  var t = 0;
  function boot() { scan(); w.setInterval(function () { if (!d.hidden) { w.clearTimeout(t); t = w.setTimeout(scan, 0); } }, 1500); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})(window, document);

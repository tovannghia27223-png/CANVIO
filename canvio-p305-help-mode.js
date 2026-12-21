/* CANVIO P305 — Nút Hướng dẫn (?) ở thanh trên cùng: bật lên, bấm vào bất kỳ chức năng nào để xem chức năng đó làm gì (không chạy chức năng).
 * Giao diện chỉ giữ tên nút; mô tả nằm ở đây. Nguồn mô tả: nhãn/tooltip của nút, ghi chú của khung (P304), hoặc bảng mô tả dưới. */
(function (w, d) {
  'use strict';
  if (!w || !d || w.CVHelpModeP305) return;
  var HIT = 'button,a[href],[role=button],[role=tab],[role=menuitem],summary,select,input,textarea,label,[data-page],[data-ws],.chip,.tab,.btn';
  var DICT = [
    [/lưu ghi chú|^ghim$|bỏ ghim|ghi chú nhanh/i, 'Lưu ghi chú nhanh, ghim lên đầu, tìm kiếm và tải .txt. Lưu ý: ghi chú chỉ nằm trên trình duyệt này; xoá dữ liệu trình duyệt hoặc đổi máy là mất, nên tải .txt để sao lưu và đừng ghi mật khẩu hay số thẻ.'],
    [/đọc thành chữ|tính ngày|^chép$|số tiền bằng chữ/i, 'Đọc số tiền thành chữ tiếng Việt (dùng trong hợp đồng, offer) và tính khoảng cách giữa hai ngày, cộng ngày hoặc tháng (ví dụ hết thử việc). Lưu ý: chỉ dùng để tham khảo, hãy đối chiếu lại với văn bản chính thức; ngày tính theo lịch dương, không trừ ngày nghỉ lễ.'],
    [/dọn chữ|viết hoa từng từ|chép kết quả|làm lại danh sách/i, 'Dọn chữ tiếng Việt: bỏ khoảng trắng thừa, sửa khoảng cách dấu câu, viết hoa đầu câu; hoặc viết hoa từng từ (hợp với tên riêng). Lưu ý: chữ trong ô sẽ bị thay bằng bản đã dọn, nên chép bản gốc trước nếu cần; danh sách việc trước phỏng vấn chỉ lưu trên trình duyệt này.'],
    [/tạo bộ câu hỏi|chép danh sách|đếm ngược|luyện phỏng vấn/i, 'Tạo bộ câu hỏi phỏng vấn theo vị trí và loại câu, kèm gợi ý trả lời theo cách STAR; đếm ngược số ngày tới hạn nộp hồ sơ. Lưu ý: câu hỏi là bộ mẫu chung, hãy luyện thêm theo mô tả công việc thật; mốc đếm ngược chỉ lưu trên trình duyệt này.'],
    [/soạn thư|chép nội dung|thư và email xin việc/i, 'Soạn thư xin việc, email gửi hồ sơ, thư cảm ơn hoặc thư từ chối offer từ mẫu có sẵn, ngay trên máy. Lưu ý: đây là bản nháp theo mẫu, hãy đọc lại và sửa cho đúng giọng và thông tin của bạn trước khi gửi.'],
    [/^figma$/i, 'Sao chép bản vẽ SVG của mẫu để dán vào Figma. Lưu ý: chưa kiểm tra trên Figma thật; nếu sao chép bị chặn, file SVG sẽ được tải về. Phông có thể cần cài thêm.'],
    [/cặp phông|phông orra/i, 'Đổi cặp phông của mẫu (4 cặp có sẵn, đủ tiếng Việt, nhúng sẵn trong file). Áp dụng cho Xem trước, Tải .html và PowerPoint dùng Georgia/Arial thay thế; Figma và Blender giữ phông ORRA.'],
    [/^png$/i, 'Tải ảnh PNG dài của cả mẫu (vẽ lại từ bố cục, nhúng phông và ảnh). Lưu ý: là bản xấp xỉ bố cục, không có hiệu ứng cuộn 3D.'],
    [/^pdf$/i, 'Tải PDF nhiều trang (ảnh chất lượng cao, cắt theo khổ A). Chữ trong PDF là ảnh, không chọn được; muốn chữ sửa được thì dùng PowerPoint.'],
    [/màu mở rộng|màu theo mẫu/i, 'Đổi sang một trong 8 bảng màu mở rộng cho bất kỳ kiểu nào; áp dụng cho Xem trước, Tải .html, Figma, Blender, PowerPoint, PNG, PDF. Lựa chọn kiểu, màu và phông được nhớ cho lần sau (ảnh riêng thì không).'],
    [/^ngẫu nhiên$/i, 'Tự phối ngẫu nhiên kiểu, bảng màu và cặp phông rồi xem trước ngay. Bấm nhiều lần để tìm phong cách ưng ý.'],
    [/^tab mới$/i, 'Mở mẫu đầy đủ ở tab mới của trình duyệt để xem toàn màn hình. Nếu trình duyệt chặn cửa sổ mới, hãy cho phép hoặc dùng Tải .html.'],
    [/máy tính|thiết bị xem trước/i, 'Xem trước theo kích thước máy tính, máy tính bảng (820) hoặc điện thoại (390) để kiểm tra bố cục.'],
    [/^chọn màu$/i, 'Lấy màu bất kỳ trên màn hình rồi chép mã HEX. Cần Chrome hoặc Edge; trình duyệt khác chưa hỗ trợ.'],
    [/phối màu hài hoà|kiểm tra tương phản|biến đổi chữ|văn bản mẫu/i, 'Công cụ nhỏ chạy ngay trên máy: phối màu (bổ sung, liền kề, tam giác), kiểm tra tương phản chữ và nền (chuẩn AA/AAA), đổi chữ (HOA, thường, bỏ dấu, slug) và tạo văn bản mẫu tiếng Việt. Bấm ô màu hoặc nút để chép.'],
    [/chọn ảnh và tải/i, 'Đổi định dạng (WebP, JPG, PNG), thu nhỏ chiều rộng và nén ảnh ngay trên máy; ảnh không tải lên đâu. PNG giữ nguyên chất lượng nên có thể nặng hơn.'],
    [/ảnh của tôi/i, 'Chọn tối đa 12 ảnh của bạn; ảnh được cắt khung, chỉnh màu theo ORRA và thay vào mọi ảnh trong mẫu (Xem trước, Tải .html, Figma, Blender, PowerPoint đều dùng ảnh này). Ảnh chỉ xử lý trên máy bạn, không tải lên đâu.'],
    [/^ảnh gốc$/i, 'Quay lại ảnh minh hoạ có sẵn của mẫu.'],
    [/^powerpoint$/i, 'Tải file .pptx từ mẫu: mỗi mục thành slide, chữ và hình sửa được trong PowerPoint. Lưu ý: chưa kiểm tra trên PowerPoint thật; mục dài được cắt thành tối đa 4 slide, hiệu ứng cuộn 3D không có trong PPT.'],
    [/^blender$/i, 'Tải file .py dựng mẫu 3D trong Blender (Scripting → Run). Lưu ý: chưa kiểm tra trên Blender thật; cần Blender 3.x trở lên. Ảnh được nhúng sẵn, có animation xuất hiện.'],
    [/mở bộ ảnh động|ảnh động/i, 'Tạo clip từ ảnh bằng 10 hiệu ứng: zoom, lia, chia lát, đổi màu, thở, trượt dọc, chiều sâu 2.5D, nghiêng 3D, mờ rồi nét, tách màu RGB. Lưu ý: đây là hiệu ứng chuyển động, không phải video AI. Clip tải về .mp4 (hoặc .webm nếu trình duyệt không hỗ trợ), có thể kèm nhạc nền êm tạo sẵn hoặc nhạc của bạn (dùng 6 giây đầu). Chưa kiểm tra trên mọi trình phát.'],
    [/kho web 3d|web 3d/i, 'Mở 121 mẫu website 3D. Lưu ý: ảnh trong mẫu là minh hoạ vector (không phải ảnh thật); thay bằng ảnh của bạn khi dùng thật. Chỉ tải dữ liệu khi bạn bấm mở.'],
    [/tải \.html|tải html/i, 'Tải mẫu thành một file .html độc lập (đã nhúng phông và ảnh) để mở hoặc đưa lên web.'],
    [/xuất/i, 'Xuất thiết kế đang mở ra PNG, PDF, SVG, video hoặc website để tải về và chia sẻ.'],
    [/hoàn tác/i, 'Quay lại thao tác trước đó.'],
    [/làm lại/i, 'Làm lại thao tác vừa hoàn tác.'],
    [/spatial/i, 'Mở không gian làm việc Spatial: chuyển nhanh giữa các dự án và công cụ.'],
    [/bảng lệnh|tìm công cụ|tìm lệnh/i, 'Tìm nhanh lệnh, trang hoặc mẫu bằng cách gõ tên. Phím tắt Ctrl/⌘ + K.'],
    [/menu/i, 'Thu gọn hoặc mở lại thanh menu bên trái. Khi thu gọn, nội dung rộng hết màn hình.'],
    [/đơn giản|nâng cao/i, 'Chuyển giữa chế độ Đơn giản (chỉ công cụ chính) và chế độ đầy đủ.'],
    [/tuỳ chọn|tùy chọn/i, 'Mở thêm tuỳ chọn: giao diện, hiệu năng, sao lưu và cài đặt khác.'],
    [/không gian hiện tại/i, 'Chọn trang hoặc không gian làm việc muốn mở.'],
    [/dùng mẫu/i, 'Mở mẫu này trong trình thiết kế để chỉnh sửa.'],
    [/thêm vào thư viện/i, 'Lưu tài nguyên này vào Thư viện tài nguyên của bạn, kèm giấy phép và tác giả.'],
    [/lưu/i, 'Lưu công việc hiện tại. App cũng tự lưu định kỳ.'],
    [/xem thêm/i, 'Hiện thêm kết quả.']
  ];
  var on = false, tip = null, btn = null, hint = null;
  function css() {
    if (d.getElementById('canvio-p305-css')) return;
    var st = d.createElement('style'); st.id = 'canvio-p305-css';
    st.textContent =
      '#cv305-help{display:inline-grid;place-items:center;width:34px;height:34px;min-width:34px;padding:0;border-radius:50%;border:1px solid var(--line);background:var(--surface-2,#fff);color:var(--ink,#16202e);font-size:16px;font-weight:700;line-height:1;cursor:pointer}' +
      '#cv305-help[aria-pressed="true"]{background:var(--cv-accent,var(--brand));border-color:transparent;color:var(--cv-on-accent,#fff)}' +
      'body.cv305-on :is(button,a[href],[role=button],[role=tab],select,input,.chip,.tab,.btn,[data-page],[data-ws]):not(#cv305-help):hover{outline:2px dashed var(--cv-accent,var(--brand));outline-offset:2px;cursor:help}' +
      '#cv305-tip{position:fixed;z-index:420;max-width:min(340px,calc(100vw - 24px));padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--surface,#fff);color:var(--ink,#16202e);box-shadow:0 14px 36px rgba(16,35,62,.2);font-size:14px;line-height:1.5;display:none}' +
      '#cv305-tip.on{display:block}#cv305-tip b{display:block;margin-bottom:4px;font-size:14px;font-weight:700}#cv305-tip p{margin:0}#cv305-tip p+p{margin-top:6px}' +
      '#cv305-hint{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:410;padding:8px 16px;border-radius:999px;background:var(--ink,#16202e);color:#fff;font-size:13px;font-weight:600;display:none}' +
      'body.cv305-on #cv305-hint{display:block}';
    (d.head || d.documentElement).appendChild(st);
  }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function labelOf(el) {
    var l = clean(el.getAttribute('aria-label') || el.title || el.getAttribute('placeholder') || el.textContent || el.value);
    if (!l && el.id) { var lb = d.querySelector('label[for="' + el.id + '"]'); if (lb) l = clean(lb.textContent); }
    return l.length > 60 ? l.slice(0, 57) + '…' : l;
  }
  function notesNear(el) {
    var c = el.closest('.card,.panel,[class*="card"],[id$="-card"],section.page'), out = [];
    if (!c) return out;
    var hs = c.querySelectorAll('.cv304-hold');
    for (var i = 0; i < hs.length && out.length < 2; i++) { var t = clean(hs[i].textContent); if (t) out.push(t); }
    return out;
  }
  function headOf(el) {
    var c = el.closest('.card,.panel,[class*="card"],[id$="-card"]'); if (!c) return '';
    var h = c.querySelector('h1,h2,h3,h4,.title'); return h ? clean(h.textContent).slice(0, 50) : '';
  }
  function describe(el) {
    var label = labelOf(el), lines = [];
    var data = el.getAttribute('data-help'); if (data) lines.push(clean(data));
    for (var i = 0; i < DICT.length && !lines.length; i++) if (DICT[i][0].test(label + ' ' + (el.id || ''))) lines.push(DICT[i][1]);
    var title = clean(el.title), aria = clean(el.getAttribute('aria-label'));
    [title, aria].forEach(function (t) { if (t && t !== label && lines.indexOf(t) < 0 && t.length > label.length) lines.push(t); });
    if (!lines.length) notesNear(el).forEach(function (t) { lines.push(t); });
    if (!lines.length) {
      var h = headOf(el);
      lines.push(el.matches('select') ? 'Chọn một giá trị trong danh sách.' : el.matches('input,textarea') ? 'Ô nhập liệu' + (h ? ' của khung «' + h + '».' : '.') : 'Nút «' + (label || 'chức năng') + '»' + (h ? ' trong khung «' + h + '».' : '.'));
    }
    return { title: label || 'Chức năng', lines: lines.slice(0, 3) };
  }
  function hide() { if (tip) tip.classList.remove('on'); }
  function show(el) {
    var info = describe(el);
    if (!tip) { tip = d.createElement('div'); tip.id = 'cv305-tip'; tip.setAttribute('role', 'note'); d.body.appendChild(tip); }
    tip.textContent = ''; var b = d.createElement('b'); b.textContent = info.title; tip.appendChild(b);
    info.lines.forEach(function (t) { var p = d.createElement('p'); p.textContent = t; tip.appendChild(p); });
    tip.classList.add('on');
    var r = el.getBoundingClientRect(), pw = tip.offsetWidth, ph = tip.offsetHeight;
    var left = Math.max(12, Math.min(r.left, w.innerWidth - pw - 12)), top = r.bottom + 8;
    if (top + ph > w.innerHeight - 12) top = Math.max(12, r.top - ph - 8);
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
  }
  function set(v) {
    on = !!v; d.body.classList.toggle('cv305-on', on);
    if (btn) btn.setAttribute('aria-pressed', String(on));
    if (hint) hint.textContent = on ? 'Bấm vào chức năng bất kỳ để xem hướng dẫn · Esc để thoát' : '';
    if (!on) hide();
  }
  function onClick(e) {
    if (!on) return;
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('#cv305-help,#cv305-tip')) return;
    var el = t.closest(HIT);
    if (!el) { hide(); return; }
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    show(el);
  }
  function mount() {
    css();
    if (d.getElementById('cv305-help')) return true;
    var host = d.querySelector('header.top #l42-btn') || d.querySelector('header.top button:last-of-type');
    if (!host || !host.parentNode) return false;
    btn = d.createElement('button'); btn.type = 'button'; btn.id = 'cv305-help'; btn.textContent = '?';
    btn.setAttribute('aria-label', 'Hướng dẫn: bấm rồi chọn một chức năng để xem nó làm gì'); btn.title = 'Hướng dẫn chức năng'; btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!on); });
    host.parentNode.insertBefore(btn, host);
    hint = d.createElement('div'); hint.id = 'cv305-hint'; hint.setAttribute('role', 'status'); d.body.appendChild(hint);
    return true;
  }
  d.addEventListener('click', onClick, true);
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && on) set(false); }, true);
  w.addEventListener('resize', hide);
  w.CVHelpModeP305 = { version: '305.0.0', set: set, describe: describe, mount: mount, isOn: function () { return on; } };
  function splashOff() { var sp = d.getElementById('cv305-splash'); if (!sp) return; w.requestAnimationFrame(function () { w.requestAnimationFrame(function () { sp.classList.add('off'); w.setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 320); }); }); }
  function boot() { splashOff(); var n = 0, iv = w.setInterval(function () { if (mount() || ++n > 120) w.clearInterval(iv); }, 400); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})(window, document);

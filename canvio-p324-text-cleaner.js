/* CANVIO P324 · Dọn chữ tiếng Việt và danh sách việc trước phỏng vấn.
 * Chạy trên máy, miễn phí, không cần mạng. */
(function (w, d) {
  'use strict';
  if (w.CVTextCleanP324) return;
  function $(id) { return d.getElementById('cv324-' + id); }
  function clean(s, o) {
    o = o || {};
    var t = String(s || '').replace(/\r\n?/g, '\n').replace(/[\u00a0\u200b\t]+/g, ' ');
    t = t.replace(/[ ]+\n/g, '\n').replace(/[ ]{2,}/g, ' ');
    if (o.punct !== false) {
      t = t.replace(/ +([,.;:!?%)])/g, '$1').replace(/([(]) +/g, '$1').replace(/([,;:!?])(?=[^\s\d,;:!?.)"'”’])/g, '$1 ').replace(/\.(?=[A-Za-zÀ-ỹ])(?<![\d])/g, function (m, i) { return '. '; }).replace(/\.{4,}/g, '...');
      t = t.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
    }
    if (o.lines) t = t.replace(/\n{3,}/g, '\n\n'); else t = t.replace(/\n{3,}/g, '\n\n');
    if (o.cap !== false) t = t.replace(/(^|[.!?]\s+|\n)([a-zà-ỹ])/g, function (m, a, b) { return a + b.toUpperCase(); });
    return t.trim();
  }
  function titleCase(s) { return String(s || '').toLowerCase().replace(/(^|\s)([a-zà-ỹ])/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  var CHECK = ['In 2 bản CV và mang theo giấy tờ cần thiết', 'Đọc kỹ mô tả công việc, gạch chân 5 yêu cầu chính', 'Tìm hiểu công ty: sản phẩm, đối thủ, tin gần đây', 'Chuẩn bị 3 câu chuyện theo STAR', 'Chuẩn bị 3 câu hỏi để hỏi lại nhà tuyển dụng', 'Xác nhận địa điểm, thời gian và thử lộ trình trước', 'Chọn trang phục gọn gàng, sạch sẽ', 'Sạc điện thoại, kiểm tra mạng nếu phỏng vấn online', 'Đến sớm 10 đến 15 phút', 'Sau buổi phỏng vấn: gửi thư cảm ơn trong 24 giờ'];
  var KEY = 'cv324-check';
  function load() { try { return JSON.parse(w.localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } }
  function save(a) { try { w.localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} }
  function drawCheck() {
    var done = load(), o = $('list'); o.textContent = '';
    CHECK.forEach(function (x, i) {
      var l = d.createElement('label'); l.className = 'cv324-row'; var c = d.createElement('input'); c.type = 'checkbox'; c.checked = done.indexOf(i) > -1; c.setAttribute('data-i', i);
      c.addEventListener('change', function () { var a = load().filter(function (k) { return k !== i; }); if (c.checked) a.push(i); save(a); prog(); });
      l.appendChild(c); l.appendChild(d.createTextNode(' ' + x)); o.appendChild(l);
    });
    prog();
  }
  function prog() { var n = load().length; $('pg').textContent = 'Đã xong ' + n + '/' + CHECK.length + ' việc.'; }
  var CSS = '.cv324{margin-top:12px;border:1px solid var(--line);border-radius:12px;min-width:0}.cv324>summary{cursor:pointer;padding:12px;font-weight:600;list-style:none}.cv324>summary::-webkit-details-marker{display:none}.cv324>summary::after{content:"+";float:right;opacity:.6}.cv324[open]>summary::after{content:"–"}.cv324-body{padding:0 12px 12px}.cv324-bar{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.cv324 textarea{width:100%;min-height:100px}.cv324-row{display:block;padding:6px 0;font-size:14px}.cv324-note{font-size:13px;opacity:.8;margin:6px 0}';
  function mount() {
    var host = d.getElementById('cv301-card'); if (!host) return false; if (d.getElementById('cv324-card')) return true;
    var st = d.createElement('style'); st.textContent = CSS; d.head.appendChild(st);
    var c = d.createElement('details'); c.id = 'cv324-card'; c.className = 'cv324';
    c.innerHTML = '<summary>Dọn chữ và việc trước phỏng vấn</summary><div class="cv324-body">'
      + '<textarea id="cv324-in" class="input" placeholder="Dán đoạn chữ cần dọn: thừa khoảng trắng, dấu câu sai, quên viết hoa" aria-label="Chữ cần dọn"></textarea>'
      + '<div class="cv324-bar"><button type="button" class="btn btn-primary sm" id="cv324-go">Dọn chữ</button><button type="button" class="btn btn-soft sm" id="cv324-tc">Viết hoa từng từ</button><button type="button" class="btn btn-soft sm" id="cv324-cp">Chép kết quả</button></div>'
      + '<div id="cv324-st" class="cv324-note" role="status" aria-live="polite"></div>'
      + '<div class="cv324-note"><b>Việc cần làm trước phỏng vấn</b></div><div id="cv324-list"></div><div id="cv324-pg" class="cv324-note"></div>'
      + '<div class="cv324-bar"><button type="button" class="btn btn-soft sm" id="cv324-rs">Làm lại danh sách</button></div></div>';
    host.appendChild(c);
    $('go').addEventListener('click', function () { var a = $('in').value; $('in').value = clean(a); $('st').textContent = 'Đã dọn: ' + a.length + ' → ' + $('in').value.length + ' ký tự.'; });
    $('tc').addEventListener('click', function () { $('in').value = titleCase($('in').value); $('st').textContent = 'Đã viết hoa từng từ.'; });
    $('cp').addEventListener('click', function () { (w.navigator.clipboard ? w.navigator.clipboard.writeText($('in').value) : Promise.reject()).then(function () { $('st').textContent = 'Đã chép.'; }, function () { $('st').textContent = 'Không chép được, hãy chọn và sao chép thủ công.'; }); });
    $('rs').addEventListener('click', function () { save([]); drawCheck(); });
    drawCheck(); return true;
  }
  w.CVTextCleanP324 = {
    version: '324.0.0', mount: mount, clean: clean, titleCase: titleCase,
    tests: function () {
      var t = []; function ck(n, c) { t.push([n, !!c]); }
      ck('thẻ nằm trong Kho mẫu', !!d.getElementById('cv324-card') && d.getElementById('cv301-card').contains(d.getElementById('cv324-card')));
      ck('bỏ khoảng trắng thừa và sửa dấu câu', clean('xin  chào ,các bạn .tôi là An') === 'Xin chào, các bạn. Tôi là An');
      ck('giữ số thập phân', clean('giá 3.5 triệu') === 'Giá 3.5 triệu');
      ck('viết hoa từng từ', titleCase('nguyễn văn an') === 'Nguyễn Văn An');
      return t;
    }
  };
  function boot() { var n = 0, iv = w.setInterval(function () { if (mount() || ++n > 120) w.clearInterval(iv); }, 500); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);

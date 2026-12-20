/* CANVIO P323 · Luyện phỏng vấn và đếm ngược hạn nộp: bộ câu hỏi theo vị trí, gợi ý trả lời theo cách STAR, đồng hồ đếm ngược.
 * Chạy ngay trên máy, miễn phí, không cần mạng. */
(function (w, d) {
  'use strict';
  if (w.CVInterviewP323) return;
  function $(id) { return d.getElementById('cv323-' + id); }
  var BANK = {
    chung: {
      hanhvi: ['Hãy giới thiệu về bản thân trong 2 phút.', 'Điểm mạnh và điểm yếu lớn nhất của bạn là gì?', 'Kể về một lần bạn thất bại và bài học rút ra.', 'Kể về lần bạn làm việc nhóm hiệu quả nhất.', 'Vì sao bạn muốn rời công việc hiện tại?', 'Bạn xử lý áp lực và hạn chót như thế nào?'],
      tinhhuong: ['Nếu đồng nghiệp không hợp tác, bạn sẽ làm gì?', 'Nếu nhận hai việc gấp cùng lúc từ hai quản lý, bạn chọn thế nào?', 'Nếu phát hiện lỗi trong sản phẩm bạn đã bàn giao, bạn xử lý ra sao?'],
      chuyenmon: ['Bạn hiểu gì về công ty và vị trí này?', 'Vì sao chúng tôi nên chọn bạn?', 'Mong muốn mức lương và lộ trình phát triển của bạn?', 'Sau 3 đến 5 năm bạn thấy mình ở đâu?']
    },
    hr: {
      hanhvi: ['Kể về một lần bạn xử lý xung đột giữa hai nhân viên.', 'Bạn đã từng thuyết phục quản lý thay đổi quyết định tuyển dụng chưa?'],
      tinhhuong: ['Ứng viên giỏi nhưng đòi lương vượt khung, bạn làm gì?', 'Nhân viên giỏi xin nghỉ việc, bạn giữ chân họ ra sao?', 'Cần tuyển gấp 10 người trong 2 tuần, bạn lên kế hoạch thế nào?'],
      chuyenmon: ['Quy trình tuyển dụng từ A đến Z bạn từng làm gồm những bước nào?', 'Bạn đo hiệu quả tuyển dụng bằng những chỉ số nào (time to hire, cost per hire)?', 'Bạn nắm những điểm chính nào của Bộ luật Lao động về hợp đồng và thôi việc?', 'Bạn xây dựng thang bảng lương và đánh giá KPI như thế nào?']
    },
    ketoan: {
      hanhvi: ['Kể về lần bạn phát hiện sai sót trong sổ sách và cách xử lý.'],
      tinhhuong: ['Cuối tháng số liệu lệch, bạn đối chiếu theo trình tự nào?', 'Quản lý yêu cầu điều chỉnh số liệu không đúng quy định, bạn làm gì?'],
      chuyenmon: ['Bạn dùng phần mềm kế toán nào và ở mức độ nào?', 'Giải thích sự khác nhau giữa chi phí và chi tiêu.', 'Quy trình kê khai và quyết toán thuế bạn từng làm gồm những bước nào?', 'Bạn đọc báo cáo lưu chuyển tiền tệ để nhìn ra điều gì?']
    },
    kinhdoanh: {
      hanhvi: ['Kể về hợp đồng lớn nhất bạn từng chốt và cách làm.', 'Bạn xử lý khách hàng từ chối như thế nào?'],
      tinhhuong: ['Khách hàng đòi giảm giá sâu, bạn thương lượng ra sao?', 'Bạn trượt chỉ tiêu tháng này, bạn làm gì trong tuần cuối?'],
      chuyenmon: ['Phễu bán hàng của bạn gồm những giai đoạn nào?', 'Bạn theo dõi chỉ tiêu và tỷ lệ chuyển đổi bằng công cụ nào?', 'Bạn tìm khách hàng tiềm năng bằng những kênh nào?']
    },
    marketing: {
      hanhvi: ['Kể về chiến dịch bạn tự hào nhất và vai trò của bạn.'],
      tinhhuong: ['Chiến dịch chạy 1 tuần mà chưa ra kết quả, bạn điều chỉnh gì?', 'Ngân sách bị cắt một nửa, bạn ưu tiên kênh nào?'],
      chuyenmon: ['Bạn đo hiệu quả chiến dịch bằng những chỉ số nào (CTR, CPA, ROAS)?', 'Bạn xây dựng chân dung khách hàng như thế nào?', 'Bạn viết nội dung cho từng kênh khác nhau ra sao?']
    },
    it: {
      hanhvi: ['Kể về một lỗi nghiêm trọng bạn từng sửa và cách bạn tìm ra nguyên nhân.'],
      tinhhuong: ['Hệ thống sập đúng giờ cao điểm, bạn xử lý theo thứ tự nào?', 'Bạn bất đồng với đồng nghiệp về cách thiết kế, bạn làm gì?'],
      chuyenmon: ['Bạn giải thích thế nào về khác biệt giữa REST và GraphQL?', 'Bạn viết kiểm thử và review code theo quy trình nào?', 'Bạn tối ưu một trang web chạy chậm bằng cách nào?', 'Bạn dùng Git theo quy trình nhánh nào?']
    }
  };
  var KIND = { hanhvi: 'Hành vi', tinhhuong: 'Tình huống', chuyenmon: 'Chuyên môn' };
  var STAR = 'Gợi ý trả lời theo STAR: Bối cảnh (S) → Nhiệm vụ của bạn (T) → Hành động cụ thể bạn làm (A) → Kết quả có con số (R). Nên dài 1 đến 2 phút.';
  function pool(role, kind) {
    var r = [], roles = role === 'chung' ? ['chung'] : [role, 'chung'];
    roles.forEach(function (k) { (kind === 'all' ? Object.keys(KIND) : [kind]).forEach(function (t) { (BANK[k][t] || []).forEach(function (q) { r.push({ q: q, t: t }); }); }); });
    return r;
  }
  function pick(role, kind, n, seed) {
    var a = pool(role, kind), s = seed || 1, out = [];
    while (a.length && out.length < n) { s = (s * 9301 + 49297) % 233280; out.push(a.splice(Math.floor(s / 233280 * a.length), 1)[0]); }
    return out;
  }
  function render(list) {
    var o = $('out'); o.textContent = '';
    list.forEach(function (x, i) { var li = d.createElement('div'); li.className = 'cv323-q'; li.textContent = (i + 1) + '. ' + x.q + '  [' + KIND[x.t] + ']'; o.appendChild(li); });
    var n = d.createElement('div'); n.className = 'cv323-note'; n.textContent = STAR; o.appendChild(n);
  }
  var seed = Date.now() % 1000 + 1;
  function gen() { var l = pick($('role').value, $('kind').value, +$('n').value || 6, ++seed); render(l); $('st').textContent = 'Đã chọn ' + l.length + ' câu. Bấm lần nữa để đổi bộ khác.'; return l; }
  function text() { return Array.prototype.map.call($('out').querySelectorAll('.cv323-q'), function (e) { return e.textContent; }).join('\n') + '\n\n' + STAR; }
  function days(target, now) { var a = new Date(target + 'T23:59:59'), ms = a - (now || new Date()); return ms < 0 ? -1 : Math.ceil(ms / 86400000); }
  function cd() {
    var v = $('date').value; if (!v) { $('cdo').textContent = 'Hãy chọn ngày.'; return; }
    var n = days(v), L = ($('label').value || 'Hạn nộp').trim(); try { w.localStorage.setItem('cv323-cd', JSON.stringify({ v: v, l: L })); } catch (e) {}
    $('cdo').textContent = n < 0 ? L + ': đã qua hạn.' : n === 0 ? L + ': hôm nay là hạn cuối.' : L + ': còn ' + n + ' ngày (' + Math.ceil(n / 7) + ' tuần).';
  }
  var CSS = '.cv323{margin-top:12px;border:1px solid var(--line);border-radius:12px;min-width:0}.cv323>summary{cursor:pointer;padding:12px;font-weight:600;list-style:none}.cv323>summary::-webkit-details-marker{display:none}.cv323>summary::after{content:"+";float:right;opacity:.6}.cv323[open]>summary::after{content:"–"}.cv323-body{padding:0 12px 12px}.cv323-bar{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.cv323-bar .input{flex:1 1 130px;min-width:0}.cv323-q{padding:6px 0;border-bottom:1px solid var(--line);font-size:14px}.cv323-note{font-size:13px;opacity:.8;margin:6px 0}';
  function mount() {
    var host = d.getElementById('cv301-card'); if (!host) return false; if (d.getElementById('cv323-card')) return true;
    var st = d.createElement('style'); st.textContent = CSS; d.head.appendChild(st);
    var c = d.createElement('details'); c.id = 'cv323-card'; c.className = 'cv323';
    var ro = [['chung', 'Chung'], ['hr', 'Nhân sự'], ['ketoan', 'Kế toán'], ['kinhdoanh', 'Kinh doanh'], ['marketing', 'Marketing'], ['it', 'IT']].map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('');
    c.innerHTML = '<summary>Luyện phỏng vấn và đếm ngược</summary><div class="cv323-body">'
      + '<div class="cv323-bar"><select id="cv323-role" class="input" aria-label="Vị trí">' + ro + '</select><select id="cv323-kind" class="input" aria-label="Loại câu hỏi"><option value="all">Tất cả loại</option><option value="hanhvi">Hành vi</option><option value="tinhhuong">Tình huống</option><option value="chuyenmon">Chuyên môn</option></select><input id="cv323-n" class="input" type="number" min="1" max="12" value="6" aria-label="Số câu"></div>'
      + '<div class="cv323-bar"><button type="button" class="btn btn-primary sm" id="cv323-go">Tạo bộ câu hỏi</button><button type="button" class="btn btn-soft sm" id="cv323-cp">Chép danh sách</button><button type="button" class="btn btn-soft sm" id="cv323-dl">Tải .txt</button></div>'
      + '<div id="cv323-out"></div><div id="cv323-st" class="cv323-note" role="status" aria-live="polite"></div>'
      + '<div class="cv323-bar"><input id="cv323-label" class="input" placeholder="Tên mốc (ví dụ: Nộp hồ sơ ABC)" aria-label="Tên mốc"><input id="cv323-date" class="input" type="date" aria-label="Ngày hạn"><button type="button" class="btn btn-soft sm" id="cv323-cd">Đếm ngược</button></div><div id="cv323-cdo" class="cv323-note" role="status"></div></div>';
    host.appendChild(c);
    $('go').addEventListener('click', gen); $('cd').addEventListener('click', cd);
    $('cp').addEventListener('click', function () { if (!$('out').textContent) { $('st').textContent = 'Hãy tạo bộ câu hỏi trước.'; return; } (w.navigator.clipboard ? w.navigator.clipboard.writeText(text()) : Promise.reject()).then(function () { $('st').textContent = 'Đã chép.'; }, function () { $('st').textContent = 'Không chép được, hãy chọn và sao chép thủ công.'; }); });
    $('dl').addEventListener('click', function () { if (!$('out').textContent) { $('st').textContent = 'Hãy tạo bộ câu hỏi trước.'; return; } var a = d.createElement('a'); a.href = w.URL.createObjectURL(new w.Blob(['\ufeff' + text()], { type: 'text/plain;charset=utf-8' })); a.download = 'cau-hoi-phong-van.txt'; d.body.appendChild(a); a.click(); a.remove(); w.setTimeout(function () { w.URL.revokeObjectURL(a.href); }, 4000); });
    try { var s = JSON.parse(w.localStorage.getItem('cv323-cd') || 'null'); if (s && s.v) { $('date').value = s.v; $('label').value = s.l || ''; cd(); } } catch (e) {}
    return true;
  }
  w.CVInterviewP323 = {
    version: '323.0.0', mount: mount, pick: pick, days: days,
    tests: function () {
      var t = []; function ck(n, c) { t.push([n, !!c]); }
      ck('thẻ nằm trong Kho mẫu', !!d.getElementById('cv323-card') && d.getElementById('cv301-card').contains(d.getElementById('cv323-card')));
      ck('mỗi vị trí đủ câu hỏi', Object.keys(BANK).every(function (k) { return pool(k, 'all').length >= 6; }));
      ck('chọn đúng số câu, không trùng', (function () { var l = pick('hr', 'all', 8, 5).map(function (x) { return x.q; }); return l.length === 8 && new Set(l).size === 8; })());
      ck('tính ngày đếm ngược', days('2026-12-25', new Date('2026-12-20T08:00:00')) === 6 && days('2026-12-19', new Date('2026-12-20T08:00:00')) === -1);
      return t;
    }
  };
  function boot() { var n = 0, iv = w.setInterval(function () { if (mount() || ++n > 120) w.clearInterval(iv); }, 500); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);

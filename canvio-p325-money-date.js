/* CANVIO P325 · Số tiền bằng chữ tiếng Việt và tính ngày (dùng cho hợp đồng, offer, hạn thử việc).
 * Chạy trên máy, miễn phí, không cần mạng. */
(function (w, d) {
  'use strict';
  if (w.CVMoneyDateP325) return;
  function $(id) { return d.getElementById('cv325-' + id); }
  var DG = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];
  var UNIT = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ'];
  function group(n, lead) {
    var h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, u = n % 10, s = [];
    if (h > 0 || !lead) s.push(DG[h] + ' trăm');
    if (t === 0) { if (u > 0) s.push((h > 0 || !lead) ? 'lẻ' : ''); }
    else if (t === 1) s.push('mười'); else s.push(DG[t] + ' mươi');
    if (u > 0) s.push(u === 1 && t > 1 ? 'mốt' : u === 5 && t > 0 ? 'lăm' : u === 4 && t > 1 ? 'tư' : DG[u]);
    return s.filter(Boolean).join(' ');
  }
  function words(num) {
    var n = Math.floor(Math.abs(+num || 0));
    if (n > 999999999999999) return '';
    if (n === 0) return 'Không đồng';
    var gs = [], i;
    while (n > 0) { gs.push(n % 1000); n = Math.floor(n / 1000); }
    var out = [];
    for (i = gs.length - 1; i >= 0; i--) { if (gs[i] === 0) continue; out.push(group(gs[i], i === gs.length - 1) + (UNIT[i] ? ' ' + UNIT[i] : '')); }
    var s = out.join(' ') + ' đồng';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }
  function fmt(n) { return String(Math.floor(Math.abs(+n || 0))).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function pd(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : null; }
  function vd(dt) { return ('0' + dt.getUTCDate()).slice(-2) + '/' + ('0' + (dt.getUTCMonth() + 1)).slice(-2) + '/' + dt.getUTCFullYear(); }
  var WD = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];
  function diff(a, b) { var x = pd(a), y = pd(b); return x && y ? Math.round((y - x) / 86400000) : null; }
  function add(a, n) { var x = pd(a); if (!x || isNaN(+n)) return null; x.setUTCDate(x.getUTCDate() + Math.round(+n)); return x; }
  function addMonths(a, n) { var x = pd(a); if (!x || isNaN(+n)) return null; var day = x.getUTCDate(); x.setUTCDate(1); x.setUTCMonth(x.getUTCMonth() + Math.round(+n)); var last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate(); x.setUTCDate(Math.min(day, last)); return x; }
  function money() { var v = $('amt').value.replace(/[.,\s]/g, ''); if (!/^\d+$/.test(v)) { $('mo').textContent = 'Hãy nhập số tiền bằng chữ số.'; return; } var s = words(v); $('mo').textContent = s ? fmt(v) + ' đồng: ' + s + '.' : 'Số quá lớn (tối đa dưới 1.000 nghìn tỷ).'; }
  function dates() {
    var a = $('d1').value, b = $('d2').value, n = $('dn').value, o = [];
    var r = diff(a, b); if (r !== null) o.push('Từ ngày 1 đến ngày 2: ' + r + ' ngày (' + (r / 7).toFixed(1) + ' tuần).');
    var x = add(a, n); if (x) o.push('Ngày 1 cộng ' + n + ' ngày = ' + WD[x.getUTCDay()] + ', ' + vd(x) + '.');
    var m = addMonths(a, $('mn').value); if (m && $('mn').value) o.push('Ngày 1 cộng ' + $('mn').value + ' tháng = ' + WD[m.getUTCDay()] + ', ' + vd(m) + ' (hợp để tính hết thử việc).');
    $('do').textContent = o.length ? o.join(' ') : 'Hãy chọn ngày 1 và nhập số ngày hoặc số tháng, hoặc chọn thêm ngày 2.';
  }
  var CSS = '.cv325{margin-top:12px;border:1px solid var(--line);border-radius:12px;min-width:0}.cv325>summary{cursor:pointer;padding:12px;font-weight:600;list-style:none}.cv325>summary::-webkit-details-marker{display:none}.cv325>summary::after{content:"+";float:right;opacity:.6}.cv325[open]>summary::after{content:"–"}.cv325-body{padding:0 12px 12px}.cv325-bar{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.cv325-bar .input{flex:1 1 130px;min-width:0}.cv325-note{font-size:13px;opacity:.85;margin:6px 0}';
  function mount() {
    var host = d.getElementById('cv301-card'); if (!host) return false; if (d.getElementById('cv325-card')) return true;
    var st = d.createElement('style'); st.textContent = CSS; d.head.appendChild(st);
    var c = d.createElement('details'); c.id = 'cv325-card'; c.className = 'cv325';
    c.innerHTML = '<summary>Số tiền bằng chữ và tính ngày</summary><div class="cv325-body">'
      + '<div class="cv325-bar"><input id="cv325-amt" class="input" inputmode="numeric" placeholder="Số tiền (ví dụ 15.500.000)" aria-label="Số tiền"><button type="button" class="btn btn-primary sm" id="cv325-mg">Đọc thành chữ</button><button type="button" class="btn btn-soft sm" id="cv325-mc">Chép</button></div><div id="cv325-mo" class="cv325-note" role="status" aria-live="polite"></div>'
      + '<div class="cv325-bar"><input id="cv325-d1" class="input" type="date" aria-label="Ngày 1"><input id="cv325-d2" class="input" type="date" aria-label="Ngày 2"><input id="cv325-dn" class="input" type="number" placeholder="Cộng số ngày" aria-label="Số ngày"><input id="cv325-mn" class="input" type="number" placeholder="Cộng số tháng" aria-label="Số tháng"><button type="button" class="btn btn-soft sm" id="cv325-dg">Tính ngày</button></div><div id="cv325-do" class="cv325-note" role="status" aria-live="polite"></div></div>';
    host.appendChild(c);
    $('mg').addEventListener('click', money); $('dg').addEventListener('click', dates);
    $('mc').addEventListener('click', function () { (w.navigator.clipboard ? w.navigator.clipboard.writeText($('mo').textContent) : Promise.reject()).then(function () { }, function () { $('mo').textContent += ' (Không chép được, hãy chọn và sao chép thủ công.)'; }); });
    return true;
  }
  w.CVMoneyDateP325 = {
    version: '325.0.0', mount: mount, words: words, diff: diff, add: add, addMonths: addMonths, vd: vd,
    tests: function () {
      var t = []; function ck(n, c) { t.push([n, !!c]); }
      ck('thẻ nằm trong Kho mẫu', !!d.getElementById('cv325-card') && d.getElementById('cv301-card').contains(d.getElementById('cv325-card')));
      ck('1.250.000', words(1250000) === 'Một triệu hai trăm năm mươi nghìn đồng');
      ck('số lẻ và mốt/lăm', words(1005000) === 'Một triệu không trăm lẻ năm nghìn đồng' && words(21) === 'Hai mươi mốt đồng' && words(15) === 'Mười lăm đồng' && words(105) === 'Một trăm lẻ năm đồng');
      ck('số 0 và tỷ', words(0) === 'Không đồng' && words(2000000001) === 'Hai tỷ không trăm lẻ một đồng');
      ck('ngày và tháng', diff('2026-12-20', '2026-12-25') === 5 && vd(add('2026-12-20', 12)) === '01/01/2027' && vd(addMonths('2026-12-31', 2)) === '28/02/2027');
      return t;
    }
  };
  function boot() { var n = 0, iv = w.setInterval(function () { if (mount() || ++n > 120) w.clearInterval(iv); }, 500); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);

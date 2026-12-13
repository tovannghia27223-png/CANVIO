/* CANVIO P307 · Kho web cuộn 3D kiểu ORRA v3 (105 mẫu).
 * Dữ liệu ở packs/web3d/, chỉ tải khi người dùng bấm mở. Phông Crimson Text + DM Sans (SIL OFL) nhúng khi xem/tải. */
(function (w, d) {
  'use strict';
  if (w.CVWeb3dPackP307) return;
  var BASE = 'packs/web3d/', rows = null, fonts = '', cache = {}, cur = null;
  var PALN = { 'giay-muc': 'Giấy', 'bien-dem': 'Biển', 'rung-thong': 'Rừng thông', 'ruou-vang': 'Rượu vang', 'than-chi': 'Than chì', 'ngoc-lam': 'Ngọc lam', 'dem-sau': 'Đêm sâu', 'hon-da': 'Hòn đá' };
  function $(id) { return d.getElementById('cv307-' + id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function say(t) { var e = $('st'); if (e) e.textContent = t; }
  function getText(u) { return w.fetch(u).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.text(); }); }
  function dataUrl(u) {
    return w.fetch(u).then(function (r) { if (!r.ok) throw new Error(u); return r.blob(); }).then(function (b) {
      return new Promise(function (ok, no) { var fr = new w.FileReader(); fr.onload = function () { ok(fr.result); }; fr.onerror = no; fr.readAsDataURL(b); });
    });
  }
  /* ghép thành một file HTML độc lập: nhúng phông + ảnh cục bộ */
  function standalone(row) {
    if (cache[row.id]) return Promise.resolve(cache[row.id]);
    return Promise.all([getText(BASE + row.file.replace(/^web3d\//, '')), fonts ? Promise.resolve(fonts) : getText(BASE + 'orra-fonts.css')]).then(function (a) {
      fonts = a[1]; var html = a[0].replace(/<link rel="stylesheet" href="orra-fonts\.css">/, function () { return '<style>' + fonts + '</style>'; });
      var imgs = {}; (html.match(/img\/p\d+\.jpg/g) || []).forEach(function (m) { imgs[m] = 1; });
      var keys = Object.keys(imgs);
      return Promise.all(keys.map(function (k) { return dataUrl(BASE + k).then(function (u) { return [k, u]; }, function () { return [k, '']; }); })).then(function (pairs) {
        pairs.forEach(function (p) { if (p[1]) html = html.split(p[0]).join(p[1]); });
        return (cache[row.id] = html);
      });
    });
  }
  function pick() {
    var dn = $('dsg').value, pl = $('pal').value;
    return rows.filter(function (r) { return r.design === dn && r.palette === pl; })[0] || rows.filter(function (r) { return r.design === dn; })[0] || null;
  }
  function fillPal() {
    var dn = $('dsg').value, keep = $('pal').value, ps = rows.filter(function (r) { return r.design === dn; }).map(function (r) { return r.palette; });
    $('pal').innerHTML = ps.map(function (p) { return '<option value="' + p + '">' + esc(PALN[p] || p) + '</option>'; }).join('');
    if (ps.indexOf(keep) >= 0) $('pal').value = keep;
  }
  function preview() {
    var r = cur = pick(); if (!r) return Promise.resolve(false);
    say('Đang dựng bản xem trước…');
    return standalone(r).then(function (html) {
      var f = $('frame'); f.hidden = false; f.srcdoc = html; say(r.title + ' — cuộn trong khung để xem hiệu ứng.'); return true;
    }, function () { say('Không tải được mẫu, kiểm tra kết nối rồi thử lại'); return false; });
  }
  function download() {
    var r = cur = pick(); if (!r) return Promise.resolve(false);
    return standalone(r).then(function (html) {
      var b = new w.Blob([html], { type: 'text/html' }), a = d.createElement('a');
      a.href = w.URL.createObjectURL(b); a.download = 'canvio-' + r.id + '.html'; d.body.appendChild(a); a.click(); a.remove();
      w.setTimeout(function () { w.URL.revokeObjectURL(a.href); }, 4000); say('Đã tải file ' + a.download + ' (độc lập, mở được không cần mạng).'); return true;
    }, function () { say('Không tải được mẫu'); return false; });
  }
  function openKit() {
    var b = $('open'); b.disabled = true; say('Đang tải danh sách…');
    return getText(BASE + 'index.json').then(function (t) {
      rows = JSON.parse(t);
      var seen = {}, ds = [];
      rows.forEach(function (r) { if (!seen[r.design]) { seen[r.design] = 1; ds.push(r); } });
      $('dsg').innerHTML = ds.map(function (r) { return '<option value="' + esc(r.design) + '">' + esc(r.label || r.design) + '</option>'; }).join('');
      fillPal(); $('ctl').hidden = false; b.hidden = true; say(rows.length + ' mẫu · chọn kiểu và bảng màu rồi bấm Xem trước.');
      return true;
    }, function () { b.disabled = false; say('Không tải được danh sách'); return false; });
  }
  var CSS = '.cv307{margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:12px;min-width:0}.cv307 [hidden]{display:none!important}.cv307-bar{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.cv307-bar .input{flex:1 1 140px;min-width:0}.cv307-frame{width:100%;height:420px;border:1px solid var(--line);border-radius:8px;margin-top:8px;background:var(--surface)}';
  function mount() {
    var host = d.getElementById('cv301-card'); if (!host) return false;
    if (d.getElementById('cv307-card')) return true;
    var st = d.createElement('style'); st.id = 'cv307-css'; st.textContent = CSS; d.head.appendChild(st);
    var c = d.createElement('div'); c.id = 'cv307-card'; c.className = 'cv307';
    c.innerHTML = '<b>Web cuộn 3D · 105 mẫu</b><div class="cv307-bar"><button type="button" class="btn btn-primary sm" id="cv307-open">Mở kho web 3D</button></div>'
      + '<div id="cv307-ctl" hidden><div class="cv307-bar"><select id="cv307-dsg" class="input" aria-label="Kiểu web"></select><select id="cv307-pal" class="input" aria-label="Bảng màu"></select><button type="button" class="btn btn-primary sm" id="cv307-pv">Xem trước</button><button type="button" class="btn btn-soft sm" id="cv307-dl">Tải .html</button></div><iframe id="cv307-frame" class="cv307-frame" title="Xem trước web 3D" sandbox="allow-scripts" hidden></iframe></div>'
      + '<div id="cv307-st" class="tiny" role="status" aria-live="polite"></div>';
    host.appendChild(c);
    $('open').addEventListener('click', openKit); $('dsg').addEventListener('change', fillPal);
    $('pv').addEventListener('click', preview); $('dl').addEventListener('click', download);
    return true;
  }
  w.CVWeb3dPackP307 = {
    version: '307.0.0', mount: mount, open: openKit, preview: preview, download: download, standalone: standalone, rows: function () { return rows || []; },
    tests: function () {
      var t = []; function ck(n, c) { t.push([n, !!c]); }
      ck('thẻ đã gắn vào Kho mẫu', !!d.getElementById('cv307-card') && d.getElementById('cv301-card').contains(d.getElementById('cv307-card')));
      ck('có mẫu hoặc chưa mở kho', rows === null || rows.length === 105);
      return { passed: t.filter(function (x) { return x[1]; }).length, total: t.length, failed: t.filter(function (x) { return !x[1]; }).map(function (x) { return x[0]; }) };
    }
  };
  function boot() { var n = 0, iv = w.setInterval(function () { if (mount() || ++n > 120) w.clearInterval(iv); }, 500); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);

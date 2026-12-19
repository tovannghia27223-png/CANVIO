/* CANVIO P320 · Tiện ích nhanh: lấy màu từ màn hình, trích bảng màu từ ảnh, đổi cỡ/định dạng/nén ảnh, đếm chữ.
 * Chạy hoàn toàn trên máy, miễn phí, không gọi mạng; gập sẵn trong thẻ Kho mẫu. */
(function (w, d) {
  'use strict';
  if (w.CVQuickToolsP320) return;
  function $(id) { return d.getElementById('cv320-' + id); }
  function say(t) { var e = $('st'); if (e) e.textContent = t; }
  function hex(r, g, b) { return '#' + [r, g, b].map(function (v) { return ('0' + Math.max(0, Math.min(255, Math.round(v))).toString(16)).slice(-2); }).join('').toUpperCase(); }
  function copy(t) {
    var p = w.navigator.clipboard && w.navigator.clipboard.writeText ? w.navigator.clipboard.writeText(t) : Promise.reject();
    return p.then(function () { return true; }, function () { return false; });
  }
  function readImg(file) {
    return new Promise(function (ok, no) {
      var u = w.URL.createObjectURL(file), im = new w.Image();
      im.onload = function () { ok({ im: im, url: u }); }; im.onerror = function () { w.URL.revokeObjectURL(u); no(); }; im.src = u;
    });
  }
  /* trích bảng màu: lượng tử hoá 4 bit mỗi kênh, lấy các nhóm lớn nhất, bỏ màu quá gần nhau */
  function palette(im, n) {
    var c = d.createElement('canvas'), k = Math.min(1, 120 / Math.max(im.width, im.height)); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
    var g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height); var a = g.getImageData(0, 0, c.width, c.height).data, bins = {}, i;
    for (i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 200) continue; var key = (a[i] >> 4) + ',' + (a[i + 1] >> 4) + ',' + (a[i + 2] >> 4), b = bins[key] || (bins[key] = { n: 0, r: 0, g: 0, b: 0 });
      b.n++; b.r += a[i]; b.g += a[i + 1]; b.b += a[i + 2];
    }
    var list = Object.keys(bins).map(function (x) { var b = bins[x]; return { n: b.n, c: [b.r / b.n, b.g / b.n, b.b / b.n] }; }).sort(function (p, q) { return q.n - p.n; }), out = [];
    list.forEach(function (x) {
      if (out.length >= n) return;
      var far = out.every(function (o) { return Math.abs(o[0] - x.c[0]) + Math.abs(o[1] - x.c[1]) + Math.abs(o[2] - x.c[2]) > 60; });
      if (far) out.push(x.c);
    });
    return out.map(function (c2) { return hex(c2[0], c2[1], c2[2]); });
  }
  function count(s) {
    var t = String(s || ''), words = (t.trim().match(/\S+/g) || []).length, chars = t.length, nospace = t.replace(/\s/g, '').length, lines = t ? t.split(/\n/).length : 0;
    return { words: words, chars: chars, nospace: nospace, lines: lines, minutes: Math.max(words ? 1 : 0, Math.ceil(words / 200)) };
  }
  function pickColor() {
    if (!w.EyeDropper) { say('Trình duyệt chưa hỗ trợ lấy màu từ màn hình (dùng Chrome hoặc Edge). Có thể trích màu từ ảnh bên dưới.'); return Promise.resolve(null); }
    return new w.EyeDropper().open().then(function (r) {
      var h = r.sRGBHex.toUpperCase(); $('swatch').style.background = h; $('hex').textContent = h;
      return copy(h).then(function (ok) { say(ok ? 'Đã chép ' + h : 'Màu ' + h + ' (chưa chép được, hãy chọn và sao chép thủ công)'); return h; });
    }, function () { say('Đã huỷ lấy màu'); return null; });
  }
  function onPalette(ev) {
    var f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (!f) return;
    readImg(f).then(function (r) {
      var cols = palette(r.im, 6); w.URL.revokeObjectURL(r.url);
      $('pal').innerHTML = cols.map(function (c) { return '<button type="button" class="cv320-sw" style="background:' + c + '" data-hex="' + c + '" title="' + c + '" aria-label="Chép màu ' + c + '"></button>'; }).join('');
      say(cols.length ? 'Bấm một ô màu để chép mã HEX.' : 'Không đọc được màu từ ảnh này');
    }, function () { say('Không đọc được ảnh'); });
  }
  function convert(file, fmt, q, maxW) {
    return readImg(file).then(function (r) {
      var im = r.im, k = Math.min(1, maxW / im.width), c = d.createElement('canvas'); c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
      var g = c.getContext('2d'); if (fmt === 'image/jpeg') { g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); } g.drawImage(im, 0, 0, c.width, c.height); w.URL.revokeObjectURL(r.url);
      return new Promise(function (ok, no) { c.toBlob(function (b) { b ? ok({ blob: b, w: c.width, h: c.height }) : no(); }, fmt, q); });
    });
  }
  function onConvert(ev) {
    var f = ev.target.files && ev.target.files[0]; ev.target.value = ''; if (!f) return;
    var fmt = $('fmt').value, q = (+$('q').value) / 100, mw = +$('mw').value || 4096; say('Đang xử lý…');
    convert(f, fmt, q, mw).then(function (r) {
      var ext = fmt === 'image/png' ? 'png' : fmt === 'image/webp' ? 'webp' : 'jpg', a = d.createElement('a');
      a.href = w.URL.createObjectURL(r.blob); a.download = f.name.replace(/\.[^.]+$/, '') + '-canvio.' + ext; d.body.appendChild(a); a.click(); a.remove(); w.setTimeout(function () { w.URL.revokeObjectURL(a.href); }, 4000);
      say('Đã tải ' + r.w + '×' + r.h + ' · ' + Math.round(r.blob.size / 1024) + ' KB (gốc ' + Math.round(f.size / 1024) + ' KB).');
    }, function () { say('Không chuyển được ảnh này'); });
  }
  function onCount() {
    var c = count($('txt').value); $('cnt').textContent = c.words + ' từ · ' + c.chars + ' ký tự (' + c.nospace + ' không khoảng trắng) · ' + c.lines + ' dòng · đọc khoảng ' + c.minutes + ' phút';
  }
  var CSS = '.cv320{margin-top:12px;border:1px solid var(--line);border-radius:12px;min-width:0}.cv320>summary{cursor:pointer;padding:12px;font-weight:600;list-style:none}.cv320>summary::-webkit-details-marker{display:none}.cv320>summary::after{content:"+";float:right;opacity:.6}.cv320[open]>summary::after{content:"–"}.cv320-body{padding:0 12px 12px}.cv320 [hidden]{display:none!important}.cv320-bar{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0;align-items:center}.cv320-bar .input{flex:1 1 120px;min-width:0}.cv320-sw{width:40px;height:40px;border-radius:8px;border:1px solid var(--line);cursor:pointer;padding:0}.cv320-big{width:40px;height:40px;border-radius:8px;border:1px solid var(--line);background:var(--surface)}.cv320 textarea{width:100%;min-height:80px}.cv320 h4{font-size:14px;margin:12px 0 0;opacity:.8}';
  function mount() {
    var host = d.getElementById('cv301-card'); if (!host) return false;
    if (d.getElementById('cv320-card')) return true;
    var st = d.createElement('style'); st.id = 'cv320-css'; st.textContent = CSS; d.head.appendChild(st);
    var c = d.createElement('details'); c.id = 'cv320-card'; c.className = 'cv320';
    c.innerHTML = '<summary>Tiện ích nhanh</summary><div class="cv320-body">'
      + '<h4>Lấy màu từ màn hình</h4><div class="cv320-bar"><button type="button" class="btn btn-soft sm" id="cv320-eye">Chọn màu</button><span class="cv320-big" id="cv320-swatch"></span><b id="cv320-hex"></b></div>'
      + '<h4>Trích bảng màu từ ảnh</h4><div class="cv320-bar"><label class="btn btn-soft sm" for="cv320-pimg">Chọn ảnh</label><input type="file" id="cv320-pimg" accept="image/*" hidden><span id="cv320-pal" class="cv320-bar"></span></div>'
      + '<h4>Đổi cỡ, định dạng và nén ảnh</h4><div class="cv320-bar"><select id="cv320-fmt" class="input" aria-label="Định dạng"><option value="image/webp">WebP</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select>'
      + '<select id="cv320-mw" class="input" aria-label="Chiều rộng tối đa"><option value="4096">Giữ cỡ (tối đa 4096)</option><option value="1920">1920</option><option value="1280">1280</option><option value="800">800</option></select>'
      + '<select id="cv320-q" class="input" aria-label="Chất lượng"><option value="92">Chất lượng cao</option><option value="80" selected>Cân bằng</option><option value="60">Nhẹ nhất</option></select>'
      + '<label class="btn btn-soft sm" for="cv320-cimg">Chọn ảnh và tải</label><input type="file" id="cv320-cimg" accept="image/*" hidden></div>'
      + '<h4>Đếm chữ</h4><textarea id="cv320-txt" class="input" placeholder="Dán văn bản vào đây" aria-label="Văn bản cần đếm"></textarea><div id="cv320-cnt" class="tiny"></div>'
      + '<div id="cv320-st" class="tiny" role="status" aria-live="polite"></div></div>';
    host.appendChild(c);
    $('eye').addEventListener('click', pickColor); $('pimg').addEventListener('change', onPalette); $('cimg').addEventListener('change', onConvert); $('txt').addEventListener('input', onCount);
    $('pal').addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-hex]'); if (b) copy(b.getAttribute('data-hex')).then(function (ok) { say(ok ? 'Đã chép ' + b.getAttribute('data-hex') : b.getAttribute('data-hex')); }); });
    onCount(); return true;
  }
  w.CVQuickToolsP320 = {
    version: '320.0.0', mount: mount, count: count, palette: palette, convert: convert, hex: hex,
    tests: function () {
      var t = []; function ck(n, c) { t.push([n, !!c]); }
      ck('thẻ nằm trong Kho mẫu', !!d.getElementById('cv320-card') && d.getElementById('cv301-card').contains(d.getElementById('cv320-card')));
      ck('đếm chữ', count('xin chào thế giới\ndòng hai').words === 6 && count('a b').chars === 3);
      ck('mã màu HEX', hex(255, 0, 128) === '#FF0080');
      return t;
    }
  };
  function boot() { var n = 0, iv = w.setInterval(function () { if (mount() || ++n > 120) w.clearInterval(iv); }, 500); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);

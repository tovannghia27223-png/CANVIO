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
  function hsl2hex(h, s, l) {
    s /= 100; l /= 100; var a = s * Math.min(l, 1 - l);
    function f(n) { var k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }
    return hex(f(0) * 255, f(8) * 255, f(4) * 255);
  }
  function parseHex(s) {
    var m = String(s || '').trim().replace('#', ''); if (/^[0-9a-f]{3}$/i.test(m)) m = m.replace(/./g, '$&$&');
    if (!/^[0-9a-f]{6}$/i.test(m)) return null; return [parseInt(m.slice(0, 2), 16), parseInt(m.slice(2, 4), 16), parseInt(m.slice(4, 6), 16)];
  }
  function rgb2hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), h = 0, s = 0, l = (mx + mn) / 2, dd = mx - mn;
    if (dd) { s = dd / (1 - Math.abs(2 * l - 1)); h = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; h = Math.round(h * 60); if (h < 0) h += 360; }
    return [h, Math.round(s * 100), Math.round(l * 100)];
  }
  function lum(c) { var v = c.map(function (x) { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; }
  function contrast(a, b) { var A = parseHex(a), B = parseHex(b); if (!A || !B) return null; var l1 = lum(A), l2 = lum(B); return (Math.max(l1, l2) + .05) / (Math.min(l1, l2) + .05); }
  function harmony(h) {
    var c = parseHex(h); if (!c) return null; var q = rgb2hsl(c[0], c[1], c[2]);
    function at(d) { return hsl2hex((q[0] + d + 360) % 360, q[1], q[2]); }
    return { rgb: 'rgb(' + c.join(', ') + ')', hsl: 'hsl(' + q[0] + ', ' + q[1] + '%, ' + q[2] + '%)', hex: hex(c[0], c[1], c[2]), 'Bổ sung': [at(180)], 'Liền kề': [at(-30), at(30)], 'Tam giác': [at(120), at(240)], 'Chia đôi bổ sung': [at(150), at(210)] };
  }
  var VI = 'àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ', LA = 'aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyd';
  function noTone(s) { return String(s || '').replace(/[À-ỹ]/g, function (ch) { var i = VI.indexOf(ch.toLowerCase()); if (i < 0) return ch; var r = LA[i]; return ch === ch.toLowerCase() ? r : r.toUpperCase(); }); }
  function textOps(s) {
    var t = String(s || '');
    return {
      upper: t.toUpperCase(), lower: t.toLowerCase(),
      title: t.toLowerCase().replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); }),
      notone: noTone(t), slug: noTone(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    };
  }
  var LOREM = ['Chúng tôi tin rằng một thiết kế đẹp bắt đầu từ sự rõ ràng: mỗi dòng chữ, mỗi khoảng trắng đều có lý do để tồn tại.', 'Đội ngũ làm việc cùng nhau để biến ý tưởng thành sản phẩm, từ bản phác thảo đầu tiên đến ngày ra mắt.', 'Khách hàng là trung tâm của mọi quyết định; chúng tôi lắng nghe, thử nghiệm và cải tiến từng ngày.', 'Chất lượng không phải là điều ngẫu nhiên, mà là kết quả của sự chăm chút bền bỉ trong những chi tiết nhỏ nhất.', 'Hãy bắt đầu bằng một cuộc trò chuyện ngắn, chúng tôi sẽ đề xuất hướng đi phù hợp với mục tiêu và ngân sách của bạn.', 'Mỗi dự án là một câu chuyện riêng, được kể bằng hình ảnh, màu sắc và nhịp điệu nhất quán.'];
  function lorem(n) { var o = [], i; for (i = 0; i < n; i++) o.push(LOREM[i % LOREM.length] + ' ' + LOREM[(i + 2) % LOREM.length]); return o.join('\n\n'); }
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
  function onColor() {
    var h = harmony($('cin').value), box = $('cout'); if (!h) { box.textContent = 'Nhập mã HEX, ví dụ #1E3B2F'; return; }
    var s = '<div class="cv320-note">' + h.hex + ' · ' + h.rgb + ' · ' + h.hsl + '</div>';
    ['Bổ sung', 'Liền kề', 'Tam giác', 'Chia đôi bổ sung'].forEach(function (k) { s += '<div class="cv320-bar"><span class="cv320-note cv320-lb">' + k + '</span>' + [h.hex].concat(h[k]).map(function (c) { return '<button type="button" class="cv320-sw" style="background:' + c + '" data-hex="' + c + '" title="' + c + '" aria-label="Chép màu ' + c + '"></button>'; }).join('') + '</div>'; });
    box.innerHTML = s;
  }
  function onContrast() {
    var r = contrast($('fg').value, $('bg').value), box = $('cr'); if (r == null) { box.textContent = 'Nhập hai mã HEX'; return; }
    box.textContent = r.toFixed(2) + ' : 1 · chữ thường ' + (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'chưa đạt') + ' · chữ lớn ' + (r >= 4.5 ? 'AAA' : r >= 3 ? 'AA' : 'chưa đạt');
    $('crp').style.color = $('fg').value; $('crp').style.background = $('bg').value;
  }
  function onText(ev) {
    var b = ev.target.closest && ev.target.closest('[data-op]'); if (!b) return; var o = textOps($('tin').value)[b.getAttribute('data-op')];
    $('tin').value = o; copy(o).then(function (ok) { say(ok ? 'Đã chuyển và chép vào bộ nhớ tạm.' : 'Đã chuyển.'); });
  }
  function onLorem() { var s = lorem(+$('ln').value || 3); $('lout').value = s; copy(s).then(function (ok) { say(ok ? 'Đã chép văn bản mẫu.' : 'Đã tạo văn bản mẫu.'); }); }
  var CSS = '.cv320{margin-top:12px;border:1px solid var(--line);border-radius:12px;min-width:0}.cv320>summary{cursor:pointer;padding:12px;font-weight:600;list-style:none}.cv320>summary::-webkit-details-marker{display:none}.cv320>summary::after{content:"+";float:right;opacity:.6}.cv320[open]>summary::after{content:"–"}.cv320-body{padding:0 12px 12px}.cv320 [hidden]{display:none!important}.cv320-bar{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0;align-items:center}.cv320-bar .input{flex:1 1 120px;min-width:0}.cv320-sw{width:40px;height:40px;border-radius:8px;border:1px solid var(--line);cursor:pointer;padding:0}.cv320-big{width:40px;height:40px;border-radius:8px;border:1px solid var(--line);background:var(--surface)}.cv320 textarea{width:100%;min-height:80px}.cv320-sub{border-top:1px solid var(--line)}.cv320-sub>summary{cursor:pointer;padding:12px 0;font-size:14px;font-weight:600;list-style:none}.cv320-sub>summary::-webkit-details-marker{display:none}.cv320-sub>summary::after{content:"+";float:right;opacity:.6}.cv320-sub[open]>summary::after{content:"–"}.cv320-lb{min-width:110px}.cv320-note{font-size:13px;opacity:.8;margin:6px 0}.cv320 textarea{display:block}.cv320-prev{padding:8px 12px;border:1px solid var(--line);border-radius:8px}';
  function sub(title, body) { return '<details class="cv320-sub"><summary>' + title + '</summary>' + body + '</details>'; }
  function mount() {
    var host = d.getElementById('cv301-card'); if (!host) return false;
    if (d.getElementById('cv320-card')) return true;
    var st = d.createElement('style'); st.id = 'cv320-css'; st.textContent = CSS; d.head.appendChild(st);
    var c = d.createElement('details'); c.id = 'cv320-card'; c.className = 'cv320';
    c.innerHTML = '<summary>Tiện ích nhanh</summary><div class="cv320-body">'
      + sub('Lấy màu từ màn hình', '<div class="cv320-bar"><button type="button" class="btn btn-soft sm" id="cv320-eye">Chọn màu</button><span class="cv320-big" id="cv320-swatch"></span><b id="cv320-hex"></b></div>')
      + sub('Trích bảng màu từ ảnh', '<div class="cv320-bar"><label class="btn btn-soft sm" for="cv320-pimg">Chọn ảnh</label><input type="file" id="cv320-pimg" accept="image/*" hidden><span id="cv320-pal" class="cv320-bar"></span></div>')
      + sub('Phối màu hài hoà', '<div class="cv320-bar"><input id="cv320-cin" class="input" value="#1E3B2F" maxlength="7" aria-label="Mã màu HEX"></div><div id="cv320-cout"></div>')
      + sub('Kiểm tra tương phản', '<div class="cv320-bar"><input id="cv320-fg" class="input" value="#14110F" maxlength="7" aria-label="Màu chữ"><input id="cv320-bg" class="input" value="#F5F2EC" maxlength="7" aria-label="Màu nền"></div><div class="cv320-prev" id="cv320-crp">Aa Chữ mẫu tiếng Việt</div><div id="cv320-cr" class="cv320-note"></div>')
      + sub('Đổi cỡ, định dạng và nén ảnh', '<div class="cv320-bar"><select id="cv320-fmt" class="input" aria-label="Định dạng"><option value="image/webp">WebP</option><option value="image/jpeg">JPG</option><option value="image/png">PNG</option></select>'
        + '<select id="cv320-mw" class="input" aria-label="Chiều rộng tối đa"><option value="4096">Giữ cỡ (tối đa 4096)</option><option value="1920">1920</option><option value="1280">1280</option><option value="800">800</option></select>'
        + '<select id="cv320-q" class="input" aria-label="Chất lượng"><option value="92">Chất lượng cao</option><option value="80" selected>Cân bằng</option><option value="60">Nhẹ nhất</option></select>'
        + '<label class="btn btn-soft sm" for="cv320-cimg">Chọn ảnh và tải</label><input type="file" id="cv320-cimg" accept="image/*" hidden></div>')
      + sub('Đếm chữ', '<textarea id="cv320-txt" class="input" placeholder="Dán văn bản vào đây" aria-label="Văn bản cần đếm"></textarea><div id="cv320-cnt" class="cv320-note"></div>')
      + sub('Biến đổi chữ', '<textarea id="cv320-tin" class="input" placeholder="Nhập chữ cần đổi" aria-label="Chữ cần đổi"></textarea><div class="cv320-bar" id="cv320-ops"><button type="button" class="btn btn-soft sm" data-op="upper">HOA</button><button type="button" class="btn btn-soft sm" data-op="lower">thường</button><button type="button" class="btn btn-soft sm" data-op="title">Viết Hoa Đầu Từ</button><button type="button" class="btn btn-soft sm" data-op="notone">Bỏ dấu</button><button type="button" class="btn btn-soft sm" data-op="slug">Đường dẫn (slug)</button></div>')
      + sub('Văn bản mẫu tiếng Việt', '<div class="cv320-bar"><select id="cv320-ln" class="input" aria-label="Số đoạn"><option value="1">1 đoạn</option><option value="3" selected>3 đoạn</option><option value="5">5 đoạn</option></select><button type="button" class="btn btn-soft sm" id="cv320-lg">Tạo và chép</button></div><textarea id="cv320-lout" class="input" aria-label="Văn bản mẫu" readonly></textarea>')
      + '<div id="cv320-st" class="cv320-note" role="status" aria-live="polite"></div></div>';
    host.appendChild(c);
    $('eye').addEventListener('click', pickColor); $('pimg').addEventListener('change', onPalette); $('cimg').addEventListener('change', onConvert); $('txt').addEventListener('input', onCount);
    $('pal').addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-hex]'); if (b) copy(b.getAttribute('data-hex')).then(function (ok) { say(ok ? 'Đã chép ' + b.getAttribute('data-hex') : b.getAttribute('data-hex')); }); });
    $('cin').addEventListener('input', onColor); $('fg').addEventListener('input', onContrast); $('bg').addEventListener('input', onContrast); $('ops').addEventListener('click', onText); $('lg').addEventListener('click', onLorem);
    $('cout').addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-hex]'); if (b) copy(b.getAttribute('data-hex')).then(function (ok) { say(ok ? 'Đã chép ' + b.getAttribute('data-hex') : b.getAttribute('data-hex')); }); });
    onCount(); onColor(); onContrast(); return true;
  }
  w.CVQuickToolsP320 = {
    version: '320.1.0', mount: mount, count: count, palette: palette, convert: convert, hex: hex, contrast: contrast, harmony: harmony, textOps: textOps, lorem: lorem,
    tests: function () {
      var t = []; function ck(n, c) { t.push([n, !!c]); }
      ck('thẻ nằm trong Kho mẫu', !!d.getElementById('cv320-card') && d.getElementById('cv301-card').contains(d.getElementById('cv320-card')));
      ck('đếm chữ', count('xin chào thế giới\ndòng hai').words === 6 && count('a b').chars === 3);
      ck('mã màu HEX', hex(255, 0, 128) === '#FF0080');
      ck('tương phản đen/trắng = 21', Math.abs(contrast('#000000', '#FFFFFF') - 21) < .01);
      ck('bỏ dấu và slug', textOps('Xin Chào Việt Nam').notone === 'Xin Chao Viet Nam' && textOps('Đà Nẵng đẹp!').slug === 'da-nang-dep');
      ck('phối màu bổ sung của đỏ là lục lam', harmony('#FF0000')['Bổ sung'][0] === '#00FFFF');
      return t;
    }
  };
  function boot() { var n = 0, iv = w.setInterval(function () { if (mount() || ++n > 120) w.clearInterval(iv); }, 500); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);

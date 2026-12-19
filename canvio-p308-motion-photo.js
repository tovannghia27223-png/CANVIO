/* CANVIO P308 · Ảnh động: biến một ảnh thành clip chuyển động chuyên nghiệp (6 kiểu), xem ngay và tải .webm.
 * Ảnh lấy từ bộ 6 ảnh đã chỉnh màu thống nhất trong packs/web3d/img (tải khi mở) hoặc ảnh của người dùng. Chạy hoàn toàn trên máy, miễn phí. */
(function (w, d) {
  'use strict';
  if (w.CVMotionPhotoP308) return;
  var BASE = 'packs/web3d/img/', SECS = 6, FPS = 30;
  var PH = [['o1', 'Phòng họp'], ['o2', 'Bàn làm việc'], ['o3', 'Toà nhà'], ['o4', 'Văn phòng mở'], ['o5', 'Thành phố'], ['o6', 'Lễ tân'], ['o7', 'Báo cáo'], ['o8', 'Họp nhóm'], ['p13', 'Ảnh: văn phòng'], ['p2', 'Bắt tay'], ['p4', 'Quản lý'], ['p5', 'Giám đốc'], ['p9', 'Pha cà phê'], ['p24', 'Chân dung']];
  var FX = [['zoom', 'Zoom chậm'], ['pan', 'Lia ngang'], ['slice', 'Chia lát mở ra'], ['tint', 'Phủ màu rồi lộ ảnh'], ['breathe', 'Nhịp thở'], ['rise', 'Trượt dọc'], ['parallax', 'Chiều sâu 2.5D'], ['tilt', 'Nghiêng 3D'], ['reveal', 'Mờ rồi nét'], ['split', 'Tách màu RGB']];
  var SZ = { '16:9': [1280, 720], '9:16': [720, 1280], '1:1': [900, 900] };
  var img = null, raf = 0, t0 = 0, rec = null, busy = false, cv = null, ctx = null;
  function $(id) { return d.getElementById('cv308-' + id); }
  function say(t) { var e = $('st'); if (e) e.textContent = t; }
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function clamp(x) { return Math.max(0, Math.min(1, x)); }
  /* vẽ ảnh phủ kín khung với độ phóng to s, lệch (ox, oy) trong khoảng [-1, 1] của phần thừa */
  function cover(g, im, W, H, s, ox, oy, sx0, sw0) {
    var k = Math.max(W / im.width, H / im.height) * s, dw = im.width * k, dh = im.height * k;
    var x = (W - dw) / 2 + ox * (dw - W) / 2, y = (H - dh) / 2 + oy * (dh - H) / 2;
    if (sw0 == null) { g.drawImage(im, x, y, dw, dh); return; }
    g.save(); g.beginPath(); g.rect(sx0, 0, sw0, H); g.clip(); g.drawImage(im, x, y, dw, dh); g.restore();
  }
  function frame(g, W, H, p, fx, text) {
    var e = ease(p); g.fillStyle = '#14110f'; g.fillRect(0, 0, W, H);
    if (fx === 'zoom') { cover(g, img, W, H, 1.02 + .2 * e, -.25 * (1 - e) + .1 * e, .1 * (1 - e)); }
    else if (fx === 'pan') { cover(g, img, W, H, 1.3, -1 + 2 * e, 0); }
    else if (fx === 'rise') { cover(g, img, W, H, 1.35, 0, 1 - 2 * e); }
    else if (fx === 'breathe') { cover(g, img, W, H, 1.06 + .035 * Math.sin(p * Math.PI * 4), .15 * Math.sin(p * Math.PI * 2), 0); }
    else if (fx === 'slice') {
      var n = 8, sw = W / n, i, q;
      for (i = 0; i < n; i++) {
        q = ease(clamp((p * 1.6 - i * .09) / .55)); var yo = (1 - q) * H * (i % 2 ? .6 : -.6);
        g.save(); g.beginPath(); g.rect(i * sw, 0, sw + 1, H); g.clip(); g.globalAlpha = q; g.translate(0, yo); cover(g, img, W, H, 1.04 + .06 * e, 0, 0); g.restore();
      }
    } else if (fx === 'tint') {
      cover(g, img, W, H, 1.05 + .08 * e, 0, 0);
      var edge = W * clamp(p * 1.25 - .05); g.save(); g.beginPath(); g.rect(edge, 0, W - edge, H); g.clip();
      g.globalCompositeOperation = 'multiply'; g.fillStyle = '#6f9a85'; g.fillRect(0, 0, W, H); g.restore();
      g.fillStyle = 'rgba(201,164,106,.9)'; g.fillRect(edge - 2, 0, 3, H);
    }
    else if (fx === 'parallax') {
      var sh = Math.sin((p - .5) * Math.PI) * .9;
      cover(g, img, W, H, 1.12, -sh * .35, 0);
      g.save(); var gm = g.createLinearGradient(0, H * .35, 0, H * .62); gm.addColorStop(0, 'rgba(0,0,0,0)'); gm.addColorStop(1, 'rgba(0,0,0,1)');
      var off = d.createElement('canvas'); off.width = W; off.height = H; var og = off.getContext('2d');
      cover(og, img, W, H, 1.32, sh * .9, .12); og.globalCompositeOperation = 'destination-in'; og.fillStyle = gm; og.fillRect(0, 0, W, H);
      g.drawImage(off, 0, 0); g.restore();
    } else if (fx === 'tilt') {
      var n2 = 48, st = W / n2, ang = (e - .5) * .5, i2;
      for (i2 = 0; i2 < n2; i2++) {
        var u = (i2 + .5) / n2 - .5, sc = 1 + u * Math.sin(ang) * 1.1, hh = H * sc * 1.12;
        g.save(); g.beginPath(); g.rect(i2 * st, 0, st + 1, H); g.clip(); g.translate(W / 2, H / 2); g.scale(1, sc * 1.12); g.translate(-W / 2, -H / 2); cover(g, img, W, H, 1.05, 0, 0); g.restore();
      }
    } else if (fx === 'reveal') {
      var bl = (1 - e) * 14; g.save(); g.filter = 'blur(' + bl.toFixed(1) + 'px)'; cover(g, img, W, H, 1.08 - .05 * e, 0, 0); g.restore(); g.fillStyle = 'rgba(245,242,236,' + (.35 * (1 - e)).toFixed(3) + ')'; g.fillRect(0, 0, W, H);
    } else if (fx === 'split') {
      var dx = (1 - e) * W * .035; cover(g, img, W, H, 1.06, 0, 0);
      g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .55; g.translate(dx, 0); cover(g, img, W, H, 1.06, 0, 0); g.fillStyle = 'rgba(0,255,255,.35)'; g.globalCompositeOperation = 'multiply'; g.fillRect(-dx, 0, W, H); g.restore();
    }
    /* vignette nhẹ để ảnh nhìn "điện ảnh" */
    var gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .4, W / 2, H / 2, Math.max(W, H) * .75);
    gr.addColorStop(0, 'rgba(20,17,15,0)'); gr.addColorStop(1, 'rgba(20,17,15,.38)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (text) {
      var a = clamp((p - .12) / .2) * (1 - clamp((p - .92) / .08)), fs = Math.round(Math.min(W, H) * .07), fam = w.getComputedStyle(d.body).fontFamily;
      g.save(); g.globalAlpha = a; g.fillStyle = '#f5f2ec'; g.font = '600 ' + fs + 'px ' + fam; g.textBaseline = 'alphabetic';
      var ty = H - fs * 1.4 + (1 - a) * 18; g.fillText(text, fs * .9, ty); g.fillStyle = '#c9a46a'; g.fillRect(fs * .9, ty + fs * .35, fs * 1.6, 3); g.restore();
    }
  }
  function size() { var s = SZ[$('ratio').value] || SZ['16:9']; return s; }
  function fit() { var s = size(); cv.width = s[0]; cv.height = s[1]; }
  function loop(ts) {
    if (!img) return;
    if (!t0) t0 = ts; var p = ((ts - t0) / 1000 % SECS) / SECS;
    if (busy) { p = clamp((ts - t0) / 1000 / SECS); }
    frame(ctx, cv.width, cv.height, p, $('fx').value, $('txt').value.trim());
    if (busy && p >= 1) { finish(); return; }
    raf = w.requestAnimationFrame(loop);
  }
  function play() { w.cancelAnimationFrame(raf); t0 = 0; raf = w.requestAnimationFrame(loop); }
  function load(src) {
    return new Promise(function (ok, no) { var im = new w.Image(); im.onload = function () { img = im; ok(im); }; im.onerror = no; im.src = src; });
  }
  function pickPhoto() { return load(BASE + $('ph').value + '.jpg').then(function () { say('Đang phát. Đổi kiểu hoặc ảnh để xem ngay.'); play(); return true; }, function () { say('Không tải được ảnh'); return false; }); }
  var ac = null, adest = null, aNodes = [], musicBuf = null;
  function stopAudio() { aNodes.forEach(function (n) { try { n.stop(); } catch (e) {} try { n.disconnect(); } catch (e) {} }); aNodes = []; }
  function startAudio() {
    var mode = $('aud').value; if (mode === 'none' || !(w.AudioContext || w.webkitAudioContext)) return null;
    ac = ac || new (w.AudioContext || w.webkitAudioContext)(); if (ac.resume) ac.resume();
    adest = ac.createMediaStreamDestination(); var g = ac.createGain(), now = ac.currentTime;
    g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(0.5, now + 1); g.gain.setValueAtTime(0.5, now + SECS - 1.2); g.gain.exponentialRampToValueAtTime(0.0001, now + SECS);
    g.connect(adest);
    if (mode === 'file' && musicBuf) { var s = ac.createBufferSource(); s.buffer = musicBuf; s.connect(g); s.start(now); s.stop(now + SECS); aNodes.push(s); }
    else { [110, 164.81, 220, 277.18, 329.63].forEach(function (fr, i) { var o = ac.createOscillator(), og = ac.createGain(); o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = fr; o.detune.value = (i - 2) * 4; og.gain.value = 0.12 / (1 + i * 0.4); o.connect(og); og.connect(g); o.start(now); o.stop(now + SECS); aNodes.push(o); }); }
    return adest.stream;
  }
  function loadMusic(ev) {
    var f = ev.target.files && ev.target.files[0]; if (!f) return; var AC = w.AudioContext || w.webkitAudioContext; if (!AC) { say('Trình duyệt chưa hỗ trợ âm thanh'); return; }
    ac = ac || new AC(); f.arrayBuffer().then(function (ab) { return ac.decodeAudioData(ab); }).then(function (b) { musicBuf = b; $('aud').value = 'file'; say('Đã nạp nhạc của bạn; clip dùng ' + SECS + ' giây đầu.'); }, function () { say('Không đọc được tệp nhạc'); });
  }
  var chunks = [];
  function download() {
    if (!img || busy || !w.MediaRecorder) { say(w.MediaRecorder ? 'Chưa có ảnh' : 'Trình duyệt này chưa hỗ trợ quay clip'); return Promise.resolve(false); }
    var type = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].filter(function (m) { return w.MediaRecorder.isTypeSupported(m); })[0];
    var stream = cv.captureStream(FPS); chunks = []; var as = startAudio(); if (as) as.getAudioTracks().forEach(function (tr) { stream.addTrack(tr); }); var ext = /mp4/.test(type) ? 'mp4' : 'webm';
    rec = new w.MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 6000000 });
    rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function () {
      var b = new w.Blob(chunks, { type: 'video/' + ext }), a = d.createElement('a');
      a.href = w.URL.createObjectURL(b); a.download = 'canvio-anh-dong-' + $('fx').value + '.' + ext; d.body.appendChild(a); a.click(); a.remove();
      w.setTimeout(function () { w.URL.revokeObjectURL(a.href); }, 4000); stopAudio(); busy = false; $('dl').disabled = false; say('Đã tải clip ' + SECS + ' giây (.' + ext + (as ? ', có nhạc' : '') + ').'); play();
    };
    busy = true; $('dl').disabled = true; say('Đang quay clip ' + SECS + ' giây…'); rec.start(); t0 = 0; w.cancelAnimationFrame(raf); raf = w.requestAnimationFrame(loop);
    return new Promise(function (ok) { var iv = w.setInterval(function () { if (!busy) { w.clearInterval(iv); ok(true); } }, 200); });
  }
  function finish() { w.setTimeout(function () { if (rec && rec.state !== 'inactive') rec.stop(); }, 150); }
  function upload(ev) {
    var f = ev.target.files && ev.target.files[0]; if (!f) return;
    var u = w.URL.createObjectURL(f); load(u).then(function () { say('Đang phát ảnh của bạn.'); play(); }, function () { say('Không đọc được ảnh'); });
  }
  var CSS = '.cv308{margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:12px;min-width:0}.cv308 [hidden]{display:none!important}.cv308-bar{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.cv308-bar .input{flex:1 1 130px;min-width:0}.cv308-cv{width:100%;height:auto;max-height:420px;object-fit:contain;border-radius:8px;background:var(--surface);display:block}';
  var FOLD = [['dna-card', 'Học phong cách từ link'], ['cv190-template-intro', 'Giới thiệu thư viện mẫu']];
  function fold() {
    FOLD.forEach(function (x) {
      var el = d.getElementById(x[0]); if (!el || (el.parentNode && el.parentNode.classList && el.parentNode.classList.contains('cv308-fold-body'))) return;
      var det = d.createElement('details'); det.className = 'cv308-fold';
      var sm = d.createElement('summary'); sm.textContent = x[1];
      var body = d.createElement('div'); body.className = 'cv308-fold-body';
      el.parentNode.insertBefore(det, el); det.appendChild(sm); det.appendChild(body); body.appendChild(el);
    });
    if (!d.getElementById('cv308-fold-css')) {
      var s = d.createElement('style'); s.id = 'cv308-fold-css';
      s.textContent = '.cv308-fold{margin:12px 0;border:1px solid var(--line);border-radius:12px;background:var(--surface,transparent)}.cv308-fold>summary{cursor:pointer;padding:12px 16px;font-size:14px;font-weight:600;list-style:none}.cv308-fold>summary::-webkit-details-marker{display:none}.cv308-fold>summary::after{content:"+";float:right;opacity:.6}.cv308-fold[open]>summary::after{content:"–"}.cv308-fold-body{padding:0 8px 8px}';
      d.head.appendChild(s);
    }
  }
  function mount() {
    fold();
    var host = d.getElementById('cv301-card'); if (!host) return false;
    if (d.getElementById('cv308-card')) return true;
    var st = d.createElement('style'); st.id = 'cv308-css'; st.textContent = CSS; d.head.appendChild(st);
    var c = d.createElement('div'); c.id = 'cv308-card'; c.className = 'cv308';
    c.innerHTML = '<b>Ảnh động · tự tạo clip từ ảnh</b><div class="cv308-bar"><button type="button" class="btn btn-primary sm" id="cv308-open">Mở bộ ảnh động</button></div>'
      + '<div id="cv308-ctl" hidden><div class="cv308-bar"><select id="cv308-ph" class="input" aria-label="Ảnh">' + PH.map(function (p) { return '<option value="' + p[0] + '">' + p[1] + '</option>'; }).join('') + '</select>'
      + '<select id="cv308-fx" class="input" aria-label="Kiểu chuyển động">' + FX.map(function (p) { return '<option value="' + p[0] + '">' + p[1] + '</option>'; }).join('') + '</select>'
      + '<select id="cv308-ratio" class="input" aria-label="Khung hình"><option>16:9</option><option>9:16</option><option>1:1</option></select><select id="cv308-aud" class="input" aria-label="Nhạc nền"><option value="none">Không nhạc</option><option value="pad">Nhạc nền êm (tạo sẵn)</option><option value="file">Nhạc của tôi</option></select><label class="btn btn-soft sm" for="cv308-mus">Nạp nhạc</label><input id="cv308-mus" type="file" accept="audio/*" hidden></div>'
      + '<div class="cv308-bar"><input id="cv308-txt" class="input" maxlength="40" placeholder="Chữ trên ảnh (tuỳ chọn)" aria-label="Chữ trên ảnh"><label class="btn btn-soft sm" for="cv308-up">Ảnh của tôi</label><input id="cv308-up" type="file" accept="image/*" hidden><button type="button" class="btn btn-primary sm" id="cv308-dl">Tải clip</button></div>'
      + '<canvas id="cv308-cv" class="cv308-cv" width="1280" height="720" role="img" aria-label="Xem trước ảnh động"></canvas></div><div id="cv308-st" class="tiny" role="status" aria-live="polite"></div>';
    host.appendChild(c); cv = $('cv'); ctx = cv.getContext('2d');
    $('open').addEventListener('click', function () { $('ctl').hidden = false; $('open').hidden = true; fit(); pickPhoto(); });
    $('ph').addEventListener('change', pickPhoto); $('mus').addEventListener('change', loadMusic); $('fx').addEventListener('change', function () { if (!busy) play(); });
    $('ratio').addEventListener('change', function () { if (!busy) { fit(); play(); } }); $('up').addEventListener('change', upload); $('dl').addEventListener('click', download);
    return true;
  }
  w.CVMotionPhotoP308 = {
    version: '308.1.0', mount: mount, download: download, effects: FX.map(function (x) { return x[0]; }), seconds: SECS,
    snapshot: function (fx, p) { var s = d.createElement('canvas'); s.width = 160; s.height = 90; if (!img) return null; frame(s.getContext('2d'), 160, 90, p, fx, ''); return s.getContext('2d').getImageData(0, 0, 160, 90).data; },
    tests: function () { var t = []; function ck(n, c) { t.push([n, !!c]); } ck('thẻ nằm trong Kho mẫu', !!d.getElementById('cv308-card') && d.getElementById('cv301-card').contains(d.getElementById('cv308-card'))); ck('10 kiểu chuyển động', FX.length === 10); return { passed: t.filter(function (x) { return x[1]; }).length, total: t.length, failed: t.filter(function (x) { return !x[1]; }).map(function (x) { return x[0]; }) }; }
  };
  function boot() { var n = 0, iv = w.setInterval(function () { if (mount() || ++n > 120) w.clearInterval(iv); }, 500); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);

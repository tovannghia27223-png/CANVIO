/* CANVIO P288 — Âm thanh / video trong Asset Library đi thẳng vào Video Engine.
 * Không tạo kho, nút hay luồng mới:
 *  0) Thẻ Asset Library hiện hành (#cv264-card, P264 chỉ liệt kê ảnh) có thêm dải "Âm thanh & video của bạn"
 *     (#cv288-media) đọc từ CV.assets.list(); nút "Vào Video" gọi đúng đường cũ CV.engines.video.addAsset(id).
 *  1) Lưới cũ #assetGrid (còn trong DOM, bị P264 ẩn): nút "Chèn" của thẻ âm thanh/video đổi thành "Vào Video".
 *  2) Khung "Asset Library" trong Video Engine (#vtAssetPicker): thumbnail <img> bị vỡ với âm thanh/video
 *     được thay bằng ô ♪ / khung video; thao tác thêm vào timeline giữ nguyên.
 * Chỉ-thêm: bọc CV.assets.use một lần, ảnh vẫn chạy hàm gốc. Không fetch, không store, không dependency. */
(function (w, d) {
  'use strict';
  if (w.CVMediaToVideoP288) return;
  var VER = '288.0.0';

  function toast(m) { try { if (w.CV && typeof w.CV.toast === 'function') w.CV.toast(m); } catch (e) { /* bỏ qua */ } }
  function assets() { return w.CV && w.CV.assets; }
  function video() { return w.CV && w.CV.engines && w.CV.engines.video; }
  function find(id) {
    var A = assets(), L;
    try { L = A && typeof A.list === 'function' ? A.list() : []; } catch (e) { L = []; }
    for (var i = 0; i < L.length; i++) if (L[i] && L[i].id === id) return L[i];
    return null;
  }

  /* 'audio' | 'video' | 'image' — dựa vào tiền tố data URL, dự phòng theo mime. */
  function kindOf(a) {
    if (!a) return 'image';
    var s = String(a.data || '').slice(0, 24), m = String(a.mime || '');
    if (/^data:audio\//i.test(s) || /^audio\//i.test(m)) return 'audio';
    if (/^data:video\//i.test(s) || /^video\//i.test(m)) return 'video';
    return 'image';
  }
  function kindOfSrc(src) {
    var s = String(src || '').slice(0, 24);
    return /^data:audio\//i.test(s) ? 'audio' : /^data:video\//i.test(s) ? 'video' : 'image';
  }

  function whenReady(V) {
    /* Video Engine mở IndexedDB lúc init; chờ tối đa ~1,5 giây để clip được lưu bền, không chặn nếu quá hạn. */
    return new Promise(function (res) {
      var n = 0;
      (function tick() {
        var st = null;
        try { st = V._state && V._state(); } catch (e) { st = null; }
        if ((st && st.db) || w.CVMediaOPFSP133 || n++ >= 30) return res();
        setTimeout(tick, 50);
      })();
    });
  }
  function clipCount(V) {
    try { var s = V._state(); return s && Array.isArray(s.clips) ? s.clips.length : 0; } catch (e) { return 0; }
  }

  /* Đường duy nhất: mở Video Engine → CV.engines.video.addAsset (hàm sẵn có) → kiểm tra clip tăng. */
  function sendToVideo(a) {
    var V = video(), k = kindOf(a), name = String(a && a.name || 'media');
    if (!a || !a.data) { toast('Tài nguyên này không có dữ liệu để thêm'); return Promise.resolve(false); }
    if (!V || typeof V.addAsset !== 'function') { toast('Video Engine chưa sẵn sàng, hãy mở lại sau giây lát'); return Promise.resolve(false); }
    try { if (w.CV && typeof w.CV.go === 'function') w.CV.go('videoEngine'); } catch (e) { /* vẫn thử thêm */ }
    return whenReady(V).then(function () {
      var before = clipCount(V);
      return Promise.resolve(V.addAsset(a.id)).then(function () {
        if (clipCount(V) > before) {
          toast('Đã thêm “' + name + '” vào track ' + (k === 'audio' ? 'Audio' : 'Video') + ' của Video Engine');
          return true;
        }
        toast('Chưa thêm được “' + name + '”. Kiểm tra track đích có đang khóa không.');
        return false;
      });
    }).catch(function (e) {
      toast('Không thêm được: ' + String(e && e.message || e).slice(0, 120));
      return false;
    });
  }

  /* Bọc CV.assets.use đúng một lần. CV.assets và biến toàn cục Assets là cùng một đối tượng. */
  function wrapUse(A) {
    if (!A || typeof A.use !== 'function' || A.use.__p288) return false;
    var orig = A.use;
    var wrapped = function (id) {
      var a = find(id), k = kindOf(a);
      if (a && k !== 'image') return sendToVideo(a);
      return orig.apply(this, arguments);
    };
    wrapped.__p288 = true;
    wrapped.__orig = orig;
    A.use = wrapped;
    return true;
  }
  function install() {
    var A = assets(), ok = wrapUse(A);
    wrapRefresh(A, 'addBlob'); wrapRefresh(A, 'remove');
    if (w.Assets && w.Assets !== A) ok = wrapUse(w.Assets) || ok;
    return ok || !!(A && A.use && A.use.__p288);
  }

  /* ---------- Giao diện ---------- */
  function tile(kind) {
    var t = d.createElement('div'); t.className = 'p288-tile'; t.setAttribute('data-p288', kind);
    var g = d.createElement('span'); g.setAttribute('aria-hidden', 'true'); g.textContent = kind === 'audio' ? '♪' : '▶';
    var s = d.createElement('small'); s.textContent = kind === 'audio' ? 'Âm thanh' : 'Video';
    t.appendChild(g); t.appendChild(s);
    return t;
  }
  /* Khung Asset Library trong Video Engine: <img src="data:audio|video…"> → ô ♪ / khung video. */
  function fixPicker(box) {
    if (!box || !box.querySelectorAll) return 0;
    var n = 0, imgs = box.querySelectorAll('.assetThumb img');
    for (var i = 0; i < imgs.length; i++) {
      var im = imgs[i], src = im.getAttribute('src') || '', k = kindOfSrc(src), par = im.parentNode;
      if (k === 'image' || !par) continue;
      if (k === 'video') {
        var v = d.createElement('video');
        v.setAttribute('src', src); v.muted = true; v.setAttribute('playsinline', ''); v.preload = 'metadata';
        v.setAttribute('aria-hidden', 'true'); v.className = 'p288-vid';
        par.replaceChild(v, im);
      } else {
        par.replaceChild(tile('audio'), im);
      }
      n++;
    }
    return n;
  }
  /* Thẻ trong Asset Library: nút "Chèn" của thẻ âm thanh/video → "Vào Video". */
  function fixGrid(grid) {
    if (!grid || !grid.querySelectorAll) return 0;
    var n = 0, cards = grid.querySelectorAll('.assetCard');
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i], media = c.querySelector('.assetThumb audio,.assetThumb video');
      if (!media) continue;
      var k = media.tagName.toLowerCase() === 'audio' ? 'audio' : 'video';
      var bs = c.querySelectorAll('button');
      for (var j = 0; j < bs.length; j++) {
        var b = bs[j], oc = b.getAttribute('onclick') || '';
        if (oc.indexOf('.use(') < 0 || b.getAttribute('data-p288')) continue;
        var m = /\.use\('([^']+)'\)/.exec(oc);
        if (m) b.setAttribute('onclick', "CV.assets.use('" + m[1] + "')");
        b.setAttribute('data-p288', k);
        b.textContent = 'Vào Video';
        b.setAttribute('title', 'Thêm vào track ' + (k === 'audio' ? 'Audio' : 'Video') + ' của Video Engine');
        n++;
      }
    }
    return n;
  }

  /* ---------- Dải âm thanh/video trong thẻ Asset Library (P264) ---------- */
  function fmtSize(n) {
    n = Number(n) || 0;
    return n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : n >= 1024 ? Math.round(n / 1024) + ' KB' : n + ' B';
  }
  function mediaList() {
    var A = assets(), L;
    try { L = A && typeof A.list === 'function' ? A.list() : []; } catch (e) { L = []; }
    return L.filter(function (a) { return a && a.data && kindOf(a) !== 'image'; });
  }
  var stripTab = 'all';
  function rowFor(a) {
    var k = kindOf(a), row = d.createElement('div'); row.className = 'cv288-row'; row.setAttribute('data-kind', k);
    var th = d.createElement('div'); th.className = 'cv288-thumb';
    if (k === 'video') {
      var v = d.createElement('video'); v.className = 'p288-vid'; v.muted = true; v.preload = 'metadata';
      v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.setAttribute('src', a.data); th.appendChild(v);
    } else th.appendChild(tile('audio'));
    var meta = d.createElement('div'); meta.className = 'cv288-meta';
    var b = d.createElement('b'); b.textContent = String(a.name || 'media'); b.title = b.textContent;
    var sm = d.createElement('small'); sm.textContent = (k === 'audio' ? 'Âm thanh' : 'Video') + ' · ' + fmtSize(a.size);
    meta.appendChild(b); meta.appendChild(sm);
    if (k === 'audio') {
      var au = d.createElement('audio'); au.controls = true; au.preload = 'none'; au.setAttribute('src', a.data);
      au.setAttribute('aria-label', 'Nghe thử ' + b.textContent); meta.appendChild(au);
    }
    var btn = d.createElement('button'); btn.type = 'button'; btn.className = 'btn btn-primary sm';
    btn.setAttribute('data-p288', k); btn.textContent = 'Vào Video';
    btn.title = 'Thêm vào track ' + (k === 'audio' ? 'Audio' : 'Video') + ' của Video Engine';
    btn.addEventListener('click', function () { btn.disabled = true; sendToVideo(a).then(function () { btn.disabled = false; }); });
    row.appendChild(th); row.appendChild(meta); row.appendChild(btn);
    return row;
  }
  function renderStrip() {
    var s = d.getElementById('cv288-media'); if (!s) return 0;
    var L = mediaList(), list = s.querySelector('.cv288-list');
    s.hidden = !L.length || (stripTab !== 'all' && stripTab !== 'manage');
    if (!L.length) { list.textContent = ''; return 0; }
    s.querySelector('.cv288-count').textContent = L.length + ' tệp';
    var sig = L.map(function (a) { return a.id; }).join('|');
    if (s.__sig === sig) return L.length;
    s.__sig = sig; list.textContent = '';
    L.forEach(function (a) { list.appendChild(rowFor(a)); });
    return L.length;
  }
  function mountStrip() {
    var card = d.getElementById('cv264-card');
    if (!card) return false;
    if (d.getElementById('cv288-media')) return true;
    var s = d.createElement('section'); s.id = 'cv288-media'; s.className = 'cv288'; s.hidden = true;
    s.setAttribute('aria-label', 'Âm thanh và video của bạn');
    var h = d.createElement('div'); h.className = 'cv288-head';
    var t = d.createElement('b'); t.textContent = 'Âm thanh & video của bạn';
    var c = d.createElement('span'); c.className = 'cv288-count';
    var hint = d.createElement('small'); hint.textContent = 'Bấm “Vào Video” để đưa lên timeline Video Engine';
    h.appendChild(t); h.appendChild(c); h.appendChild(hint);
    var list = d.createElement('div'); list.className = 'cv288-list';
    s.appendChild(h); s.appendChild(list);
    var main = card.querySelector('.cv264-main');
    if (main && main.parentNode) main.parentNode.insertBefore(s, main); else card.appendChild(s);
    /* theo dõi tab ở pha capture (tab khác có thể stopImmediatePropagation) */
    card.addEventListener('click', function (e) {
      var tb = e.target && e.target.closest && e.target.closest('[data-tab]');
      if (tb) { stripTab = tb.getAttribute('data-tab') || 'all'; (w.requestAnimationFrame || w.setTimeout)(renderStrip); }
    }, true);
    var page = d.getElementById('page-assets');
    if (page && w.MutationObserver) new w.MutationObserver(function () { if (page.classList.contains('active')) renderStrip(); })
      .observe(page, { attributes: true, attributeFilter: ['class'] });
    renderStrip();
    return true;
  }
  /* Kho đổi (thêm/xoá) → làm mới dải. Bọc đúng một lần, kết quả gốc giữ nguyên. */
  function wrapRefresh(A, name) {
    if (!A || typeof A[name] !== 'function' || A[name].__p288) return;
    var orig = A[name];
    var f = function () {
      var r = orig.apply(this, arguments);
      Promise.resolve(r).then(function () { renderStrip(); }, function () { /* lỗi do hàm gốc xử lý */ });
      return r;
    };
    f.__p288 = true; A[name] = f;
  }

  function watch(id, fix) {
    var box = d.getElementById(id);
    if (!box) return false;
    if (box.__p288w) return true;
    box.__p288w = true;
    fix(box);
    if (w.MutationObserver) {
      var q = false;
      new w.MutationObserver(function () {
        if (q) return; q = true;
        (w.requestAnimationFrame || w.setTimeout)(function () { q = false; fix(box); });
      }).observe(box, { childList: true }); /* chỉ con trực tiếp: tự sửa không kích hoạt lại */
    }
    return true;
  }
  function mount() {
    var a = watch('assetGrid', fixGrid), b = watch('vtAssetPicker', fixPicker), c = mountStrip();
    return a && b && c;
  }

  function boot() {
    var tries = 0, mo = null;
    function step() { var ready = install(), mounted = mount(); return ready && mounted; }
    if (step()) return;
    /* #cv264-card do P264 dựng muộn: chờ bằng observer không giới hạn theo số đột biến (quy ước P280/P291) */
    if (w.MutationObserver && d.documentElement) {
      mo = new w.MutationObserver(function () { if (step()) mo.disconnect(); });
      mo.observe(d.documentElement, { childList: true, subtree: true });
    }
    (function loop() { if (step() || ++tries > 120) { if (mo) mo.disconnect(); return; } setTimeout(loop, 1000); })();
  }

  function tests() {
    var r = [], ok = function (n, c) { r.push({ n: n, ok: !!c }); };
    ok('kindOf audio', kindOf({ data: 'data:audio/mpeg;base64,AAAA' }) === 'audio');
    ok('kindOf video', kindOf({ data: 'data:video/webm;base64,AAAA' }) === 'video');
    ok('kindOf mime dự phòng', kindOf({ data: 'data:application/octet-stream;base64,AA', mime: 'audio/wav' }) === 'audio');
    ok('kindOf ảnh', kindOf({ data: 'data:image/png;base64,AAAA' }) === 'image' && kindOf(null) === 'image');
    var box = d.createElement('div');
    box.innerHTML = '<div class="assetThumb"><img src="data:audio/mpeg;base64,AAAA"></div>'
      + '<div class="assetThumb"><img src="data:video/webm;base64,AAAA"></div>'
      + '<div class="assetThumb"><img src="data:image/png;base64,AAAA"></div>';
    ok('picker sửa 2 thumbnail', fixPicker(box) === 2);
    ok('picker giữ ảnh', box.querySelectorAll('img').length === 1 && box.querySelectorAll('.p288-tile').length === 1 && box.querySelectorAll('video').length === 1);
    ok('picker chạy lại không đổi', fixPicker(box) === 0);
    var grid = d.createElement('div');
    grid.innerHTML = '<div class="assetCard"><div class="assetThumb"><audio src="data:audio/mpeg;base64,AAAA"></audio></div><div class="assetInfo"><button class="btn" onclick="Assets.use(\'x\')">Chèn</button><button class="btn" onclick="Assets.remove(\'x\')">Xoá</button></div></div>'
      + '<div class="assetCard"><div class="assetThumb"><img src="data:image/png;base64,AAAA"></div><div class="assetInfo"><button class="btn" onclick="Assets.use(\'y\')">Chèn</button></div></div>';
    ok('grid đổi 1 nút', fixGrid(grid) === 1);
    var bs = grid.querySelectorAll('button');
    ok('grid chỉ đổi nút Chèn của thẻ âm thanh', bs[0].textContent === 'Vào Video' && bs[1].textContent === 'Xoá' && bs[2].textContent === 'Chèn');
    ok('grid chạy lại không đổi', fixGrid(grid) === 0);
    ok('grid onclick dùng CV.assets.use', /^CV\.assets\.use\('x'\)$/.test(grid.querySelector('button').getAttribute('onclick')) && grid.querySelectorAll('button')[2].getAttribute('onclick') === "Assets.use('y')");
    ok('fmtSize', fmtSize(512) === '512 B' && fmtSize(2048) === '2 KB' && fmtSize(1048576) === '1.0 MB');
    var rw = rowFor({ id: 'z', name: 'a<b>.mp3', size: 2048, data: 'data:audio/mpeg;base64,AAAA' });
    ok('dải: hàng âm thanh an toàn (textContent) + nút', rw.querySelector('b').textContent === 'a<b>.mp3' && !rw.querySelector('b b') && rw.querySelector('button[data-p288="audio"]') && rw.querySelector('audio'));
    ok('dải: hàng video có khung video', !!rowFor({ id: 'v', name: 'v', data: 'data:video/webm;base64,AAAA' }).querySelector('video.p288-vid'));
    /* wrapUse: ảnh → hàm gốc; âm thanh → không gọi hàm gốc */
    var calls = [], fake = { list: function () { return [{ id: 'i', data: 'data:image/png;base64,AA' }, { id: 'a', name: 'n', data: 'data:audio/mpeg;base64,AA' }]; }, use: function (id) { calls.push(id); } };
    var oldCV = w.CV;
    try {
      w.CV = { assets: fake, toast: function () {}, go: function () {}, engines: { video: { _state: function () { return { clips: [], db: {} }; }, addAsset: function () { return Promise.resolve(); } } } };
      ok('wrapUse lần đầu', wrapUse(fake) === true && wrapUse(fake) === false);
      fake.use('i');
      ok('ảnh vẫn chạy hàm gốc', calls.length === 1 && calls[0] === 'i');
      fake.use('a');
      ok('âm thanh không rơi vào hàm gốc', calls.length === 1);
    } finally { w.CV = oldCV; }
    var failed = r.filter(function (x) { return !x.ok; });
    return { version: VER, total: r.length, passed: r.length - failed.length, failed: failed.map(function (x) { return x.n; }) };
  }

  w.CVMediaToVideoP288 = { version: VER, kindOf: kindOf, sendToVideo: sendToVideo, install: install, mount: mount, renderStrip: renderStrip, mediaList: mediaList, fixPicker: fixPicker, fixGrid: fixGrid, tests: tests };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})(window, document);

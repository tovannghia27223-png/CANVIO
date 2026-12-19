/* CANVIO P307 · Kho web cuộn 3D kiểu ORRA v3 (121 mẫu).
 * Dữ liệu ở packs/web3d/, chỉ tải khi người dùng bấm mở. Phông Crimson Text + DM Sans (SIL OFL) nhúng khi xem/tải. */
(function (w, d) {
  'use strict';
  if (w.CVWeb3dPackP307) return;
  var BASE = 'packs/web3d/', rows = null, fonts = {}, cache = {}, cur = null, fkey = 'orra';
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
  var XPAL = { 'suong-mai': ['Sương mai', '#EFF1F5', '#141B26', '#1F3A5F', '#9FB3CC'], 'hong-dat': ['Hồng đất', '#F6EEEA', '#2A1714', '#7A2E2B', '#D1A38C'], 'oliu': ['Ô-liu', '#F2F1E8', '#1B1D12', '#4A5A2A', '#B9B27A'], 'tim-than': ['Tím than', '#F1EEF4', '#1A1424', '#3E2A5E', '#B9A4D6'], 'cam-dat': ['Cam đất', '#F7F0E6', '#231710', '#9A4A1C', '#E0B07A'], 'xam-than': ['Xám than', '#EDEDED', '#111111', '#2B2B2B', '#A8A8A8'], 'xanh-bien': ['Xanh biển', '#EAF2F2', '#0F1E21', '#0F5F66', '#8FC2C4'], 'vang-nen': ['Vàng nến', '#F8F3E1', '#1F1B0E', '#6B5A12', '#D9C36A'] };
  var xkey = '';
  function recolor(html) {
    var X = XPAL[xkey]; if (!X) return html;
    return html.replace(/:root\{[^}]*\}/, function (root) {
      var m = {}; ['bg', 'ink', 'acc', 'mid'].forEach(function (k) { var q = root.match(new RegExp('--' + k + ':(#[0-9A-Fa-f]{6})')); m[k] = q && q[1]; });
      var to = { bg: X[1], ink: X[2], acc: X[3], mid: X[4] };
      Object.keys(m).forEach(function (k) { if (m[k]) root = root.split(m[k]).join(to[k]); });
      return root;
    });
  }
  function standalone(row) {
    var ck = row.id + '|' + xkey; if (cache[ck]) return Promise.resolve(cache[ck]);
    return Promise.all([getText(BASE + row.file.replace(/^web3d\//, '')), fonts[fkey] ? Promise.resolve(fonts[fkey]) : getText(BASE + (fkey === 'orra' ? 'orra-fonts.css' : 'fonts/' + fkey + '.css'))]).then(function (a) {
      fonts[fkey] = a[1]; var html = a[0].replace(/<link rel="stylesheet" href="orra-fonts\.css">/, function () { return '<style>' + fonts[fkey] + '</style>'; });
      var imgs = {}; (html.match(/img\/[po]\d+\.jpg/g) || []).forEach(function (m) { imgs[m] = 1; });
      var keys = Object.keys(imgs);
      return Promise.all(keys.map(function (k) { return dataUrl(BASE + k).then(function (u) { return [k, u]; }, function () { return [k, '']; }); })).then(function (pairs) {
        pairs.forEach(function (p, i) { var u = mine.length ? mine[i % mine.length] : p[1]; if (u) html = html.split(p[0]).join(u); });
        return (cache[ck] = recolor(html));
      });
    });
  }
  var mine = [];
  function gradeImg(file) {
    return new Promise(function (ok, no) {
      var u = w.URL.createObjectURL(file), im = new w.Image();
      im.onload = function () {
        var W = 1400, H = 900, c = d.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
        var k = Math.max(W / im.naturalWidth, H / im.naturalHeight), sw = W / k, sh = H / k;
        x.filter = 'saturate(0.88) contrast(1.05) brightness(1.02)';
        x.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, 0, 0, W, H);
        x.filter = 'none'; x.globalCompositeOperation = 'soft-light'; x.fillStyle = 'rgba(201,164,106,0.22)'; x.fillRect(0, 0, W, H);
        w.URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.86));
      };
      im.onerror = function () { w.URL.revokeObjectURL(u); no(); }; im.src = u;
    });
  }
  function setMine(files) {
    var fl = Array.prototype.slice.call(files || [], 0, 12).filter(function (f) { return /^image\//.test(f.type); });
    if (!fl.length) { mine = []; cache = {}; say('Dùng lại ảnh minh hoạ gốc.'); return Promise.resolve(0); }
    say('Đang xử lý ' + fl.length + ' ảnh…');
    return Promise.all(fl.map(function (f) { return gradeImg(f).then(function (u) { return u; }, function () { return ''; }); })).then(function (a) {
      mine = a.filter(Boolean); cache = {};
      say(mine.length ? 'Đã dùng ' + mine.length + ' ảnh của bạn (cắt và chỉnh màu theo ORRA). Bấm Xem trước để thấy.' : 'Không đọc được ảnh nào.'); return mine.length;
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
  var DEV = { pc: ['100%', 420], tab: ['820px', 560], mb: ['390px', 640] };
  function setDev() {
    var f = $('frame'), v = DEV[$('dev').value] || DEV.pc;
    f.style.width = v[0]; f.style.maxWidth = '100%'; f.style.height = v[1] + 'px'; f.style.display = 'block'; f.style.marginLeft = 'auto'; f.style.marginRight = 'auto';
  }
  function pickRand(a) { return a[Math.floor(Math.random() * a.length)]; }
  function randomize() {
    var ds = Array.prototype.map.call($('dsg').options, function (o) { return o.value; }); $('dsg').value = pickRand(ds); fillPal();
    $('pal').value = pickRand(Array.prototype.map.call($('pal').options, function (o) { return o.value; }));
    var fs = Array.prototype.map.call($('fnt').options, function (o) { return o.value; }); $('fnt').value = pickRand(fs); fkey = $('fnt').value; cache = {};
    var xs = Array.prototype.map.call($('xpal').options, function (o) { return o.value; }); xkey = Math.random() < .5 ? '' : pickRand(xs); $('xpal').value = xkey;
    saveState(); return preview();
  }
  function openTab() {
    var r = cur = pick(); if (!r) return Promise.resolve(false);
    return standalone(r).then(function (html) {
      var a = d.createElement('a'); a.href = w.URL.createObjectURL(new w.Blob([html], { type: 'text/html' })); a.target = '_blank'; a.rel = 'noopener'; d.body.appendChild(a); a.click(); a.remove();
      w.setTimeout(function () { w.URL.revokeObjectURL(a.href); }, 60000); say('Đã mở mẫu ở tab mới.'); return true;
    }, function () { say('Không mở được mẫu'); return false; });
  }
  function preview() {
    var r = cur = pick(); if (!r) return Promise.resolve(false);
    say('Đang dựng bản xem trước…');
    return standalone(r).then(function (html) {
      var f = $('frame'); f.hidden = false; setDev(); f.srcdoc = html; say(r.title + ' — cuộn trong khung để xem hiệu ứng.'); return true;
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

  /* ---------- đọc bố cục trang thật để xuất Figma / Blender ---------- */
  var cvx = null;
  function norm(c) {
    if (!cvx) cvx = d.createElement('canvas').getContext('2d');
    cvx.clearRect(0, 0, 1, 1); cvx.fillStyle = '#000'; cvx.fillStyle = c; cvx.fillRect(0, 0, 1, 1);
    var p = cvx.getImageData(0, 0, 1, 1).data;
    return { hex: '#' + [p[0], p[1], p[2]].map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''), a: p[3] / 255 };
  }
  function r1(n) { return Math.round(n * 10) / 10; }
  function extract(html) {
    return new Promise(function (ok, no) {
      var fr = d.createElement('iframe'); fr.setAttribute('sandbox', 'allow-same-origin'); fr.style.cssText = 'position:fixed;left:-99999px;top:0;width:1440px;height:900px;border:0';
      fr.onload = function () {
        var doc = fr.contentDocument, win = fr.contentWindow;
        (doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve()).then(function () {
          try { ok(read(doc, win)); } catch (e) { no(e); } finally { fr.remove(); }
        });
      };
      fr.onerror = no; fr.srcdoc = html; d.body.appendChild(fr);
    });
  }
  function shot(img, w1, h1, fit) {
    try {
      var nw = img.naturalWidth, nh = img.naturalHeight; if (!nw || !nh) return '';
      var tw = Math.max(16, Math.min(720, Math.round(w1))), th = Math.max(16, Math.round(tw * h1 / w1)), cv = d.createElement('canvas'), g = cv.getContext('2d');
      cv.width = tw; cv.height = th;
      if (fit === 'fill' || !fit) { g.drawImage(img, 0, 0, tw, th); } else {
        var sc = Math.max(tw / nw, th / nh), sw = tw / sc, sh = th / sc; g.drawImage(img, (nw - sw) / 2, (nh - sh) / 2, sw, sh, 0, 0, tw, th);
      }
      return cv.toDataURL('image/jpeg', .78);
    } catch (e) { return ''; }
  }
  function read(doc, win) {
    var body = doc.body, W = 1440, bodyBg = norm(win.getComputedStyle(body).backgroundColor), root = norm(win.getComputedStyle(doc.documentElement).backgroundColor);
    var accRaw = win.getComputedStyle(doc.documentElement).getPropertyValue('--acc').trim(), inkRaw = win.getComputedStyle(doc.documentElement).getPropertyValue('--ink').trim();
    var acc = accRaw ? norm(accRaw).hex : '#1E3B2F', ink = inkRaw ? norm(inkRaw).hex : '#14110F';
    var frames = [].slice.call(body.children).filter(function (el) {
      var cs = win.getComputedStyle(el); return !/^(SCRIPT|STYLE|LINK)$/.test(el.tagName) && cs.position !== 'fixed' && cs.display !== 'none' && el.getBoundingClientRect().height >= 80;
    });
    function bgOf(el) { for (var e = el; e && e.nodeType === 1; e = e.parentElement) { var c = norm(win.getComputedStyle(e).backgroundColor); if (c.a > .5) return c.hex; } return (bodyBg.a > .5 ? bodyBg : root.a > .5 ? root : { hex: '#FFFFFF' }).hex; }
    var secs = frames.map(function (fe, k) {
      var sr = fe.getBoundingClientRect(), layers = [];
      function walk(el, depth) {
        if (layers.length > 700 || depth > 14) return;
        var cs = win.getComputedStyle(el), tag = el.tagName;
        if (/^(SCRIPT|STYLE|LINK|NOSCRIPT|BR)$/.test(tag) || cs.display === 'none' || cs.visibility === 'hidden' || cs.position === 'fixed') return;
        var r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2 || r.right < -40 || r.left > W + 40) return;
        var x = r1(r.left), y = r1(r.top - sr.top), w1 = r1(r.width), h1 = r1(r.height);
        if (/^(IMG|VIDEO|CANVAS|SVG|svg)$/.test(tag) || (cs.backgroundImage && /url\(/.test(cs.backgroundImage))) {
          var rad0 = parseFloat(cs.borderTopLeftRadius) || 0;
          for (var pe = el.parentElement, hop = 0; !rad0 && pe && hop < 3; pe = pe.parentElement, hop++) { var pc = win.getComputedStyle(pe); if (/hidden|clip/.test(pc.overflow)) rad0 = parseFloat(pc.borderTopLeftRadius) || 0; }
          layers.push({ type: 'image', x: x, y: y, w: w1, h: h1, opacity: 1, rotate: 0, radius: Math.min(rad0, 400), data: tag === 'IMG' ? shot(el, w1, h1, cs.objectFit) : '' }); return;
        }
        var bg = norm(cs.backgroundColor), bw = parseFloat(cs.borderTopWidth) || 0;
        if (el !== fe && (bg.a > .03 || bw > 0)) {
          var rad = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, 400), round = rad >= Math.min(w1, h1) / 2 - .5 && Math.abs(w1 - h1) < 2;
          var col = bg.a > .03 ? bg : norm(cs.borderTopColor);
          layers.push({ type: round ? 'ellipse' : 'rect', x: x, y: y, w: w1, h: h1, bg: col.hex, opacity: Math.round((bg.a > .03 ? bg.a : Math.min(col.a, .4)) * 100) / 100, rotate: 0, radius: rad });
        }
        var kids = [].slice.call(el.children), txt = (el.innerText || '').replace(/ /g, ' ').trim();
        var leaf = txt && kids.every(function (c) { var dd = win.getComputedStyle(c).display; return c.tagName === 'BR' || /^inline/.test(dd) && !/^(IMG|svg|SVG)$/.test(c.tagName); });
        if (leaf) {
          var fs = parseFloat(cs.fontSize) || 16, lh = parseFloat(cs.lineHeight), c = norm(cs.color);
          var fill = c.a < .05 ? acc : c.hex, serif = /Crimson|Georgia|serif/i.test(cs.fontFamily.split(',')[0]) && !/sans/i.test(cs.fontFamily.split(',')[0]);
          layers.push({ type: 'text', x: x, y: y, w: w1, h: h1, text: txt, size: Math.round(fs), weight: parseInt(cs.fontWeight, 10) || 400, color: fill, opacity: c.a < .05 ? 1 : Math.round(c.a * 100) / 100, rotate: 0,
            align: /center/.test(cs.textAlign) ? 'center' : /right|end/.test(cs.textAlign) ? 'right' : 'left', lineHeight: lh ? Math.round(lh / fs * 100) / 100 : 1.3, font: serif ? 'orraSerif' : 'orraSans', spacing: parseFloat(cs.letterSpacing) || 0 });
          return;
        }
        kids.forEach(function (c) { walk(c, depth + 1); });
      }
      walk(fe, 0);
      var name = (fe.querySelector('h1,h2,h3') || {}).innerText || fe.className || ('Mục ' + (k + 1));
      return { row: { name: String(name).replace(/\s+/g, ' ').trim().slice(0, 40) || ('Mục ' + (k + 1)), t: { doc: { bg: bgOf(fe) } } }, doc: { w: W, h: Math.round(sr.height), layers: layers } };
    });
    return { sections: secs, acc: acc, ink: ink };
  }
  function dl(name, text, mime) {
    var b = new w.Blob([text], { type: mime || 'text/plain' }), a = d.createElement('a');
    a.href = w.URL.createObjectURL(b); a.download = name; d.body.appendChild(a); a.click(); a.remove(); w.setTimeout(function () { w.URL.revokeObjectURL(a.href); }, 4000);
  }
  function plan307(row) {
    return standalone(row).then(extract).then(function (x) {
      var secs = x.sections.filter(function (s) { return s.doc.layers.length; });
      if (!secs.length) throw new Error('empty');
      return { name: row.title, sections: secs };
    });
  }
  function toFigma() {
    var r = cur = pick(); if (!r || !w.CVWeb3dP302) return Promise.resolve(false);
    say('Đang đọc bố cục để xuất Figma…');
    return plan307(r).then(function (pl) {
      var svg = w.CVWeb3dP302.figmaSvg(pl), n = pl.sections.length;
      var cp = w.navigator.clipboard && w.navigator.clipboard.writeText ? w.navigator.clipboard.writeText(svg) : Promise.reject();
      return cp.then(function () { say('Đã chép SVG (' + n + ' khung). Mở Figma → dán (Ctrl+V).'); return true; }, function () { dl('canvio-' + r.id + '-figma.svg', svg, 'image/svg+xml'); say('Đã tải SVG (' + n + ' khung). Figma: kéo thả file vào canvas.'); return true; });
    }, function () { say('Không đọc được bố cục mẫu này'); return false; });
  }
  function toBlender() {
    var r = cur = pick(); if (!r || !w.CVWeb3dP302) return Promise.resolve(false);
    say('Đang đọc bố cục để xuất Blender…');
    return plan307(r).then(function (pl) {
      dl('canvio-' + r.id + '-blender.py', w.CVWeb3dP302.blenderPy(pl), 'text/x-python'); say('Đã tải script (' + pl.sections.length + ' mục). Blender: Scripting → Open → Run Script.'); return true;
    }, function () { say('Không đọc được bố cục mẫu này'); return false; });
  }
  function slidesOf(pl, pal) {
    var K = 960 / 1440, CH = 810, out = [];
    pl.sections.forEach(function (s) {
      var H = Math.max(1, s.doc.h), n = Math.min(Math.ceil(H / CH), 4);
      for (var c = 0; c < n; c++) {
        var y0 = c * CH, y1 = y0 + CH, els = [], imgs = [];
        s.doc.layers.forEach(function (L) {
          var top = L.y, bot = L.y + L.h; if (bot <= y0 || top >= y1) return;
          var yy = Math.max(top, y0), hh = Math.min(bot, y1) - yy; if (hh < 2) return;
          var X = Math.round(L.x * K), Y = Math.round((yy - y0) * K), Wd = Math.round(L.w * K), Ht = Math.round(hh * K);
          if (L.type === 'text') { if (top < y0 || bot > y1 + 20) return; els.push({ type: 'text', x: X, y: Y, w: Math.max(Wd, 20), h: Math.max(Ht, 14), text: L.text, fontSize: Math.max(8, Math.min(72, Math.round(L.size * K * 0.75 + 1))), color: L.color, bold: L.weight >= 600, align: L.align, fontFamily: L.font === 'orraSerif' ? 'Georgia' : 'Arial' }); }
          else if (L.type === 'image') { if (L.data) imgs.push({ dataUrl: L.data, x: X, y: Y, w: Math.max(Wd, 24), h: Math.max(Ht, 24) }); }
          else if (L.opacity >= .5) els.push({ type: L.type, x: X, y: Y, w: Math.max(Wd, 1), h: Math.max(Ht, 1), fill: L.bg });
        });
        var bg = (s.row.t && s.row.t.doc && s.row.t.doc.bg) || 'F5F2EC';
        if (!imgs.length && !els.some(function (e) { return e.type === 'text'; })) continue;
        els.unshift({ type: 'rect', x: 0, y: 0, w: 960, h: 540, fill: bg });
        out.push({ title: ' ', background: bg, body: '', elements: els.slice(0, 80), images: imgs.slice(0, 5), notes: s.row.name + (n > 1 ? ' (' + (c + 1) + '/' + n + ')' : '') });
      }
    });
    return out.slice(0, 50);
  }
  function toPptx() {
    var r = cur = pick(); var P = w.CVNativePptxP249; if (!r || !P) return Promise.resolve(false);
    say('Đang đọc bố cục để xuất PowerPoint…');
    return plan307(r).then(function (pl) {
      var sl = slidesOf(pl); return P.exportPptx(sl, { title: r.title, primary: 'C9A46A', secondary: '14110F', fontFamily: 'Arial' }).then(function (res) {
        var a = d.createElement('a'); a.href = w.URL.createObjectURL(res.blob); a.download = 'canvio-' + r.id + '.pptx'; d.body.appendChild(a); a.click(); a.remove(); w.setTimeout(function () { w.URL.revokeObjectURL(a.href); }, 4000);
        say('Đã tải PowerPoint (' + sl.length + ' slide, chữ và hình sửa được).'); return true;
      });
    }).then(function (x) { return x; }, function () { say('Không xuất được PowerPoint cho mẫu này'); return false; });
  }
  function svgImage(pl, k) {
    var svg = w.CVWeb3dP302.figmaSvg(pl), m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), W = Math.round(+m[1]), H = Math.round(+m[2]);
    svg = svg.replace('>', '><defs><style>' + (fonts[fkey] || '') + '</style></defs>');
    return new Promise(function (ok, no) {
      var im = new w.Image(), u = w.URL.createObjectURL(new w.Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
      im.onload = function () { var s = Math.min(k, 16000 / H), c = d.createElement('canvas'); c.width = Math.round(W * s); c.height = Math.round(H * s); var g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); w.URL.revokeObjectURL(u); ok(c); };
      im.onerror = function () { w.URL.revokeObjectURL(u); no(new Error('svg')); }; im.src = u;
    });
  }
  function save(name, blob) { var a = d.createElement('a'); a.href = w.URL.createObjectURL(blob); a.download = name; d.body.appendChild(a); a.click(); a.remove(); w.setTimeout(function () { w.URL.revokeObjectURL(a.href); }, 4000); }
  function toPng() {
    var r = cur = pick(); if (!r || !w.CVWeb3dP302) return Promise.resolve(false); say('Đang vẽ ảnh PNG…');
    return plan307(r).then(function (pl) { return svgImage(pl, .75); }).then(function (c) {
      return new Promise(function (ok) { c.toBlob(function (b) { save('canvio-' + r.id + '.png', b); say('Đã tải ảnh PNG (' + c.width + '×' + c.height + ').'); ok(true); }, 'image/png'); });
    }).then(function (x) { return x; }, function () { say('Không xuất được PNG cho mẫu này'); return false; });
  }
  function b64(s) { var a = atob(s), u = new Uint8Array(a.length), i; for (i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); return u; }
  function pdfOf(pages) {
    var chunks = [], off = 0, xr = [];
    function put(x) { var u = typeof x === 'string' ? new w.TextEncoder().encode(x) : x; chunks.push(u); off += u.length; }
    function obj(n, body, stream) { xr[n] = off; put(n + ' 0 obj\n' + body + (stream ? '\nstream\n' : '\nendobj\n')); if (stream) { put(stream); put('\nendstream\nendobj\n'); } }
    put('%PDF-1.4\n'); var kids = [], n = 3, i;
    for (i = 0; i < pages.length; i++) {
      var p = pages[i], pw = Math.round(p.w * .5), ph = Math.round(p.h * .5), pid = n++, cid = n++, iid = n++, cs = 'q ' + pw + ' 0 0 ' + ph + ' 0 0 cm /Im0 Do Q';
      kids.push(pid + ' 0 R');
      obj(pid, '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + pw + ' ' + ph + '] /Resources << /XObject << /Im0 ' + iid + ' 0 R >> >> /Contents ' + cid + ' 0 R >>');
      obj(cid, '<< /Length ' + cs.length + ' >>', cs);
      obj(iid, '<< /Type /XObject /Subtype /Image /Width ' + p.w + ' /Height ' + p.h + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + p.jpg.length + ' >>', p.jpg);
    }
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>'); obj(2, '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + kids.length + ' >>');
    var xo = off, cnt = n, s = 'xref\n0 ' + cnt + '\n0000000000 65535 f \n', j;
    for (j = 1; j < cnt; j++) s += ('0000000000' + xr[j]).slice(-10) + ' 00000 n \n';
    put(s + 'trailer\n<< /Size ' + cnt + ' /Root 1 0 R >>\nstartxref\n' + xo + '\n%%EOF');
    return new w.Blob(chunks, { type: 'application/pdf' });
  }
  function toPdf() {
    var r = cur = pick(); if (!r || !w.CVWeb3dP302) return Promise.resolve(false); say('Đang tạo PDF…');
    return plan307(r).then(function (pl) { return svgImage(pl, 1); }).then(function (c) {
      var ph = Math.round(c.width * 1.4142), pages = [], y;
      for (y = 0; y < c.height && pages.length < 40; y += ph) {
        var h = Math.min(ph, c.height - y), pc = d.createElement('canvas'); pc.width = c.width; pc.height = h; var g = pc.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, pc.width, h); g.drawImage(c, 0, y, c.width, h, 0, 0, c.width, h);
        pages.push({ w: pc.width, h: h, jpg: b64(pc.toDataURL('image/jpeg', .88).split(',')[1]) });
      }
      save('canvio-' + r.id + '.pdf', pdfOf(pages)); say('Đã tải PDF (' + pages.length + ' trang).'); return true;
    }).then(function (x) { return x; }, function () { say('Không xuất được PDF cho mẫu này'); return false; });
  }
  /* nhớ lựa chọn lần trước (kiểu, bảng màu, phông); ảnh riêng không lưu */
  var SK = 'cv307-state';
  function saveState() { try { w.localStorage.setItem(SK, JSON.stringify({ d: $('dsg').value, p: $('pal').value, f: $('fnt').value, x: $('xpal').value })); } catch (e) {} }
  function loadState() {
    try {
      var s = JSON.parse(w.localStorage.getItem(SK) || 'null'); if (!s) return;
      if (s.d && $('dsg').querySelector('option[value="' + s.d + '"]')) { $('dsg').value = s.d; fillPal(); }
      if (s.p && $('pal').querySelector('option[value="' + s.p + '"]')) $('pal').value = s.p;
      if (s.f) { $('fnt').value = s.f; fkey = $('fnt').value || 'orra'; }
      if (s.x != null) { $('xpal').value = s.x; xkey = $('xpal').value; }
    } catch (e) {}
  }
  function openKit() {
    var b = $('open'); b.disabled = true; say('Đang tải danh sách…');
    return getText(BASE + 'index.json').then(function (t) {
      rows = JSON.parse(t);
      var seen = {}, ds = [];
      rows.forEach(function (r) { if (!seen[r.design]) { seen[r.design] = 1; ds.push(r); } });
      $('dsg').innerHTML = ds.map(function (r) { return '<option value="' + esc(r.design) + '">' + esc(r.label || r.design) + '</option>'; }).join('');
      fillPal(); loadState(); $('ctl').hidden = false; b.hidden = true; say(rows.length + ' mẫu · chọn kiểu và bảng màu rồi bấm Xem trước.');
      return true;
    }, function () { b.disabled = false; say('Không tải được danh sách'); return false; });
  }
  var CSS = '.cv307{margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:12px;min-width:0}.cv307 [hidden]{display:none!important}.cv307-bar{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.cv307-bar .input{flex:1 1 140px;min-width:0}.cv307-frame{width:100%;height:420px;border:1px solid var(--line);border-radius:8px;margin-top:8px;background:var(--surface)}';
  function mount() {
    var host = d.getElementById('cv301-card'); if (!host) return false;
    if (d.getElementById('cv307-card')) return true;
    var st = d.createElement('style'); st.id = 'cv307-css'; st.textContent = CSS; d.head.appendChild(st);
    var c = d.createElement('div'); c.id = 'cv307-card'; c.className = 'cv307';
    c.innerHTML = '<b>Web cuộn 3D · 121 mẫu</b><div class="cv307-bar"><button type="button" class="btn btn-primary sm" id="cv307-open">Mở kho web 3D</button></div>'
      + '<div id="cv307-ctl" hidden><div class="cv307-bar"><select id="cv307-dsg" class="input" aria-label="Kiểu web"></select><select id="cv307-pal" class="input" aria-label="Bảng màu"></select><select id="cv307-xpal" class="input" aria-label="Màu mở rộng"><option value="">Màu theo mẫu</option>' + Object.keys(XPAL).map(function (k) { return '<option value="' + k + '">' + XPAL[k][0] + '</option>'; }).join('') + '</select><select id="cv307-fnt" class="input" aria-label="Cặp phông"><option value="orra">Phông ORRA (Crimson + DM Sans)</option><option value="co-dien">Cổ điển (Cardo + Source Sans)</option><option value="hien-dai">Hiện đại (Lora + Montserrat)</option><option value="sach">Biên tập (Bitter + Fira Sans)</option></select></div><div class="cv307-bar"><button type="button" class="btn btn-primary sm" id="cv307-pv">Xem trước</button><button type="button" class="btn btn-soft sm" id="cv307-rnd">Ngẫu nhiên</button><button type="button" class="btn btn-soft sm" id="cv307-tab">Tab mới</button><select id="cv307-dev" class="input" aria-label="Thiết bị xem trước"><option value="pc">Máy tính</option><option value="tab">Máy tính bảng</option><option value="mb">Điện thoại</option></select><label class="btn btn-soft sm" for="cv307-mine">Ảnh của tôi</label><input type="file" id="cv307-mine" accept="image/*" multiple hidden><button type="button" class="btn btn-soft sm" id="cv307-mine-x">Ảnh gốc</button></div><div class="cv307-bar"><button type="button" class="btn btn-soft sm" id="cv307-dl">Tải .html</button><button type="button" class="btn btn-soft sm" id="cv307-ppt">PowerPoint</button><button type="button" class="btn btn-soft sm" id="cv307-png">PNG</button><button type="button" class="btn btn-soft sm" id="cv307-pdf">PDF</button><button type="button" class="btn btn-soft sm" id="cv307-fig">Figma</button><button type="button" class="btn btn-soft sm" id="cv307-bl">Blender</button></div><iframe id="cv307-frame" class="cv307-frame" title="Xem trước web 3D" sandbox="allow-scripts" hidden></iframe></div>'
      + '<div id="cv307-st" class="tiny" role="status" aria-live="polite"></div>';
    host.appendChild(c);
    $('open').addEventListener('click', openKit); $('dsg').addEventListener('change', fillPal);
    $('pv').addEventListener('click', preview); $('dl').addEventListener('click', download); $('fig').addEventListener('click', toFigma); $('bl').addEventListener('click', toBlender); $('ppt').addEventListener('click', toPptx); $('rnd').addEventListener('click', randomize); $('tab').addEventListener('click', openTab); $('dev').addEventListener('change', setDev); $('png').addEventListener('click', toPng); $('pdf').addEventListener('click', toPdf); $('xpal').addEventListener('change', function () { xkey = this.value; saveState(); say('Đã đổi màu. Bấm Xem trước để thấy.'); }); ['dsg', 'pal', 'fnt'].forEach(function (k) { $(k).addEventListener('change', saveState); }); $('fnt').addEventListener('change', function () { fkey = this.value; cache = {}; say('Đã đổi cặp phông. Bấm Xem trước để thấy.'); }); $('mine').addEventListener('change', function () { setMine(this.files); this.value = ''; }); $('mine-x').addEventListener('click', function () { setMine([]); });
    return true;
  }
  w.CVWeb3dPackP307 = {
    version: '307.1.0', mount: mount, open: openKit, preview: preview, download: download, standalone: standalone, extract: extract, plan: plan307, figma: toFigma, blender: toBlender, pptx: toPptx, random: randomize, setDev: setDev, png: toPng, pdf: toPdf, palettes: XPAL, setMine: setMine, slides: slidesOf, rows: function () { return rows || []; },
    tests: function () {
      var t = []; function ck(n, c) { t.push([n, !!c]); }
      ck('thẻ đã gắn vào Kho mẫu', !!d.getElementById('cv307-card') && d.getElementById('cv301-card').contains(d.getElementById('cv307-card')));
      ck('có mẫu hoặc chưa mở kho', rows === null || rows.length === 121);
      return { passed: t.filter(function (x) { return x[1]; }).length, total: t.length, failed: t.filter(function (x) { return !x[1]; }).map(function (x) { return x[0]; }) };
    }
  };
  function boot() { var n = 0, iv = w.setInterval(function () { if (mount() || ++n > 120) w.clearInterval(iv); }, 500); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);

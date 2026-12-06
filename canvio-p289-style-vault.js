/* CANVIO P289 — Kho mẫu đa phong cách (Poster · Slide · Website 3D cuộn · Video).
 * Không tạo kho/editor mới: một thẻ trong trang Thư viện mẫu (#page-templates), mỗi mẫu đi vào đúng chủ sở hữu hiện có:
 *  Poster → CV.poster.setDoc · Slide → CVPages (nhiều trang của Poster) · Website → CVWeb (GrapesJS của Web Engine)
 *  · Video → CV.engines.video.importFiles + clip chữ. Hình minh họa và icon là SVG vẽ bằng mã (không ảnh ngoài, không mạng).
 * Mỗi "họ phong cách" có bố cục, bảng màu, bộ icon và kiểu hình riêng; dữ liệu sinh theo yêu cầu, không lưu thêm gì. */
(function (w, d) {
  'use strict';
  if (w.CVStyleVaultP289) return;
  var VER = '289.0.0';

  /* ---------- tiện ích ---------- */
  function $(s, r) { return (r || d).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m) { try { if (w.CV && typeof w.CV.toast === 'function') w.CV.toast(m); } catch (e) { /* bỏ qua */ } }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function uri(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
  function rid(p) { return p + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7); }
  function rng(s) { var x = (Math.abs(s | 0) * 7919 + 104729) % 233280 || 1; return function () { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
  function svg(wd, h, inner, keep) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + wd + ' ' + h + '" width="' + wd + '" height="' + h + '" preserveAspectRatio="' + (keep || 'xMidYMid slice') + '">' + inner + '</svg>';
  }

  /* ---------- 6 họ phong cách ---------- */
  var FAM = [
    { id: 'aurora', n: 'Aurora Glass', tag: 'Tối · kính mờ · ánh sáng', fh: 'sans', fb: 'sans', ff: 'Arial',
      c: { bg: '#070b1f', bg2: '#1b1450', ink: '#f4f6ff', mute: '#aab4da', a: '#7c9cff', b: '#c084fc', c: '#34e1c1', on: '#070b1f' } },
    { id: 'swiss', n: 'Swiss Editorial', tag: 'Lưới · đỏ đen · chữ lớn', fh: 'condensed', fb: 'sans', ff: 'Impact',
      c: { bg: '#f5f3ee', bg2: '#ffffff', ink: '#111111', mute: '#5f5f5a', a: '#e8362d', b: '#111111', c: '#ffd23f', on: '#ffffff' } },
    { id: 'brutal', n: 'Neo Brutal', tag: 'Viền đen · bóng cứng · sticker', fh: 'sans', fb: 'mono', ff: 'Arial',
      c: { bg: '#ffe14d', bg2: '#fff6c2', ink: '#111111', mute: '#333333', a: '#ff5ca8', b: '#3b82f6', c: '#22c55e', on: '#111111' } },
    { id: 'botanical', n: 'Botanical Soft', tag: 'Xanh sage · lá · serif', fh: 'serif', fb: 'serif', ff: 'Georgia',
      c: { bg: '#f1efe6', bg2: '#e0e6d3', ink: '#26352a', mute: '#586654', a: '#6f8f5e', b: '#c9a27a', c: '#d98c7a', on: '#ffffff' } },
    { id: 'retro', n: 'Retro Sunset', tag: 'Hoàng hôn · lưới · neon', fh: 'condensed', fb: 'rounded', ff: 'Impact',
      c: { bg: '#1d0b3b', bg2: '#5b1a6e', ink: '#fff2fb', mute: '#ebbde2', a: '#ff4fa3', b: '#ffb347', c: '#4ee1ff', on: '#1d0b3b' } },
    { id: 'blueprint', n: 'Blueprint Tech', tag: 'Bản vẽ · lưới · mono', fh: 'mono', fb: 'mono', ff: 'Courier New',
      c: { bg: '#0b3a8c', bg2: '#0a2a66', ink: '#eaf2ff', mute: '#a6c0ee', a: '#7fd1ff', b: '#ffd166', c: '#ffffff', on: '#0b3a8c' } }
  ];
  function fam(id) { for (var i = 0; i < FAM.length; i++) if (FAM[i].id === id) return FAM[i]; return FAM[0]; }

  /* ---------- icon: 6 glyph, mỗi họ một kiểu khung/nét ---------- */
  var GL = {
    spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18',
    chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
    shield: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z',
    rocket: 'M12 3c3 2 5 5 5 9l-2 3H9l-2-3c0-4 2-7 5-9zM9 15l-3 3M15 15l3 3',
    heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
    globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'
  };
  var GLN = Object.keys(GL);
  function icon(f, g, px, uid) {
    var c = f.c, p = GL[g] || GL.spark, gid = 'ig' + (uid || f.id);
    function gl(col, sw) { return '<g transform="translate(12 12)" fill="none" stroke="' + col + '" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round"><path d="' + p + '"/></g>'; }
    var s;
    if (f.id === 'aurora') s = '<circle cx="24" cy="24" r="22" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.3)"/>' + gl(c.a, 1.7);
    else if (f.id === 'swiss') s = '<rect x="2" y="2" width="44" height="44" fill="' + c.a + '"/>' + gl('#ffffff', 2.2);
    else if (f.id === 'brutal') s = '<rect x="6" y="6" width="40" height="40" rx="8" fill="#111111"/><rect x="2" y="2" width="40" height="40" rx="8" fill="' + c.a + '" stroke="#111111" stroke-width="3"/><g transform="translate(-2 -2)">' + gl('#111111', 2.8) + '</g>';
    else if (f.id === 'botanical') s = '<circle cx="24" cy="24" r="22" fill="none" stroke="' + c.a + '" stroke-width="1.2"/><circle cx="24" cy="24" r="18" fill="' + c.bg2 + '"/>' + gl(c.ink, 1.3);
    else if (f.id === 'retro') s = '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c.a + '"/><stop offset="1" stop-color="' + c.b + '"/></linearGradient></defs><rect x="2" y="2" width="44" height="44" rx="12" fill="url(#' + gid + ')"/>' + gl('#ffffff', 2.2);
    else s = '<path d="M3 11V3h8M37 3h8v8M45 37v8h-8M11 45H3v-8" fill="none" stroke="' + c.c + '" stroke-width="2"/>' + gl(c.a, 1.5);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="' + px + '" height="' + px + '">' + s + '</svg>';
  }

  /* ---------- hình minh họa: mỗi họ một kiểu ---------- */
  function box(x, y, wd, h, fill, sh) { return '<rect x="' + (x + sh) + '" y="' + (y + sh) + '" width="' + wd + '" height="' + h + '" fill="#111111"/><rect x="' + x + '" y="' + y + '" width="' + wd + '" height="' + h + '" fill="' + fill + '" stroke="#111111" stroke-width="5"/>'; }
  function leaf(x, y, len, rot, fill, line) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')"><path d="M0 0C' + (len * .25) + ' ' + (-len * .3) + ' ' + (len * .75) + ' ' + (-len * .3) + ' ' + len + ' 0C' + (len * .75) + ' ' + (len * .3) + ' ' + (len * .25) + ' ' + (len * .3) + ' 0 0Z" fill="' + fill + '"/><path d="M0 0L' + (len * .94) + ' 0" stroke="' + line + '" stroke-width="2" opacity=".45"/></g>';
  }
  var ART = {
    aurora: function (wd, h, s, c) {
      var r = rng(s + 3), m = Math.max(wd, h), o = '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + c.bg + '"/><stop offset="1" stop-color="' + c.bg2 + '"/></linearGradient>';
      [['a1', c.a], ['a2', c.b], ['a3', c.c]].forEach(function (p) { o += '<radialGradient id="' + p[0] + '"><stop offset="0" stop-color="' + p[1] + '" stop-opacity=".8"/><stop offset="1" stop-color="' + p[1] + '" stop-opacity="0"/></radialGradient>'; });
      o += '</defs><rect width="' + wd + '" height="' + h + '" fill="url(#g)"/>';
      o += '<circle cx="' + (wd * (.18 + .14 * r())) + '" cy="' + (h * (.16 + .1 * r())) + '" r="' + (m * .42) + '" fill="url(#a1)"/>';
      o += '<circle cx="' + (wd * (.78 + .1 * r())) + '" cy="' + (h * (.7 + .1 * r())) + '" r="' + (m * .5) + '" fill="url(#a2)"/>';
      o += '<circle cx="' + (wd * (.4 + .2 * r())) + '" cy="' + (h * (.9 + .05 * r())) + '" r="' + (m * .3) + '" fill="url(#a3)" opacity=".7"/>';
      for (var i = 0; i < 46; i++) o += '<circle cx="' + (r() * wd).toFixed(1) + '" cy="' + (r() * h).toFixed(1) + '" r="' + (1 + r() * 1.6).toFixed(2) + '" fill="#fff" opacity="' + (.25 + r() * .6).toFixed(2) + '"/>';
      o += '<ellipse cx="' + (wd * .5) + '" cy="' + (h * .5) + '" rx="' + (wd * .46) + '" ry="' + (h * .2) + '" fill="none" stroke="rgba(255,255,255,.14)" transform="rotate(-18 ' + (wd * .5) + ' ' + (h * .5) + ')"/>';
      o += '<ellipse cx="' + (wd * .5) + '" cy="' + (h * .5) + '" rx="' + (wd * .36) + '" ry="' + (h * .14) + '" fill="none" stroke="rgba(255,255,255,.1)" transform="rotate(-18 ' + (wd * .5) + ' ' + (h * .5) + ')"/>';
      return svg(wd, h, o);
    },
    swiss: function (wd, h, s, c, bare) {
      var m = Math.max(wd, h), o = bare ? '' : '<rect width="' + wd + '" height="' + h + '" fill="' + c.bg + '"/>', i;
      for (i = 1; i < 5; i++) o += '<line x1="' + (wd * i / 5) + '" y1="0" x2="' + (wd * i / 5) + '" y2="' + h + '" stroke="rgba(17,17,17,.1)" stroke-width="2"/>';
      o += '<circle cx="' + (wd * (.7 + (s % 3) * .03)) + '" cy="' + (h * .3) + '" r="' + (m * .26) + '" fill="' + c.a + '"/>';
      if (s === 1) for (i = 0; i < 5; i++) o += '<rect x="' + (wd * .08) + '" y="' + (h * .17 + i * h * .03) + '" width="' + (wd * (.3 - i * .045)) + '" height="' + (h * .014) + '" fill="#111111"/>';
      o += '<rect x="' + (wd * .08) + '" y="' + (h * .08) + '" width="' + (m * .06) + '" height="' + (m * .06) + '" fill="' + c.c + '"/>';
      return svg(wd, h, o);
    },
    brutal: function (wd, h, s, c) {
      var r = rng(s + 11), m = Math.max(wd, h), o = '<rect width="' + wd + '" height="' + h + '" fill="' + c.bg + '"/>', i, j, pts = '';
      o += box(wd * .62, h * .04, wd * .3, h * .16, c.b, 8) + box(wd * .6, h * .84, wd * .34, h * .1, c.c, 8);
      for (i = 0; i < 16; i++) { var a = i * Math.PI / 8, rr = i % 2 ? m * .024 : m * .052; pts += (wd * .935 + Math.cos(a) * rr).toFixed(1) + ',' + (h * .76 + Math.sin(a) * rr).toFixed(1) + ' '; }
      o += '<polygon points="' + pts + '" fill="' + c.a + '" stroke="#111111" stroke-width="5" stroke-linejoin="round"/>';
      for (i = 0; i < 5; i++) for (j = 0; j < 4; j++) o += '<circle cx="' + (wd * .06 + i * m * .02) + '" cy="' + (h * .06 + j * m * .02) + '" r="' + (2 + r() * 2.5).toFixed(1) + '" fill="#111111"/>';
      var z = '';
      for (i = 0; i <= 20; i++) z += (wd * i / 20).toFixed(1) + ',' + (h * (i % 2 ? .985 : .955)).toFixed(1) + ' ';
      o += '<polyline points="' + z + '" fill="none" stroke="#111111" stroke-width="6" stroke-linejoin="round"/>';
      return svg(wd, h, o);
    },
    botanical: function (wd, h, s, c) {
      var r = rng(s + 5), m = Math.max(wd, h), o = '<rect width="' + wd + '" height="' + h + '" fill="' + c.bg + '"/>', i, cols = [c.a, c.b, c.c, c.a];
      o += '<circle cx="' + (wd * .18) + '" cy="' + (h * .82) + '" r="' + (m * .42) + '" fill="' + c.bg2 + '"/>';
      for (i = 0; i < 7; i++) o += leaf(wd * .05, h * .97, m * (.13 + r() * .13), -88 + i * 8 + r() * 6, cols[i % 4], c.bg);
      for (i = 0; i < 5; i++) o += leaf(wd * .97, h * .03, m * (.14 + r() * .14), 100 + i * 18, cols[(i + 1) % 4], c.bg);
      for (i = 0; i < 14; i++) o += '<circle cx="' + (r() * wd).toFixed(1) + '" cy="' + (r() * h).toFixed(1) + '" r="' + (2 + r() * 3).toFixed(1) + '" fill="' + c.b + '" opacity=".5"/>';
      return svg(wd, h, o);
    },
    capsule: function (wd, h, s, c) {
      var r = rng(s + 7), o = '<defs><clipPath id="cp"><rect width="' + wd + '" height="' + h + '" rx="' + (wd / 2) + '"/></clipPath><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c.bg2 + '"/><stop offset="1" stop-color="' + c.b + '" stop-opacity=".55"/></linearGradient></defs>';
      o += '<g clip-path="url(#cp)"><rect width="' + wd + '" height="' + h + '" fill="url(#sk)"/><circle cx="' + (wd * .66) + '" cy="' + (h * .3) + '" r="' + (wd * .15) + '" fill="' + c.c + '" opacity=".85"/>';
      o += '<ellipse cx="' + (wd * .3) + '" cy="' + (h * .98) + '" rx="' + (wd * .8) + '" ry="' + (h * .3) + '" fill="' + c.a + '" opacity=".75"/><ellipse cx="' + (wd * .85) + '" cy="' + h + '" rx="' + (wd * .6) + '" ry="' + (h * .24) + '" fill="' + c.a + '"/>';
      for (var i = 0; i < 6; i++) o += leaf(wd * (.15 + r() * .7), h * .94, h * (.1 + r() * .08), -75 - r() * 30, i % 2 ? c.bg : c.bg2, c.a);
      o += '</g><rect x="1.5" y="1.5" width="' + (wd - 3) + '" height="' + (h - 3) + '" rx="' + (wd / 2) + '" fill="none" stroke="' + c.a + '" stroke-width="3"/>';
      return svg(wd, h, o);
    },
    retro: function (wd, h, s, c) {
      var r = rng(s + 9), m = Math.max(wd, h), hz = h * .7, cx = wd * .5, cy = h * .56, R = m * .2, i, o;
      o = '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c.bg + '"/><stop offset=".6" stop-color="' + c.bg2 + '"/><stop offset="1" stop-color="' + c.a + '"/></linearGradient><linearGradient id="sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c.b + '"/><stop offset="1" stop-color="' + c.a + '"/></linearGradient><mask id="mk"><rect width="' + wd + '" height="' + h + '" fill="#fff"/>';
      for (i = 0; i < 6; i++) o += '<rect x="0" y="' + (cy + R * .08 + i * R * .17) + '" width="' + wd + '" height="' + (2 + i * 3.4) + '" fill="#000"/>';
      o += '</mask></defs><rect width="' + wd + '" height="' + h + '" fill="url(#sky)"/>';
      for (i = 0; i < 40; i++) o += '<circle cx="' + (r() * wd).toFixed(1) + '" cy="' + (r() * hz * .7).toFixed(1) + '" r="' + (1 + r() * 1.5).toFixed(2) + '" fill="#fff" opacity="' + (.3 + r() * .6).toFixed(2) + '"/>';
      o += '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="url(#sun)" mask="url(#mk)"/>';
      o += '<polygon points="0,' + hz + ' ' + (wd * .12) + ',' + (hz - h * .07) + ' ' + (wd * .26) + ',' + hz + ' ' + (wd * .4) + ',' + (hz - h * .05) + ' ' + (wd * .5) + ',' + hz + ' ' + (wd * .66) + ',' + (hz - h * .08) + ' ' + (wd * .82) + ',' + hz + ' ' + (wd * .92) + ',' + (hz - h * .04) + ' ' + wd + ',' + hz + '" fill="#14052b"/>';
      o += '<rect x="0" y="' + hz + '" width="' + wd + '" height="' + (h - hz) + '" fill="#14052b"/>';
      for (i = -12; i <= 12; i++) o += '<line x1="' + cx + '" y1="' + hz + '" x2="' + (cx + i * wd * .12) + '" y2="' + h + '" stroke="' + c.a + '" stroke-width="2" opacity=".7"/>';
      for (i = 1; i < 9; i++) o += '<line x1="0" y1="' + (hz + (h - hz) * Math.pow(i / 9, 2)) + '" x2="' + wd + '" y2="' + (hz + (h - hz) * Math.pow(i / 9, 2)) + '" stroke="' + c.c + '" stroke-width="2" opacity=".55"/>';
      return svg(wd, h, o);
    },
    blueprint: function (wd, h, s, c) {
      var m = Math.max(wd, h), cx = wd * (.68 + (s % 3) * .03), cy = h * .38, k = m * .17, i, o;
      o = '<defs><pattern id="p1" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="rgba(255,255,255,.09)"/></pattern><pattern id="p2" width="200" height="200" patternUnits="userSpaceOnUse"><path d="M200 0H0V200" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="1.5"/></pattern></defs>';
      o += '<rect width="' + wd + '" height="' + h + '" fill="' + c.bg + '"/><rect width="' + wd + '" height="' + h + '" fill="url(#p1)"/><rect width="' + wd + '" height="' + h + '" fill="url(#p2)"/>';
      if (s === 1) {
      var P = [[0, -1], [.866, -.5], [.866, .5], [0, 1], [-.866, .5], [-.866, -.5]].map(function (q) { return (cx + q[0] * k).toFixed(1) + ',' + (cy + q[1] * k).toFixed(1); }).join(' ');
      o += '<polygon points="' + P + '" fill="rgba(127,209,255,.08)" stroke="' + c.ink + '" stroke-width="2.5" stroke-linejoin="round"/>';
      o += '<path d="M' + cx + ' ' + cy + 'L' + cx + ' ' + (cy + k) + 'M' + cx + ' ' + cy + 'L' + (cx - .866 * k) + ' ' + (cy - .5 * k) + 'M' + cx + ' ' + cy + 'L' + (cx + .866 * k) + ' ' + (cy - .5 * k) + '" stroke="' + c.ink + '" stroke-width="2.5" fill="none"/>';
      o += '<path d="M' + (cx - .866 * k) + ' ' + (cy + .5 * k) + 'L' + cx + ' ' + (cy + 2 * k) + 'L' + (cx + .866 * k) + ' ' + (cy + .5 * k) + '" stroke="' + c.a + '" stroke-width="1.6" stroke-dasharray="6 6" fill="none"/>';
      o += '<line x1="' + (cx + 1.25 * k) + '" y1="' + (cy - .5 * k) + '" x2="' + (cx + 1.25 * k) + '" y2="' + (cy + .5 * k) + '" stroke="' + c.b + '" stroke-width="2"/><line x1="' + (cx + 1.18 * k) + '" y1="' + (cy - .5 * k) + '" x2="' + (cx + 1.32 * k) + '" y2="' + (cy - .5 * k) + '" stroke="' + c.b + '" stroke-width="2"/><line x1="' + (cx + 1.18 * k) + '" y1="' + (cy + .5 * k) + '" x2="' + (cx + 1.32 * k) + '" y2="' + (cy + .5 * k) + '" stroke="' + c.b + '" stroke-width="2"/>';
      var qx = wd * .2, qy = h * .26, qr = m * .08;
      o += '<circle cx="' + qx + '" cy="' + qy + '" r="' + qr + '" fill="none" stroke="' + c.a + '" stroke-width="2" stroke-dasharray="10 6"/><line x1="' + (qx - qr * 1.4) + '" y1="' + qy + '" x2="' + (qx + qr * 1.4) + '" y2="' + qy + '" stroke="' + c.a + '"/><line x1="' + qx + '" y1="' + (qy - qr * 1.4) + '" x2="' + qx + '" y2="' + (qy + qr * 1.4) + '" stroke="' + c.a + '"/>';
      }
      for (i = 0; i < 3; i++) o += '<circle cx="' + (wd * .08 + i * 26) + '" cy="' + (h * .94) + '" r="5" fill="none" stroke="' + c.ink + '" stroke-width="1.5"/>';
      return svg(wd, h, o);
    }
  };
  function art(f, wd, h, s, bare) {
    var k = ART[f.id]; return uri(k(wd, h, s || 0, f.c, bare));
  }

  /* ---------- lớp Poster (dùng chính CV.designer.mkLayer) ---------- */
  var BASE = { type: 'rect', text: '', x: 0, y: 0, w: 100, h: 100, size: 14, weight: 700, font: 'sans', color: '#101828', bg: 'transparent', opacity: 1, rotate: 0, align: 'left', spacing: 0, radius: 0, lineHeight: 1.2, src: '', shadow: '', visible: true };
  function mk(o) {
    var f = w.CV && w.CV.designer && w.CV.designer.mkLayer;
    if (typeof f === 'function') { try { return f(o); } catch (e) { /* dùng bản dự phòng */ } }
    return Object.assign({ id: rid('ly') }, BASE, o);
  }
  function rect(x, y, wd, h, bg, o) { return mk(Object.assign({ type: 'rect', x: x, y: y, w: wd, h: h, bg: bg }, o || {})); }
  function txt(t, x, y, wd, size, o) {
    o = o || {};
    var n = o.lines || String(t).split('\n').length, lh = o.lineHeight || 1.2, p = Object.assign({}, o); delete p.lines;
    return mk(Object.assign({ type: 'text', text: t, x: x, y: y, w: wd, h: Math.ceil(size * lh * n) + 4, size: size }, p));
  }
  function badge(t, x, y, wd, h, o) { return mk(Object.assign({ type: 'badge', text: t, x: x, y: y, w: wd, h: h, size: 24, align: 'center' }, o || {})); }
  function img(src, x, y, wd, h, o) { return mk(Object.assign({ type: 'image', src: src, x: x, y: y, w: wd, h: h, altText: '' }, o || {})); }
  function ic(f, g, px) { return uri(icon(f, g, px, 'p' + g)); }
  function doc(name, wd, h, layers, ratio) { return { id: rid('doc'), name: name, w: wd, h: h, ratio: ratio || 'portrait', layers: layers }; }

  /* ---------- 6 poster 1080×1350, mỗi họ một bố cục ---------- */
  var POSTER = {
    aurora: function (f) {
      var c = f.c, L = [img(art(f, 1080, 1350, 1), 0, 0, 1080, 1350)];
      L.push(rect(90, 360, 900, 720, 'rgba(255,255,255,.07)', { radius: 48, border: '1.5px solid rgba(255,255,255,.24)' }));
      L.push(badge('RA MẮT 2026', 130, 420, 250, 54, { bg: 'rgba(124,156,255,.18)', color: c.a, size: 22, spacing: 3, radius: 999, border: '1px solid ' + c.a }));
      L.push(txt('Sản phẩm\ntiếp theo\ncủa bạn', 130, 520, 820, 112, { weight: 800, color: c.ink, lineHeight: 1.02 }));
      L.push(txt('Mô tả giá trị cốt lõi trong hai dòng ngắn.\nBấm vào chữ để chỉnh trực tiếp.', 130, 880, 820, 30, { weight: 500, color: c.mute, lineHeight: 1.4 }));
      ['spark', 'shield', 'rocket'].forEach(function (g, i) { L.push(img(ic(f, g, 176), 130 + i * 112, 975, 88, 88)); });
      L.push(badge('Đăng ký ngay  →', 90, 1150, 380, 84, { gradient: 'linear-gradient(90deg,' + c.a + ',' + c.b + ')', color: c.on, size: 30, weight: 800, radius: 999 }));
      L.push(txt('canvio.studio  ·  12.2026', 90, 1272, 600, 22, { color: c.mute, weight: 600, spacing: 2 }));
      return L;
    },
    swiss: function (f) {
      var c = f.c, L = [rect(0, 0, 1080, 1350, c.bg), img(art(f, 1080, 1350, 1, true), 0, 0, 1080, 1350)];
      L.push(txt('N° 07 — SỰ KIỆN THIẾT KẾ', 90, 64, 700, 22, { weight: 700, spacing: 4, color: c.ink }));
      L.push(txt('2026', 890, 64, 100, 22, { weight: 700, spacing: 4, color: c.ink, align: 'right' }));
      L.push(rect(90, 112, 900, 4, c.ink));
      L.push(txt('THIẾT KẾ\nLÀ CÁCH\nNHÌN', 90, 400, 900, 190, { font: 'condensed', weight: 800, color: c.ink, lineHeight: .92 }));
      L.push(txt('RÕ HƠN.', 90, 924, 900, 190, { font: 'condensed', weight: 800, color: c.a, lineHeight: .92 }));
      L.push(rect(90, 1176, 900, 4, c.ink));
      [['Thời gian', '12.12.2026'], ['Địa điểm', 'Hà Nội'], ['Vé & thông tin', 'canvio.studio']].forEach(function (m, i) {
        L.push(txt(m[0] + '\n' + m[1], 90 + i * 330, 1204, 300, 24, { weight: 700, color: c.ink, lineHeight: 1.3 }));
      });
      return L;
    },
    brutal: function (f) {
      var c = f.c, L = [img(art(f, 1080, 1350, 1), 0, 0, 1080, 1350)];
      ['rocket', 'heart', 'spark'].forEach(function (g, i) { L.push(img(ic(f, g, 168), 90 + i * 104, 80, 84, 84)); });
      L.push(rect(118, 438, 860, 640, '#111111'));
      L.push(rect(90, 410, 860, 640, c.a, { border: '6px solid #111111' }));
      L.push(txt('BÁN\nSIÊU\nSALE', 130, 440, 780, 200, { weight: 900, color: '#111111', lineHeight: .9, rotate: -3 }));
      L.push(mk({ type: 'ellipse', x: 750, y: 300, w: 250, h: 250, bg: c.b, border: '6px solid #111111', rotate: 12 }));
      L.push(txt('GIẢM\n50%', 750, 360, 250, 62, { weight: 900, color: '#ffffff', align: 'center', rotate: 12, lineHeight: 1.05 }));
      L.push(txt('Chỉ trong 48 giờ · Số lượng có hạn', 90, 1100, 900, 34, { font: 'mono', weight: 700, color: '#111111' }));
      L.push(rect(104, 1184, 520, 96, '#111111', { opacity: .35 }));
      L.push(badge('MUA NGAY  ↗', 90, 1170, 520, 96, { bg: '#111111', color: c.bg, size: 34, weight: 900 }));
      return L;
    },
    botanical: function (f) {
      var c = f.c, L = [img(art(f, 1080, 1350, 1), 0, 0, 1080, 1350)];
      L.push(txt('THE SLOW GARDEN CO.', 0, 96, 1080, 22, { align: 'center', spacing: 6, weight: 600, color: c.mute, font: 'serif' }));
      L.push(img(uri(ART.capsule(500, 640, 2, c)), 290, 170, 500, 640));
      L.push(txt('Sống chậm\nmỗi ngày', 0, 860, 1080, 104, { align: 'center', font: 'serif', weight: 600, color: c.ink, lineHeight: 1.05 }));
      L.push(txt('Workshop làm vườn · Chủ nhật hàng tuần', 0, 1100, 1080, 28, { align: 'center', font: 'serif', color: c.mute }));
      L.push(rect(440, 1158, 200, 2, c.a));
      ['heart', 'globe', 'spark'].forEach(function (g, i) { L.push(img(ic(f, g, 144), 396 + i * 108, 1188, 72, 72)); });
      return L;
    },
    retro: function (f) {
      var c = f.c, L = [img(art(f, 1080, 1350, 1), 0, 0, 1080, 1350)];
      L.push(txt('NEON\nDRIVE', 10, 190, 1080, 250, { font: 'condensed', weight: 800, color: c.c, align: 'center', lineHeight: .9 }));
      L.push(txt('NEON\nDRIVE', 0, 180, 1080, 250, { font: 'condensed', weight: 800, color: c.a, align: 'center', lineHeight: .9 }));
      L.push(badge('ĐÊM NHẠC SYNTHWAVE · 12.12', 230, 660, 620, 64, { bg: 'rgba(29,11,59,.88)', color: c.ink, size: 26, spacing: 4, font: 'rounded', radius: 999, border: '2px solid ' + c.a }));
      ['rocket', 'spark', 'globe'].forEach(function (g, i) { L.push(img(ic(f, g, 176), 350 + i * 120, 1000, 88, 88)); });
      L.push(badge('ĐẶT VÉ NGAY', 280, 1170, 520, 92, { gradient: 'linear-gradient(90deg,' + c.a + ',' + c.b + ')', color: c.on, size: 32, weight: 800, radius: 999, font: 'rounded' }));
      return L;
    },
    blueprint: function (f) {
      var c = f.c, L = [img(art(f, 1080, 1350, 1), 0, 0, 1080, 1350)];
      L.push(rect(60, 60, 960, 1230, 'transparent', { border: '3px solid rgba(255,255,255,.85)' }));
      L.push(rect(63, 63, 954, 84, 'rgba(255,255,255,.08)'));
      L.push(txt('BẢN VẼ KỸ THUẬT · REV.A', 90, 90, 600, 24, { font: 'mono', spacing: 3, color: c.ink }));
      L.push(txt('SHEET 01/04', 760, 90, 230, 24, { font: 'mono', spacing: 3, color: c.a, align: 'right' }));
      L.push(txt('KIẾN TRÚC\nHỆ THỐNG', 100, 200, 880, 116, { font: 'mono', weight: 700, color: c.ink, lineHeight: 1.05 }));
      [['Vật liệu', 'Nhôm 6061'], ['Kích thước', '120 × 80 × 40 mm'], ['Dung sai', '± 0.05 mm'], ['Số lượng', '1.000 bộ']].forEach(function (r, i) {
        var y = 830 + i * 64;
        L.push(rect(100, y, 880, 2, 'rgba(255,255,255,.4)'));
        L.push(txt(r[0], 100, y + 14, 380, 26, { font: 'mono', color: c.mute, weight: 500 }));
        L.push(txt(r[1], 480, y + 14, 500, 26, { font: 'mono', color: c.ink, align: 'right', weight: 700 }));
      });
      L.push(mk({ type: 'ellipse', x: 790, y: 1100, w: 190, h: 190, bg: 'transparent', border: '3px solid ' + c.b, rotate: -12 }));
      L.push(txt('ĐÃ\nDUYỆT', 790, 1150, 190, 34, { font: 'mono', weight: 700, color: c.b, align: 'center', rotate: -12, lineHeight: 1.2 }));
      ['chart', 'shield', 'globe'].forEach(function (g, i) { L.push(img(ic(f, g, 160), 100 + i * 100, 1150, 80, 80)); });
      return L;
    }
  };
  function posterDoc(f) { return doc('Poster · ' + f.n, 1080, 1350, POSTER[f.id](f), 'portrait'); }

  /* ---------- slide 1280×720: bìa riêng từng họ, 3 trang trong dùng chung token ---------- */
  var K = {
    aurora: { rad: 28, card: 'rgba(255,255,255,.07)', bd: '1.5px solid rgba(255,255,255,.24)', sh: 0, up: 0, hw: 800 },
    swiss: { rad: 0, card: '#ffffff', bd: '2px solid #111111', sh: 0, up: 1, hw: 800 },
    brutal: { rad: 6, card: '#ffffff', bd: '4px solid #111111', sh: 8, up: 1, hw: 900 },
    botanical: { rad: 36, card: 'rgba(255,255,255,.62)', bd: '1.5px solid #6f8f5e', sh: 0, up: 0, hw: 600 },
    retro: { rad: 20, card: 'rgba(20,5,43,.62)', bd: '2px solid #ff4fa3', sh: 0, up: 1, hw: 800 },
    blueprint: { rad: 0, card: 'rgba(255,255,255,.06)', bd: '2px solid rgba(255,255,255,.7)', sh: 0, up: 1, hw: 700 }
  };
  function UP(f, s) { return K[f.id].up ? String(s).toUpperCase() : s; }
  function pcard(L, f, x, y, wd, h) { var k = K[f.id]; if (k.sh) L.push(rect(x + k.sh, y + k.sh, wd, h, '#111111', { radius: k.rad })); L.push(rect(x, y, wd, h, k.card, { radius: k.rad, border: k.bd })); }
  function cta(f, t, x, y, wd, h) {
    var c = f.c, o = { size: 28, weight: 800, radius: 999 };
    if (f.id === 'aurora') Object.assign(o, { gradient: 'linear-gradient(90deg,' + c.a + ',' + c.b + ')', color: c.on });
    else if (f.id === 'swiss') Object.assign(o, { bg: c.a, color: '#ffffff', radius: 0 });
    else if (f.id === 'brutal') Object.assign(o, { bg: '#111111', color: c.bg, radius: 6, weight: 900 });
    else if (f.id === 'botanical') Object.assign(o, { bg: c.a, color: '#ffffff', font: 'serif', weight: 600 });
    else if (f.id === 'retro') Object.assign(o, { gradient: 'linear-gradient(90deg,' + c.a + ',' + c.b + ')', color: c.on, font: 'rounded' });
    else Object.assign(o, { bg: 'transparent', color: c.a, border: '2px solid ' + c.a, radius: 0, font: 'mono' });
    return badge(t, x, y, wd, h, o);
  }
  var COVER = {
    aurora: function (f, L) {
      var c = f.c;
      L.push(badge('BÁO CÁO QUÝ 4', 100, 150, 230, 48, { bg: 'rgba(124,156,255,.18)', color: c.a, size: 20, spacing: 3, radius: 999, border: '1px solid ' + c.a }));
      L.push(txt('Chiến lược\nsản phẩm 2026', 100, 230, 820, 88, { weight: 800, color: c.ink, lineHeight: 1.04 }));
      L.push(txt('Từ ý tưởng đến thị trường trong ba bước rõ ràng.', 100, 450, 700, 28, { color: c.mute, weight: 500 }));
      ['spark', 'chart', 'globe'].forEach(function (g, i) { L.push(img(ic(f, g, 150), 100 + i * 96, 540, 72, 72)); });
    },
    swiss: function (f, L) {
      var c = f.c;
      L.push(txt('N° 01 — BÁO CÁO QUÝ 4', 80, 56, 600, 20, { weight: 700, spacing: 4, color: c.ink }));
      L.push(rect(80, 96, 1120, 4, c.ink));
      L.push(txt('CHIẾN LƯỢC\nSẢN PHẨM', 80, 250, 1120, 118, { font: 'condensed', weight: 800, color: c.ink, lineHeight: .95 }));
      L.push(rect(80, 560, 180, 12, c.a));
      L.push(txt('Ban Sản phẩm · 2026', 80, 600, 600, 26, { weight: 700, color: c.ink }));
    },
    brutal: function (f, L) {
      var c = f.c;
      L.push(rect(98, 188, 900, 400, '#111111'));
      L.push(rect(80, 170, 900, 400, c.a, { border: '6px solid #111111' }));
      L.push(txt('CHIẾN LƯỢC\nSẢN PHẨM', 120, 210, 820, 112, { weight: 900, color: '#111111', lineHeight: .95, rotate: -2 }));
      L.push(mk({ type: 'ellipse', x: 930, y: 90, w: 220, h: 220, bg: c.b, border: '6px solid #111111', rotate: 12 }));
      L.push(txt('2026', 930, 160, 220, 60, { weight: 900, color: '#ffffff', align: 'center', rotate: 12 }));
      L.push(txt('Ban Sản phẩm · Báo cáo quý 4', 80, 620, 900, 28, { font: 'mono', weight: 700, color: '#111111' }));
    },
    botanical: function (f, L) {
      var c = f.c;
      L.push(img(uri(ART.capsule(380, 600, 4, c)), 800, 60, 380, 600));
      L.push(txt('THE SLOW GARDEN CO.', 100, 110, 600, 20, { spacing: 6, weight: 600, color: c.mute, font: 'serif' }));
      L.push(txt('Chiến lược\nsản phẩm\nnăm 2026', 100, 200, 640, 84, { font: 'serif', weight: 600, color: c.ink, lineHeight: 1.08 }));
      L.push(rect(100, 540, 160, 2, c.a));
      L.push(txt('Ban Sản phẩm · Báo cáo quý 4', 100, 570, 600, 26, { font: 'serif', color: c.mute }));
    },
    retro: function (f, L) {
      var c = f.c;
      L.push(txt('CHIẾN LƯỢC', 8, 88, 1280, 150, { font: 'condensed', weight: 800, color: c.c, align: 'center', lineHeight: .95 }));
      L.push(txt('CHIẾN LƯỢC', 0, 80, 1280, 150, { font: 'condensed', weight: 800, color: c.a, align: 'center', lineHeight: .95 }));
      L.push(badge('SẢN PHẨM 2026 · BAN SẢN PHẨM', 350, 270, 580, 56, { bg: 'rgba(29,11,59,.88)', color: c.ink, size: 22, spacing: 4, font: 'rounded', radius: 999, border: '2px solid ' + c.a }));
    },
    blueprint: function (f, L) {
      var c = f.c;
      L.push(rect(40, 40, 1200, 640, 'transparent', { border: '3px solid rgba(255,255,255,.85)' }));
      L.push(rect(43, 43, 1194, 64, 'rgba(255,255,255,.08)'));
      L.push(txt('BẢN VẼ KỸ THUẬT · REV.A', 70, 62, 600, 20, { font: 'mono', spacing: 3, color: c.ink }));
      L.push(txt('SHEET 01/04', 900, 62, 310, 20, { font: 'mono', spacing: 3, color: c.a, align: 'right' }));
      L.push(txt('CHIẾN LƯỢC\nSẢN PHẨM', 80, 200, 760, 92, { font: 'mono', weight: 700, color: c.ink, lineHeight: 1.05 }));
      L.push(txt('Ban Sản phẩm · 2026', 80, 520, 600, 24, { font: 'mono', color: c.mute }));
    }
  };
  function slideBg(f, seed, wd, h) {
    var L = [];
    if (f.id === 'swiss') L.push(rect(0, 0, wd, h, f.c.bg));
    L.push(img(art(f, wd, h, seed, f.id === 'swiss'), 0, 0, wd, h));
    return L;
  }
  var CARDS = [['rocket', 'Tốc độ', 'Rút ngắn thời gian ra thị trường nhờ quy trình gọn nhẹ.'], ['shield', 'An toàn', 'Dữ liệu được bảo vệ và lưu ngay trên thiết bị của bạn.'], ['chart', 'Hiệu quả', 'Theo dõi chỉ số rõ ràng, ra quyết định nhanh hơn.']];
  function slideCards(f) {
    var c = f.c, k = K[f.id], L = slideBg(f, 2, 1280, 720);
    L.push(txt(UP(f, 'Ba trụ cột chính'), 80, 70, 1120, 56, { font: f.fh, weight: k.hw, color: c.ink }));
    CARDS.forEach(function (r, i) {
      var x = 80 + i * 400, y = 180;
      pcard(L, f, x, y, 360, 400);
      L.push(img(ic(f, r[0], 152), x + 32, y + 32, 76, 76));
      L.push(txt(UP(f, r[1]), x + 32, y + 140, 296, 34, { font: f.fh, weight: k.hw, color: c.ink }));
      L.push(txt(r[2], x + 32, y + 196, 296, 22, { font: f.fb, color: c.mute, lineHeight: 1.45, weight: 500, lines: 4 }));
    });
    return doc('Slide 2 · ' + f.n, 1280, 720, L, 'landscape');
  }
  function slideStat(f) {
    var c = f.c, k = K[f.id], L = slideBg(f, 3, 1280, 720), br = f.id === 'brutal', num = br ? '#111111' : c.a;
    if (br) L.push(txt('87%', 88, 178, 520, 200, { font: f.fh, weight: k.hw, color: c.a, lineHeight: 1 }));
    L.push(txt('87%', 80, 170, 520, 200, { font: f.fh, weight: k.hw, color: num, lineHeight: 1 }));
    L.push(txt('khách hàng hài lòng sau 30 ngày sử dụng', 80, 420, 460, 32, { font: f.fb, color: c.ink, weight: 700, lineHeight: 1.25 }));
    L.push(txt('Số liệu minh họa, thay bằng dữ liệu thật của bạn.', 80, 540, 460, 20, { font: f.fb, color: c.mute, lineHeight: 1.4 }));
    pcard(L, f, 640, 120, 560, 480);
    [.35, .5, .62, .8, 1].forEach(function (v, i) {
      var h = Math.round(v * 320), x = 680 + i * 100;
      L.push(rect(x, 540 - h, 70, h, i % 2 ? c.b : c.a, { radius: f.id === 'botanical' ? 14 : 0, border: br ? '3px solid #111111' : '' }));
      L.push(txt('Q' + (i + 1), x, 552, 70, 20, { font: f.fb, color: c.mute, align: 'center', weight: 600 }));
    });
    return doc('Slide 3 · ' + f.n, 1280, 720, L, 'landscape');
  }
  function slideClose(f) {
    var c = f.c, k = K[f.id], L = slideBg(f, 4, 1280, 720);
    L.push(txt(UP(f, 'Cảm ơn bạn!'), 0, 190, 1280, 120, { font: f.fh, weight: k.hw, color: c.ink, align: 'center', lineHeight: 1.05 }));
    L.push(txt('ten@congty.vn  ·  0900 000 000  ·  congty.vn', 0, 350, 1280, 28, { font: f.fb, color: c.mute, align: 'center', weight: 500 }));
    L.push(cta(f, UP(f, 'Đặt lịch trao đổi'), 470, 450, 340, 76));
    ['heart', 'globe', 'spark'].forEach(function (g, i) { L.push(img(ic(f, g, 120), 556 + i * 72, 580, 56, 56)); });
    return doc('Slide 4 · ' + f.n, 1280, 720, L, 'landscape');
  }
  function deckDocs(f) {
    var L = slideBg(f, 1, 1280, 720);
    COVER[f.id](f, L);
    return [doc('Slide 1 · ' + f.n, 1280, 720, L, 'landscape'), slideCards(f), slideStat(f), slideClose(f)];
  }

  /* ---------- Website 3D cuộn: 5 mẫu, mỗi mẫu một cơ chế 3D riêng, chỉ CSS (scroll/view timeline) ---------- */
  function fi(f, g, px, k) { return icon(f, g, px, 'w' + k); }
  var SITE = {
    aurora: function (f) {
      var h = '<div class="o-root"><header class="o-nav"><b class="o-brand">ORBIT</b><nav class="o-links"><a href="#o-ring">Sản phẩm</a><a href="#o-feat">Tính năng</a><a href="#o-end">Giá</a></nav><a class="o-btn" href="#o-end">Dùng thử</a></header>'
        + '<section class="o-hero"><p class="o-k">RA MẮT 2026</p><h1>Sản phẩm xoay quanh bạn</h1><p class="o-s">Cuộn xuống để xem vòng 3D chuyển động theo từng nhịp cuộn.</p><a class="o-btn o-big" href="#o-ring">Khám phá</a></section>'
        + '<section class="o-stage" id="o-ring"><div class="o-sticky"><div class="o-ring">';
      [['spark', 'Thiết kế', 'Giao diện gọn, dễ dùng.'], ['chart', 'Phân tích', 'Chỉ số rõ ràng theo thời gian thực.'], ['shield', 'Bảo mật', 'Dữ liệu được mã hóa đầu cuối.'], ['rocket', 'Tốc độ', 'Tải nhanh, phản hồi tức thì.'], ['globe', 'Kết nối', 'Làm việc cùng nhau ở mọi nơi.'], ['heart', 'Yêu thích', 'Được cộng đồng tin dùng.']].forEach(function (r, i) {
        h += '<div class="o-card c' + i + '"><i>' + fi(f, r[0], 56, 'o' + i) + '</i><b>' + r[1] + '</b><span>' + r[2] + '</span></div>';
      });
      h += '</div><p class="o-cap">Cuộn để xoay</p></div></section><section class="o-feat" id="o-feat"><h2>Mọi thứ trong một nơi</h2><div class="o-grid">';
      [['rocket', 'Khởi động nhanh', 'Bắt đầu chỉ với vài thao tác, không cần cài đặt.'], ['shield', 'Tin cậy', 'Sao lưu tự động và khôi phục dễ dàng.'], ['chart', 'Tăng trưởng', 'Báo cáo trực quan giúp bạn quyết định đúng.']].forEach(function (r, i) {
        h += '<div class="o-f">' + fi(f, r[0], 56, 'of' + i) + '<b>' + r[1] + '</b><span>' + r[2] + '</span></div>';
      });
      h += '</div></section><section class="o-end" id="o-end"><h2>Sẵn sàng bắt đầu?</h2><a class="o-btn o-big" href="#">Tạo tài khoản miễn phí</a></section><footer class="o-foot">© 2026 Orbit · Bấm vào chữ để chỉnh nội dung</footer></div>';
      var z = [60, 120, 180, 240, 300].map(function (a, i) { return '.c' + (i + 1) + '{transform:rotateY(' + a + 'deg) translateZ(360px)}'; }).join('');
      var css = 'body{margin:0}.o-root{background:#070b1f;color:#f4f6ff;font-family:Inter,"Segoe UI",system-ui,sans-serif;overflow-x:clip}'
        + '.o-nav{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:16px 6%;background:rgba(7,11,31,.78);border-bottom:1px solid rgba(255,255,255,.12)}.o-brand{letter-spacing:.22em}'
        + '.o-links{display:flex;gap:28px}.o-links a{color:#aab4da;text-decoration:none;font-size:14px}'
        + '.o-btn{display:inline-block;padding:10px 20px;border-radius:999px;background:linear-gradient(90deg,#7c9cff,#c084fc);color:#070b1f;font-weight:700;text-decoration:none;font-size:14px}.o-big{padding:16px 32px;font-size:16px}'
        + '.o-hero{min-height:88vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 8%;background:radial-gradient(60% 60% at 50% 30%,rgba(124,156,255,.3),transparent 70%)}'
        + '.o-k{color:#7c9cff;letter-spacing:.3em;font-size:13px}.o-hero h1{font-size:clamp(40px,7vw,92px);line-height:1.02;margin:10px 0 18px;max-width:14ch}.o-s{color:#aab4da;max-width:46ch;font-size:18px;line-height:1.6;margin:0 0 28px}'
        + '.o-stage{height:320vh;position:relative;view-timeline-name:--o-st}.o-sticky{position:sticky;top:0;height:100vh;display:flex;align-items:center;justify-content:center;perspective:1400px;overflow:hidden}'
        + '.o-ring{position:relative;width:240px;height:320px;transform-style:preserve-3d;transform:rotateX(-10deg);animation:o-spin 1s linear both;animation-timeline:--o-st;animation-range:cover 24% cover 76%}'
        + '@keyframes o-spin{from{transform:rotateX(-10deg) rotateY(0deg)}to{transform:rotateX(-10deg) rotateY(-360deg)}}'
        + '.o-card{position:absolute;top:0;left:0;width:100%;height:100%;border-radius:26px;padding:26px;display:flex;flex-direction:column;gap:10px;justify-content:flex-end;background:linear-gradient(160deg,rgba(124,156,255,.3),rgba(192,132,252,.18));border:1px solid rgba(255,255,255,.3);box-sizing:border-box}'
        + '.c0{transform:translateZ(360px)}' + z
        + '.o-card i{display:block;width:56px;height:56px}.o-card b{font-size:20px}.o-card span{font-size:14px;color:#c3cbea;line-height:1.45}'
        + '.o-cap{position:absolute;bottom:6vh;left:0;right:0;text-align:center;color:#aab4da;letter-spacing:.2em;font-size:12px;text-transform:uppercase}'
        + '.o-feat{padding:90px 8%;text-align:center}.o-feat h2{font-size:clamp(28px,4vw,48px);margin:0 0 40px}.o-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:22px}'
        + '.o-f{padding:28px;border-radius:24px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.2);text-align:left;display:flex;flex-direction:column;gap:10px}.o-f span{color:#aab4da;font-size:15px;line-height:1.55}'
        + '.o-end{padding:110px 8%;text-align:center;background:radial-gradient(50% 80% at 50% 100%,rgba(192,132,252,.32),transparent 70%)}.o-end h2{font-size:clamp(30px,5vw,60px);margin:0 0 26px}'
        + '.o-foot{padding:26px;text-align:center;color:#aab4da;font-size:13px;border-top:1px solid rgba(255,255,255,.12)}'
        + '@media (max-width:640px){.o-links{display:none}.o-ring{width:200px;height:280px}.c0{transform:translateZ(280px)}.c1{transform:rotateY(60deg) translateZ(280px)}.c2{transform:rotateY(120deg) translateZ(280px)}.c3{transform:rotateY(180deg) translateZ(280px)}.c4{transform:rotateY(240deg) translateZ(280px)}.c5{transform:rotateY(300deg) translateZ(280px)}}'
        + '@media (prefers-reduced-motion:reduce){.o-ring{animation:none}}';
      return { html: h, css: css, title: 'Orbit · Sản phẩm 3D xoay theo cuộn', desc: 'Vòng thẻ 3D xoay theo nhịp cuộn trang.' };
    },
    retro: function (f) {
      var h = '<div class="t-root"><header class="t-nav"><b>NEON//DRIVE</b><a class="t-btn" href="#t-end">Đặt vé</a></header>'
        + '<section class="t-hero"><h1>NEON DRIVE</h1><p>Hành trình xuyên đêm synthwave · cuộn để lao vào đường hầm</p><a class="t-btn t-big" href="#t-run">Bắt đầu</a></section>'
        + '<section class="t-run" id="t-run"><div class="t-pin"><div class="t-floor"></div>';
      [['01', 'Khởi động', 'Âm bass dày, ánh đèn neon chạy dọc hai bên đường.'], ['02', 'Tăng tốc', 'Nhịp trống dồn dập, sân khấu chuyển cảnh liên tục.'], ['03', 'Vượt giới hạn', 'Ba sân khấu, hai mươi nghệ sĩ, một đêm không ngủ.'], ['04', 'Về đích', 'Bình minh trên bờ hồ cùng set nhạc cuối cùng.']].forEach(function (r, i) {
        h += '<div class="t-ly t' + (i + 1) + '"><span>' + r[0] + '</span><h2>' + r[1] + '</h2><p>' + r[2] + '</p></div>';
      });
      h += '</div></section><section class="t-info"><div class="t-grid">';
      [['spark', 'Line-up', 'Hai mươi nghệ sĩ synthwave và electro.'], ['globe', 'Địa điểm', 'Sân vận động Hà Nội, cổng số 3.'], ['rocket', 'Thời gian', '12.12 · mở cửa từ 18:00.']].forEach(function (r, i) {
        h += '<div class="t-card">' + fi(f, r[0], 56, 't' + i) + '<b>' + r[1] + '</b><span>' + r[2] + '</span></div>';
      });
      h += '</div></section><section class="t-end" id="t-end"><h2>12.12 · HÀ NỘI</h2><a class="t-btn t-big" href="#">Đặt vé ngay</a></section><footer class="t-foot">© 2026 Neon Drive · Bấm vào chữ để chỉnh nội dung</footer></div>';
      var css = 'body{margin:0}.t-root{background:#1d0b3b;color:#fff2fb;font-family:"Trebuchet MS","Segoe UI",system-ui,sans-serif;overflow-x:clip}'
        + '.t-nav{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:14px 6%;background:rgba(29,11,59,.85);border-bottom:2px solid #ff4fa3}.t-nav b{letter-spacing:.16em;color:#4ee1ff}'
        + '.t-btn{display:inline-block;padding:10px 22px;border-radius:999px;background:linear-gradient(90deg,#ff4fa3,#ffb347);color:#1d0b3b;font-weight:800;text-decoration:none;font-size:14px}.t-big{padding:16px 34px;font-size:16px}'
        + '.t-hero{min-height:92vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 6%;background:linear-gradient(180deg,#1d0b3b,#5b1a6e 70%,#8a2a82)}'
        + '.t-hero h1{font-family:Impact,"Arial Narrow",sans-serif;font-size:clamp(64px,15vw,210px);line-height:.9;margin:0;color:#ff4fa3;text-shadow:7px 7px 0 #4ee1ff}.t-hero p{color:#ebbde2;font-size:18px;margin:22px 0 30px}'
        + '.t-run{height:520vh;position:relative;view-timeline-name:--t-run}.t-pin{position:sticky;top:0;height:100vh;overflow:hidden;perspective:700px;background:linear-gradient(#14052b,#2a0a4a)}'
        + '.t-floor{position:absolute;left:-60%;right:-60%;top:52%;height:130%;transform-origin:50% 0;transform:rotateX(74deg);background-image:linear-gradient(rgba(255,79,163,.75) 2px,transparent 2px),linear-gradient(90deg,rgba(78,225,255,.6) 2px,transparent 2px);background-size:70px 70px;animation:t-floor 1s linear both;animation-timeline:--t-run}'
        + '@keyframes t-floor{from{background-position:0 0,0 0}to{background-position:0 1400px,0 0}}'
        + '.t-ly{position:absolute;top:0;left:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 10%;opacity:0;animation:t-fly 1s linear both;animation-timeline:--t-run}'
        + '.t1{animation-range:cover 16% cover 44%}.t2{animation-range:cover 30% cover 58%}.t3{animation-range:cover 44% cover 72%}.t4{animation-range:cover 56% cover 84%}'
        + '@keyframes t-fly{0%{transform:translateZ(-1600px) scale(.7);opacity:0}20%{opacity:1}70%{opacity:1}100%{transform:translateZ(520px) scale(1.25);opacity:0}}'
        + '.t-ly span{font-family:Impact,sans-serif;font-size:clamp(80px,16vw,220px);color:#4ee1ff;line-height:1;text-shadow:5px 5px 0 #ff4fa3}.t-ly h2{font-size:clamp(34px,6vw,76px);margin:0;color:#fff2fb}.t-ly p{color:#ebbde2;font-size:clamp(16px,2vw,22px);max-width:34ch}'
        + '.t-info{padding:90px 8%;background:#14052b}.t-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:22px}.t-card{padding:28px;border-radius:20px;border:2px solid #ff4fa3;background:rgba(255,79,163,.08);display:flex;flex-direction:column;gap:10px}.t-card span{color:#ebbde2;font-size:15px;line-height:1.55}'
        + '.t-end{padding:110px 8%;text-align:center;background:linear-gradient(180deg,#14052b,#5b1a6e)}.t-end h2{font-family:Impact,sans-serif;font-size:clamp(44px,9vw,120px);margin:0 0 28px;color:#ff4fa3;text-shadow:5px 5px 0 #4ee1ff}'
        + '.t-foot{padding:24px;text-align:center;color:#ebbde2;font-size:13px;background:#14052b}'
        + '@media (prefers-reduced-motion:reduce){.t-floor,.t-ly{animation:none}.t-ly{opacity:1;position:static;padding:40px 10%}.t-run{height:auto}.t-pin{position:static;height:auto}.t-floor{display:none}}';
      return { html: h, css: css, title: 'Neon Drive · Đường hầm 3D theo cuộn', desc: 'Lao qua đường hầm neon: các lớp bay từ xa tới gần khi cuộn.' };
    },
    brutal: function (f) {
      var h = '<div class="f-root"><header class="f-nav"><b>FLIPCO</b><a class="f-btn" href="#f-end">MUA NGAY</a></header>'
        + '<section class="f-hero"><div class="f-sticker">-50%</div><h1>LẬT TRANG<br/>SIÊU SALE</h1><p>Mỗi thẻ lật vào từ phía dưới khi bạn cuộn xuống.</p></section><section class="f-deck">';
      [['rocket', '01', 'Giao nhanh', 'Nhận hàng trong 24 giờ tại nội thành.'], ['heart', '02', 'Đổi trả dễ', 'Đổi trả trong 30 ngày, không cần lý do.'], ['shield', '03', 'Bảo hành', 'Bảo hành chính hãng 24 tháng.'], ['chart', '04', 'Giá tốt', 'Cam kết hoàn tiền nếu thấy giá rẻ hơn.'], ['globe', '05', 'Toàn quốc', 'Giao hàng đến 63 tỉnh thành.']].forEach(function (r, i) {
        h += '<div class="f-card"><div class="f-ic">' + fi(f, r[0], 84, 'f' + i) + '</div><div><span>' + r[1] + '</span><h3>' + r[2] + '</h3><p>' + r[3] + '</p></div></div>';
      });
      h += '</section><section class="f-end" id="f-end"><h2>CHỈ 48 GIỜ!</h2><a class="f-btn f-big" href="#">MUA NGAY ↗</a></section><footer class="f-foot">© 2026 FlipCo · Bấm vào chữ để chỉnh nội dung</footer></div>';
      var css = 'body{margin:0}.f-root{background:#ffe14d;color:#111;font-family:"Segoe UI",system-ui,sans-serif;overflow-x:clip}'
        + '.f-nav{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:14px 6%;background:#fff;border-bottom:5px solid #111}.f-nav b{font-size:22px;letter-spacing:.06em}'
        + '.f-btn{display:inline-block;padding:10px 22px;background:#111;color:#ffe14d;font-weight:900;text-decoration:none;font-size:14px;border:3px solid #111;box-shadow:5px 5px 0 #ff5ca8}.f-big{padding:18px 40px;font-size:20px}'
        + '.f-hero{position:relative;min-height:86vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 6%}'
        + '.f-hero h1{font-size:clamp(56px,12vw,170px);line-height:.92;margin:0;font-weight:900;text-shadow:8px 8px 0 #ff5ca8}.f-hero p{font-family:"Courier New",monospace;font-weight:700;font-size:18px;margin:24px 0 0}'
        + '.f-sticker{position:absolute;right:8%;top:14%;width:150px;height:150px;border-radius:50%;background:#3b82f6;color:#fff;border:6px solid #111;display:flex;align-items:center;justify-content:center;font-size:44px;font-weight:900;transform:rotate(12deg);animation:f-spin 6s ease-in-out infinite alternate}'
        + '@keyframes f-spin{from{transform:rotate(-8deg) rotateY(0deg)}to{transform:rotate(14deg) rotateY(180deg)}}'
        + '.f-deck{perspective:900px;padding:50px 6% 90px;display:flex;flex-direction:column;gap:46px}'
        + '.f-card{display:grid;grid-template-columns:96px 1fr;gap:24px;padding:30px;background:#fff;border:5px solid #111;box-shadow:12px 12px 0 #111;transform-origin:50% 100%;animation:f-in 1s linear both;animation-timeline:view();animation-range:entry 0% entry 90%}'
        + '.f-card:nth-child(even){background:#ff5ca8}.f-card:nth-child(3n){background:#3b82f6;color:#fff}'
        + '@keyframes f-in{from{transform:rotateX(75deg) translateY(120px);opacity:0}to{transform:rotateX(0deg) translateY(0);opacity:1}}'
        + '.f-card span{font-family:"Courier New",monospace;font-weight:700}.f-card h3{font-size:clamp(26px,4vw,44px);margin:2px 0 6px;font-weight:900}.f-card p{margin:0;font-size:17px;line-height:1.5}'
        + '.f-end{padding:90px 6%;text-align:center;background:#111;color:#ffe14d}.f-end h2{font-size:clamp(46px,9vw,120px);margin:0 0 28px;font-weight:900}.f-end .f-btn{background:#ffe14d;color:#111;box-shadow:6px 6px 0 #ff5ca8}'
        + '.f-foot{padding:22px;text-align:center;font-size:13px;background:#fff;border-top:5px solid #111}'
        + '@media (max-width:640px){.f-card{grid-template-columns:1fr}.f-sticker{width:104px;height:104px;font-size:30px}}'
        + '@media (prefers-reduced-motion:reduce){.f-card,.f-sticker{animation:none}}';
      return { html: h, css: css, title: 'FlipCo · Thẻ lật 3D theo cuộn', desc: 'Từng thẻ lật từ dưới lên khi vào khung nhìn.' };
    },
    botanical: function (f) {
      var h = '<div class="p-root"><header class="p-nav"><b>The Slow Garden</b><nav class="p-links"><a href="#p-story">Câu chuyện</a><a href="#p-end">Đăng ký</a></nav></header>'
        + '<section class="p-hero"><div class="p-sun"></div><div class="p-hill h1"></div><div class="p-hill h2"></div><div class="p-hill h3"></div><div class="p-title"><h1>Sống chậm<br/>mỗi ngày</h1><p>Workshop làm vườn · Chủ nhật hàng tuần</p></div></section>'
        + '<section class="p-story" id="p-story"><h2>Ba điều bạn sẽ mang về</h2><div class="p-grid">';
      [['heart', 'Bình yên', 'Một buổi sáng chạm tay vào đất, tạm gác điện thoại.'], ['spark', 'Kỹ năng', 'Gieo, tỉa, chăm sóc cây trong nhà và ngoài ban công.'], ['globe', 'Cộng đồng', 'Gặp những người cùng yêu cây xanh trong thành phố.']].forEach(function (r, i) {
        h += '<div class="p-card">' + fi(f, r[0], 64, 'p' + i) + '<h3>' + r[1] + '</h3><p>' + r[2] + '</p></div>';
      });
      h += '</div></section><section class="p-end" id="p-end"><h2>Hẹn gặp bạn Chủ nhật này</h2><a class="p-btn" href="#">Đăng ký chỗ</a></section><footer class="p-foot">© 2026 The Slow Garden Co. · Bấm vào chữ để chỉnh nội dung</footer></div>';
      var css = 'body{margin:0}.p-root{background:#f1efe6;color:#26352a;font-family:"Iowan Old Style",Georgia,serif;overflow-x:clip}'
        + '.p-nav{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:16px 6%;background:rgba(241,239,230,.9);border-bottom:1px solid #cfd6c2}.p-nav b{font-size:20px}.p-links{display:flex;gap:26px}.p-links a{color:#586654;text-decoration:none;font-size:15px}'
        + '.p-hero{position:relative;height:130vh;overflow:hidden;perspective:900px;background:linear-gradient(#e0e6d3,#f1efe6 80%)}'
        + '.p-sun{position:absolute;left:62%;top:12%;width:240px;height:240px;border-radius:50%;background:#d98c7a;opacity:.85;animation:p-sun 1s linear both;animation-timeline:scroll(root);animation-range:0px 130vh}'
        + '@keyframes p-sun{to{transform:translate3d(0,140px,-120px) scale(.8)}}'
        + '.p-hill{position:absolute;left:-10%;width:120%;border-radius:50% 50% 0 0;animation:p-hill 1s linear both;animation-timeline:scroll(root);animation-range:0px 130vh}'
        + '.h1{bottom:-30%;height:70%;background:#b9c9a4;--r:-40px}.h2{bottom:-40%;height:70%;background:#8fa97d;animation-name:p-h2}.h3{bottom:-50%;height:70%;background:#6f8f5e;animation-name:p-h3}'
        + '@keyframes p-hill{to{transform:translate3d(0,-40px,-60px)}}@keyframes p-h2{to{transform:translate3d(0,-120px,20px)}}@keyframes p-h3{to{transform:translate3d(0,-220px,90px) rotateX(-3deg)}}'
        + '.p-title{position:absolute;left:0;right:0;top:26%;text-align:center;animation:p-title 1s linear both;animation-timeline:scroll(root);animation-range:0px 80vh}'
        + '@keyframes p-title{to{transform:translate3d(0,120px,60px);opacity:0}}'
        + '.p-title h1{font-size:clamp(46px,9vw,120px);line-height:1.02;margin:0;font-weight:600}.p-title p{color:#586654;font-size:20px;margin:18px 0 0}'
        + '.p-story{padding:100px 8%;background:#6f8f5e;color:#fff;text-align:center}.p-story h2{font-size:clamp(28px,4vw,52px);margin:0 0 44px;font-weight:600}'
        + '.p-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:26px;perspective:900px}'
        + '.p-card{padding:32px;border-radius:36px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.4);text-align:left;animation:p-rise 1s linear both;animation-timeline:view();animation-range:entry 0% entry 80%}'
        + '@keyframes p-rise{from{transform:rotateX(35deg) translateY(80px);opacity:0}to{transform:rotateX(0deg) translateY(0);opacity:1}}'
        + '.p-card h3{font-size:26px;margin:10px 0 6px;font-weight:600}.p-card p{margin:0;font-size:17px;line-height:1.6}'
        + '.p-end{padding:110px 8%;text-align:center}.p-end h2{font-size:clamp(30px,5vw,60px);margin:0 0 26px;font-weight:600}.p-btn{display:inline-block;padding:16px 34px;border-radius:999px;background:#6f8f5e;color:#fff;text-decoration:none;font-size:17px}'
        + '.p-foot{padding:24px;text-align:center;color:#586654;font-size:13px;border-top:1px solid #cfd6c2}'
        + '@media (max-width:640px){.p-links{display:none}.p-sun{width:150px;height:150px}}'
        + '@media (prefers-reduced-motion:reduce){.p-sun,.p-hill,.p-title,.p-card{animation:none}}';
      return { html: h, css: css, title: 'The Slow Garden · Parallax 3D lớp đồi', desc: 'Các lớp đồi trôi ở tốc độ khác nhau tạo chiều sâu khi cuộn.' };
    },
    blueprint: function (f) {
      var h = '<div class="b-root"><header class="b-nav"><b>SYS//ARCH</b><nav class="b-links"><a href="#b-run">Khối</a><a href="#b-spec">Thông số</a></nav></header>'
        + '<section class="b-hero"><p class="b-k">BẢN VẼ KỸ THUẬT · REV.A</p><h1>KIẾN TRÚC<br/>HỆ THỐNG</h1><p class="b-s">Khối lập phương tách lớp khi bạn cuộn, mỗi mặt là một thành phần.</p></section>'
        + '<section class="b-run" id="b-run"><div class="b-pin"><div class="b-cube"><div class="b-face bf1">API</div><div class="b-face bf2">DATA</div><div class="b-face bf3">AUTH</div><div class="b-face bf4">UI</div><div class="b-face bf5">CORE</div><div class="b-face bf6">LOG</div></div><p class="b-cap">Cuộn để tách lớp</p></div></section>'
        + '<section class="b-spec" id="b-spec"><h2>THÔNG SỐ</h2><div class="b-rows">';
      [['Độ trễ', '< 40 ms'], ['Khả dụng', '99,95 %'], ['Mô-đun', '6 khối'], ['Triển khai', '1 lệnh']].forEach(function (r) { h += '<div class="b-row"><span>' + r[0] + '</span><b>' + r[1] + '</b></div>'; });
      h += '</div><div class="b-ics">';
      [['chart', 'Giám sát'], ['shield', 'Bảo mật'], ['globe', 'Triển khai']].forEach(function (r, i) { h += '<div class="b-ic">' + fi(f, r[0], 56, 'b' + i) + '<span>' + r[1] + '</span></div>'; });
      h += '</div></section><footer class="b-foot">© 2026 SYS//ARCH · Bấm vào chữ để chỉnh nội dung</footer></div>';
      var face = function (n, tr) { return '.bf' + n + '{transform:' + tr + ' translateZ(100px);animation-name:b-f' + n + '}@keyframes b-f' + n + '{from{transform:' + tr + ' translateZ(100px)}to{transform:' + tr + ' translateZ(230px)}}'; };
      var css = 'body{margin:0}.b-root{background:#0b3a8c;color:#eaf2ff;font-family:"Courier New",ui-monospace,monospace;overflow-x:clip;background-image:linear-gradient(rgba(255,255,255,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.07) 1px,transparent 1px);background-size:40px 40px}'
        + '.b-nav{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:14px 6%;background:rgba(10,42,102,.92);border-bottom:2px solid #eaf2ff}.b-nav b{letter-spacing:.14em}.b-links{display:flex;gap:26px}.b-links a{color:#a6c0ee;text-decoration:none;font-size:14px}'
        + '.b-hero{min-height:84vh;display:flex;flex-direction:column;justify-content:center;padding:0 8%}.b-k{color:#7fd1ff;letter-spacing:.24em;font-size:13px}.b-hero h1{font-size:clamp(40px,8vw,110px);line-height:1.04;margin:10px 0 18px}.b-s{color:#a6c0ee;max-width:48ch;font-size:17px;line-height:1.6}'
        + '.b-run{height:400vh;position:relative;view-timeline-name:--b-run}.b-pin{position:sticky;top:0;height:100vh;display:flex;align-items:center;justify-content:center;perspective:1100px;overflow:hidden}'
        + '.b-cube{position:relative;width:200px;height:200px;transform-style:preserve-3d;transform:rotateX(-28deg) rotateY(45deg);animation:b-turn 1s linear both;animation-timeline:--b-run;animation-range:cover 20% cover 80%}'
        + '@keyframes b-turn{from{transform:rotateX(-28deg) rotateY(45deg)}to{transform:rotateX(-28deg) rotateY(405deg)}}'
        + '.b-face{position:absolute;top:0;left:0;width:100%;height:100%;box-sizing:border-box;border:2px solid #eaf2ff;background:rgba(127,209,255,.12);display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;letter-spacing:.1em;animation-duration:1s;animation-timing-function:linear;animation-fill-mode:both;animation-timeline:--b-run;animation-range:cover 22% cover 60%}'
        + face(1, '') + face(2, 'rotateY(90deg)') + face(3, 'rotateY(180deg)') + face(4, 'rotateY(-90deg)') + face(5, 'rotateX(90deg)') + face(6, 'rotateX(-90deg)')
        + '.b-cap{position:absolute;bottom:6vh;left:0;right:0;text-align:center;color:#a6c0ee;letter-spacing:.2em;font-size:12px;text-transform:uppercase}'
        + '.b-spec{padding:90px 8%}.b-spec h2{font-size:clamp(28px,4vw,48px);margin:0 0 30px;letter-spacing:.1em}.b-rows{border-top:2px solid #eaf2ff}.b-row{display:flex;justify-content:space-between;padding:18px 0;border-bottom:1px solid rgba(255,255,255,.4);font-size:18px}.b-row span{color:#a6c0ee}'
        + '.b-ics{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:20px;margin-top:40px}.b-ic{display:flex;align-items:center;gap:16px;padding:18px;border:2px dashed rgba(255,255,255,.6)}'
        + '.b-foot{padding:24px;text-align:center;color:#a6c0ee;font-size:13px;border-top:2px solid #eaf2ff}'
        + '@media (max-width:640px){.b-links{display:none}.b-cube{width:150px;height:150px}}'
        + '@media (prefers-reduced-motion:reduce){.b-cube,.b-face{animation:none}}';
      return { html: h, css: css, title: 'SYS//ARCH · Khối 3D tách lớp theo cuộn', desc: 'Khối lập phương xoay và tách thành sáu mặt khi cuộn.' };
    }
  };
  var SITE_IDS = ['aurora', 'retro', 'brutal', 'botanical', 'blueprint'];
  var SITE_N = { aurora: 'Orbit · vòng thẻ xoay', retro: 'Neon Drive · đường hầm', brutal: 'FlipCo · thẻ lật', botanical: 'Slow Garden · lớp đồi', blueprint: 'SYS//ARCH · khối tách lớp' };

  /* ---------- Video: mỗi họ một kịch bản 3 cảnh (nền SVG chuyển động + icon + chữ) ---------- */
  var VTXT = {
    aurora: [['Ý tưởng mới', 'Một cách khác để sáng tạo'], ['Nhanh hơn', 'Từ ý tưởng đến thiết kế trong vài giây'], ['Bắt đầu ngay', 'canvio.studio']],
    swiss: [['THIẾT KẾ LÀ NHÌN', 'Chương trình thiết kế 2026'], ['03 NGÀY · 20 DIỄN GIẢ', 'Hà Nội · 12.12'], ['ĐĂNG KÝ', 'canvio.studio']],
    brutal: [['SIÊU SALE!', 'Giảm đến 50% trong 48 giờ'], ['CHỌN NGAY', 'Số lượng có hạn'], ['MUA LIỀN TAY', 'canvio.studio']],
    botanical: [['Sống chậm', 'Mỗi ngày một chút xanh'], ['Chạm vào đất', 'Workshop làm vườn cuối tuần'], ['Hẹn gặp bạn', 'Chủ nhật hàng tuần']],
    retro: [['NEON DRIVE', 'Đêm nhạc synthwave'], ['TĂNG TỐC', 'Ba sân khấu · một đêm'], ['12.12 HÀ NỘI', 'Đặt vé ngay']],
    blueprint: [['KIẾN TRÚC HỆ THỐNG', 'Bản vẽ kỹ thuật REV.A'], ['MODULE HÓA', 'Mỗi khối một trách nhiệm'], ['TRIỂN KHAI', 'Tài liệu đầy đủ']]
  };
  var VMOT = [[-26, -14], [24, 12], [-18, 16]];
  function mot(x, y, s, o, r) { return { x: x, y: y, scale: s, opacity: o, rotation: r || 0 }; }
  function overlaySvg(f, g, ox, oy, px, k) {
    var body = icon(f, g, px, 'v' + k).replace('<svg xmlns="http://www.w3.org/2000/svg" ', '<svg x="' + ox + '" y="' + oy + '" ');
    return svg(1280, 720, body, 'xMidYMid meet');
  }
  function videoPlan(f) {
    var T = VTXT[f.id], dk = f.id === 'swiss' || f.id === 'brutal' || f.id === 'botanical', plan = { id: f.id, name: 'Video · ' + f.n, scenes: [], overlays: [], texts: [] };
    var glyphs = [['spark', 880, 190], ['rocket', 140, 210], ['globe', 900, 300]], step = 3.8;
    T.forEach(function (t, i) {
      var s = i * step, mv = VMOT[i];
      plan.scenes.push({ svg: ART[f.id === 'botanical' ? 'botanical' : f.id](1280, 720, i + 1, f.c, false), start: s, dur: 4.4, motion: { from: mot(0, 0, 1, 1), to: mot(mv[0], mv[1], 1.1, 1) } });
      plan.overlays.push({ svg: overlaySvg(f, glyphs[i][0], glyphs[i][1], glyphs[i][2], 260, i), start: s + .2, dur: 4.0, motion: { from: mot(0, 36, .92, 0), to: mot(0, 0, 1, 1) } });
      plan.texts.push({ text: t[0], start: s + .3, dur: 3.4, style: { fontSize: f.id === 'swiss' || f.id === 'retro' ? 96 : 84, fontFamily: f.ff, bold: true, position: 'center', textColor: f.id === 'brutal' ? '#111111' : f.c.ink, bgColor: dk ? '#ffffff' : '#000000', bgOpacity: dk ? 70 : 0, outlineWidth: dk ? 0 : 2, outlineColor: f.c.bg } });
      plan.texts.push({ text: t[1], start: s + .9, dur: 2.8, style: { fontSize: 36, fontFamily: f.ff, bold: false, position: 'bottom', textColor: f.id === 'brutal' ? '#111111' : f.c.ink, bgColor: dk ? '#ffffff' : '#000000', bgOpacity: dk ? 70 : 40, outlineWidth: 0, outlineColor: '#000000' } });
    });
    plan.dur = (T.length - 1) * step + 4.4;
    return plan;
  }

  /* ---------- áp mẫu vào đúng chủ sở hữu ---------- */
  function go(p) { try { if (w.CV && typeof w.CV.go === 'function') w.CV.go(p); } catch (e) { /* bỏ qua */ } }
  function waitFor(test, ms) {
    return new Promise(function (res) {
      var t0 = Date.now();
      (function tick() { var v = null; try { v = test(); } catch (e) { v = null; } if (v) return res(v); if (Date.now() - t0 > ms) return res(null); setTimeout(tick, 80); })();
    });
  }
  var armed = {};
  function arm(key, msg) {
    if (armed[key]) { clearTimeout(armed[key]); delete armed[key]; return true; }
    armed[key] = setTimeout(function () { delete armed[key]; }, 3500);
    toast(msg);
    return false;
  }
  var NOTES = ['Mở bài: nêu chủ đề và mục tiêu.', 'Trình bày ba ý chính, mỗi ý một thẻ.', 'Nhấn vào con số quan trọng nhất.', 'Kết thúc bằng lời kêu gọi hành động.'];
  var cache = {};
  function cached(k, fn) { return cache[k] || (cache[k] = fn()); }
  function posterOf(f) { return cached('p' + f.id, function () { return posterDoc(f); }); }
  function deckOf(f) { return cached('d' + f.id, function () { return deckDocs(f); }); }

  function usePoster(id) {
    var f = fam(id), P = w.CV && w.CV.poster;
    if (!P || typeof P.setDoc !== 'function') { toast('Poster Studio chưa sẵn sàng'); return false; }
    P.setDoc(clone(posterOf(f)));
    go('poster');
    toast('Đã mở poster “' + f.n + '”. Bấm vào chữ hoặc hình để chỉnh.');
    return true;
  }
  function useDeck(id, append) {
    var f = fam(id), Pg = w.CVPages, P = w.CV && w.CV.poster, docs = clone(deckOf(f));
    if (!Pg || !P || typeof P.setDoc !== 'function') { toast('Trình nhiều trang chưa sẵn sàng'); return false; }
    var items = docs.map(function (dc, i) { return { id: rid('pg'), doc: dc, dur: 5, notes: NOTES[i] || '' }; });
    var pages = Pg.pages;
    if (!append) {
      if (pages.length > 1 && !arm('deck' + id, 'Bộ trang hiện tại sẽ được thay. Bấm lần nữa để xác nhận, hoặc chọn “Thêm vào cuối”.')) return false;
      if (Pg.cur !== 0 && pages.length) Pg.go(0);
      P.setDoc(clone(docs[0]));
      pages = Pg.pages;
      pages.splice.apply(pages, [0, pages.length].concat(items));
      Pg.go(0);
    } else {
      var at = pages.length;
      if (at + items.length > 60) { toast('Tối đa 60 trang'); return false; }
      pages.push.apply(pages, items);
      Pg.go(at);
    }
    go('poster');
    toast(append ? 'Đã thêm 4 trang “' + f.n + '” vào cuối.' : 'Đã mở bộ slide “' + f.n + '” (4 trang).');
    return true;
  }
  function useSite(id) {
    var f = fam(id), s = SITE[id] && SITE[id](f);
    if (!s) { toast('Họ này chưa có mẫu website'); return Promise.resolve(false); }
    var cur = w.CVWeb, n = 0;
    try { n = cur && cur.getWrapper ? cur.getWrapper().components().length : 0; } catch (e) { n = 0; }
    if (n && !arm('site' + id, 'Trang hiện có nội dung. Bấm lần nữa để thay bằng mẫu mới (có thể Hoàn tác).')) return Promise.resolve(false);
    go('webEngine');
    return waitFor(function () { return w.CVWeb && typeof w.CVWeb.setComponents === 'function' && w.CVWeb; }, 9000).then(function (ed) {
      if (!ed) { toast('Web Engine chưa sẵn sàng, hãy thử lại sau giây lát'); return false; }
      ed.setComponents(s.html);
      ed.setStyle(s.css);
      try { if (w.CV.engines.web.save) w.CV.engines.web.save(); } catch (e) { /* bỏ qua */ }
      toast('Đã mở mẫu “' + SITE_N[id] + '”. Cuộn trang để xem hiệu ứng 3D.');
      return true;
    });
  }
  function useVideo(id) {
    var f = fam(id), plan = videoPlan(f), V = w.CV && w.CV.engines && w.CV.engines.video;
    if (!V || typeof V.importFiles !== 'function' || typeof V._state !== 'function') { toast('Video Engine chưa sẵn sàng'); return Promise.resolve(false); }
    var st0 = V._state();
    /* Mở trang trước chỉ khi Video Engine chưa khởi tạo; nếu không, mở sau cùng để lần tải lại trang không làm mất clip vừa thêm. */
    if (!(st0 && (st0.db || w.CVMediaOPFSP133))) go('videoEngine');
    return waitFor(function () { var s = V._state(); return s && (s.db || w.CVMediaOPFSP133) ? s : null; }, 1600).then(function () {
      var S = V._state(), base = 0, seen = {}, files = [];
      S.clips.forEach(function (c) { seen[c.id] = 1; base = Math.max(base, (+c.start || 0) + (+c.duration || 0)); });
      plan.scenes.forEach(function (sc, i) { files.push(new File([sc.svg], 'p289-' + f.id + '-canh' + (i + 1) + '.svg', { type: 'image/svg+xml' })); });
      plan.overlays.forEach(function (ov, i) { files.push(new File([ov.svg], 'p289-' + f.id + '-icon' + (i + 1) + '.svg', { type: 'image/svg+xml' })); });
      try { V._pro.pushUndo(); } catch (e) { /* bỏ qua */ }
      return Promise.resolve(V.importFiles({ target: { files: files, value: '' } })).then(function () {
        var S2 = V._state(), got = {}, n = 0;
        S2.clips.forEach(function (c) { if (!seen[c.id] && got[c.name] === undefined) { got[c.name] = c; n++; } });
        var miss = files.filter(function (fl) { return !got[fl.name]; });
        if (miss.length) { toast('Chưa thêm đủ cảnh vào timeline (' + miss.length + ' tệp thiếu). Kiểm tra track đang khóa.'); return false; }
        files.forEach(function (fl, i) {
          var c = got[fl.name], isScene = i < plan.scenes.length, p = isScene ? plan.scenes[i] : plan.overlays[i - plan.scenes.length];
          c.start = base + p.start; c.duration = p.dur; c.track = isScene ? 1 : 4;
          c.motion = { from: clone(p.motion.from), to: clone(p.motion.to), easing: 'ease-in-out' };
          c.name = (isScene ? 'Cảnh ' : 'Icon ') + ((i % plan.scenes.length) + 1) + ' · ' + f.n;
        });
        plan.texts.forEach(function (t) {
          S2.clips.push({ id: rid('vt'), name: t.text.slice(0, 40), type: 'text', text: t.text, start: base + t.start, duration: t.dur, track: 3, captionStyle: clone(t.style) });
        });
        S2.duration = Math.max(S2.duration || 0, Math.ceil(base + plan.dur + 1));
        try { V.commit(); } catch (e) { /* bỏ qua */ }
        go('videoEngine');
        toast('Đã thêm “' + plan.name + '” (' + Math.round(plan.dur) + ' giây, 3 cảnh) vào timeline.');
        return true;
      });
    }).catch(function (e) { toast('Không thêm được mẫu video: ' + String(e && e.message || e).slice(0, 100)); return false; });
  }

  /* ---------- giao diện: một thẻ trong Thư viện mẫu ---------- */
  var FMT = [['poster', 'Poster'], ['slide', 'Slide'], ['web', 'Website 3D'], ['video', 'Video']];
  var state = { fmt: 'poster', fam: 'all' };
  function visibleFams(fmt) { return FAM.filter(function (f) { return fmt !== 'web' || SITE_IDS.indexOf(f.id) >= 0; }); }
  /* Thumbnail riêng: Styler.css của lõi nhét font-family có dấu nháy kép vào style="…" nên mất cỡ chữ.
     Ở đây dùng bảng phông nháy đơn, cùng bố cục thật của lớp (không đổi lõi). */
  var FFAM = {
    cvDisplay: "'CVAnton', Impact, sans-serif", cvText: "'CVMont', 'Segoe UI', sans-serif", cvAccent: "'CVLora', Georgia, serif",
    sans: "'Inter', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
    serif: "'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, 'Times New Roman', serif",
    condensed: "'Arial Narrow', 'Helvetica Neue Condensed', 'Roboto Condensed', Impact, sans-serif",
    mono: "ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace",
    rounded: "'Trebuchet MS', 'Avenir Next', 'Segoe UI', system-ui, Verdana, sans-serif"
  };
  function layerCss(L) {
    var s = ['position:absolute', 'left:' + L.x + 'px', 'top:' + L.y + 'px', 'width:' + L.w + 'px'];
    if (L.h) s.push('height:' + L.h + 'px');
    s.push('opacity:' + (L.opacity == null ? 1 : L.opacity), 'transform:rotate(' + (L.rotate || 0) + 'deg)');
    if (L.gradient) s.push('background:' + L.gradient);
    else if (L.type === 'ellipse' || L.type === 'rect' || L.type === 'badge' || L.type === 'line') s.push('background:' + (L.bg || 'transparent'));
    if (L.border) s.push('border:' + L.border);
    if (L.type === 'ellipse') s.push('border-radius:50%'); else if (L.radius) s.push('border-radius:' + (L.radius === 999 ? '999px' : L.radius + 'px'));
    if (L.type === 'text' || L.type === 'badge') {
      s.push('font-family:' + (FFAM[L.font || 'sans'] || FFAM.sans), 'font-size:' + (L.size || 14) + 'px', 'font-weight:' + (L.weight || 700), 'line-height:' + (L.lineHeight || 1.2),
        'letter-spacing:' + (L.spacing || 0) + 'px', 'color:' + (L.color || '#111'), 'text-align:' + (L.align || 'left'));
      if (L.type === 'badge') s.push('display:grid', 'place-items:center', 'white-space:nowrap'); else s.push('white-space:pre-wrap', 'word-break:break-word');
    }
    return s.join(';');
  }
  function layerHtml(L) {
    var st = esc(layerCss(L));
    if (L.type === 'image' && L.src) return '<div style="' + st + '"><img src="' + esc(L.src) + '" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></div>';
    if (L.type === 'text' || L.type === 'badge') return '<div style="' + st + '">' + esc(L.text || '') + '</div>';
    return '<div style="' + st + '"></div>';
  }
  function docThumb(dc, bw, bh) {
    var z = Math.min(bw / dc.w, bh / dc.h), W = Math.round(dc.w * z), H = Math.round(dc.h * z);
    return '<div style="width:' + bw + 'px;max-width:100%;height:' + bh + 'px;display:grid;place-items:center;overflow:hidden;position:relative;background:var(--surface-3)">'
      + '<div style="width:' + W + 'px;height:' + H + 'px;overflow:hidden;position:relative;background:#fff;box-shadow:0 2px 8px rgba(16,32,60,.12)">'
      + '<div style="position:absolute;left:0;top:0;width:' + dc.w + 'px;height:' + dc.h + 'px;transform:scale(' + z + ');transform-origin:top left">' + dc.layers.map(layerHtml).join('') + '</div></div></div>';
  }
  function thumbOf(fmt, f) {
    if (fmt === 'poster') return docThumb(posterOf(f), 240, 220);
    if (fmt === 'slide') return docThumb(deckOf(f)[0], 240, 150);
    var u = art(f, 720, 450, fmt === 'video' ? 1 : 2, false);
    return '<img alt="" src="' + u + '" style="width:100%;height:100%;object-fit:cover;display:block">';
  }
  function cardHtml(fmt, f) {
    var h = fmt === 'poster' ? 220 : 150, sub = f.tag, name = f.n, btns;
    if (fmt === 'slide') { sub = '4 trang · ' + f.tag; name = 'Bộ slide · ' + f.n; }
    if (fmt === 'web') { name = SITE_N[f.id]; sub = 'Cuộn 3D · ' + f.tag; }
    if (fmt === 'video') { sub = '11 giây · 3 cảnh · ' + f.tag; name = 'Video · ' + f.n; }
    if (fmt === 'poster') name = 'Poster · ' + f.n;
    btns = '<button type="button" class="btn btn-primary sm" data-a="use" data-f="' + f.id + '">' + (fmt === 'web' ? 'Mở trong Web Engine' : fmt === 'video' ? 'Thêm vào timeline' : fmt === 'slide' ? 'Mở bộ slide' : 'Dùng mẫu') + '</button>';
    if (fmt === 'slide') btns += '<button type="button" class="btn btn-soft sm" data-a="add" data-f="' + f.id + '">Thêm vào cuối</button>';
    return '<div class="cv289-c"><div class="cv289-t" style="height:' + h + 'px">' + thumbOf(fmt, f) + (fmt === 'video' ? '<span class="cv289-play" aria-hidden="true">▶</span>' : '') + '</div>'
      + '<div class="cv289-b"><b>' + esc(name) + '</b><small>' + esc(sub) + '</small><div class="cv289-r">' + btns + '</div></div></div>';
  }
  function renderGrid() {
    var g = $('#cv289-grid'); if (!g) return 0;
    var fams = visibleFams(state.fmt);
    if (state.fam !== 'all' && !fams.some(function (f) { return f.id === state.fam; })) state.fam = 'all';
    var list = fams.filter(function (f) { return state.fam === 'all' || f.id === state.fam; });
    g.innerHTML = list.map(function (f) { return cardHtml(state.fmt, f); }).join('');
    var n = $('#cv289-count'); if (n) n.textContent = list.length + ' mẫu';
    var tabs = d.querySelectorAll('#cv289-card [data-fmt]'), i;
    for (i = 0; i < tabs.length; i++) { var on = tabs[i].getAttribute('data-fmt') === state.fmt; tabs[i].setAttribute('aria-selected', String(on)); tabs[i].className = 'btn sm ' + (on ? 'btn-primary' : 'btn-soft'); }
    var chips = d.querySelectorAll('#cv289-card [data-fam]');
    for (i = 0; i < chips.length; i++) {
      var id = chips[i].getAttribute('data-fam');
      chips[i].setAttribute('aria-pressed', String(id === state.fam));
      chips[i].className = 'btn sm ' + (id === state.fam ? 'btn-soft' : 'btn-ghost');
      chips[i].hidden = id !== 'all' && !fams.some(function (f) { return f.id === id; });
    }
    return list.length;
  }
  function onClick(e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-fmt],[data-fam],[data-a]') : null;
    if (!t) return;
    if (t.hasAttribute('data-fmt')) { state.fmt = t.getAttribute('data-fmt'); renderGrid(); return; }
    if (t.hasAttribute('data-fam')) { state.fam = t.getAttribute('data-fam'); renderGrid(); return; }
    var a = t.getAttribute('data-a'), id = t.getAttribute('data-f');
    if (state.fmt === 'poster') usePoster(id);
    else if (state.fmt === 'slide') useDeck(id, a === 'add');
    else if (state.fmt === 'web') useSite(id);
    else useVideo(id);
  }
  function build() {
    var c = d.createElement('div');
    c.className = 'card'; c.id = 'cv289-card'; c.style.marginBottom = '14px';
    var top = '<div class="cardTop"><h3>Kho mẫu đa phong cách</h3><span class="sub" id="cv289-count"></span></div>'
      + '<p class="tiny" style="margin:0 0 10px">Mẫu chưa chỉnh sửa, mỗi mẫu một bố cục, bảng màu, bộ icon và hình minh họa riêng. Bấm để mở vào đúng trình chỉnh sửa.</p>'
      + '<div class="row cv289-bar" role="tablist" aria-label="Loại mẫu">';
    FMT.forEach(function (m) { top += '<button type="button" role="tab" class="btn btn-soft sm" data-fmt="' + m[0] + '" aria-selected="false">' + m[1] + '</button>'; });
    top += '</div><div class="row cv289-bar" role="group" aria-label="Phong cách"><button type="button" class="btn btn-ghost sm" data-fam="all" aria-pressed="true">Tất cả</button>';
    FAM.forEach(function (f) { top += '<button type="button" class="btn btn-ghost sm" data-fam="' + f.id + '" aria-pressed="false">' + esc(f.n) + '</button>'; });
    top += '</div><div class="cv289-g" id="cv289-grid"></div>';
    c.innerHTML = top;
    c.addEventListener('click', onClick);
    return c;
  }
  function mount() {
    var page = d.getElementById('page-templates');
    if (!page) return false;
    if (d.getElementById('cv289-card')) return true;
    var head = page.querySelector('.head'), c = build();
    if (head && head.parentNode) head.parentNode.insertBefore(c, head.nextSibling); else page.insertBefore(c, page.firstChild);
    renderGrid();
    return true;
  }
  function boot() {
    var tries = 0;
    (function loop() { if (mount() || ++tries > 80) return; setTimeout(loop, 250); })();
  }

  /* ---------- kiểm thử nội bộ (thuần, không đụng trạng thái) ---------- */
  function lum(hex) {
    var h = String(hex).replace('#', ''), n = parseInt(h.length === 3 ? h.replace(/(.)/g, '$1$1') : h, 16), a = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
    return .2126 * a[0] + .7152 * a[1] + .0722 * a[2];
  }
  function cr(a, b) { var x = lum(a), y = lum(b), hi = Math.max(x, y), lo = Math.min(x, y); return (hi + .05) / (lo + .05); }
  function svgOk(s) { try { var x = new w.DOMParser().parseFromString(s, 'image/svg+xml'); return !x.getElementsByTagName('parsererror').length && x.documentElement.nodeName === 'svg'; } catch (e) { return false; } }
  function layersOk(dc, min) {
    var ids = {}, ok = true;
    dc.layers.forEach(function (l) {
      if (!l || !l.id || ids[l.id]) ok = false; ids[l.id] = 1;
      if (!isFinite(l.x) || !isFinite(l.y) || !isFinite(l.w)) ok = false;
      if ((l.type === 'text' || l.type === 'badge') && !String(l.text || '').trim()) ok = false;
      if (l.type === 'image' && !/^data:image\/svg\+xml/.test(l.src || '')) ok = false;
    });
    return ok && dc.layers.length >= (min || 8);
  }
  function tests() {
    var r = [], ok = function (n, c) { r.push({ n: n, ok: !!c }); }, i;
    ok('6 họ phong cách', FAM.length === 6);
    ok('thumbnail giữ đủ cỡ chữ của mọi lớp chữ', FAM.every(function (f) { var dc = posterOf(f), h = docThumb(dc, 240, 220), n = dc.layers.filter(function (l) { return l.type === 'text' || l.type === 'badge'; }).length; return (h.match(/font-size:/g) || []).length === n && n > 0; }));
    ok('tương phản chữ chính/chữ phụ ≥ 4,5 trên nền', FAM.every(function (f) { return cr(f.c.ink, f.c.bg) >= 4.5 && cr(f.c.mute, f.c.bg) >= 4.5; }));
    ok('poster: 6 mẫu, lớp hợp lệ', FAM.every(function (f) { var p = posterOf(f); return p.w === 1080 && p.h === 1350 && layersOk(p); }));
    ok('slide: 6 bộ × 4 trang 1280×720', FAM.every(function (f) { var s = deckOf(f); return s.length === 4 && s.every(function (x) { return x.w === 1280 && x.h === 720 && layersOk(x, 4); }); }));
    ok('mỗi poster có bố cục khác nhau', (function () { var seen = {}; FAM.forEach(function (f) { seen[posterOf(f).layers.map(function (l) { return l.type + Math.round(l.x) + ',' + Math.round(l.y); }).join('|')] = 1; }); return Object.keys(seen).length === 6; })());
    ok('SVG hình minh họa hợp lệ', FAM.every(function (f) { return svgOk(ART[f.id](600, 400, 1, f.c)); }) && svgOk(ART.capsule(300, 400, 1, FAM[3].c)));
    ok('SVG icon hợp lệ (6 họ × 6 glyph)', FAM.every(function (f) { return GLN.every(function (g) { return svgOk(icon(f, g, 64, 't')); }); }));
    ok('website: 5 mẫu, có 3D + chuyển động giảm', SITE_IDS.length === 5 && SITE_IDS.every(function (id) {
      var s = SITE[id](fam(id));
      return s.html.indexOf('<script') < 0 && s.html.indexOf('<section') >= 0 && /animation-timeline/.test(s.css) && /preserve-3d|perspective/.test(s.css) && /prefers-reduced-motion/.test(s.css)
        && s.css.split('{').length === s.css.split('}').length;
    }));
    ok('website: thẻ div cân bằng', SITE_IDS.every(function (id) { var h = SITE[id](fam(id)).html; return (h.match(/<div/g) || []).length === (h.match(/<\/div>/g) || []).length; }));
    ok('video: 6 kịch bản × (3 cảnh, 3 icon, 6 chữ)', FAM.every(function (f) {
      var p = videoPlan(f);
      return p.scenes.length === 3 && p.overlays.length === 3 && p.texts.length === 6 && p.scenes.every(function (s) { return svgOk(s.svg); }) && p.overlays.every(function (s) { return svgOk(s.svg); })
        && p.texts.every(function (t) { var z = t.style.fontSize; return z >= 18 && z <= 112 && ['top', 'center', 'bottom'].indexOf(t.style.position) >= 0 && t.dur >= .2 && t.start >= 0; });
    }));
    ok('video: cảnh nối nhau có chồng 0,6 giây', (function () { var p = videoPlan(FAM[0]); return Math.abs((p.scenes[0].start + p.scenes[0].dur) - p.scenes[1].start - .6) < .001; })());
    var failed = r.filter(function (x) { return !x.ok; });
    return { version: VER, total: r.length, passed: r.length - failed.length, failed: failed.map(function (x) { return x.n; }) };
  }

  w.CVStyleVaultP289 = {
    version: VER, families: function () { return FAM.map(function (f) { return f.id; }); },
    counts: function () { return { poster: FAM.length, slide: FAM.length, web: SITE_IDS.length, video: FAM.length }; },
    thumb: docThumb, posterDoc: function (id) { return clone(posterOf(fam(id))); }, deckDocs: function (id) { return clone(deckOf(fam(id))); },
    site: function (id) { return SITE[id] ? SITE[id](fam(id)) : null; }, videoPlan: function (id) { return videoPlan(fam(id)); },
    usePoster: usePoster, useDeck: useDeck, useSite: useSite, useVideo: useVideo,
    mount: mount, render: renderGrid, select: function (fmt, f) { state.fmt = fmt; state.fam = f || 'all'; return renderGrid(); }, tests: tests
  };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})(window, document);

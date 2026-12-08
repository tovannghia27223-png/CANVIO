/* CANVIO P289 — Bộ mẫu thiết kế (Poster · Slide · Website 3D cuộn · Video), 10 mẫu theo hệ thống CANVIO.
 * Dùng đúng công cụ có sẵn, không tạo kho/editor/luồng mới và không có hình vẽ minh họa riêng:
 *  - màu: Brand Kit hiện tại (LS "brand"), P261 presets, P284 palettes → 6 vai trò, tự đảm bảo tương phản chữ ≥ 4,5
 *  - phông: CVAnton / CVMont / CVLora (P249, đã nhúng sẵn) + Inter; icon: P145 + P258; biểu đồ: P260
 *  - ảnh: khung ảnh TRỐNG (ảnh giữ chỗ) → Poster "Thay ảnh" giữ nguyên vị trí/kích thước, Web Engine nhấp đôi ảnh, Video thay clip
 *  - áp mẫu: Poster CV.poster.setDoc · Slide CVPages · Website CVWeb (GrapesJS) · Video CV.engines.video.importFiles
 * Dữ liệu sinh theo yêu cầu, không lưu thêm gì. */
(function (w, d) {
  'use strict';
  if (w.CVStyleVaultP289) return;
  var VER = '289.1.0';

  /* ---------- tiện ích ---------- */
  function $(s, r) { return (r || d).querySelector(s); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function toast(m) { try { if (w.CV && typeof w.CV.toast === 'function') w.CV.toast(m); } catch (e) { /* bỏ qua */ } }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function uri(svg) { return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }
  function rid(p) { return p + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7); }
  function svgDoc(wd, h, inner, keep) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + wd + ' ' + h + '" width="' + wd + '" height="' + h + '" preserveAspectRatio="' + (keep || 'xMidYMid slice') + '">' + inner + '</svg>';
  }

  /* ---------- màu ---------- */
  function h2r(h) { h = String(h || '#000000').replace('#', ''); if (h.length === 3) h = h.replace(/(.)/g, '$1$1'); var n = parseInt(h, 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function r2h(a) { return '#' + a.map(function (v) { return Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'); }).join(''); }
  function mix(a, b, t) { var x = h2r(a), y = h2r(b); return r2h([x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t]); }
  function lum(hex) { var a = h2r(hex).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }
  function cr(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function readable(bg) { return cr('#ffffff', bg) >= cr('#0f172a', bg) ? '#ffffff' : '#0f172a'; }
  function ensure(fg, bg, min) {
    if (cr(fg, bg) >= min) return fg;
    var to = readable(bg), t = .1, c = fg;
    while (t <= 1) { c = mix(fg, to, t); if (cr(c, bg) >= min) return c; t += .1; }
    return to;
  }
  function rgba(hex, a) { var c = h2r(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }

  /* ---------- bảng màu: Brand Kit hiện tại · P261 · P284 → 6 vai trò theo tông ---------- */
  var FALLBACK = { id: 'corporate-blue', name: 'Corporate Blue', group: 'P261', colors: { primary: '#2456A6', secondary: '#162B4D', accent: '#2FA6A0', surface: '#FFFFFF', ink: '#14243A', muted: '#65758B' } };
  function brandNow() {
    try {
      var b = w.LS && w.LS.get ? w.LS.get('brand', {}) : null;
      if (b && /^#[0-9a-f]{6}$/i.test(b.primary || '') && /^#[0-9a-f]{6}$/i.test(b.secondary || '')) {
        return { id: 'brand', name: 'Brand Kit hiện tại', group: 'Brand Kit', colors: { primary: b.primary, secondary: b.secondary, accent: /^#[0-9a-f]{6}$/i.test(b.accent || '') ? b.accent : b.primary, surface: /^#[0-9a-f]{6}$/i.test(b.surface || '') ? b.surface : '#FFFFFF', ink: /^#[0-9a-f]{6}$/i.test(b.text || '') ? b.text : '#14243A', muted: /^#[0-9a-f]{6}$/i.test(b.muted || '') ? b.muted : '#65758B' } };
      }
    } catch (e) { /* dùng bảng màu dự phòng */ }
    return null;
  }
  function paletteList() {
    var out = [], b = brandNow(), i, L;
    if (b) out.push(b);
    try { L = w.CVBrandKitP261 && w.CVBrandKitP261.presets ? w.CVBrandKitP261.presets() : []; for (i = 0; i < L.length; i++) out.push({ id: L[i].id, name: L[i].name, group: 'Brand Kit P261', colors: L[i].colors }); } catch (e) { /* bỏ qua */ }
    try { L = w.CVPaletteStudioP284 && w.CVPaletteStudioP284.list ? w.CVPaletteStudioP284.list() : []; for (i = 0; i < L.length; i++) if (L[i].colors) out.push({ id: L[i].id, name: L[i].name, group: 'Bảng màu P284', colors: L[i].colors }); } catch (e) { /* bỏ qua */ }
    if (!out.length) out.push(FALLBACK);
    return out;
  }
  function palById(id) { var L = paletteList(); for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return L[0]; }
  function roles(k, tone) {
    var P = k.primary, S = k.secondary, A = k.accent, sf = k.surface || '#ffffff', ink = k.ink || '#14243a', r = { P: P, S: S, A: A, surface: sf, ink: ink };
    if (tone === 'dark') {
      r.bg = S; r.tx = readable(S); r.mu = ensure(mix(r.tx, S, .32), S, 4.5); r.ac = cr(A, S) >= 4.5 ? A : ensure(mix(P, r.tx, .12), S, 4.5); r.ac2 = ensure(mix(A, r.tx, .25), S, 3);
      r.panel = mix(S, r.tx, .08); r.panel2 = mix(S, r.tx, .15); r.line = mix(S, r.tx, .22); r.onAc = readable(r.ac); r.deco = mix(S, r.ac, .16);
    } else if (tone === 'brand') {
      r.bg = P; r.tx = readable(P); r.mu = ensure(mix(r.tx, P, .2), P, 4.5); r.ac = r.tx; r.ac2 = r.tx;
      var opp = r.tx === '#ffffff' ? '#000000' : '#ffffff';
      r.panel = mix(P, opp, .12); r.panel2 = mix(P, opp, .2); r.line = mix(P, r.tx, .3); r.onAc = P; r.deco = mix(P, opp, .1);
    } else {
      r.bg = sf; r.tx = ensure(ink, sf, 7); r.mu = ensure(k.muted || '#65758b', sf, 4.5); r.ac = ensure(P, sf, 3); r.ac2 = ensure(A, sf, 3);
      r.panel = mix(P, sf, .91); r.panel2 = mix(P, sf, .82); r.line = mix(r.tx, sf, .86); r.onAc = readable(r.ac); r.deco = mix(P, sf, .86);
    }
    r.onP = readable(P); r.tone = tone; r.k = k;
    return r;
  }

  /* ---------- icon: P145 + P258 (đường dẫn gốc của CANVIO), dự phòng gọn ---------- */
  var ICON_FB = { check: 'M5 12l5 5L20 7', image: 'M4 5h16v14H4z M4 16l5-5 4 4 3-3 4 4 M9 9.5h.01', calendar: 'M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5', people: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M3 20c0-3 2.5-5 6-5s6 2 6 5 M16 11a3 3 0 1 0 0-6 M18 15c2 .6 3 2.200 3 5', chart: 'M4 20V10M10 20V4M16 20v-7M22 20H2', heart: 'M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.500A4 4 0 0 1 19 10c0 5.600-7 10-7 10z', play: 'M7 5l12 7-12 7z' };
  function iconD(id) {
    var i, L;
    try { L = w.CVOriginalIconPackP1456 && w.CVOriginalIconPackP1456.icons; if (L) for (i = 0; i < L.length; i++) if (L[i].id === id) return L[i].d; } catch (e) { /* bỏ qua */ }
    try { L = w.CVBusinessHrIconsP258 && w.CVBusinessHrIconsP258.list(); if (L) for (i = 0; i < L.length; i++) if (L[i].id === id) return L[i].d; } catch (e) { /* bỏ qua */ }
    return ICON_FB[id] || ICON_FB.check;
  }
  /* ô icon vuông bo góc theo ngôn ngữ nav của CANVIO: nền nhạt + nét 1,7 */
  function tile(r, id, px, mode) {
    var bg = mode === 'solid' ? r.ac : (mode === 'ghost' ? 'none' : (r.tone === 'light' ? r.panel2 : r.panel2)), fg = mode === 'solid' ? r.onAc : r.ac;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="' + px + '" height="' + px + '"><rect x="1" y="1" width="46" height="46" rx="14" fill="' + bg + '"/><g transform="translate(12 12)" fill="none" stroke="' + fg + '" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' + iconD(id) + '"/></g></svg>';
  }
  function glyph(r, id, px, color, sw) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' + px + '" height="' + px + '" fill="none" stroke="' + (color || r.ac) + '" stroke-width="' + (sw || 1.7) + '" stroke-linecap="round" stroke-linejoin="round"><path d="' + iconD(id) + '"/></svg>';
  }
  function tileUri(r, id, px, mode) { return uri(tile(r, id, px * 2, mode)); }
  function glyphUri(r, id, px, color, sw) { return uri(glyph(r, id, px * 2, color, sw)); }

  /* ---------- khung ảnh TRỐNG (ảnh giữ chỗ): thay ảnh bằng "Thay ảnh" của Poster / Web Engine ---------- */
  function slotSvg(r, wd, h, shape, rad) {
    var fill = r.tone === 'light' ? r.panel : r.panel, st = r.tone === 'light' ? mix(r.ac, r.bg, .45) : mix(r.tx, r.bg, .45), fg = r.tone === 'light' ? r.mu : r.mu;
    var m = Math.min(wd, h), fs = Math.max(13, Math.min(26, Math.round(m * .055))), ic = Math.max(28, Math.min(72, Math.round(m * .16))), sh;
    var s = 3, x = s / 2, y = s / 2, W = wd - s, H = h - s;
    if (shape === 'circle') sh = '<ellipse cx="' + (wd / 2) + '" cy="' + (h / 2) + '" rx="' + (W / 2) + '" ry="' + (H / 2) + '" fill="' + fill + '" stroke="' + st + '" stroke-width="' + s + '" stroke-dasharray="10 8"/>';
    else if (shape === 'arch') { var q = W / 2; sh = '<path d="M' + x + ' ' + (y + H) + 'V' + (y + q) + 'A' + q + ' ' + q + ' 0 0 1 ' + (x + W) + ' ' + (y + q) + 'V' + (y + H) + 'Z" fill="' + fill + '" stroke="' + st + '" stroke-width="' + s + '" stroke-dasharray="10 8"/>'; }
    else sh = '<rect x="' + x + '" y="' + y + '" width="' + W + '" height="' + H + '" rx="' + (rad == null ? 20 : rad) + '" fill="' + fill + '" stroke="' + st + '" stroke-width="' + s + '" stroke-dasharray="10 8"/>';
    var g = '<g transform="translate(' + (wd / 2 - ic / 2) + ' ' + (h / 2 - ic / 2 - fs * .8) + ') scale(' + (ic / 24) + ')" fill="none" stroke="' + st + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="' + iconD('image') + '"/></g>';
    var t = '<text x="' + (wd / 2) + '" y="' + (h / 2 + ic / 2 + fs * .6) + '" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="' + fs + '" font-weight="600" fill="' + fg + '">Thả ảnh vào đây</text>';
    return svgDoc(wd, h, sh + g + t, 'none');
  }
  function slotUri(r, wd, h, shape, rad) { return uri(slotSvg(r, wd, h, shape, rad)); }

  /* ---------- biểu đồ: P260 (SVG), dự phòng cột đơn giản ---------- */
  function chartSvg(r, title, labels, values, type) {
    try {
      if (w.CVChartLibraryP260 && w.CVChartLibraryP260.render) {
        var out = w.CVChartLibraryP260.render({ labels: labels, series: [{ name: title, values: values }] }, { type: type || 'bar', title: title, colors: [r.ac, r.ac2, mix(r.ac, r.bg, .4)], width: 760, height: 420 });
        var s = typeof out === 'string' ? out : (out && out.svg) || '';
        if (s && /<svg/.test(s)) return s;
      }
    } catch (e) { /* dùng dự phòng */ }
    var mx = Math.max.apply(null, values), bars = '', n = values.length, i;
    for (i = 0; i < n; i++) { var bh = Math.round(values[i] / mx * 300); bars += '<rect x="' + (50 + i * (680 / n)) + '" y="' + (340 - bh) + '" width="' + (680 / n - 24) + '" height="' + bh + '" rx="8" fill="' + (i === n - 1 ? r.ac : r.panel2) + '"/>'; }
    return svgDoc(760, 420, '<rect width="760" height="420" fill="none"/>' + bars, 'xMidYMid meet');
  }
  function chartUri(r, title, labels, values, type) { return uri(chartSvg(r, title, labels, values, type)); }

  /* ---------- lớp Poster (CV.designer.mkLayer) + phông CANVIO ---------- */
  var BASE = { type: 'rect', text: '', x: 0, y: 0, w: 100, h: 100, size: 14, weight: 700, font: 'sans', color: '#101828', bg: 'transparent', opacity: 1, rotate: 0, align: 'left', spacing: 0, radius: 0, lineHeight: 1.2, src: '', shadow: '', visible: true };
  function mk(o) {
    var f = w.CV && w.CV.designer && w.CV.designer.mkLayer;
    if (typeof f === 'function') { try { return f(o); } catch (e) { /* dùng bản dự phòng */ } }
    return Object.assign({ id: rid('ly') }, BASE, o);
  }
  var FD = 'cvDisplay', FT = 'cvText', FA = 'cvAccent', FS = 'sans';
  var RATIO = { cvDisplay: .47, cvText: .6, cvAccent: .52, sans: .56 };
  function fit(t, font, size, maxW, minSize) {
    var lines = String(t).split('\n'), up = String(t) === String(t).toUpperCase(), rt = (RATIO[font] || .56) + (up && font !== FD ? .07 : 0), mx = 0;
    lines.forEach(function (l) { mx = Math.max(mx, l.length); });
    var s = size; while (s > (minSize || 12) && mx * s * rt > maxW) s -= 2;
    return s;
  }
  function rect(x, y, wd, h, bg, o) { return mk(Object.assign({ type: 'rect', x: x, y: y, w: wd, h: h, bg: bg }, o || {})); }
  function ell(x, y, wd, h, bg, o) { return mk(Object.assign({ type: 'ellipse', x: x, y: y, w: wd, h: h, bg: bg }, o || {})); }
  function txt(t, x, y, wd, size, o) {
    o = o || {};
    var n = o.lines || String(t).split('\n').length, lh = o.lineHeight || 1.2, p = Object.assign({}, o); delete p.lines;
    return mk(Object.assign({ type: 'text', text: t, x: x, y: y, w: wd, h: Math.ceil(size * lh * n) + 4, size: size }, p));
  }
  function badge(t, x, y, wd, h, o) { return mk(Object.assign({ type: 'badge', text: t, x: x, y: y, w: wd, h: h, size: 24, align: 'center' }, o || {})); }
  function img(src, x, y, wd, h, o) { return mk(Object.assign({ type: 'image', src: src, x: x, y: y, w: wd, h: h, altText: '' }, o || {})); }
  function doc(name, wd, h, layers, ratio) { return { id: rid('doc'), name: name, w: wd, h: h, ratio: ratio || 'portrait', layers: layers }; }
  function slotL(r, x, y, wd, h, shape, rad) { return img(slotUri(r, Math.round(wd), Math.round(h), shape, rad), x, y, wd, h, { altText: 'Ảnh giữ chỗ: dùng Thay ảnh để gắn ảnh của bạn' }); }
  function tileL(r, id, x, y, px, mode) { return img(tileUri(r, id, px, mode), x, y, px, px); }
  function glyphL(r, id, x, y, px, color, sw) { return img(glyphUri(r, id, px, color, sw), x, y, px, px); }
  function eyebrowL(L, r, t, x, y, o) {
    o = o || {}; var wd = Math.round(t.length * 15.5 + 52);
    L.push(badge(t, x, y, wd, 46, { bg: o.bg || r.panel2, color: o.color || r.ac, size: 20, weight: 800, font: FT, spacing: 2.5, radius: 999 }));
    return wd;
  }
  function ctaL(L, r, t, x, y, wd, h, o) {
    o = o || {}; var bg = o.bg || (r.tone === 'brand' ? r.tx : r.ac), fg = o.fg || (r.tone === 'brand' ? r.P : r.onAc);
    L.push(badge(t, x, y, wd, h, { bg: bg, color: fg, size: o.size || 30, weight: 800, font: FT, radius: o.radius == null ? Math.round(h / 2) : o.radius }));
  }
  function footL(L, r, T, y, wd0) {
    var W0 = wd0 || 1080;
    L.push(rect(80, y - 24, W0 - 160, 2, r.line));
    L.push(txt(T.brand, 80, y, 460, 22, { font: FT, weight: 800, color: r.tx, spacing: 2 }));
    L.push(txt(T.contact, W0 - 80 - 520, y, 520, 22, { font: FT, weight: 500, color: r.mu, align: 'right' }));
  }

  /* ---------- 10 mẫu: nội dung chung cho poster · slide · website · video ---------- */
  var COMMON = { brand: 'TÊN THƯƠNG HIỆU', contact: 'ten@congty.vn  ·  0900 000 000', web: 'congty.vn' };
  function T(o) { return Object.assign({}, COMMON, o); }
  var TPL = [
    T({ id: 'hiring', n: 'Tuyển dụng', kind: 'Employer branding', tone: 'brand', hf: FD, up: true, eyebrow: 'ĐANG TUYỂN DỤNG', head: ['CHÚNG TÔI', 'ĐANG', 'TUYỂN DỤNG'], title: 'Gia nhập đội ngũ của chúng tôi', sub: 'Cơ hội phát triển nghề nghiệp trong môi trường chuyên nghiệp, minh bạch.', cta: 'Ứng tuyển ngay', cover: 'photoR', mech: 'ring', shape: 'arch', contact: 'hr@congty.vn  ·  0900 000 000',
      items: [['briefcase', 'Chuyên viên Nhân sự', 'Toàn thời gian · Hà Nội'], ['id-card', 'Thiết kế đồ họa', 'Toàn thời gian · TP.HCM'], ['calculator', 'Kế toán tổng hợp', 'Toàn thời gian · Hà Nội'], ['megaphone', 'Truyền thông nội bộ', 'Bán thời gian · Từ xa'], ['training', 'Điều phối đào tạo', 'Toàn thời gian · Hà Nội'], ['handshake', 'Chuyên viên tuyển dụng', 'Toàn thời gian · Đà Nẵng']],
      kpis: [['12', 'Vị trí đang mở', 'toàn hệ thống'], ['3', 'Địa điểm làm việc', 'HN · HCM · ĐN'], ['48h', 'Phản hồi hồ sơ', 'cam kết'], ['100%', 'Phúc lợi đầy đủ', 'theo luật & hơn thế']], chartTitle: 'Hồ sơ nhận theo tháng', labels: ['T7', 'T8', 'T9', 'T10', 'T11', 'T12'], values: [38, 52, 61, 74, 90, 118] }),
    T({ id: 'event', n: 'Sự kiện', kind: 'Hội thảo · Workshop', tone: 'light', hf: FT, up: false, eyebrow: 'SỰ KIỆN 2026', head: ['Hội thảo', 'Nhân sự 2026'], title: 'Hội thảo Nhân sự 2026', sub: 'Một ngày chia sẻ xu hướng, công cụ và kinh nghiệm quản trị con người.', cta: 'Đăng ký tham dự', cover: 'band', mech: 'parallax', shape: 'rect', date: ['12', 'THÁNG 12', 'THỨ BẢY'],
      items: [['calendar', 'Thời gian', '12/12/2026 · 08:30 – 17:00'], ['layout', 'Địa điểm', 'Trung tâm Hội nghị · Hà Nội'], ['people', 'Diễn giả', '12 chuyên gia hàng đầu'], ['award', 'Chứng nhận', 'Cấp sau buổi hội thảo'], ['handshake', 'Networking', 'Kết nối 300+ doanh nghiệp'], ['file-text', 'Tài liệu', 'Nhận ngay khi tham dự']],
      kpis: [['300+', 'Người tham dự', 'dự kiến'], ['12', 'Diễn giả', 'trong và ngoài nước'], ['6', 'Phiên thảo luận', 'trong một ngày'], ['1', 'Ngày kết nối', '12/12/2026']], chartTitle: 'Đăng ký theo tuần', labels: ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4', 'Tuần 5'], values: [30, 68, 120, 190, 260] }),
    T({ id: 'promo', n: 'Khuyến mãi', kind: 'Bán hàng · Ưu đãi', tone: 'dark', hf: FD, up: true, eyebrow: 'KHUYẾN MÃI THÁNG 12', head: ['ƯU ĐÃI', 'KHAI TRƯƠNG'], title: 'Ưu đãi khai trương', sub: 'Từ 01 – 15/12 · Áp dụng toàn hệ thống cửa hàng.', cta: 'Mua ngay', cover: 'center', mech: 'tunnel', shape: 'circle', badge: ['GIẢM', '50%'],
      items: [['coins', 'Giá tốt mỗi ngày', 'Ưu đãi lên đến 50%'], ['receipt', 'Hoàn tiền', 'Hoàn 10% cho đơn đầu tiên'], ['megaphone', 'Quà tặng kèm', 'Cho 100 khách đầu tiên'], ['calendar', 'Thời gian', '01 – 15/12/2026'], ['wallet', 'Thanh toán', 'Chuyển khoản · Ví điện tử'], ['heart', 'Hỗ trợ', 'Chăm sóc khách hàng 24/7']],
      kpis: [['50%', 'Mức giảm tối đa', 'sản phẩm chọn lọc'], ['100', 'Quà tặng', 'khách đầu tiên'], ['15', 'Ngày ưu đãi', '01 – 15/12'], ['24/7', 'Hỗ trợ', 'mọi kênh']], chartTitle: 'Đơn hàng theo ngày', labels: ['N1', 'N3', 'N5', 'N7', 'N9', 'N11'], values: [40, 62, 90, 120, 150, 210] }),
    T({ id: 'report', n: 'Báo cáo số liệu', kind: 'Kinh doanh · Tài chính', tone: 'light', hf: FT, up: false, eyebrow: 'BÁO CÁO QUÝ 4 · 2026', head: ['Kết quả', 'kinh doanh'], title: 'Kết quả kinh doanh quý 4', sub: 'Số liệu minh họa: thay bằng dữ liệu thật của bạn.', cta: 'Xem báo cáo đầy đủ', cover: 'text', mech: 'flip', shape: 'rect',
      items: [['chart', 'Doanh thu', 'Tăng đều 3 quý liên tiếp'], ['target', 'Mục tiêu', 'Đạt 112% kế hoạch'], ['people', 'Khách hàng', 'Tăng 18% khách hàng mới'], ['budget', 'Chi phí', 'Giảm 6% chi phí vận hành'], ['growth', 'Lợi nhuận', 'Biên lợi nhuận 21%'], ['strategy', 'Kế hoạch', 'Mở rộng thêm 2 thị trường']],
      kpis: [['+24%', 'Tăng trưởng doanh thu', 'so với quý 3'], ['1,8 tỷ', 'Doanh thu thuần', 'tháng 12'], ['312', 'Khách hàng mới', '+18% so với Q3'], ['96%', 'Mức hài lòng', 'khảo sát 30 ngày']], chartTitle: 'Doanh thu theo tháng (triệu đồng)', labels: ['T7', 'T8', 'T9', 'T10', 'T11', 'T12'], values: [420, 550, 480, 700, 820, 960] }),
    T({ id: 'company', n: 'Giới thiệu công ty', kind: 'Hồ sơ năng lực', tone: 'light', hf: FA, up: false, eyebrow: 'VỀ CHÚNG TÔI', head: ['Câu chuyện', 'của chúng tôi'], title: 'Câu chuyện của chúng tôi', sub: 'Hơn mười năm đồng hành cùng doanh nghiệp bằng giải pháp tận tâm và minh bạch.', cta: 'Tìm hiểu thêm', cover: 'photoL', mech: 'parallax', shape: 'rect', stats: [['2012', 'Năm thành lập'], ['120', 'Nhân sự'], ['200+', 'Đối tác']],
      items: [['target', 'Sứ mệnh', 'Mang giải pháp tốt nhất đến mỗi khách hàng.'], ['heart', 'Giá trị', 'Tận tâm · Minh bạch · Sáng tạo.'], ['people', 'Con người', 'Đội ngũ 120 chuyên gia giàu kinh nghiệm.'], ['award', 'Thành tựu', 'Hơn 10 năm phát triển bền vững.'], ['handshake', 'Đối tác', 'Hợp tác cùng 200+ doanh nghiệp.'], ['shield-check', 'Cam kết', 'Chất lượng được kiểm chứng.']],
      kpis: [['2012', 'Năm thành lập', '12 năm phát triển'], ['120', 'Nhân sự', 'trên cả nước'], ['200+', 'Đối tác', 'doanh nghiệp'], ['98%', 'Khách hàng quay lại', 'mỗi năm']], chartTitle: 'Tăng trưởng nhân sự', labels: ['2019', '2020', '2021', '2022', '2023', '2024'], values: [40, 55, 70, 90, 105, 120] }),
    T({ id: 'training', n: 'Khóa đào tạo', kind: 'Đào tạo · Workshop', tone: 'light', hf: FD, up: true, eyebrow: 'KHÓA ĐÀO TẠO', head: ['KỸ NĂNG', 'QUẢN LÝ', 'NHÂN SỰ'], title: 'Kỹ năng quản lý nhân sự', sub: 'Chương trình thực hành 8 buổi dành cho quản lý cấp trung.', cta: 'Đăng ký khóa học', cover: 'panel', mech: 'flip', shape: 'circle', info: [['Thời lượng', '8 buổi'], ['Hình thức', 'Trực tuyến'], ['Học phí', '3.900.000đ']],
      check: ['Nắm vững quy trình tuyển dụng', 'Xây dựng hệ thống đánh giá KPI', 'Phản hồi & giữ chân nhân tài', 'Thực hành trên tình huống thật'],
      items: [['training', 'Nội dung thực hành', 'Bài tập theo tình huống doanh nghiệp.'], ['people', 'Học theo nhóm', 'Lớp tối đa 25 học viên.'], ['award', 'Chứng nhận', 'Cấp sau khi hoàn thành.'], ['calendar', 'Lịch học', 'Tối thứ 3 và thứ 5 hằng tuần.'], ['video', 'Học linh hoạt', 'Xem lại bài giảng bất cứ lúc nào.'], ['handbook', 'Tài liệu', 'Bộ tài liệu đầy đủ đi kèm.']],
      kpis: [['8', 'Buổi học', 'mỗi buổi 2 giờ'], ['25', 'Học viên mỗi lớp', 'tối đa'], ['92%', 'Hoàn thành khóa', 'khóa trước'], ['4,8/5', 'Đánh giá', 'từ học viên']], chartTitle: 'Học viên theo khóa', labels: ['K1', 'K2', 'K3', 'K4', 'K5'], values: [18, 22, 25, 24, 25] }),
    T({ id: 'product', n: 'Sản phẩm mới', kind: 'Ra mắt sản phẩm', tone: 'dark', hf: FD, up: true, eyebrow: 'RA MẮT 2026', head: ['SẢN PHẨM', 'MỚI RA MẮT'], title: 'Sản phẩm mới ra mắt', sub: 'Nhanh hơn, gọn hơn và dễ dùng hơn cho công việc mỗi ngày.', cta: 'Đặt trước ngay', cover: 'full', mech: 'cube', shape: 'rect', price: 'Từ 1.290.000đ', chips: [['growth', 'Nhanh gọn'], ['shield-check', 'An tâm'], ['heart', 'Dễ dùng']],
      items: [['growth', 'Hiệu năng cao', 'Xử lý nhanh gấp đôi thế hệ trước.'], ['shield-check', 'Bảo mật', 'Dữ liệu được mã hóa đầu cuối.'], ['settings', 'Tùy biến', 'Cấu hình theo nhu cầu của bạn.'], ['heart', 'Dễ sử dụng', 'Làm quen chỉ trong 5 phút.'], ['customer-care', 'Hỗ trợ', 'Phản hồi trong vòng 1 giờ.'], ['award', 'Bảo hành', 'Chính hãng 24 tháng.']],
      kpis: [['2x', 'Nhanh hơn', 'so với thế hệ trước'], ['5 phút', 'Làm quen', 'không cần hướng dẫn'], ['24', 'Tháng bảo hành', 'chính hãng'], ['1 giờ', 'Phản hồi hỗ trợ', 'giờ hành chính']], chartTitle: 'Đặt trước theo tuần', labels: ['T1', 'T2', 'T3', 'T4', 'T5'], values: [120, 240, 410, 620, 900] }),
    T({ id: 'welcome', n: 'Chào mừng nhân viên', kind: 'Onboarding', tone: 'light', hf: FA, up: false, eyebrow: 'CHÀO MỪNG GIA NHẬP', head: ['Chào mừng', 'Nguyễn Văn A'], title: 'Chào mừng bạn gia nhập', sub: 'Chúng tôi rất vui khi có bạn trong đội ngũ. Chúc bạn một khởi đầu thật suôn sẻ.', cta: 'Xem lộ trình hội nhập', cover: 'center', mech: 'ring', shape: 'circle', role: 'Chuyên viên Marketing  ·  Phòng Truyền thông', soft: true,
      items: [['id-card', 'Nhận thẻ & thiết bị', 'Ngày đầu tại Phòng Hành chính.'], ['team-meeting', 'Gặp đội ngũ', 'Giới thiệu cùng đồng nghiệp.'], ['handbook', 'Cẩm nang nhân viên', 'Quy trình, văn hóa và phúc lợi.'], ['training', 'Đào tạo hội nhập', 'Lộ trình 4 tuần cùng người đồng hành.'], ['benefits', 'Phúc lợi', 'Bảo hiểm, nghỉ phép, thưởng.'], ['heart', 'Văn hóa', 'Giá trị cốt lõi của công ty.']],
      kpis: [['4', 'Tuần hội nhập', 'có người đồng hành'], ['1', 'Người đồng hành', 'hỗ trợ trực tiếp'], ['3', 'Buổi đào tạo', 'trong tuần đầu'], ['100%', 'Sẵn sàng', 'thiết bị & tài khoản']], chartTitle: 'Tiến độ hội nhập', labels: ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4'], values: [25, 50, 75, 100] }),
    T({ id: 'quote', n: 'Thông điệp lãnh đạo', kind: 'Trích dẫn · Giá trị', tone: 'dark', hf: FA, up: false, eyebrow: 'THÔNG ĐIỆP LÃNH ĐẠO', head: ['Thông điệp', 'từ lãnh đạo'], title: 'Thông điệp từ lãnh đạo', quote: 'Con người là tài sản quý giá nhất. Khi chúng ta cùng nhau tiến bước, điều khác biệt sẽ được tạo nên.', sub: 'Nguyễn Văn A  ·  Tổng Giám đốc', author: ['Nguyễn Văn A', 'Tổng Giám đốc'], cta: 'Đọc toàn văn', cover: 'quote', mech: 'ring', shape: 'circle',
      items: [['heart', 'Tận tâm', 'Đặt khách hàng ở trung tâm.'], ['shield-check', 'Minh bạch', 'Nói đúng, làm đúng, cam kết rõ.'], ['strategy', 'Sáng tạo', 'Luôn tìm cách làm tốt hơn.'], ['people', 'Đồng đội', 'Cùng nhau đi xa hơn.'], ['award', 'Chuyên nghiệp', 'Chuẩn mực trong từng việc nhỏ.'], ['growth', 'Phát triển', 'Học hỏi và trưởng thành mỗi ngày.']],
      kpis: [['10+', 'Năm đồng hành', 'cùng doanh nghiệp'], ['120', 'Nhân sự', 'chung một giá trị'], ['200+', 'Đối tác', 'tin tưởng'], ['98%', 'Hài lòng', 'khách hàng']], chartTitle: 'Chỉ số gắn kết', labels: ['2021', '2022', '2023', '2024'], values: [72, 80, 88, 94] }),
    T({ id: 'roadmap', n: 'Lộ trình phát triển', kind: 'Kế hoạch · Timeline', tone: 'light', hf: FT, up: false, eyebrow: 'KẾ HOẠCH 2026', head: ['Lộ trình', 'phát triển 2026'], title: 'Lộ trình phát triển 2026', sub: 'Bốn giai đoạn rõ ràng từ khởi động đến đánh giá kết quả.', cta: 'Xem kế hoạch chi tiết', cover: 'steps', mech: 'tunnel', shape: 'rect',
      items: [['strategy', 'Quý 1 · Khởi động', 'Xác định mục tiêu và nguồn lực.'], ['team-meeting', 'Quý 2 · Triển khai', 'Thử nghiệm và đo lường kết quả.'], ['growth', 'Quý 3 · Mở rộng', 'Nhân rộng các hoạt động hiệu quả.'], ['award', 'Quý 4 · Đánh giá', 'Tổng kết và lập kế hoạch kế tiếp.'], ['target', 'Mục tiêu', 'Tăng 30% hiệu quả vận hành.'], ['career-path', 'Phát triển', 'Lộ trình nghề nghiệp cho nhân sự.']],
      kpis: [['4', 'Giai đoạn', 'khởi động → đánh giá'], ['12', 'Mốc quan trọng', 'trong năm'], ['30%', 'Mục tiêu hiệu quả', 'so với 2025'], ['100%', 'Cam kết', 'toàn bộ phòng ban']], chartTitle: 'Tiến độ theo quý', labels: ['Q1', 'Q2', 'Q3', 'Q4'], values: [25, 52, 78, 100] })
  ];
  function tpl(id) { for (var i = 0; i < TPL.length; i++) if (TPL[i].id === id) return TPL[i]; return TPL[0]; }
  function rolesOf(T0, palId) { return roles(palById(palId).colors, T0.tone); }

  /* ---------- Poster 1080×1350: mỗi mẫu một bố cục riêng, khung ảnh trống ---------- */
  var POSTER = {
    hiring: function (T0, r) {
      var L = [rect(0, 0, 1080, 1350, r.bg)];
      L.push(ell(640, -190, 700, 700, r.deco)); L.push(ell(-220, 960, 520, 520, r.deco));
      L.push(slotL(r, 560, 120, 440, 560, 'arch'));
      eyebrowL(L, r, T0.eyebrow, 80, 130, { bg: r.panel2, color: r.tx });
      L.push(txt(T0.head.join('\n'), 80, 220, 470, fit(T0.head.join('\n'), FD, 112, 470), { font: FD, weight: 400, color: r.tx, lineHeight: .98 }));
      T0.items.slice(0, 3).forEach(function (it, i) {
        var y = 740 + i * 124;
        L.push(rect(80, y, 920, 104, r.panel, { radius: 20 }));
        L.push(tileL(r, it[0], 104, y + 20, 64, 'solid'));
        L.push(txt(it[1], 190, y + 18, 780, 32, { font: FT, weight: 800, color: r.tx }));
        L.push(txt(it[2], 190, y + 60, 780, 24, { font: FT, weight: 500, color: r.mu }));
      });
      ctaL(L, r, T0.cta + '  →', 80, 1150, 420, 88, { size: 30 });
      L.push(txt(T0.contact.replace('  ·  ', '\n'), 540, 1160, 460, 26, { font: FT, weight: 500, color: r.tx, lineHeight: 1.4, align: 'right' }));
      return L;
    },
    event: function (T0, r) {
      var L = [rect(0, 0, 1080, 1350, r.bg)];
      L.push(slotL(r, 0, 0, 1080, 560, 'rect', 0));
      L.push(rect(80, 470, 300, 300, r.ac, { radius: 24 }));
      L.push(txt(T0.date[0], 80, 490, 300, 150, { font: FD, weight: 400, color: r.onAc, align: 'center', lineHeight: 1.05 }));
      L.push(txt(T0.date[1], 80, 660, 300, 26, { font: FT, weight: 800, color: r.onAc, align: 'center', spacing: 2 }));
      L.push(txt(T0.date[2], 80, 700, 300, 22, { font: FT, weight: 500, color: r.onAc, align: 'center', spacing: 2, opacity: .9 }));
      eyebrowL(L, r, T0.eyebrow, 430, 600, {});
      L.push(txt(T0.head.join('\n'), 430, 660, 570, 68, { font: FT, weight: 800, color: r.tx, lineHeight: 1.08 }));
      L.push(txt(T0.sub, 80, 820, 920, 28, { font: FT, weight: 500, color: r.mu, lineHeight: 1.45 }));
      T0.items.slice(0, 3).forEach(function (it, i) {
        var y = 920 + i * 84;
        L.push(tileL(r, it[0], 80, y, 60, 'soft'));
        L.push(txt(it[1], 164, y + 4, 200, 24, { font: FT, weight: 500, color: r.mu }));
        L.push(txt(it[2], 164, y + 30, 840, 28, { font: FT, weight: 800, color: r.tx }));
      });
      ctaL(L, r, T0.cta + '  →', 80, 1190, 920, 92, { radius: 24, size: 32 });
      return L;
    },
    promo: function (T0, r) {
      var L = [rect(0, 0, 1080, 1350, r.bg)];
      L.push(ell(120, 190, 840, 840, r.deco));
      L.push(slotL(r, 190, 250, 700, 700, 'circle'));
      eyebrowL(L, r, T0.eyebrow, 380, 110, {});
      L.push(ell(740, 200, 250, 250, r.ac, { rotate: -8 }));
      L.push(txt(T0.badge.join('\n'), 740, 258, 250, 62, { font: FD, weight: 400, color: r.onAc, align: 'center', rotate: -8, lineHeight: 1.05 }));
      var s = fit(T0.head.join('  '), FD, 112, 920);
      L.push(txt(T0.head.join('  '), 80, 990, 920, s, { font: FD, weight: 400, color: r.tx, align: 'center', lineHeight: 1.05 }));
      L.push(txt(T0.sub, 80, 1110, 920, 28, { font: FT, weight: 500, color: r.mu, align: 'center' }));
      ctaL(L, r, T0.cta + '  →', 290, 1180, 500, 92, {});
      return L;
    },
    report: function (T0, r) {
      var L = [rect(0, 0, 1080, 1350, r.bg)];
      eyebrowL(L, r, T0.eyebrow, 80, 80, {});
      L.push(txt(T0.head.join('\n'), 80, 150, 920, 76, { font: FT, weight: 800, color: r.tx, lineHeight: 1.08 }));
      L.push(txt(T0.sub, 80, 330, 920, 26, { font: FT, weight: 500, color: r.mu }));
      T0.kpis.forEach(function (k, i) {
        var x = 80 + (i % 2) * 470, y = 400 + Math.floor(i / 2) * 220;
        L.push(rect(x, y, 450, 200, r.panel, { radius: 24 }));
        L.push(txt(k[0], x + 32, y + 22, 390, 92, { font: FD, weight: 400, color: r.ac, lineHeight: 1.05 }));
        L.push(txt(k[1], x + 32, y + 126, 390, 26, { font: FT, weight: 800, color: r.tx }));
        L.push(txt(k[2], x + 32, y + 158, 390, 22, { font: FT, weight: 500, color: r.mu }));
      });
      L.push(rect(80, 860, 920, 380, r.panel, { radius: 24 }));
      L.push(img(chartUri(roles(r.k, 'light'), T0.chartTitle, T0.labels, T0.values, 'bar'), 100, 870, 880, 360, { altText: 'Biểu đồ P260: thay bằng biểu đồ của bạn' }));
      footL(L, r, T0, 1290);
      return L;
    },
    company: function (T0, r) {
      var L = [rect(0, 0, 1080, 1350, r.bg)];
      eyebrowL(L, r, T0.eyebrow, 80, 80, {});
      L.push(txt('01', 880, 84, 120, 28, { font: FD, weight: 400, color: r.mu, align: 'right', spacing: 2 }));
      L.push(txt(T0.head.join('\n'), 80, 150, 920, 108, { font: FA, weight: 600, color: r.tx, lineHeight: 1.08 }));
      L.push(rect(80, 410, 920, 2, r.line));
      L.push(slotL(r, 80, 450, 440, 600, 'rect', 16));
      L.push(txt(T0.sub + '\n\nChúng tôi tin rằng mỗi dự án thành công bắt đầu từ sự thấu hiểu khách hàng và một đội ngũ cùng chung giá trị.', 570, 450, 430, 27, { font: FT, weight: 500, color: r.mu, lineHeight: 1.6, lines: 11 }));
      T0.stats.forEach(function (s, i) {
        var x = 570 + i * 150;
        L.push(txt(s[0], x, 880, 140, 54, { font: FD, weight: 400, color: r.ac }));
        L.push(txt(s[1], x, 944, 140, 20, { font: FT, weight: 500, color: r.mu }));
      });
      T0.items.slice(0, 3).forEach(function (it, i) {
        var x = 80 + i * 320;
        L.push(tileL(r, it[0], x, 1100, 56, 'soft'));
        L.push(txt(it[1], x + 72, 1106, 240, 26, { font: FT, weight: 800, color: r.tx }));
        L.push(txt(it[2].split('.')[0], x + 72, 1140, 240, 20, { font: FT, weight: 500, color: r.mu, lineHeight: 1.3, lines: 2 }));
      });
      footL(L, r, T0, 1290);
      return L;
    },
    training: function (T0, r) {
      var L = [rect(0, 0, 1080, 1350, r.bg), rect(0, 0, 420, 1350, r.P)];
      var onP = r.onP, muP = ensure(mix(onP, r.P, .22), r.P, 4.5);
      eyebrowL(L, r, T0.eyebrow, 50, 80, { bg: mix(r.P, onP, .18), color: onP });
      L.push(txt(T0.head.join('\n'), 50, 170, 340, 92, { font: FD, weight: 400, color: onP, lineHeight: .98 }));
      T0.info.forEach(function (x, i) {
        var y = 640 + i * 150;
        L.push(rect(50, y, 320, 2, mix(r.P, onP, .3)));
        L.push(txt(x[0], 50, y + 20, 320, 22, { font: FT, weight: 500, color: muP, spacing: 1 }));
        L.push(txt(x[1], 50, y + 54, 320, 40, { font: FT, weight: 800, color: onP }));
      });
      L.push(slotL(r, 520, 90, 460, 460, 'circle'));
      L.push(txt('Giảng viên: Nguyễn Văn A', 520, 580, 460, 28, { font: FT, weight: 800, color: r.tx, align: 'center' }));
      L.push(txt('Chuyên gia Nhân sự · 12 năm kinh nghiệm', 520, 618, 460, 22, { font: FT, weight: 500, color: r.mu, align: 'center' }));
      T0.check.forEach(function (c, i) {
        var y = 720 + i * 96;
        L.push(rect(480, y, 540, 76, r.panel, { radius: 16 }));
        L.push(tileL(r, 'check', 496, y + 12, 52, 'solid'));
        L.push(txt(c, 566, y + 24, 440, 26, { font: FT, weight: 800, color: r.tx }));
      });
      ctaL(L, r, T0.cta + '  →', 480, 1150, 540, 88, { size: 30 });
      L.push(txt(T0.contact, 480, 1262, 540, 22, { font: FT, weight: 500, color: r.mu, align: 'center' }));
      return L;
    },
    product: function (T0, r) {
      var L = [rect(0, 0, 1080, 1350, r.bg)];
      L.push(ell(110, 330, 860, 860, r.deco));
      eyebrowL(L, r, T0.eyebrow, 80, 80, {});
      L.push(txt(T0.head.join('\n'), 80, 150, 920, 118, { font: FD, weight: 400, color: r.tx, lineHeight: 1 }));
      L.push(slotL(r, 190, 430, 700, 640, 'rect', 36));
      T0.chips.forEach(function (c, i) {
        var pos = [[50, 520], [790, 760], [60, 900]][i];
        L.push(rect(pos[0], pos[1], 240, 76, r.panel2, { radius: 38, border: '1px solid ' + r.line }));
        L.push(tileL(r, c[0], pos[0] + 10, pos[1] + 10, 56, 'solid'));
        L.push(txt(c[1], pos[0] + 76, pos[1] + 24, 160, 26, { font: FT, weight: 800, color: r.tx }));
      });
      ctaL(L, r, T0.cta + '  →', 80, 1150, 420, 88, {});
      L.push(txt('Giá bán', 560, 1150, 440, 22, { font: FT, weight: 500, color: r.mu, align: 'right' }));
      L.push(txt(T0.price, 540, 1180, 460, 50, { font: FD, weight: 400, color: r.ac, align: 'right' }));
      return L;
    },
    welcome: function (T0, r) {
      var rr = roles(r.k, 'light'); rr.bg = mix(rr.P, rr.surface, .93); rr.panel = mix(rr.P, rr.surface, .85); rr.panel2 = mix(rr.P, rr.surface, .76);
      var L = [rect(0, 0, 1080, 1350, rr.bg)];
      L.push(ell(290, 100, 500, 500, 'transparent', { border: '6px solid ' + rr.P }));
      L.push(slotL(rr, 320, 130, 440, 440, 'circle'));
      eyebrowL(L, rr, T0.eyebrow, 360, 650, {});
      L.push(txt('Chào mừng', 0, 720, 1080, 76, { font: FA, weight: 600, color: rr.P, align: 'center' }));
      L.push(txt('NGUYỄN VĂN A', 0, 810, 1080, 104, { font: FD, weight: 400, color: rr.tx, align: 'center' }));
      L.push(txt(T0.role, 0, 940, 1080, 26, { font: FT, weight: 800, color: rr.mu, align: 'center' }));
      L.push(txt(T0.sub, 160, 1000, 760, 28, { font: FT, weight: 500, color: rr.mu, align: 'center', lineHeight: 1.5 }));
      T0.items.slice(0, 3).forEach(function (it, i) {
        var x = 80 + i * 320;
        L.push(rect(x, 1130, 300, 130, rr.surface, { radius: 20, border: '1px solid ' + rr.line }));
        L.push(tileL(rr, it[0], x + 18, 1148, 56, 'soft'));
        L.push(txt(it[1], x + 88, 1160, 200, 24, { font: FT, weight: 800, color: rr.tx, lineHeight: 1.25, lines: 2 }));
      });
      return L;
    },
    quote: function (T0, r) {
      var L = [rect(0, 0, 1080, 1350, r.bg)];
      L.push(ell(560, -200, 700, 700, r.deco));
      L.push(txt('“', 70, 30, 300, 360, { font: FA, weight: 600, color: r.ac, lineHeight: 1 }));
      eyebrowL(L, r, T0.eyebrow, 80, 400, {});
      L.push(txt(T0.quote, 80, 490, 920, 66, { font: FA, weight: 600, color: r.tx, lineHeight: 1.28, lines: 6 }));
      L.push(rect(80, 960, 160, 4, r.ac));
      L.push(slotL(r, 80, 1020, 150, 150, 'circle'));
      L.push(txt(T0.author[0], 260, 1056, 700, 40, { font: FT, weight: 800, color: r.tx }));
      L.push(txt(T0.author[1], 260, 1106, 700, 26, { font: FT, weight: 500, color: r.mu }));
      footL(L, r, T0, 1290);
      return L;
    },
    roadmap: function (T0, r) {
      var L = [rect(0, 0, 1080, 1350, r.bg)];
      eyebrowL(L, r, T0.eyebrow, 80, 80, {});
      L.push(txt(T0.head.join('\n'), 80, 150, 920, 76, { font: FT, weight: 800, color: r.tx, lineHeight: 1.08 }));
      L.push(txt(T0.sub, 80, 330, 920, 26, { font: FT, weight: 500, color: r.mu }));
      L.push(rect(116, 480, 4, 610, r.line));
      T0.items.slice(0, 4).forEach(function (it, i) {
        var y = 430 + i * 170;
        L.push(rect(190, y, 810, 140, r.panel, { radius: 20 }));
        L.push(tileL(r, it[0], 214, y + 38, 64, 'solid'));
        L.push(txt(it[1], 306, y + 34, 670, 32, { font: FT, weight: 800, color: r.tx }));
        L.push(txt(it[2], 306, y + 80, 670, 24, { font: FT, weight: 500, color: r.mu }));
        L.push(ell(80, y + 34, 76, 76, r.ac));
        L.push(txt(String(i + 1), 80, y + 46, 76, 44, { font: FD, weight: 400, color: r.onAc, align: 'center', lineHeight: 1.1 }));
      });
      ctaL(L, r, T0.cta + '  →', 80, 1160, 480, 88, {});
      L.push(txt(T0.contact.replace('  ·  ', '\n'), 600, 1168, 400, 24, { font: FT, weight: 500, color: r.mu, align: 'right', lineHeight: 1.4 }));
      return L;
    }
  };
  function posterDoc(T0, palId) { return doc('Poster · ' + T0.n, 1080, 1350, POSTER[T0.id](T0, rolesOf(T0, palId)), 'portrait'); }

  /* ---------- Slide 1280×720: bìa theo từng mẫu + 3 trang trong (nội dung · số liệu P260 · kết) ---------- */
  function headTxt(T0, s) { return T0.up ? String(s).toUpperCase() : s; }
  function hFont(T0) { return T0.hf; }
  function hW(T0) { return T0.hf === FT ? 800 : (T0.hf === FA ? 600 : 400); }
  function foot16(L, r, T0) {
    L.push(txt(T0.brand, 80, 664, 400, 18, { font: FT, weight: 800, color: r.mu, spacing: 2 }));
    L.push(txt(T0.web, 800, 664, 400, 18, { font: FT, weight: 500, color: r.mu, align: 'right' }));
  }
  var COVER = {
    photoR: function (T0, r, L) {
      L.push(ell(760, -180, 620, 620, r.deco)); L.push(ell(-160, 520, 420, 420, r.deco));
      L.push(slotL(r, 800, 70, 380, 580, 'arch'));
      eyebrowL(L, r, T0.eyebrow, 80, 100, { bg: r.panel2, color: r.tx });
      L.push(txt(T0.head.join('\n'), 80, 180, 680, fit(T0.head.join('\n'), FD, 92, 680), { font: FD, weight: 400, color: r.tx, lineHeight: .98 }));
      L.push(txt(T0.sub, 80, 490, 620, 24, { font: FT, weight: 500, color: r.mu, lineHeight: 1.5, lines: 2 }));
      ctaL(L, r, T0.cta + '  →', 80, 580, 340, 64, { size: 24 });
    },
    band: function (T0, r, L) {
      L.push(slotL(r, 0, 0, 1280, 300, 'rect', 0));
      L.push(rect(80, 220, 220, 220, r.ac, { radius: 20 }));
      L.push(txt(T0.date[0], 80, 232, 220, 110, { font: FD, weight: 400, color: r.onAc, align: 'center', lineHeight: 1.05 }));
      L.push(txt(T0.date[1], 80, 350, 220, 22, { font: FT, weight: 800, color: r.onAc, align: 'center', spacing: 2 }));
      L.push(txt(T0.date[2], 80, 380, 220, 18, { font: FT, weight: 500, color: r.onAc, align: 'center', spacing: 2 }));
      eyebrowL(L, r, T0.eyebrow, 340, 330, {});
      L.push(txt(T0.head.join('\n'), 340, 390, 860, 64, { font: FT, weight: 800, color: r.tx, lineHeight: 1.08 }));
      L.push(txt(T0.sub, 340, 520, 880, 22, { font: FT, weight: 500, color: r.mu, lineHeight: 1.45, lines: 1 }));
      ctaL(L, r, T0.cta + '  →', 340, 590, 340, 60, { size: 22 });
    },
    center: function (T0, r, L) {
      L.push(ell(380, -60, 520, 520, r.deco));
      L.push(slotL(r, 490, 60, 300, 300, 'circle'));
      var h = T0.id === 'welcome' ? [['Chào mừng', FA, 600, 64], ['NGUYỄN VĂN A', FD, 400, 86]] : [[T0.head.join(' '), FD, 400, fit(T0.head.join(' '), FD, 92, 1100)]];
      var y = 390;
      h.forEach(function (x) { L.push(txt(x[0], 0, y, 1280, x[3], { font: x[1], weight: x[2], color: x[1] === FA ? r.ac : r.tx, align: 'center', lineHeight: 1.1 })); y += x[3] * 1.15; });
      L.push(txt(T0.id === 'welcome' ? T0.role : T0.sub, 0, y + 10, 1280, 24, { font: FT, weight: 500, color: r.mu, align: 'center' }));
      ctaL(L, r, T0.cta + '  →', 470, 600, 340, 60, { size: 22 });
    },
    text: function (T0, r, L) {
      eyebrowL(L, r, T0.eyebrow, 80, 100, {});
      L.push(txt(T0.head.join('\n'), 80, 180, 540, 76, { font: FT, weight: 800, color: r.tx, lineHeight: 1.08 }));
      L.push(txt(T0.sub, 80, 380, 500, 24, { font: FT, weight: 500, color: r.mu, lineHeight: 1.5, lines: 2 }));
      T0.kpis.forEach(function (k, i) {
        var x = 680 + (i % 2) * 290, y = 100 + Math.floor(i / 2) * 270;
        L.push(rect(x, y, 270, 250, r.panel, { radius: 20 }));
        L.push(txt(k[0], x + 24, y + 30, 230, 70, { font: FD, weight: 400, color: r.ac, lineHeight: 1.05 }));
        L.push(txt(k[1], x + 24, y + 130, 230, 22, { font: FT, weight: 800, color: r.tx, lineHeight: 1.25, lines: 2 }));
        L.push(txt(k[2], x + 24, y + 196, 230, 18, { font: FT, weight: 500, color: r.mu }));
      });
    },
    photoL: function (T0, r, L) {
      L.push(slotL(r, 80, 70, 520, 580, 'rect', 16));
      eyebrowL(L, r, T0.eyebrow, 660, 110, {});
      L.push(txt(T0.head.join('\n'), 660, 180, 560, 78, { font: hFont(T0), weight: hW(T0), color: r.tx, lineHeight: 1.08 }));
      L.push(rect(660, 380, 100, 3, r.ac));
      L.push(txt(T0.sub, 660, 410, 540, 24, { font: FT, weight: 500, color: r.mu, lineHeight: 1.55, lines: 3 }));
      T0.stats.forEach(function (s, i) {
        L.push(txt(s[0], 660 + i * 190, 540, 180, 52, { font: FD, weight: 400, color: r.ac }));
        L.push(txt(s[1], 660 + i * 190, 600, 180, 18, { font: FT, weight: 500, color: r.mu }));
      });
    },
    panel: function (T0, r, L) {
      L.push(rect(0, 0, 470, 720, r.P));
      var on = r.onP, mu = ensure(mix(on, r.P, .22), r.P, 4.5);
      eyebrowL(L, r, T0.eyebrow, 60, 80, { bg: mix(r.P, on, .18), color: on });
      L.push(txt(T0.head.join('\n'), 60, 160, 380, 80, { font: FD, weight: 400, color: on, lineHeight: .98 }));
      L.push(txt(T0.info.map(function (x) { return x[0] + ': ' + x[1]; }).join('\n'), 60, 520, 380, 22, { font: FT, weight: 800, color: on, lineHeight: 1.7 }));
      L.push(slotL(r, 600, 80, 360, 360, 'circle'));
      L.push(txt('Giảng viên: Nguyễn Văn A', 540, 470, 480, 24, { font: FT, weight: 800, color: r.tx, align: 'center' }));
      L.push(txt(T0.sub, 540, 510, 480, 22, { font: FT, weight: 500, color: r.mu, align: 'center', lineHeight: 1.45, lines: 2 }));
      ctaL(L, r, T0.cta + '  →', 600, 600, 360, 60, { size: 22 });
    },
    full: function (T0, r, L) {
      L.push(slotL(r, 0, 0, 1280, 720, 'rect', 0));
      L.push(rect(0, 0, 1280, 720, 'transparent', { gradient: 'linear-gradient(90deg,' + r.bg + ' 0%,' + rgba(r.bg, .86) + ' 42%,' + rgba(r.bg, 0) + ' 80%)' }));
      eyebrowL(L, r, T0.eyebrow, 80, 120, {});
      L.push(txt(T0.head.join('\n'), 80, 190, 640, 92, { font: FD, weight: 400, color: r.tx, lineHeight: 1 }));
      L.push(txt(T0.sub, 80, 410, 520, 24, { font: FT, weight: 500, color: r.mu, lineHeight: 1.5, lines: 2 }));
      ctaL(L, r, T0.cta + '  →', 80, 540, 340, 64, { size: 24 });
      L.push(txt(T0.price, 450, 552, 340, 36, { font: FD, weight: 400, color: r.ac }));
    },
    quote: function (T0, r, L) {
      L.push(ell(840, -200, 640, 640, r.deco));
      L.push(txt('“', 70, 20, 240, 260, { font: FA, weight: 600, color: r.ac, lineHeight: 1 }));
      L.push(txt(T0.quote, 80, 250, 1100, 52, { font: FA, weight: 600, color: r.tx, lineHeight: 1.3, lines: 4 }));
      L.push(slotL(r, 80, 530, 100, 100, 'circle'));
      L.push(txt(T0.author[0], 204, 550, 600, 30, { font: FT, weight: 800, color: r.tx }));
      L.push(txt(T0.author[1], 204, 590, 600, 22, { font: FT, weight: 500, color: r.mu }));
    },
    steps: function (T0, r, L) {
      eyebrowL(L, r, T0.eyebrow, 80, 90, {});
      L.push(txt(T0.head.join('\n'), 80, 160, 760, 72, { font: FT, weight: 800, color: r.tx, lineHeight: 1.08 }));
      L.push(rect(80, 480, 1120, 3, r.line));
      T0.items.slice(0, 4).forEach(function (it, i) {
        var x = 80 + i * 285;
        L.push(ell(x, 456, 52, 52, r.ac));
        L.push(txt(String(i + 1), x, 464, 52, 30, { font: FD, weight: 400, color: r.onAc, align: 'center' }));
        L.push(txt(it[1], x, 530, 260, 22, { font: FT, weight: 800, color: r.tx }));
        L.push(txt(it[2], x, 566, 250, 18, { font: FT, weight: 500, color: r.mu, lineHeight: 1.4, lines: 2 }));
      });
    }
  };
  function slideBase(T0, r) { return [rect(0, 0, 1280, 720, r.bg)]; }
  function slideCover(T0, r) { var L = slideBase(T0, r); COVER[T0.cover](T0, r, L); if (T0.cover !== 'full' && T0.cover !== 'panel' && T0.cover !== 'band') foot16(L, r, T0); return doc('Slide 1 · ' + T0.n, 1280, 720, L, 'landscape'); }
  function slideCards(T0, r) {
    var L = slideBase(T0, r), isCheck = !!T0.check;
    eyebrowL(L, r, T0.eyebrow, 80, 60, {});
    L.push(txt(headTxt(T0, isCheck ? 'Bạn sẽ học được gì' : (T0.id === 'hiring' ? 'Vị trí đang tuyển' : 'Điểm nổi bật')), 80, 120, 1120, 52, { font: hFont(T0), weight: hW(T0), color: r.tx }));
    T0.items.slice(0, 3).forEach(function (it, i) {
      var x = 80 + i * 380, y = 230;
      L.push(rect(x, y, 360, 360, r.panel, { radius: 20, border: r.tone === 'light' ? '' : '1px solid ' + r.line }));
      L.push(tileL(r, it[0], x + 32, y + 32, 72, 'solid'));
      L.push(txt(it[1], x + 32, y + 138, 296, 30, { font: FT, weight: 800, color: r.tx, lineHeight: 1.2, lines: 2 }));
      L.push(txt(it[2], x + 32, y + 224, 296, 22, { font: FT, weight: 500, color: r.mu, lineHeight: 1.5, lines: 3 }));
    });
    foot16(L, r, T0);
    return doc('Slide 2 · ' + T0.n, 1280, 720, L, 'landscape');
  }
  function slideData(T0, r) {
    var L = slideBase(T0, r), lr = roles(r.k, 'light');
    eyebrowL(L, r, 'SỐ LIỆU', 80, 60, {});
    L.push(txt(headTxt(T0, 'Con số nổi bật'), 80, 120, 560, 52, { font: hFont(T0), weight: hW(T0), color: r.tx }));
    T0.kpis.slice(0, 2).forEach(function (k, i) {
      var y = 220 + i * 210;
      L.push(rect(80, y, 480, 190, r.panel, { radius: 20 }));
      L.push(txt(k[0], 112, y + 22, 420, 78, { font: FD, weight: 400, color: r.ac, lineHeight: 1.05 }));
      L.push(txt(k[1], 112, y + 116, 420, 24, { font: FT, weight: 800, color: r.tx }));
      L.push(txt(k[2], 112, y + 148, 420, 20, { font: FT, weight: 500, color: r.mu }));
    });
    L.push(rect(600, 220, 600, 400, lr.surface, { radius: 20, border: '1px solid ' + (r.tone === 'light' ? r.line : 'transparent') }));
    L.push(img(chartUri(lr, T0.chartTitle, T0.labels, T0.values, 'bar'), 616, 236, 568, 368, { altText: 'Biểu đồ P260: thay bằng biểu đồ của bạn' }));
    foot16(L, r, T0);
    return doc('Slide 3 · ' + T0.n, 1280, 720, L, 'landscape');
  }
  function slideClose(T0, r) {
    var L = slideBase(T0, r);
    L.push(ell(900, -160, 560, 560, r.deco));
    L.push(txt(headTxt(T0, 'Cảm ơn bạn!'), 80, 150, 700, 104, { font: hFont(T0), weight: hW(T0), color: r.tx, lineHeight: 1.05 }));
    L.push(txt(T0.contact.replace('  ·  ', '\n') + '\n' + T0.web, 80, 300, 640, 28, { font: FT, weight: 500, color: r.mu, lineHeight: 1.6 }));
    ctaL(L, r, T0.cta + '  →', 80, 500, 380, 68, { size: 24 });
    L.push(slotL(r, 840, 140, 340, 340, 'rect', 24));
    L.push(txt('Logo / mã QR', 840, 500, 340, 20, { font: FT, weight: 500, color: r.mu, align: 'center' }));
    foot16(L, r, T0);
    return doc('Slide 4 · ' + T0.n, 1280, 720, L, 'landscape');
  }
  function deckDocs(T0, palId) { var r = rolesOf(T0, palId); return [slideCover(T0, r), slideCards(T0, r), slideData(T0, r), slideClose(T0, r)]; }

  /* ---------- Website 3D cuộn: 5 cơ chế CSS (scroll/view timeline), dùng màu + phông của mẫu, ảnh giữ chỗ là <img> ---------- */
  function siteFont(T0) { return T0.hf === FA ? 'Georgia,"Times New Roman",serif' : 'Inter,"Segoe UI",system-ui,-apple-system,Arial,sans-serif'; }
  function siteCommon(T0, r) {
    var ff = 'Inter,"Segoe UI",system-ui,-apple-system,Arial,sans-serif', hf = siteFont(T0), up = T0.up ? 'text-transform:uppercase;letter-spacing:.02em;' : '';
    var btn = r.tone === 'brand' ? 'background:' + r.tx + ';color:' + r.P : 'background:' + r.ac + ';color:' + r.onAc;
    return 'body{margin:0}.s-root{background:' + r.bg + ';color:' + r.tx + ';font-family:' + ff + ';overflow-x:clip;line-height:1.5}'
      + '.s-nav{position:sticky;top:0;z-index:5;display:flex;align-items:center;justify-content:space-between;padding:14px 6%;background:' + r.bg + ';border-bottom:1px solid ' + r.line + '}'
      + '.s-brand{font-weight:800;letter-spacing:.12em;font-size:14px}.s-links{display:flex;gap:28px}.s-links a{color:' + r.mu + ';text-decoration:none;font-size:14px;font-weight:600}'
      + '.s-btn{display:inline-block;padding:11px 22px;border-radius:999px;' + btn + ';font-weight:800;text-decoration:none;font-size:14px}.s-big{padding:15px 30px;font-size:16px}'
      + '.s-btn2{display:inline-block;padding:14px 26px;border-radius:999px;border:1.5px solid ' + r.line + ';color:' + r.tx + ';font-weight:700;text-decoration:none;font-size:15px;margin-left:10px}'
      + '.s-hero{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;align-items:center;padding:70px 6% 80px;min-height:78vh}'
      + '.s-k{display:inline-block;padding:7px 14px;border-radius:999px;background:' + r.panel2 + ';color:' + (r.tone === 'brand' ? r.tx : r.ac) + ';font-weight:800;font-size:12px;letter-spacing:.14em}'
      + '.s-hero h1{font-family:' + hf + ';' + up + 'font-size:clamp(38px,6vw,84px);line-height:1.02;margin:16px 0 18px;font-weight:' + (T0.hf === FA ? 600 : 800) + '}'
      + '.s-hero p{color:' + r.mu + ';font-size:18px;max-width:46ch;margin:0 0 28px}.s-img{width:100%;max-width:520px;height:auto;display:block;margin:0 auto}'
      + '.s-feat{padding:90px 6%}.s-feat h2,.s-end h2{font-family:' + hf + ';' + up + 'font-size:clamp(28px,4vw,52px);margin:0 0 36px;font-weight:' + (T0.hf === FA ? 600 : 800) + ';text-align:center}'
      + '.s-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:22px}'
      + '.s-card{padding:28px;border-radius:20px;background:' + r.panel + ';border:1px solid ' + r.line + ';display:flex;flex-direction:column;gap:10px}.s-card b{font-size:18px}.s-card span{color:' + r.mu + ';font-size:15px}'
      + '.s-card svg{width:52px;height:52px}'
      + '.s-end{padding:100px 6%;text-align:center;background:' + r.deco + '}.s-end p{color:' + r.mu + ';margin:0 0 26px;font-size:18px}'
      + '.s-foot{padding:26px 6%;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;color:' + r.mu + ';font-size:13px;border-top:1px solid ' + r.line + '}'
      + '@media (max-width:760px){.s-hero{grid-template-columns:1fr;padding-top:40px}.s-links{display:none}.s-btn2{margin:10px 0 0}}';
  }
  function siteShell(T0, r, mid) {
    var hero = '<section class="s-hero"><div><span class="s-k">' + esc(T0.eyebrow) + '</span><h1>' + esc(T0.title) + '</h1><p>' + esc(T0.sub) + '</p><a class="s-btn s-big" href="#">' + esc(T0.cta) + '</a><a class="s-btn2" href="#s-3d">Khám phá</a></div>'
      + '<img class="s-img" src="' + slotUri(r, 560, T0.shape === 'circle' ? 560 : 640, T0.shape) + '" alt="Ảnh giữ chỗ: nhấp đôi để thay ảnh của bạn"/></section>';
    var feat = '<section class="s-feat"><h2>Vì sao chọn chúng tôi</h2><div class="s-grid">';
    T0.kpis.slice(0, 3).forEach(function (k, i) { feat += '<div class="s-card">' + tile(r, T0.items[i][0], 104, 'solid') + '<b>' + esc(k[0] + ' · ' + k[1]) + '</b><span>' + esc(k[2]) + '</span></div>'; });
    feat += '</div></section>';
    var end = '<section class="s-end" id="s-end"><h2>' + esc(T0.cta) + '</h2><p>' + esc(T0.sub) + '</p><a class="s-btn s-big" href="#">' + esc(T0.cta) + '</a></section>';
    return '<div class="s-root"><header class="s-nav"><b class="s-brand">' + esc(T0.brand) + '</b><nav class="s-links"><a href="#s-3d">Nổi bật</a><a href="#s-end">Liên hệ</a></nav><a class="s-btn" href="#s-end">' + esc(T0.cta) + '</a></header>' + hero + mid + feat + end
      + '<footer class="s-foot"><span>© 2026 ' + esc(T0.brand) + '</span><span>' + esc(T0.contact) + '</span></footer></div>';
  }
  var MECH = {
    ring: function (T0, r) {
      var cards = '', z = '', i;
      T0.items.slice(0, 6).forEach(function (it, k) { cards += '<div class="r-card r' + k + '"><i>' + tile(r, it[0], 104, 'solid') + '</i><b>' + esc(it[1]) + '</b><span>' + esc(it[2]) + '</span></div>'; });
      for (i = 0; i < 6; i++) z += '.r' + i + '{transform:rotateY(' + (i * 60) + 'deg) translateZ(360px)}';
      var m = '<section class="r-stage" id="s-3d"><div class="r-sticky"><div class="r-ring">' + cards + '</div><p class="r-cap">Cuộn để xoay</p></div></section>';
      var css = '.r-stage{height:320vh;position:relative;view-timeline-name:--r-st;background:' + r.deco + '}.r-sticky{position:sticky;top:0;height:100vh;display:flex;align-items:center;justify-content:center;perspective:1400px;overflow:hidden}'
        + '.r-ring{position:relative;width:250px;height:330px;transform-style:preserve-3d;transform:rotateX(-8deg);animation:r-spin 1s linear both;animation-timeline:--r-st;animation-range:cover 24% cover 76%}'
        + '@keyframes r-spin{from{transform:rotateX(-8deg) rotateY(0deg)}to{transform:rotateX(-8deg) rotateY(-360deg)}}'
        + '.r-card{position:absolute;top:0;left:0;width:100%;height:100%;box-sizing:border-box;padding:26px;border-radius:22px;background:' + r.bg + ';border:1px solid ' + r.line + ';box-shadow:0 18px 40px rgba(16,32,60,.16);display:flex;flex-direction:column;gap:8px;justify-content:flex-end}'
        + z + '.r-card i{display:block;width:52px;height:52px;margin-bottom:auto}.r-card i svg{width:52px;height:52px}.r-card b{font-size:19px}.r-card span{font-size:14px;color:' + r.mu + ';line-height:1.45}'
        + '.r-cap{position:absolute;bottom:6vh;left:0;right:0;text-align:center;color:' + r.mu + ';letter-spacing:.2em;font-size:12px;text-transform:uppercase}'
        + '@media (max-width:640px){.r-ring{width:200px;height:290px}.r0{transform:translateZ(280px)}.r1{transform:rotateY(60deg) translateZ(280px)}.r2{transform:rotateY(120deg) translateZ(280px)}.r3{transform:rotateY(180deg) translateZ(280px)}.r4{transform:rotateY(240deg) translateZ(280px)}.r5{transform:rotateY(300deg) translateZ(280px)}}'
        + '@media (prefers-reduced-motion:reduce){.r-ring{animation:none}}';
      return { mid: m, css: css };
    },
    tunnel: function (T0, r) {
      var ly = '';
      T0.items.slice(0, 4).forEach(function (it, i) { ly += '<div class="t-ly t' + (i + 1) + '"><span>0' + (i + 1) + '</span><h2>' + esc(it[1]) + '</h2><p>' + esc(it[2]) + '</p></div>'; });
      var m = '<section class="t-run" id="s-3d"><div class="t-pin"><div class="t-floor"></div>' + ly + '</div></section>';
      var css = '.t-run{height:520vh;position:relative;view-timeline-name:--t-run}.t-pin{position:sticky;top:0;height:100vh;overflow:hidden;perspective:700px;background:' + r.deco + '}'
        + '.t-floor{position:absolute;left:-60%;right:-60%;top:54%;height:130%;transform-origin:50% 0;transform:rotateX(74deg);background-image:linear-gradient(' + rgba(r.ac, .5) + ' 2px,transparent 2px),linear-gradient(90deg,' + rgba(r.ac, .35) + ' 2px,transparent 2px);background-size:70px 70px;animation:t-floor 1s linear both;animation-timeline:--t-run}'
        + '@keyframes t-floor{from{background-position:0 0,0 0}to{background-position:0 1400px,0 0}}'
        + '.t-ly{position:absolute;top:0;left:0;right:0;bottom:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 10%;opacity:0;animation:t-fly 1s linear both;animation-timeline:--t-run}'
        + '.t1{animation-range:cover 16% cover 44%}.t2{animation-range:cover 30% cover 58%}.t3{animation-range:cover 44% cover 72%}.t4{animation-range:cover 56% cover 84%}'
        + '@keyframes t-fly{0%{transform:translateZ(-1600px) scale(.7);opacity:0}20%{opacity:1}70%{opacity:1}100%{transform:translateZ(520px) scale(1.25);opacity:0}}'
        + '.t-ly span{font-weight:800;font-size:clamp(80px,16vw,220px);line-height:1;color:' + r.ac + '}.t-ly h2{font-size:clamp(32px,6vw,72px);margin:0;color:' + r.tx + '}.t-ly p{color:' + r.mu + ';font-size:clamp(16px,2vw,22px);max-width:34ch}'
        + '@media (prefers-reduced-motion:reduce){.t-floor,.t-ly{animation:none}.t-ly{opacity:1;position:static;padding:40px 10%}.t-run{height:auto}.t-pin{position:static;height:auto}.t-floor{display:none}}';
      return { mid: m, css: css };
    },
    flip: function (T0, r) {
      var c = '';
      T0.items.slice(0, 5).forEach(function (it, i) { c += '<div class="f-card"><div class="f-ic">' + tile(r, it[0], 104, 'solid') + '</div><div><span>0' + (i + 1) + '</span><h3>' + esc(it[1]) + '</h3><p>' + esc(it[2]) + '</p></div></div>'; });
      var m = '<section class="f-deck" id="s-3d"><h2 class="f-h">' + esc(T0.title) + '</h2>' + c + '</section>';
      var css = '.f-deck{perspective:900px;padding:70px 6% 90px;display:flex;flex-direction:column;gap:40px;background:' + r.deco + '}.f-h{font-size:clamp(26px,4vw,48px);margin:0;text-align:center;font-weight:800}'
        + '.f-card{display:grid;grid-template-columns:72px 1fr;gap:24px;padding:30px;background:' + r.bg + ';border:1px solid ' + r.line + ';border-radius:22px;box-shadow:0 18px 40px rgba(16,32,60,.12);transform-origin:50% 100%;animation:f-in 1s linear both;animation-timeline:view();animation-range:entry 0% entry 90%}'
        + '@keyframes f-in{from{transform:rotateX(70deg) translateY(120px);opacity:0}to{transform:rotateX(0deg) translateY(0);opacity:1}}'
        + '.f-ic svg{width:64px;height:64px}.f-card span{color:' + r.ac + ';font-weight:800;letter-spacing:.14em;font-size:13px}.f-card h3{font-size:clamp(22px,3.4vw,36px);margin:2px 0 6px}.f-card p{margin:0;color:' + r.mu + ';font-size:17px}'
        + '@media (max-width:640px){.f-card{grid-template-columns:1fr}}@media (prefers-reduced-motion:reduce){.f-card{animation:none}}';
      return { mid: m, css: css };
    },
    parallax: function (T0, r) {
      var story = '';
      T0.items.slice(0, 3).forEach(function (it) { story += '<div class="p-card">' + tile(r, it[0], 104, 'solid') + '<h3>' + esc(it[1]) + '</h3><p>' + esc(it[2]) + '</p></div>'; });
      var m = '<section class="p-hero" id="s-3d"><div class="p-sun"></div><div class="p-hill h1"></div><div class="p-hill h2"></div><div class="p-hill h3"></div><div class="p-title"><h2>' + esc(T0.title) + '</h2></div></section>'
        + '<section class="p-story"><div class="p-grid">' + story + '</div></section>';
      var css = '.p-hero{position:relative;height:120vh;overflow:hidden;perspective:900px;background:linear-gradient(' + r.deco + ',' + r.bg + ' 85%)}'
        + '.p-sun{position:absolute;left:64%;top:12%;width:220px;height:220px;border-radius:50%;background:' + r.ac + ';opacity:.85;animation:p-sun 1s linear both;animation-timeline:scroll(root);animation-range:0px 120vh}'
        + '@keyframes p-sun{to{transform:translate3d(0,140px,-120px) scale(.8)}}'
        + '.p-hill{position:absolute;left:-10%;width:120%;border-radius:50% 50% 0 0;animation:p-hill 1s linear both;animation-timeline:scroll(root);animation-range:0px 120vh}'
        + '.h1{bottom:-30%;height:70%;background:' + mix(r.ac, r.bg, .78) + '}.h2{bottom:-40%;height:70%;background:' + mix(r.ac, r.bg, .52) + ';animation-name:p-h2}.h3{bottom:-50%;height:70%;background:' + mix(r.ac, r.tx, .12) + ';animation-name:p-h3}'
        + '@keyframes p-hill{to{transform:translate3d(0,-40px,-60px)}}@keyframes p-h2{to{transform:translate3d(0,-120px,20px)}}@keyframes p-h3{to{transform:translate3d(0,-220px,90px) rotateX(-3deg)}}'
        + '.p-title{position:absolute;left:0;right:0;top:28%;text-align:center;padding:0 8%;animation:p-title 1s linear both;animation-timeline:scroll(root);animation-range:0px 80vh}'
        + '@keyframes p-title{to{transform:translate3d(0,120px,60px);opacity:0}}.p-title h2{font-size:clamp(40px,8vw,104px);line-height:1.04;margin:0;font-weight:' + (T0.hf === FA ? 600 : 800) + ';font-family:' + siteFont(T0) + '}'
        + '.p-story{padding:90px 6%;background:' + mix(r.ac, r.tx, .12) + ';color:' + readable(mix(r.ac, r.tx, .12)) + '}.p-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:24px;perspective:900px}'
        + '.p-card{padding:30px;border-radius:24px;background:' + rgba('#ffffff', .14) + ';border:1px solid ' + rgba('#ffffff', .3) + ';animation:p-rise 1s linear both;animation-timeline:view();animation-range:entry 0% entry 80%}'
        + '@keyframes p-rise{from{transform:rotateX(35deg) translateY(80px);opacity:0}to{transform:rotateX(0deg) translateY(0);opacity:1}}.p-card h3{font-size:24px;margin:12px 0 6px}.p-card p{margin:0;font-size:16px;opacity:.9}.p-card svg{width:52px;height:52px}'
        + '@media (max-width:640px){.p-sun{width:140px;height:140px}}@media (prefers-reduced-motion:reduce){.p-sun,.p-hill,.p-title,.p-card{animation:none}}';
      return { mid: m, css: css };
    },
    cube: function (T0, r) {
      var f = '', face = '', fr = ['', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)'], kf = '';
      T0.items.slice(0, 6).forEach(function (it, i) { f += '<div class="c-face cf' + (i + 1) + '">' + esc(it[1]) + '</div>'; kf += '.cf' + (i + 1) + '{transform:' + fr[i] + ' translateZ(100px);animation-name:c-f' + (i + 1) + '}@keyframes c-f' + (i + 1) + '{from{transform:' + fr[i] + ' translateZ(100px)}to{transform:' + fr[i] + ' translateZ(230px)}}'; });
      var m = '<section class="c-run" id="s-3d"><div class="c-pin"><div class="c-cube">' + f + '</div><p class="c-cap">Cuộn để tách lớp</p></div></section>';
      var css = '.c-run{height:400vh;position:relative;view-timeline-name:--c-run;background:' + r.deco + '}.c-pin{position:sticky;top:0;height:100vh;display:flex;align-items:center;justify-content:center;perspective:1100px;overflow:hidden}'
        + '.c-cube{position:relative;width:200px;height:200px;transform-style:preserve-3d;transform:rotateX(-28deg) rotateY(45deg);animation:c-turn 1s linear both;animation-timeline:--c-run;animation-range:cover 20% cover 80%}'
        + '@keyframes c-turn{from{transform:rotateX(-28deg) rotateY(45deg)}to{transform:rotateX(-28deg) rotateY(405deg)}}'
        + '.c-face{position:absolute;top:0;left:0;width:100%;height:100%;box-sizing:border-box;padding:12px;text-align:center;border:1.5px solid ' + r.ac + ';border-radius:16px;background:' + rgba(r.panel2, .85) + ';color:' + r.tx + ';display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;animation-duration:1s;animation-timing-function:linear;animation-fill-mode:both;animation-timeline:--c-run;animation-range:cover 22% cover 60%}'
        + kf + '.c-cap{position:absolute;bottom:6vh;left:0;right:0;text-align:center;color:' + r.mu + ';letter-spacing:.2em;font-size:12px;text-transform:uppercase}'
        + '@media (max-width:640px){.c-cube{width:150px;height:150px}}@media (prefers-reduced-motion:reduce){.c-cube,.c-face{animation:none}}';
      return { mid: m, css: css };
    }
  };
  function siteOf(T0, palId) {
    var r = rolesOf(T0, palId), m = MECH[T0.mech](T0, r);
    return { html: siteShell(T0, r, m.mid), css: siteCommon(T0, r) + m.css, title: T0.n + ' · Website 3D cuộn', mech: T0.mech };
  }

  /* ---------- Video: 3 cảnh nền phẳng + khung ảnh trống + chữ (clip chữ của Video Engine) ---------- */
  var VFONT = {}; VFONT[FD] = 'CVAnton'; VFONT[FT] = 'CVMont'; VFONT[FA] = 'CVLora';
  function sceneSvg(T0, r, i) {
    var o = '<rect width="1280" height="720" fill="' + r.bg + '"/>', sh = T0.shape, sw = sh === 'circle' ? 340 : (sh === 'arch' ? 300 : 520), shh = sh === 'circle' ? 340 : (sh === 'arch' ? 380 : 300);
    var cx = [640, 400, 880][i], cy = 290;
    o += '<circle cx="' + (i === 1 ? 1120 : 160) + '" cy="' + (i === 2 ? 640 : 90) + '" r="260" fill="' + r.deco + '"/><circle cx="' + (i === 1 ? 140 : 1160) + '" cy="640" r="170" fill="' + r.deco + '"/>';
    var inner = slotSvg(r, sw, shh, sh, 24).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    o += '<g transform="translate(' + (cx - sw / 2) + ' ' + (cy - shh / 2) + ')">' + inner + '</g>';
    var it = T0.items[i], tg = tile(r, it[0], 96, 'solid').replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    o += '<g transform="translate(' + (cx + sw / 2 - 40) + ' ' + (cy - shh / 2 - 28) + ') scale(1.4)"><g transform="scale(1)">' + tg + '</g></g>';
    return svgDoc(1280, 720, o);
  }
  function vstyle(T0, r, big) {
    var ff = VFONT[T0.hf] || 'CVMont';
    return big
      ? { fontSize: T0.hf === FD ? 64 : 52, fontFamily: ff, bold: true, position: 'bottom', textColor: r.onAc, bgColor: r.ac, bgOpacity: 100, outlineWidth: 0, outlineColor: '#000000' }
      : { fontSize: 34, fontFamily: 'CVMont', bold: true, position: 'top', textColor: r.tx, bgColor: r.bg, bgOpacity: 0, outlineWidth: 0, outlineColor: '#000000' };
  }
  function videoPlan(T0, palId) {
    var r = rolesOf(T0, palId), step = 3.8, plan = { id: T0.id, name: 'Video · ' + T0.n, scenes: [], texts: [] }, it = T0.items;
    var tops = [T0.eyebrow, it[0][1], 'LIÊN HỆ'], bots = [T0.title, it[0][2], T0.cta + '  ·  ' + T0.web];
    [0, 1, 2].forEach(function (i) {
      var s = i * step, mv = [[-18, -10], [16, 8], [-12, 10]][i];
      plan.scenes.push({ svg: sceneSvg(T0, r, i), start: s, dur: 4.4, motion: { from: mot(0, 0, 1, 1), to: mot(mv[0], mv[1], 1.06, 1) } });
      plan.texts.push({ text: tops[i], start: s + .2, dur: 3.6, style: vstyle(T0, r, false) });
      plan.texts.push({ text: bots[i], start: s + .5, dur: 3.3, style: vstyle(T0, r, true) });
    });
    plan.dur = 2 * step + 4.4;
    return plan;
  }
  function mot(x, y, s, o) { return { x: x, y: y, scale: s, opacity: o, rotation: 0 }; }

  /* ---------- thumbnail riêng (Styler.css của lõi hỏng với phông có dấu nháy kép) ---------- */
  var FFAM = {
    cvDisplay: "'CVAnton', Impact, sans-serif", cvText: "'CVMont', 'Segoe UI', sans-serif", cvAccent: "'CVLora', Georgia, serif",
    sans: "'Inter', 'Segoe UI', system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif"
  };
  function layerCss(L) {
    var s = ['position:absolute', 'left:' + L.x + 'px', 'top:' + L.y + 'px', 'width:' + L.w + 'px'];
    if (L.h) s.push('height:' + L.h + 'px');
    s.push('opacity:' + (L.opacity == null ? 1 : L.opacity), 'transform:rotate(' + (L.rotate || 0) + 'deg)');
    if (L.gradient) s.push('background:' + L.gradient);
    else if (L.type === 'ellipse' || L.type === 'rect' || L.type === 'badge') s.push('background:' + (L.bg || 'transparent'));
    if (L.border) s.push('border:' + L.border);
    if (L.type === 'ellipse') s.push('border-radius:50%'); else if (L.radius) s.push('border-radius:' + (L.radius >= 999 ? '999px' : L.radius + 'px'));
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
    return '<div style="width:' + bw + 'px;max-width:100%;height:' + bh + 'px;display:grid;place-items:center;overflow:hidden;position:relative;background:var(--surface-3,#eef2f8)">'
      + '<div style="width:' + W + 'px;height:' + H + 'px;overflow:hidden;position:relative;background:#fff;box-shadow:0 2px 8px rgba(16,32,60,.12)">'
      + '<div style="position:absolute;left:0;top:0;width:' + dc.w + 'px;height:' + dc.h + 'px;transform:scale(' + z + ');transform-origin:top left">' + dc.layers.map(layerHtml).join('') + '</div></div></div>';
  }
  function siteThumb(T0, r) {
    var o = '<rect width="480" height="300" fill="' + r.bg + '"/><rect width="480" height="34" fill="' + r.panel + '"/><rect x="18" y="12" width="64" height="10" rx="5" fill="' + r.tx + '"/><rect x="396" y="9" width="66" height="16" rx="8" fill="' + r.ac + '"/>';
    o += '<rect x="30" y="74" width="190" height="14" rx="7" fill="' + r.panel2 + '"/><rect x="30" y="102" width="230" height="22" rx="6" fill="' + r.tx + '"/><rect x="30" y="134" width="170" height="22" rx="6" fill="' + r.tx + '"/><rect x="30" y="172" width="210" height="8" rx="4" fill="' + r.mu + '" opacity=".6"/><rect x="30" y="188" width="180" height="8" rx="4" fill="' + r.mu + '" opacity=".6"/><rect x="30" y="214" width="92" height="26" rx="13" fill="' + r.ac + '"/>';
    o += '<g transform="translate(290 54)">' + slotSvg(r, 160, 190, T0.shape, 14).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</g>';
    o += '<rect x="360" y="262" width="96" height="22" rx="11" fill="' + r.ac + '"/><text x="408" y="277" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-size="11" font-weight="800" fill="' + r.onAc + '">3D · CUỘN</text>';
    return svgDoc(480, 300, o, 'xMidYMid slice');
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
  function posterOf(T0) { return cached('p' + T0.id + state.pal, function () { return posterDoc(T0, state.pal); }); }
  function deckOf(T0) { return cached('d' + T0.id + state.pal, function () { return deckDocs(T0, state.pal); }); }

  function usePoster(id) {
    var T0 = tpl(id), P = w.CV && w.CV.poster;
    if (!P || typeof P.setDoc !== 'function') { toast('Poster Studio chưa sẵn sàng'); return false; }
    P.setDoc(clone(posterOf(T0)));
    go('poster');
    toast('Đã mở poster “' + T0.n + '”. Chọn khung ảnh rồi bấm Thay ảnh để gắn ảnh của bạn.');
    return true;
  }
  function useDeck(id, append) {
    var T0 = tpl(id), Pg = w.CVPages, P = w.CV && w.CV.poster, docs = clone(deckOf(T0));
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
    toast(append ? 'Đã thêm 4 trang “' + T0.n + '” vào cuối.' : 'Đã mở bộ slide “' + T0.n + '” (4 trang).');
    return true;
  }
  function useSite(id) {
    var T0 = tpl(id), s = siteOf(T0, state.pal), cur = w.CVWeb, n = 0;
    try { n = cur && cur.getWrapper ? cur.getWrapper().components().length : 0; } catch (e) { n = 0; }
    if (n && !arm('site' + id, 'Trang hiện có nội dung. Bấm lần nữa để thay bằng mẫu mới (có thể Hoàn tác).')) return Promise.resolve(false);
    go('webEngine');
    return waitFor(function () { return w.CVWeb && typeof w.CVWeb.setComponents === 'function' && w.CVWeb; }, 9000).then(function (ed) {
      if (!ed) { toast('Web Engine chưa sẵn sàng, hãy thử lại sau giây lát'); return false; }
      ed.setComponents(s.html);
      ed.setStyle(s.css);
      try { if (w.CV.engines.web.save) w.CV.engines.web.save(); } catch (e) { /* bỏ qua */ }
      toast('Đã mở website “' + T0.n + '”. Nhấp đôi vào ảnh để thay ảnh, cuộn trang để xem hiệu ứng 3D.');
      return true;
    });
  }
  function useVideo(id) {
    var T0 = tpl(id), plan = videoPlan(T0, state.pal), V = w.CV && w.CV.engines && w.CV.engines.video;
    if (!V || typeof V.importFiles !== 'function' || typeof V._state !== 'function') { toast('Video Engine chưa sẵn sàng'); return Promise.resolve(false); }
    var st0 = V._state();
    /* Mở trang trước chỉ khi Video Engine chưa khởi tạo; nếu không, mở sau cùng để lần tải lại trang không làm mất clip vừa thêm. */
    if (!(st0 && (st0.db || w.CVMediaOPFSP133))) go('videoEngine');
    return waitFor(function () { var s = V._state(); return s && (s.db || w.CVMediaOPFSP133) ? s : null; }, 1600).then(function () {
      var S = V._state(), base = 0, seen = {}, files = [];
      S.clips.forEach(function (c) { seen[c.id] = 1; base = Math.max(base, (+c.start || 0) + (+c.duration || 0)); });
      plan.scenes.forEach(function (sc, i) { files.push(new File([sc.svg], 'p289-' + T0.id + '-canh' + (i + 1) + '.svg', { type: 'image/svg+xml' })); });
      try { V._pro.pushUndo(); } catch (e) { /* bỏ qua */ }
      return Promise.resolve(V.importFiles({ target: { files: files, value: '' } })).then(function () {
        var S2 = V._state(), got = {};
        S2.clips.forEach(function (c) { if (!seen[c.id] && got[c.name] === undefined) got[c.name] = c; });
        var miss = files.filter(function (fl) { return !got[fl.name]; });
        if (miss.length) { toast('Chưa thêm đủ cảnh vào timeline (' + miss.length + ' tệp thiếu). Kiểm tra track đang khóa.'); return false; }
        files.forEach(function (fl, i) {
          var c = got[fl.name], p = plan.scenes[i];
          c.start = base + p.start; c.duration = p.dur; c.track = 1;
          c.motion = { from: clone(p.motion.from), to: clone(p.motion.to), easing: 'ease-in-out' };
          c.name = 'Cảnh ' + (i + 1) + ' · ' + T0.n;
        });
        plan.texts.forEach(function (t) {
          S2.clips.push({ id: rid('vt'), name: t.text.slice(0, 40), type: 'text', text: t.text, start: base + t.start, duration: t.dur, track: 3, captionStyle: clone(t.style) });
        });
        S2.duration = Math.max(S2.duration || 0, Math.ceil(base + plan.dur + 1));
        try { V.commit(); } catch (e) { /* bỏ qua */ }
        go('videoEngine');
        toast('Đã thêm “' + plan.name + '” (' + Math.round(plan.dur) + ' giây, 3 cảnh) vào timeline. Thay khung ảnh bằng ảnh hoặc video của bạn.');
        return true;
      });
    }).catch(function (e) { toast('Không thêm được mẫu video: ' + String(e && e.message || e).slice(0, 100)); return false; });
  }

  /* ---------- giao diện: một thẻ trong Thư viện mẫu ---------- */
  var FMT = [['poster', 'Poster'], ['slide', 'Slide'], ['web', 'Website 3D'], ['video', 'Video']];
  var state = { fmt: 'poster', pal: null };
  function initPal() { var L = paletteList(); if (!state.pal || !L.some(function (p) { return p.id === state.pal; })) state.pal = L[0].id; return state.pal; }
  function thumbOf(fmt, T0) {
    var r = rolesOf(T0, state.pal);
    if (fmt === 'poster') return docThumb(posterOf(T0), 240, 230);
    if (fmt === 'slide') return docThumb(deckOf(T0)[0], 240, 150);
    if (fmt === 'web') return '<img alt="" src="' + uri(siteThumb(T0, r)) + '" style="width:100%;height:100%;object-fit:cover;display:block">';
    return '<img alt="" src="' + uri(videoPlan(T0, state.pal).scenes[0].svg) + '" style="width:100%;height:100%;object-fit:cover;display:block">';
  }
  function cardHtml(fmt, T0) {
    var h = fmt === 'poster' ? 230 : 150, btns;
    btns = '<button type="button" class="btn btn-primary sm" data-a="use" data-f="' + T0.id + '">' + (fmt === 'web' ? 'Mở trong Web Engine' : fmt === 'video' ? 'Thêm vào timeline' : fmt === 'slide' ? 'Mở bộ slide' : 'Dùng mẫu') + '</button>';
    if (fmt === 'slide') btns += '<button type="button" class="btn btn-soft sm" data-a="add" data-f="' + T0.id + '">Thêm vào cuối</button>';
    var sub = { poster: 'Poster 1080×1350', slide: '4 trang 16:9', web: 'Cuộn 3D · ' + T0.mech, video: '12 giây · 3 cảnh' }[fmt];
    return '<div class="cv289-c"><div class="cv289-t" style="height:' + h + 'px">' + thumbOf(fmt, T0) + (fmt === 'video' ? '<span class="cv289-play" aria-hidden="true">▶</span>' : '') + '</div>'
      + '<div class="cv289-b"><b>' + esc(T0.n) + '</b><small>' + esc(T0.kind + ' · ' + sub) + '</small><div class="cv289-r">' + btns + '</div></div></div>';
  }
  function palOptions() {
    var L = paletteList(), groups = [], by = {}, h = '';
    L.forEach(function (p) { if (!by[p.group]) { by[p.group] = []; groups.push(p.group); } by[p.group].push(p); });
    groups.forEach(function (g) { h += '<optgroup label="' + esc(g) + '">' + by[g].map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === state.pal ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</optgroup>'; });
    return h;
  }
  function swatch() {
    var c = palById(state.pal).colors, el = $('#cv289-sw'); if (!el) return;
    el.innerHTML = ['primary', 'secondary', 'accent', 'surface'].map(function (k) { return '<i style="background:' + esc(c[k]) + '"></i>'; }).join('');
  }
  function renderGrid() {
    var g = $('#cv289-grid'); if (!g) return 0;
    initPal();
    var sel = $('#cv289-pal'); if (sel) { sel.innerHTML = palOptions(); sel.value = state.pal; }
    swatch();
    g.innerHTML = TPL.map(function (T0) { return cardHtml(state.fmt, T0); }).join('');
    var n = $('#cv289-count'); if (n) n.textContent = TPL.length + ' mẫu';
    var tabs = d.querySelectorAll('#cv289-card [data-fmt]');
    for (var i = 0; i < tabs.length; i++) { var on = tabs[i].getAttribute('data-fmt') === state.fmt; tabs[i].setAttribute('aria-selected', String(on)); tabs[i].className = 'btn sm ' + (on ? 'btn-primary' : 'btn-soft'); }
    return TPL.length;
  }
  function onClick(e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-fmt],[data-a]') : null;
    if (!t) return;
    if (t.hasAttribute('data-fmt')) { state.fmt = t.getAttribute('data-fmt'); renderGrid(); return; }
    var a = t.getAttribute('data-a'), id = t.getAttribute('data-f');
    if (state.fmt === 'poster') usePoster(id);
    else if (state.fmt === 'slide') useDeck(id, a === 'add');
    else if (state.fmt === 'web') useSite(id);
    else useVideo(id);
  }
  function setPal(id) { state.pal = id; cache = {}; renderGrid(); }
  function build() {
    var c = d.createElement('div');
    c.className = 'card'; c.id = 'cv289-card'; c.style.marginBottom = '14px';
    var top = '<div class="cardTop"><h3>Bộ mẫu thiết kế CANVIO</h3><span class="sub" id="cv289-count"></span></div>'
      + '<p class="tiny" style="margin:0 0 10px">10 mẫu dùng bảng màu Brand Kit, phông và icon của CANVIO. Ảnh để trống, gắn ảnh của bạn sau khi mở. Đổi bảng màu để cả bộ đổi theo.</p>'
      + '<div class="row cv289-bar" role="tablist" aria-label="Loại mẫu">';
    FMT.forEach(function (m) { top += '<button type="button" role="tab" class="btn btn-soft sm" data-fmt="' + m[0] + '" aria-selected="false">' + m[1] + '</button>'; });
    top += '</div><div class="row cv289-bar"><label class="cv289-lb" for="cv289-pal">Bảng màu</label><span id="cv289-sw" class="cv289-sw" aria-hidden="true"></span><select id="cv289-pal" class="cv289-sel" aria-label="Bảng màu"></select></div>'
      + '<div class="cv289-g" id="cv289-grid"></div>';
    c.innerHTML = top;
    c.addEventListener('click', onClick);
    c.addEventListener('change', function (e) { if (e.target && e.target.id === 'cv289-pal') setPal(e.target.value); });
    c.addEventListener('focusin', function (e) { if (e.target && e.target.id === 'cv289-pal') { var s = e.target, v = s.value; s.innerHTML = palOptions(); s.value = v; } });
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

  /* ---------- kiểm thử nội bộ ---------- */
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
  function iconKnown(id) { return iconD(id) !== ICON_FB.check || id === 'check'; }
  function tests() {
    var r = [], ok = function (n, c) { r.push({ n: n, ok: !!c }); }, pals = paletteList();
    ok('10 mẫu', TPL.length === 10 && TPL.every(function (t) { return POSTER[t.id] && MECH[t.mech] && COVER[t.cover]; }));
    ok('bảng màu: có Brand Kit/P261/P284', pals.length >= 4);
    ok('mọi bảng màu × tông: chữ, chữ phụ, chữ nút đạt tương phản ≥ 4,5', pals.every(function (p) {
      return ['light', 'dark', 'brand'].every(function (tn) { var q = roles(p.colors, tn); return cr(q.tx, q.bg) >= 4.5 && cr(q.mu, q.bg) >= 4.5 && cr(q.onAc, q.ac) >= 4.5 && cr(q.tx, q.panel) >= 4.5; });
    }));
    ok('icon đều có trong P145/P258', TPL.every(function (t) { return t.items.every(function (i) { return iconKnown(i[0]); }); }));
    ok('poster: 10 mẫu 1080×1350, lớp hợp lệ, bố cục khác nhau', (function () {
      var seen = {}, good = TPL.every(function (t) { var p = posterOf(t); seen[p.layers.map(function (l) { return l.type + Math.round(l.x) + ',' + Math.round(l.y); }).join('|')] = 1; return p.w === 1080 && p.h === 1350 && layersOk(p); });
      return good && Object.keys(seen).length === 10;
    })());
    ok('slide: 10 bộ × 4 trang 1280×720', TPL.every(function (t) { var s = deckOf(t); return s.length === 4 && s.every(function (x) { return x.w === 1280 && x.h === 720 && layersOk(x, 4); }); }));
    ok('khung ảnh trống là SVG hợp lệ (3 hình dạng)', ['rect', 'circle', 'arch'].every(function (sh) { return svgOk(slotSvg(rolesOf(TPL[0], state.pal), 400, 300, sh, 20)); }));
    ok('icon SVG hợp lệ', svgOk(tile(rolesOf(TPL[0], state.pal), 'briefcase', 96, 'solid')));
    ok('biểu đồ P260/dự phòng là SVG hợp lệ', TPL.every(function (t) { return svgOk(chartSvg(rolesOf(t, state.pal), t.chartTitle || 'Biểu đồ', t.labels || ['a', 'b'], t.values || [1, 2], 'bar')); }));
    ok('website: 10 mẫu, có 3D + giảm chuyển động + ảnh thay được', TPL.every(function (t) {
      var s = siteOf(t, state.pal);
      return s.html.indexOf('<script') < 0 && /<img class="s-img"/.test(s.html) && /animation-timeline/.test(s.css) && /preserve-3d|perspective/.test(s.css) && /prefers-reduced-motion/.test(s.css)
        && s.css.split('{').length === s.css.split('}').length && (s.html.match(/<div/g) || []).length === (s.html.match(/<\/div>/g) || []).length;
    }));
    ok('website: đủ 5 cơ chế 3D', ['ring', 'tunnel', 'flip', 'parallax', 'cube'].every(function (m) { return TPL.some(function (t) { return t.mech === m; }); }));
    ok('video: 10 kịch bản × (3 cảnh SVG, 6 chữ hợp lệ)', TPL.every(function (t) {
      var p = videoPlan(t, state.pal);
      return p.scenes.length === 3 && p.texts.length === 6 && p.scenes.every(function (s) { return svgOk(s.svg); }) && p.texts.every(function (x) { var z = x.style.fontSize; return z >= 18 && z <= 112 && ['top', 'center', 'bottom'].indexOf(x.style.position) >= 0 && x.dur > .2; });
    }));
    ok('thumbnail giữ đủ cỡ chữ của mọi lớp chữ', TPL.every(function (t) { var dc = posterOf(t), h = docThumb(dc, 240, 230), n = dc.layers.filter(function (l) { return l.type === 'text' || l.type === 'badge'; }).length; return (h.match(/font-size:/g) || []).length === n && n > 0; }));
    var failed = r.filter(function (x) { return !x.ok; });
    return { version: VER, total: r.length, passed: r.length - failed.length, failed: failed.map(function (x) { return x.n; }) };
  }

  w.CVStyleVaultP289 = {
    version: VER, templates: function () { return TPL.map(function (t) { return t.id; }); }, palettes: function () { return paletteList().map(function (p) { return p.id; }); },
    counts: function () { return { poster: TPL.length, slide: TPL.length, web: TPL.length, video: TPL.length }; },
    setPalette: setPal, thumb: docThumb, posterDoc: function (id) { return clone(posterOf(tpl(id))); }, deckDocs: function (id) { return clone(deckOf(tpl(id))); },
    site: function (id) { return siteOf(tpl(id), state.pal); }, videoPlan: function (id) { return videoPlan(tpl(id), state.pal); },
    usePoster: usePoster, useDeck: useDeck, useSite: useSite, useVideo: useVideo,
    mount: mount, render: renderGrid, select: function (fmt) { state.fmt = fmt; return renderGrid(); }, tests: tests
  };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})(window, document);

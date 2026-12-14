/* CANVIO P302 — Từ mẫu TalentCraft (P301) → Website cuộn 3D · SVG cho Figma · Script Blender.
 * Miễn phí, không API: website dùng CSS thuần (animation-timeline, container query) đưa vào Web Engine; Figma nhận SVG dán/nhập thẳng;
 * Blender chạy file .py (Scripting → Run) dựng cảnh phẳng nhiều lớp theo chiều sâu + camera chạy qua từng mục như cuộn trang. */
(function (w, d) {
  'use strict';
  if (!w || !d || w.CVWeb3dP302) return;
  var FF = 'font-' + 'family:';
  var ORDER = ['slide-cover', 'slide-stats', 'slide-steps', 'slide-team', 'slide-compare', 'slide-quote'];
  var STACK = { cvDisplay: "'Playfair Display',Georgia,serif", cvText: "'Be Vietnam Pro','Inter','Segoe UI',system-ui,sans-serif" };
  var FIG = { cvDisplay: 'Playfair Display', cvText: 'Be Vietnam Pro', orraSerif: 'Crimson Text', orraSans: 'DM Sans' };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function P() { return w.CVTemplateBankP301; }
  function r2(n) { return Math.round(n * 100) / 100; }

  /* ---------- kế hoạch: các mục cùng bảng màu ---------- */
  function plan(row) {
    var B = P(); if (!B || !row) return null;
    var rows = B.rows(), out = [], seen = {};
    function add(r) { if (r && !seen[r.id]) { seen[r.id] = 1; out.push({ row: r, doc: B.convert(r) }); } }
    var by = {}; rows.forEach(function (r) { if (r.pid === row.pid) by[r.lay] = r; });
    add(by['slide-cover'] || row);
    if (row.lay !== 'slide-cover') add(row);
    ORDER.forEach(function (l) { add(by[l]); });
    return { pal: row.pal, name: row.pal.name, sections: out, hero: row };
  }

  /* ---------- Website cuộn 3D ---------- */
  function layerHtml(L, dc, i, n) {
    var pc = function (v, t) { return r2(v / t * 100) + '%'; };
    var depth = Math.round(10 + (i / Math.max(1, n - 1)) * 150);
    var st = 'left:' + pc(L.x, dc.w) + ';top:' + pc(L.y, dc.h) + ';width:' + pc(L.w, dc.w) + ';height:' + pc(L.h, dc.h) + ';--z:' + depth + 'px;--i:' + i + ';opacity:' + L.opacity;
    if (L.rotate) st += ';rotate:' + L.rotate + 'deg';
    if (L.type === 'text') {
      var fs = r2(L.size / dc.w * 100) + 'cqw', ls = L.spacing ? ';letter-spacing:' + r2(L.spacing / dc.w * 100) + 'cqw' : '';
      return '<div class="w3-l w3-t" style="' + st + ';' + FF + (STACK[L.font] || STACK.cvText) + ';font-size:' + fs + ';font-weight:' + L.weight + ';line-height:' + L.lineHeight + ';color:' + L.color + ';text-align:' + L.align + ls + '">' + esc(L.text).replace(/\n/g, '<br>') + '</div>';
    }
    if (L.type === 'image') return '<img class="w3-l w3-i" alt="' + esc(L.altText || '') + '" src="' + esc(L.src) + '" style="' + st + ';border-radius:' + r2(L.radius / dc.w * 100) + 'cqw">';
    var rad = L.type === 'ellipse' ? '50%' : r2((L.radius || 0) / dc.w * 100) + 'cqw';
    return '<div class="w3-l w3-s" style="' + st + ';background:' + L.bg + ';border-radius:' + rad + '"></div>';
  }
  function siteOf(pl) {
    var pal = pl.pal, nav = ['Giới thiệu', 'Con số', 'Quy trình', 'Đội ngũ', 'Liên hệ'];
    var secs = pl.sections.map(function (s, k) {
      var dc = s.doc, bg = (s.row.t.doc.bg) || pal.paper;
      var inner = dc.layers.map(function (L, i) { return layerHtml(L, dc, i, dc.layers.length); }).join('');
      return '<section class="w3-sec" id="w3-' + k + '" style="--bg:' + bg + '"><div class="w3-pin"><div class="w3-stage" style="aspect-ratio:' + dc.w + '/' + dc.h + ';background:' + bg + '">' + inner + '</div></div></section>';
    }).join('');
    var html = '<div class="w3-root"><div class="w3-bar"></div><header class="w3-nav"><b class="w3-brand">TÊN THƯƠNG HIỆU</b><nav>' + nav.map(function (n, i) { return '<a href="#w3-' + Math.min(i, pl.sections.length - 1) + '">' + n + '</a>'; }).join('') + '</nav><a class="w3-cta" href="#w3-' + (pl.sections.length - 1) + '">Ứng tuyển ngay</a></header>'
      + '<span class="w3-blob w3-b1"></span><span class="w3-blob w3-b2"></span>' + secs
      + '<footer class="w3-foot"><b>TÊN THƯƠNG HIỆU</b><span>ten@congty.vn · 0900 000 000 · congty.vn</span></footer></div>';
    var ink = pal.ink, ac = pal.accent, paper = pal.paper;
    var css = 'body{margin:0}.w3-root{position:relative;background:' + paper + ';color:' + ink + ';' + FF + STACK.cvText + ';overflow-x:clip}'
      + '.w3-bar{position:fixed;left:0;top:0;height:3px;width:100%;background:' + ac + ';transform-origin:0 50%;transform:scaleX(0);z-index:9;animation:w3-prog linear both;animation-timeline:scroll(root)}'
      + '@keyframes w3-prog{to{transform:scaleX(1)}}'
      + '.w3-nav{position:sticky;top:0;z-index:8;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 5%;background:color-mix(in srgb,' + paper + ' 82%,transparent);backdrop-filter:blur(14px);border-bottom:1px solid color-mix(in srgb,' + ink + ' 12%,transparent)}'
      + '.w3-brand{letter-spacing:.14em;font-size:14px}.w3-nav nav{display:flex;gap:24px}.w3-nav nav a{color:' + ink + ';opacity:.7;text-decoration:none;font-size:14px;font-weight:600}.w3-nav nav a:hover{opacity:1}'
      + '.w3-cta{padding:10px 20px;border-radius:999px;background:' + ac + ';color:' + paper + ';font-weight:700;font-size:14px;text-decoration:none}'
      + '.w3-sec{position:relative;height:210vh}.w3-pin{position:sticky;top:56px;height:calc(100vh - 56px);display:grid;place-items:center;perspective:1500px;padding:2vh 3vw;box-sizing:border-box}'
      + '.w3-stage{position:relative;container-type:inline-size;width:min(100%,calc((100vh - 120px)*var(--ar,1.7778)));max-height:calc(100vh - 120px);border-radius:24px;overflow:visible;transform-style:preserve-3d;box-shadow:0 40px 90px -30px color-mix(in srgb,' + ink + ' 55%,transparent);animation:w3-stage linear both;animation-timeline:view();animation-range:entry 0% cover 55%}'
      + '@keyframes w3-stage{from{transform:rotateX(16deg) rotateY(-9deg) scale(.86);opacity:.2}to{transform:rotateX(0) rotateY(0) scale(1);opacity:1}}'
      + '.w3-l{position:absolute;box-sizing:border-box;margin:0;transform-style:preserve-3d;animation:w3-lay linear both;animation-timeline:view();animation-range:entry 5% cover 60%}'
      + '.w3-t{overflow:hidden;white-space:pre-wrap}.w3-i{object-fit:cover}'
      + '@keyframes w3-lay{from{transform:translate3d(0,calc(var(--i)*1.2px + 24px),calc(var(--z)*-2.4));opacity:0}to{transform:translate3d(0,0,var(--z));opacity:1}}'
      + '.w3-blob{position:fixed;z-index:0;width:36vmax;height:36vmax;border-radius:50%;background:' + ac + ';opacity:.11;filter:blur(70px);pointer-events:none}.w3-b1{left:-12vmax;top:8vh}.w3-b2{right:-14vmax;bottom:-6vh;background:' + pal.mid + '}'
      + '.w3-foot{position:relative;z-index:1;display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:28px 5%;border-top:1px solid color-mix(in srgb,' + ink + ' 14%,transparent);font-size:14px}.w3-foot span{opacity:.7}'
      + '@media(max-width:720px){.w3-nav nav{display:none}.w3-sec{height:170vh}.w3-pin{top:52px}.w3-stage{width:100%}}'
      + '@supports not (animation-timeline:view()){.w3-bar{display:none}.w3-stage,.w3-l{animation:none}.w3-l{transform:translateZ(var(--z))}}'
      + '@media (prefers-reduced-motion:reduce){.w3-bar,.w3-stage,.w3-l{animation:none!important}.w3-sec{height:auto}.w3-pin{position:relative;top:0;height:auto;padding:24px 4vw}}';
    return { html: html, css: css, title: 'Website 3D cuộn · ' + pal.name };
  }
  function waitFor(f, ms) { return new Promise(function (ok) { var t0 = Date.now(); (function loop() { var v; try { v = f(); } catch (e) { v = null; } if (v) return ok(v); if (Date.now() - t0 > ms) return ok(null); setTimeout(loop, 150); })(); }); }
  function say(t) { var e = d.getElementById('cv302-status'); if (e) e.textContent = t; try { if (w.CV && w.CV.toast) w.CV.toast(t); } catch (x) { /* bỏ qua */ } }
  function useSite(row) {
    var pl = plan(row); if (!pl) { say('Chưa có mẫu để dựng web'); return Promise.resolve(false); }
    var s = siteOf(pl);
    try { if (w.CV && w.CV.go) w.CV.go('webEngine'); } catch (e) { /* bỏ qua */ }
    return waitFor(function () { return w.CVWeb && typeof w.CVWeb.setComponents === 'function' && w.CVWeb; }, 9000).then(function (ed) {
      if (!ed) { say('Web Engine chưa sẵn sàng, thử lại sau giây lát'); return false; }
      ed.setComponents(s.html); ed.setStyle(s.css);
      try { if (w.CV.engines.web.save) w.CV.engines.web.save(); } catch (e) { /* bỏ qua */ }
      say('Đã dựng website 3D cuộn (' + pl.sections.length + ' mục) từ mẫu “' + row.name + '”. Cuộn trang để xem hiệu ứng chiều sâu.');
      return true;
    });
  }

  /* ---------- Figma: SVG nhiều khung ---------- */
  function wrapText(t, size, wd, lh) {
    var out = [];
    String(t).split('\n').forEach(function (par) {
      var words = par.split(/\s+/), cur = '', cw = size * .56;
      words.forEach(function (wd1) { var nx = cur ? cur + ' ' + wd1 : wd1; if (cur && nx.length * cw > wd) { out.push(cur); cur = wd1; } else cur = nx; });
      out.push(cur);
    });
    return out;
  }
  function figmaSvg(pl) {
    var gap = 120, y = 0, maxW = 0, parts = [];
    pl.sections.forEach(function (s, k) {
      var dc = s.doc, g = '<g id="Khung ' + (k + 1) + ' · ' + esc(s.row.name) + '" transform="translate(0 ' + y + ')">';
      g += '<rect id="Nền" width="' + dc.w + '" height="' + dc.h + '" fill="' + esc(s.row.t.doc.bg) + '"/>';
      dc.layers.forEach(function (L, i) {
        var tr = L.rotate ? ' transform="rotate(' + L.rotate + ' ' + r2(L.x + L.w / 2) + ' ' + r2(L.y + L.h / 2) + ')"' : '', op = L.opacity < 1 ? ' opacity="' + L.opacity + '"' : '';
        if (L.type === 'text') {
          var lines = wrapText(L.text, L.size, L.w, L.lineHeight), anchor = L.align === 'center' ? 'middle' : L.align === 'right' ? 'end' : 'start', ax = L.align === 'center' ? L.x + L.w / 2 : L.align === 'right' ? L.x + L.w : L.x;
          g += '<text id="Chữ ' + (i + 1) + '" font-family="' + (FIG[L.font] || FIG.cvText) + '" font-size="' + L.size + '" font-weight="' + L.weight + '" fill="' + esc(L.color) + '" text-anchor="' + anchor + '"' + (L.spacing ? ' letter-spacing="' + L.spacing + '"' : '') + op + tr + '>'
            + lines.map(function (ln, j) { return '<tspan x="' + r2(ax) + '" y="' + r2(L.y + L.size * (j * L.lineHeight + .9)) + '">' + esc(ln) + '</tspan>'; }).join('') + '</text>';
        } else if (L.type === 'image') {
          if (L.data) {
            var cid = 'c' + k + '_' + i;
            g += '<clipPath id="' + cid + '"><rect x="' + L.x + '" y="' + L.y + '" width="' + L.w + '" height="' + L.h + '" rx="' + (L.radius || 0) + '"/></clipPath><image id="Ảnh ' + (i + 1) + '" href="' + L.data + '" x="' + L.x + '" y="' + L.y + '" width="' + L.w + '" height="' + L.h + '" preserveAspectRatio="none" clip-path="url(#' + cid + ')"' + op + tr + '/>';
          } else {
            g += '<rect id="Ảnh giữ chỗ ' + (i + 1) + '" x="' + L.x + '" y="' + L.y + '" width="' + L.w + '" height="' + L.h + '" rx="' + (L.radius || 0) + '" fill="#D7DCE3"' + op + tr + '/>';
          }
        } else if (L.type === 'ellipse') {
          g += '<ellipse id="Hình ' + (i + 1) + '" cx="' + r2(L.x + L.w / 2) + '" cy="' + r2(L.y + L.h / 2) + '" rx="' + r2(L.w / 2) + '" ry="' + r2(L.h / 2) + '" fill="' + esc(L.bg) + '"' + op + tr + '/>';
        } else {
          g += '<rect id="Hình ' + (i + 1) + '" x="' + L.x + '" y="' + L.y + '" width="' + L.w + '" height="' + L.h + '" rx="' + (L.radius || 0) + '" fill="' + esc(L.bg) + '"' + op + tr + '/>';
        }
      });
      g += '</g>'; parts.push(g); y += dc.h + gap; maxW = Math.max(maxW, dc.w);
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + maxW + '" height="' + (y - gap) + '" viewBox="0 0 ' + maxW + ' ' + (y - gap) + '">' + parts.join('') + '</svg>';
  }

  /* ---------- Blender: script bpy ---------- */
  function lin(hex) { var h = String(hex || '#000000'); if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; var c = [1, 3, 5].map(function (i) { return (parseInt(h.slice(i, i + 2), 16) || 0) / 255; }); return c; }
  function pyStr(s) { return JSON.stringify(String(s)); }
  function blenderPy(pl) {
    var secs = pl.sections.map(function (s) {
      var dc = s.doc;
      return '    {"name": ' + pyStr(s.row.name) + ', "w": ' + dc.w + ', "h": ' + dc.h + ', "bg": "' + s.row.t.doc.bg + '", "layers": [\n'
        + dc.layers.map(function (L) {
          if (L.type === 'text') return '        ("text", ' + L.x + ', ' + L.y + ', ' + L.w + ', ' + L.h + ', "' + L.color + '", ' + L.opacity + ', ' + (L.rotate || 0) + ', ' + pyStr(L.text) + ', ' + L.size + ', ' + L.weight + ', "' + L.align + '", ' + L.lineHeight + '),';
          if (L.type === 'image') return '        ("image", ' + L.x + ', ' + L.y + ', ' + L.w + ', ' + L.h + ', "#D7DCE3", ' + L.opacity + ', ' + (L.rotate || 0) + ', ' + pyStr(L.data || '') + ', 0, 0, "left", 1),';
          return '        ("' + (L.type === 'ellipse' ? 'ellipse' : 'rect') + '", ' + L.x + ', ' + L.y + ', ' + L.w + ', ' + L.h + ', "' + L.bg + '", ' + L.opacity + ', ' + (L.rotate || 0) + ', "", 0, 0, "left", 1),';
        }).join('\n') + '\n    ]},';
    }).join('\n');
    return '# CANVIO · Cảnh Blender cuộn 3D — mẫu "' + pl.name + '"\n'
      + '# Cách dùng: Blender (miễn phí) → tab Scripting → Open file này → Run Script. Phát (Space) để xem camera chạy qua từng mục như cuộn trang.\n'
      + '# Chữ dùng phông mặc định của Blender; muốn đổi phông, điền đường dẫn .ttf vào FONT_PATH.\n'
      + 'import bpy, math, base64, os, tempfile\n\nFONT_PATH = ""\nPX = 0.01          # 100 px = 1 mét\nGAP = 14.0         # khoảng cách giữa các mục (trục Y)\nLAYER_STEP = 0.03  # độ sâu giữa các lớp\nFRAMES_PER_SECTION = 72\n\n'
      + 'SECTIONS = [\n' + secs + '\n]\n\n'
      + 'def lin(hexv):\n    h = hexv.lstrip("#")\n    c = [int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4)]\n    return [((v / 12.92) if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4) for v in c]\n\n'
      + 'def material(name, hexv, alpha):\n    m = bpy.data.materials.new(name)\n    m.use_nodes = True\n    n = m.node_tree.nodes\n    n.clear()\n    out = n.new("ShaderNodeOutputMaterial")\n    em = n.new("ShaderNodeEmission")\n    em.inputs[0].default_value = lin(hexv) + [1.0]\n    if alpha < 0.999:\n        tr = n.new("ShaderNodeBsdfTransparent")\n        mix = n.new("ShaderNodeMixShader")\n        mix.inputs[0].default_value = alpha\n        m.node_tree.links.new(tr.outputs[0], mix.inputs[1])\n        m.node_tree.links.new(em.outputs[0], mix.inputs[2])\n        m.node_tree.links.new(mix.outputs[0], out.inputs[0])\n        try:\n            m.blend_method = "BLEND"\n        except Exception:\n            pass\n    else:\n        m.node_tree.links.new(em.outputs[0], out.inputs[0])\n    return m\n\n'
      + 'def img_material(name, data, alpha):\n    # ảnh nhúng sẵn trong script (data:image/jpeg;base64,...) → ghi ra thư mục tạm rồi đóng gói vào .blend\n    raw = base64.b64decode(data.split(",", 1)[1])\n    p = os.path.join(tempfile.gettempdir(), name + ".jpg")\n    with open(p, "wb") as fh:\n        fh.write(raw)\n    img = bpy.data.images.load(p)\n    img.pack()\n    m = bpy.data.materials.new(name)\n    m.use_nodes = True\n    n = m.node_tree.nodes\n    n.clear()\n    out = n.new("ShaderNodeOutputMaterial")\n    em = n.new("ShaderNodeEmission")\n    tx = n.new("ShaderNodeTexImage")\n    tx.image = img\n    m.node_tree.links.new(tx.outputs[0], em.inputs[0])\n    m.node_tree.links.new(em.outputs[0], out.inputs[0])\n    return m\n\ndef place(obj, x, y, w, h, dw, dh, sy, ry):\n    obj.location = (((x + w / 2.0) - dw / 2.0) * PX, sy - ry, -((y + h / 2.0) - dh / 2.0) * PX)\n    obj.rotation_euler = (math.radians(90), 0, 0)\n\n'
      + 'bpy.ops.wm.read_factory_settings(use_empty=True)\nscene = bpy.context.scene\nscene.render.resolution_x = SECTIONS[0]["w"]\nscene.render.resolution_y = SECTIONS[0]["h"]\nfor eng in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):\n    try:\n        scene.render.engine = eng\n        break\n    except Exception:\n        continue\ntry:\n    scene.view_settings.view_transform = "Standard"\nexcept Exception:\n    pass\n'
      + 'world = bpy.data.worlds.new("CANVIO")\nworld.use_nodes = True\nscene.world = world\nbg = world.node_tree.nodes.get("Background")\nif bg:\n    bg.inputs[0].default_value = lin(SECTIONS[0]["bg"]) + [1.0]\n\n'
      + 'font = None\nif FONT_PATH:\n    try:\n        font = bpy.data.fonts.load(FONT_PATH)\n    except Exception:\n        font = None\n\n'
      + 'COLLS = []\nALIGN = {"left": "LEFT", "center": "CENTER", "right": "RIGHT"}\nfov = math.radians(40)\nkeys = []\nfor si, sec in enumerate(SECTIONS):\n    sy = si * GAP\n    coll = bpy.data.collections.new("Muc %d - %s" % (si + 1, sec["name"]))\n    scene.collection.children.link(coll)\n    COLLS.append(coll)\n'
      + '    dw, dh = sec["w"], sec["h"]\n    # nền mục\n    bpy.ops.mesh.primitive_plane_add(size=1)\n    plane = bpy.context.active_object\n    plane.scale = (dw * PX, dh * PX, 1)\n    plane.location = (0, sy + 0.001, 0)\n    plane.rotation_euler = (math.radians(90), 0, 0)\n    plane.data.materials.append(material("nen%d" % si, sec["bg"], 1.0))\n    coll.objects.link(plane)\n    bpy.context.scene.collection.objects.unlink(plane)\n'
      + '    for li, L in enumerate(sec["layers"]):\n        kind, x, y, lw, lh, col, op, rot, text, size, weight, align, lh_ = L\n        ry = (li + 1) * LAYER_STEP\n        if kind == "text":\n            cu = bpy.data.curves.new("t%d_%d" % (si, li), "FONT")\n            cu.body = text\n            cu.size = size * PX * 0.78\n            cu.align_x = ALIGN.get(align, "LEFT")\n            cu.space_line = lh_\n            cu.text_boxes[0].width = lw * PX\n            if font:\n                cu.font = font\n            ob = bpy.data.objects.new("t%d_%d" % (si, li), cu)\n            ax = x + (lw / 2.0 if align == "center" else lw if align == "right" else 0)\n            ob.location = ((ax - dw / 2.0) * PX, sy - ry, -(y - dh / 2.0) * PX - size * PX * 0.75)\n            ob.rotation_euler = (math.radians(90), 0, math.radians(-rot))\n            cu.materials.append(material("m%d_%d" % (si, li), col, op))\n            coll.objects.link(ob)\n        else:\n            if kind == "ellipse":\n                bpy.ops.mesh.primitive_circle_add(vertices=64, radius=0.5, fill_type="NGON")\n            else:\n                bpy.ops.mesh.primitive_plane_add(size=1)\n            ob = bpy.context.active_object\n            ob.scale = (lw * PX, lh * PX, 1)\n            place(ob, x, y, lw, lh, dw, dh, sy, ry)\n            ob.rotation_euler = (math.radians(90), 0, math.radians(-rot))\n            ob.data.materials.append(img_material("m%d_%d" % (si, li), text, op) if (kind == "image" and text) else material("m%d_%d" % (si, li), col, op))\n            coll.objects.link(ob)\n            bpy.context.scene.collection.objects.unlink(ob)\n'
      + '    dist = (dw * PX / 2.0) / math.tan(fov / 2.0) * 1.08\n    keys.append((si, sy - dist))\n\n'
      + '# Hoạt hình: từng lớp nảy ra khi camera tới mục (scale 0 → 1, lần lượt)\nfor si, coll in enumerate(COLLS):\n    fa = 1 + si * FRAMES_PER_SECTION\n    for li, ob in enumerate(list(coll.objects)[1:]):\n        s0 = tuple(ob.scale)\n        t0 = max(1, fa - 36 + min(li, 60) * 0.5)\n        ob.scale = (0.001, 0.001, 0.001)\n        ob.keyframe_insert("scale", frame=t0)\n        ob.scale = s0\n        ob.keyframe_insert("scale", frame=t0 + 14)\n\n'
      + 'cam_data = bpy.data.cameras.new("CANVIO_Camera")\ncam_data.angle = fov\ncam = bpy.data.objects.new("CANVIO_Camera", cam_data)\nscene.collection.objects.link(cam)\nscene.camera = cam\nfor si, cy in keys:\n    f = 1 + si * FRAMES_PER_SECTION\n    sway = (-1) ** si * 0.35\n    cam.location = (sway, cy, 0.0)\n    cam.rotation_euler = (math.radians(90), 0, math.radians(sway * -2.0))\n    cam.keyframe_insert("location", frame=f)\n    cam.keyframe_insert("rotation_euler", frame=f)\nscene.frame_start = 1\nscene.frame_end = 1 + (len(keys) - 1) * FRAMES_PER_SECTION\nscene.frame_set(1)\nprint("CANVIO: da dung %d muc, %d khung hinh." % (len(keys), scene.frame_end))\n';
  }

  /* ---------- tải / chép ---------- */
  function dl(name, text, mime) {
    var b = new w.Blob([text], { type: mime || 'text/plain' }), u = w.URL.createObjectURL(b), a = d.createElement('a');
    a.href = u; a.download = name; d.body.appendChild(a); a.click(); a.remove(); w.setTimeout(function () { w.URL.revokeObjectURL(u); }, 4000);
  }
  function slug(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase() || 'canvio'; }
  function copy(t) { return (w.navigator.clipboard && w.navigator.clipboard.writeText ? w.navigator.clipboard.writeText(t) : Promise.reject()).then(function () { return true; }, function () { var a = d.createElement('textarea'); a.value = t; d.body.appendChild(a); a.select(); var ok = false; try { ok = d.execCommand('copy'); } catch (e) { ok = false; } a.remove(); return ok; }); }
  function cur() { var B = P(); return B && B.selected ? B.selected() : null; }
  function doFigma(row, mode) { var pl = plan(row || cur()); if (!pl) { say('Chọn một mẫu trước'); return Promise.resolve(false); } var s = figmaSvg(pl); if (mode === 'copy') return copy(s).then(function (ok) { if (ok) { say('Đã chép SVG. Mở Figma → dán (Ctrl+V).'); return true; } dl('canvio-' + slug(pl.name) + '-figma.svg', s, 'image/svg+xml'); say('Không chép được nên đã tải SVG. Figma: kéo thả file vào canvas.'); return true; }); dl('canvio-' + slug(pl.name) + '-figma.svg', s, 'image/svg+xml'); say('Đã tải SVG. Figma: kéo thả file vào canvas.'); return Promise.resolve(true); }
  function doBlender(row) { var pl = plan(row || cur()); if (!pl) { say('Chọn một mẫu trước'); return false; } dl('canvio-' + slug(pl.name) + '-blender.py', blenderPy(pl), 'text/x-python'); say('Đã tải script. Blender: Scripting → Open → Run Script.'); return true; }

  /* ---------- giao diện: thêm nút vào thẻ chi tiết của P301 ---------- */
  var CSS = '.cv302-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.cv302-hint{margin-top:6px}';
  function mount() {
    var host = d.querySelector('#cv301-edit'); if (!host) return false;
    if (d.getElementById('cv302-row')) return true;
    var st = d.createElement('style'); st.id = 'cv302-css'; st.textContent = CSS; d.head.appendChild(st);
    var row = d.createElement('div'); row.id = 'cv302-row'; row.className = 'cv302-row';
    row.innerHTML = '<button type="button" class="btn btn-primary sm" id="cv302-web">Dựng web cuộn 3D</button><button type="button" class="btn btn-soft sm" id="cv302-fig">Figma</button><button type="button" class="btn btn-soft sm" id="cv302-bl">Blender</button>';
    var hint = d.createElement('div'); hint.className = 'tiny cv302-hint'; hint.id = 'cv302-status'; hint.setAttribute('role', 'status'); hint.setAttribute('aria-live', 'polite');
    hint.textContent = 'Từ mẫu đã chọn: web cuộn 3D · SVG dán vào Figma · script Blender.';
    host.appendChild(row); host.appendChild(hint);
    row.querySelector('#cv302-web').addEventListener('click', function () { useSite(); });
    row.querySelector('#cv302-fig').addEventListener('click', function () { doFigma(null, 'copy'); });
        row.querySelector('#cv302-bl').addEventListener('click', function () { doBlender(); });
    return true;
  }
  w.CVWeb3dP302 = {
    version: '302.0.0', plan: plan, siteOf: siteOf, figmaSvg: figmaSvg, blenderPy: blenderPy, useSite: useSite, mount: mount,
    tests: function () {
      var t = [], B = P(); function ck(n, c) { t.push([n, !!c]); }
      var row = B && B.rows().filter(function (r) { return r.lay === 'poster-hero'; })[0], pl = plan(row);
      ck('kế hoạch >= 6 mục', pl && pl.sections.length >= 6);
      var s = siteOf(pl); ck('web có 3D + cuộn', /animation-timeline:view\(\)/.test(s.css) && /perspective:/.test(s.css) && /translate3d/.test(s.css));
      ck('web có giảm chuyển động', /prefers-reduced-motion/.test(s.css) && /@supports not/.test(s.css));
      ck('web đủ mục', (s.html.match(/class="w3-sec"/g) || []).length === pl.sections.length);
      var f = figmaSvg(pl), doc = new w.DOMParser().parseFromString(f, 'image/svg+xml');
      ck('SVG Figma hợp lệ', !doc.getElementsByTagName('parsererror').length && doc.getElementsByTagName('g').length >= pl.sections.length && !/<script|foreignObject|on\w+=/i.test(f));
      var py = blenderPy(pl); ck('script Blender có cảnh + camera', /import bpy/.test(py) && /keyframe_insert/.test(py) && /SECTIONS = \[/.test(py) && py.split('\n').length > 80);
      return { passed: t.filter(function (x) { return x[1]; }).length, total: t.length, failed: t.filter(function (x) { return !x[1]; }).map(function (x) { return x[0]; }) };
    }
  };
  function boot() { var n = 0, iv = w.setInterval(function () { if (mount() || ++n > 120) w.clearInterval(iv); }, 500); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);

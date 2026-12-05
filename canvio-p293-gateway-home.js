/* CANVIO P293 — Cổng khoá + Tổng quan "Aurora Mesh" đồng bộ Spatial.
   Additive: không xoá khối cũ (chỉ ẩn bằng CSS), không kho dữ liệu mới, không mạng, không phụ thuộc ngoài.
   Owners được uỷ quyền: CV.go (điều hướng), #ws-jin/#ws-jgo/#ws-jobs[data-j] (router việc), #cv250-home (trọn bộ từ brief),
   CV229.setTheme/state (theme Spatial), CVShield (khoá PIN — form #sh-lf giữ nguyên). API: window.CVGatewayHomeP293. */
(function (w, d) {
  'use strict';
  if (w.CVGatewayHomeP293) return;
  var VERSION = '293.0.0';

  /* ---------- Bảng màu theo từng theme Spatial (3 màu + màu chữ trên nút) ---------- */
  var THEMES = [
    { id: 'glass',     name: 'Glass',      a: '#0a6cb8', b: '#2563eb', c: '#22d3ee', on: '#ffffff' },
    { id: 'midnight',  name: 'Midnight',   a: '#8297f0', b: '#a78bfa', c: '#38bdf8', on: '#0b1220' },
    { id: 'aurora',    name: 'Aurora',     a: '#655dc9', b: '#a855f7', c: '#22d3ee', on: '#ffffff' },
    { id: 'cyber',     name: 'Cyber',      a: '#00e5ff', b: '#ff2bd6', c: '#7c3aed', on: '#06060d' },
    { id: 'graffiti',  name: 'Graffiti',   a: '#ff3d9a', b: '#a855f7', c: '#38bdf8', on: '#0b0b10' },
    { id: 'neonlight', name: 'Neon Light', a: '#0a6cb8', b: '#7c3aed', c: '#22d3ee', on: '#ffffff' }
  ];

  /* ---------- Dữ liệu: 5 không gian (gộp ws-cards + launch + hub) ---------- */
  var SPACES = [
    { k: 'design', t: 'Thiết kế', s: 'Poster, dàn trang, vector, thương hiệu, đa kích thước.',
      tools: [['poster', 'Poster Studio'], ['layoutFoundry', 'Dàn trang'], ['vectorForge', 'Vector'], ['designEngine', 'Design Engine']],
      i: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.6-1.2.2-2.5 1.6-2.5H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r=".8"/><circle cx="10" cy="7" r=".8"/><circle cx="15" cy="7.5" r=".8"/>' },
    { k: 'web', t: 'Website & hồ sơ', s: 'Website, CV, portfolio chỉ từ một mô tả.',
      tools: [['autodesign', 'Auto Design'], ['cvstudio', 'CV Studio'], ['web', 'Website Builder'], ['webEngine', 'Web Engine']],
      i: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>' },
    { k: 'media', t: 'Ảnh & video', s: 'Chỉnh ảnh, AI ảnh, dựng video và motion.',
      tools: [['pixelStudio', 'Pixel Atelier'], ['colorStudio', 'Luma Develop'], ['clarityLab', 'Clarity Lab'], ['imageStudio', 'AI ảnh · Prompt']],
      i: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z"/>' },
    { k: 'project', t: 'Dự án & xuất', s: 'Quản lý dự án, kho tài nguyên, xuất bản, cộng tác.',
      tools: [['projects', 'Dự án'], ['export', 'Xuất bản'], ['collab', 'Cộng tác'], ['hub', 'Kho tài nguyên']],
      i: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>' },
    { k: 'ai', t: 'AI & cài đặt', s: 'Trợ lý AI, prompt, trọn bộ từ một brief.',
      tools: [['studio', 'AI Studio'], ['one', 'Tạo trọn bộ'], ['promptForge', 'Prompt Forge'], ['creativeHub', 'Creative Hub']],
      i: '<path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/>' }
  ];
  var CHIPS = [['poster', 'Poster / bài đăng'], ['slide', 'Slide họp'], ['cv', 'CV xin việc'], ['web', 'Website giới thiệu'],
               ['export', 'Xuất trọn bộ'], ['review', 'Soát chữ'], ['kit', 'Kho thành phần']];
  var JOB_FALLBACK = { poster: 'poster', slide: 'poster', cv: 'cvstudio', web: 'web', export: 'export', review: 'poster', kit: 'hub' };

  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function go(p) { try { if (w.CV && CV.go) CV.go(p); } catch (e) { /* điều hướng không được làm hỏng UI */ } }
  function curTheme() { try { return (w.CV229 && CV229.state().theme) || 'graffiti'; } catch (e) { return 'graffiti'; } }
  function themeById(id) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i]; return THEMES[4]; }
  function svg(path) { var inner = path.charAt(0) === '<' ? path : '<path d="' + path + '"/>'; return '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>'; }

  /* ---------- CSS ---------- */
  function baseCss() {
    var t = THEMES.map(function (x) {
      var sel = 'body.cv229-theme-' + x.id;
      return sel + '{--kc-a:' + x.a + ';--kc-b:' + x.b + ';--kc-c:' + x.c + ';--kc-on:' + x.on + '}';
    }).join('\n');
    return [
      '@property --kc-a{syntax:"<color>";inherits:true;initial-value:#ff3d9a}',
      '@property --kc-b{syntax:"<color>";inherits:true;initial-value:#a855f7}',
      '@property --kc-c{syntax:"<color>";inherits:true;initial-value:#38bdf8}',
      '@property --kc-on{syntax:"<color>";inherits:true;initial-value:#0b0b10}',
      'body{--kc-a:#ff3d9a;--kc-b:#a855f7;--kc-c:#38bdf8;--kc-on:#0b0b10;transition:--kc-a .8s ease,--kc-b .8s ease,--kc-c .8s ease,--kc-on .8s ease}',
      t,
      'body.cv229-theme-cyber{--kc-a:#00e5ff;--kc-b:#ff2bd6;--kc-c:#7c3aed;--kc-on:#06060d}',

      /* --- ẩn khối cũ đã được gộp (vẫn nằm trong DOM) --- */
      'html body #page-home>:is(#cvHero,#ws-jobs,#ws-cards,#l43-more,#cv-hub110,#cvux-onboarding,#cvux-home-launch,#ws-mgl,.hero,.grid.g4,.split2,.cvQuick){display:none!important}',
      'html body #page-home.active{display:flex!important;flex-direction:column;gap:22px}',
      'html body #page-home>#kc-home{order:1}',
      'html body #page-home>#l43-recent{order:2}',
      'html body #page-home>#cvhs-workflows{order:3}',
      'html body #page-home>#ws-obc{order:4}',
      'html body #page-home>:is(#l43-recent,#cvhs-workflows,#ws-obc){width:100%;max-width:1320px;margin-inline:auto;box-sizing:border-box;border-radius:24px;border:1px solid var(--line);background:color-mix(in srgb,var(--surface) 92%,var(--kc-a) 2%);box-shadow:0 12px 40px color-mix(in srgb,var(--kc-a) 8%,transparent)}',

      'html body #cv150-skins{display:none!important}',
      'html body #kc-home#kc-home .kc-h1 .kc-grad{font-size:inherit!important;font-weight:inherit!important;letter-spacing:inherit!important}',
      /* --- khung --- */
      '#kc-home{position:relative;width:100%;max-width:1320px;margin-inline:auto;display:grid;gap:26px;color:var(--ink);font-family:var(--cv-ui-font,"Inter","Segoe UI",system-ui,sans-serif)}',
      '#kc-home *{box-sizing:border-box}',
      '#kc-home button{font-family:inherit;cursor:pointer}',
      '#kc-home :focus-visible{outline:3px solid color-mix(in srgb,var(--kc-a) 55%,transparent);outline-offset:2px}',
      '.kc-hero{position:relative;overflow:hidden;isolation:isolate;border-radius:34px;padding:clamp(24px,4.2vw,60px);display:grid;grid-template-columns:minmax(0,1.04fr) minmax(0,.96fr);gap:28px;align-items:center;min-height:540px;',
      ' border:1px solid color-mix(in srgb,var(--kc-a) 20%,var(--line));',
      ' background:radial-gradient(60% 80% at 6% 0%,color-mix(in srgb,var(--kc-c) 13%,transparent),transparent 62%),radial-gradient(52% 70% at 100% 8%,color-mix(in srgb,var(--kc-b) 12%,transparent),transparent 62%),radial-gradient(70% 62% at 58% 105%,color-mix(in srgb,var(--kc-a) 10%,transparent),transparent 66%),var(--bg)}',
      '.kc-blob{position:absolute;z-index:-1;border-radius:50%;filter:blur(90px);opacity:.22;pointer-events:none;will-change:transform}',
      '.kc-blob.b1{width:340px;height:340px;left:-80px;top:-60px;background:var(--kc-c);animation:kc-drift1 16s ease-in-out infinite alternate}',
      '.kc-blob.b2{width:420px;height:420px;right:-120px;top:10%;background:var(--kc-b);animation:kc-drift2 19s ease-in-out infinite alternate}',
      '.kc-blob.b3{width:360px;height:360px;left:38%;bottom:-170px;background:var(--kc-a);animation:kc-drift3 22s ease-in-out infinite alternate}',
      '.kc-hero::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:0;background:radial-gradient(circle at var(--kc-fx,80%) var(--kc-fy,70%),color-mix(in srgb,var(--kc-a) 18%,transparent),transparent 42%)}',
      '.kc-hero.kc-flash::after{animation:kc-flash .95s ease-out}',

      /* --- cột trái --- */
      '.kc-left{display:grid;gap:20px;align-content:center;min-width:0}',
      '.kc-badge{justify-self:start;display:inline-flex;align-items:center;gap:9px;padding:8px 14px;border-radius:999px;font-size:13px;font-weight:700;color:var(--cv-accent-ink,var(--kc-a));background:color-mix(in srgb,var(--surface) 82%,transparent);border:1px solid color-mix(in srgb,var(--kc-a) 22%,var(--line));box-shadow:0 6px 20px color-mix(in srgb,var(--kc-a) 10%,transparent);backdrop-filter:blur(10px)}',
      '.kc-badge svg{width:15px;height:15px;color:var(--kc-a)}',
      'html body #kc-home#kc-home .kc-h1{margin:0;font-size:clamp(32px,3.9vw,56px)!important;line-height:1.04!important;font-weight:800!important;letter-spacing:-.035em!important;color:var(--ink);text-wrap:balance}',
      '.kc-grad{white-space:nowrap;background:linear-gradient(100deg,var(--kc-a),var(--kc-b));background-size:100% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;padding-bottom:.08em}',
      '.kc-lead{margin:0;max-width:56ch;font-size:clamp(14.5px,1.25vw,17px);line-height:1.65;color:var(--ink-2)}',
      '.kc-search{display:flex;align-items:center;gap:8px;max-width:640px;padding:7px 7px 7px 18px;border-radius:999px;background:color-mix(in srgb,var(--surface) 90%,transparent);border:1px solid color-mix(in srgb,var(--kc-a) 18%,var(--line));box-shadow:0 8px 24px color-mix(in srgb,var(--kc-a) 8%,transparent);transition:box-shadow .25s,border-color .25s}',
      '.kc-search:focus-within{border-color:var(--kc-a);box-shadow:0 0 0 4px color-mix(in srgb,var(--kc-a) 22%,transparent),0 8px 24px color-mix(in srgb,var(--kc-a) 10%,transparent)}',
      '.kc-search svg{flex:0 0 auto;width:20px;height:20px;color:var(--ink-3)}',
      'html body #kc-home .kc-search input{flex:1 1 auto;min-width:0;height:44px;border:0!important;outline:0!important;background:transparent!important;box-shadow:none!important;color:var(--ink);font:500 15px/1.3 var(--cv-ui-font,system-ui,sans-serif);padding:0 4px}',
      '.kc-search input::placeholder{color:var(--ink-3)}',
      '.kc-go{flex:0 0 auto;height:44px;padding:0 22px;border-radius:999px;border:0!important;font-weight:800;font-size:14px;color:var(--kc-on)!important;background:linear-gradient(120deg,var(--kc-a),color-mix(in srgb,var(--kc-a) 72%,var(--kc-b)))!important;box-shadow:0 8px 22px color-mix(in srgb,var(--kc-a) 20%,transparent);transition:transform .2s,box-shadow .2s,filter .2s}',
      '.kc-go:hover{transform:translateY(-1px);filter:brightness(1.05);box-shadow:0 8px 18px color-mix(in srgb,var(--kc-a) 26%,transparent)}',
      '.kc-chips{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
      '.kc-chips>span{font-size:13px;color:var(--ink-3);margin-right:2px}',
      '.kc-chip{height:36px;padding:0 15px;border-radius:999px;font-size:13px;font-weight:650;color:var(--ink)!important;background:color-mix(in srgb,var(--surface) 86%,transparent)!important;border:1px solid var(--line)!important;transition:transform .18s,border-color .18s,background .18s,color .18s}',
      '.kc-chip:hover{transform:translateY(-1px);border-color:var(--kc-a)!important;color:var(--kc-a)!important}',
      '.kc-chip.alt{color:var(--kc-on)!important;border-color:transparent!important;background:var(--kc-a)!important}',
      '.kc-chip.alt:hover{color:var(--kc-on)!important;filter:brightness(1.06)}',

      /* --- cột phải: cụm thẻ nổi --- */
      '.kc-art{position:relative;min-height:430px;min-width:0;perspective:1200px}',
      '.kc-slab{position:absolute;left:3%;top:12%;width:64%;height:66%;border-radius:32px;rotate:-6deg;background:linear-gradient(150deg,color-mix(in srgb,var(--kc-a) 55%,var(--surface)),color-mix(in srgb,var(--kc-b) 55%,var(--surface)));box-shadow:0 24px 50px color-mix(in srgb,var(--kc-a) 14%,transparent);animation:kc-slab 9s ease-in-out infinite alternate}',
      '.kc-card{position:absolute;overflow:hidden;border-radius:24px;background:var(--surface);border:5px solid color-mix(in srgb,var(--surface) 92%,transparent);box-shadow:0 18px 40px color-mix(in srgb,var(--kc-a) 10%,rgba(0,0,0,.12));color:var(--ink)}',
      '.kc-poster{right:2%;top:2%;width:50%;height:50%;rotate:6deg;animation:kc-f1 7s ease-in-out infinite}',
      '.kc-web{left:8%;bottom:6%;width:50%;height:42%;rotate:-4deg;animation:kc-f2 8s ease-in-out infinite}',
      '.kc-line{display:block;height:8px;border-radius:99px;background:color-mix(in srgb,var(--ink) 14%,transparent)}',
      '.kc-poster .kc-pt{height:52%;background:linear-gradient(135deg,var(--kc-a),color-mix(in srgb,var(--kc-a) 70%,var(--kc-b)));position:relative}',
      '.kc-poster .kc-pt::after{content:"";position:absolute;right:12%;bottom:-22%;width:46%;aspect-ratio:1;border-radius:50%;background:var(--kc-c);opacity:.55}',
      '.kc-poster .kc-pt b{position:absolute;left:12%;top:16%;font-size:clamp(12px,1.5vw,19px);line-height:1.05;font-weight:900;color:var(--kc-on);letter-spacing:-.02em}',
      '.kc-poster .kc-bd{padding:14px;display:grid;gap:8px}',
      '.kc-web .kc-bar{height:22px;display:flex;align-items:center;gap:5px;padding:0 10px;background:color-mix(in srgb,var(--ink) 7%,var(--surface))}',
      '.kc-web .kc-bar i{width:7px;height:7px;border-radius:50%;background:color-mix(in srgb,var(--ink) 25%,transparent)}',
      '.kc-web .kc-bd{padding:14px;display:grid;gap:9px}',
      '.kc-web .kc-cta{width:46%;height:20px;border-radius:99px;background:linear-gradient(120deg,var(--kc-a),color-mix(in srgb,var(--kc-a) 72%,var(--kc-b)))}',
      '.kc-tl{position:absolute;right:0;bottom:2%;width:46%;display:grid;gap:7px;padding:12px 14px;border-radius:20px;background:color-mix(in srgb,var(--surface) 94%,transparent);border:1px solid var(--line);box-shadow:0 18px 44px color-mix(in srgb,var(--kc-a) 20%,rgba(0,0,0,.14));animation:kc-f3 6.5s ease-in-out infinite}',
      '.kc-tl small{font-size:12px;font-weight:800;letter-spacing:.14em;color:var(--ink-3)}',
      '.kc-tl b{font-size:clamp(14px,1.3vw,17px);font-weight:800;color:var(--ink);letter-spacing:-.02em;transition:opacity .3s}',
      '.kc-sw{display:flex;gap:7px;flex-wrap:wrap}',
      '.kc-sw button{width:24px;height:24px;border-radius:50%;padding:0;border:2px solid var(--surface)!important;background:conic-gradient(from 200deg,var(--sa),var(--sb),var(--sc),var(--sa))!important;box-shadow:0 0 0 1px var(--line);transition:transform .2s,box-shadow .2s}',
      '.kc-sw button:hover{transform:scale(1.18)}',
      '.kc-sw button[aria-pressed=true]{box-shadow:0 0 0 2px var(--ink);transform:scale(1.12)}',
      '.kc-clips{display:flex;gap:4px;height:14px}',
      '.kc-clips i{border-radius:5px;background:var(--kc-a)}.kc-clips i:nth-child(2){background:var(--kc-b)}.kc-clips i:nth-child(3){background:var(--kc-c)}',

      /* --- 5 không gian --- */
      '.kc-sec{display:grid;gap:14px}',
      '.kc-sh{display:flex;align-items:end;justify-content:space-between;gap:12px;flex-wrap:wrap}',
      'html body #kc-home .kc-sh h2{margin:0;font-size:clamp(20px,2.2vw,28px)!important;font-weight:800!important;letter-spacing:-.03em}',
      '.kc-sh p{margin:4px 0 0;font-size:14px;color:var(--ink-3)}',
      '.kc-sh kbd{font:600 12px/1 var(--cv-ui-font,system-ui,sans-serif);padding:6px 9px;border-radius:8px;border:1px solid var(--line);background:var(--surface);color:var(--ink-2)}',
      '.kc-ws{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}',
      '.kc-w{position:relative;display:grid;gap:12px;align-content:start;padding:20px;border-radius:26px;background:color-mix(in srgb,var(--surface) 92%,transparent);border:1px solid var(--line);overflow:hidden;transition:transform .25s,box-shadow .25s,border-color .25s;animation:kc-rise .6s both}',
      '.kc-w::before{content:"";position:absolute;inset:-1px;z-index:0;opacity:0;border-radius:inherit;background:radial-gradient(120% 90% at 0 0,color-mix(in srgb,var(--kc-a) 16%,transparent),transparent 60%);transition:opacity .3s;pointer-events:none}',
      '.kc-w:hover{transform:translateY(-4px);border-color:color-mix(in srgb,var(--kc-a) 45%,var(--line));box-shadow:0 14px 30px color-mix(in srgb,var(--kc-a) 12%,transparent)}',
      '.kc-w:hover::before{opacity:1}',
      '.kc-w>*{position:relative;z-index:1}',
      '.kc-ic{width:48px;height:48px;border-radius:16px;display:grid;place-items:center;color:var(--kc-on);background:linear-gradient(140deg,var(--kc-a),color-mix(in srgb,var(--kc-a) 75%,var(--kc-b)));box-shadow:0 6px 14px color-mix(in srgb,var(--kc-a) 20%,transparent)}',
      '.kc-w:nth-child(2) .kc-ic{background:linear-gradient(140deg,var(--kc-a),color-mix(in srgb,var(--kc-a) 75%,var(--kc-b)))}',
      '.kc-w:nth-child(3) .kc-ic{background:linear-gradient(140deg,var(--kc-a),color-mix(in srgb,var(--kc-a) 75%,var(--kc-b)))}',
      '.kc-w:nth-child(4) .kc-ic{background:linear-gradient(140deg,var(--kc-a),color-mix(in srgb,var(--kc-a) 75%,var(--kc-b)))}',
      'html body #kc-home .kc-w h3{margin:0;font-size:16px!important;font-weight:800!important;letter-spacing:-.02em;color:var(--ink)}',
      '.kc-w p{margin:0;font-size:13px;line-height:1.5;color:var(--ink-2)}',
      '.kc-tools{display:flex;flex-wrap:wrap;gap:6px}',
      '.kc-tools button{height:30px;padding:0 11px;border-radius:999px;font-size:12px;font-weight:650;color:var(--ink-2)!important;background:color-mix(in srgb,var(--kc-a) 8%,var(--surface))!important;border:1px solid var(--line)!important;transition:all .18s}',
      '.kc-tools button:hover{color:var(--kc-on)!important;background:var(--kc-a)!important;border-color:var(--kc-a)!important}',
      '.kc-w:nth-child(2){animation-delay:.05s}.kc-w:nth-child(3){animation-delay:.1s}.kc-w:nth-child(4){animation-delay:.15s}.kc-w:nth-child(5){animation-delay:.2s}',
      '.kc-left>*{animation:kc-rise .65s both}.kc-left>:nth-child(2){animation-delay:.06s}.kc-left>:nth-child(3){animation-delay:.12s}.kc-left>:nth-child(4){animation-delay:.18s}.kc-left>:nth-child(5){animation-delay:.24s}',

      /* --- keyframes --- */
      '@keyframes kc-rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}',
      '@keyframes kc-shift{to{background-position:220% 0}}',
      '@keyframes kc-f1{0%,100%{translate:0 0}50%{translate:0 -6px}}',
      '@keyframes kc-f2{0%,100%{translate:0 0}50%{translate:0 5px}}',
      '@keyframes kc-f3{0%,100%{translate:0 0}50%{translate:-3px -5px}}',
      '@keyframes kc-slab{from{rotate:-6deg;translate:0 0}to{rotate:-5deg;translate:3px -3px}}',
      '@keyframes kc-drift1{to{transform:translate(120px,90px) scale(1.15)}}',
      '@keyframes kc-drift2{to{transform:translate(-110px,70px) scale(.9)}}',
      '@keyframes kc-drift3{to{transform:translate(-140px,-60px) scale(1.2)}}',
      '@keyframes kc-flash{0%{opacity:.95;transform:scale(.6)}100%{opacity:0;transform:scale(1.25)}}',
      '@keyframes kc-shake{10%,90%{translate:-2px 0}20%,80%{translate:4px 0}30%,50%,70%{translate:-7px 0}40%,60%{translate:7px 0}}',
      '@keyframes kc-pop{from{opacity:0;transform:translateY(18px) scale(.96)}to{opacity:1;transform:none}}',
      '@keyframes kc-ring{0%{transform:scale(.9);opacity:.7}100%{transform:scale(1.7);opacity:0}}',

      /* --- responsive --- */
      '@media(max-width:980px){.kc-hero{grid-template-columns:1fr;min-height:0}.kc-art{min-height:340px;order:2}}',
      '@media(max-width:560px){.kc-hero{border-radius:26px;padding:22px 16px}.kc-search{padding-left:14px}.kc-go{padding:0 16px}.kc-art{min-height:300px}.kc-chips>span{display:none}.kc-search svg{display:none}}',

      /* ================= CỔNG KHOÁ #sh-lock ================= */
      'html body #sh-lock{padding:24px;overflow:hidden;isolation:isolate;color:var(--ink);',
      ' background:radial-gradient(60% 70% at 8% 0%,color-mix(in srgb,var(--kc-c) 14%,transparent),transparent 62%),radial-gradient(55% 70% at 100% 6%,color-mix(in srgb,var(--kc-b) 13%,transparent),transparent 62%),radial-gradient(70% 60% at 55% 108%,color-mix(in srgb,var(--kc-a) 11%,transparent),transparent 66%),var(--bg)}',
      '#sh-lock>.kc-blob{opacity:.2}',
      '#sh-lock .kc-lk-brand{position:absolute;left:clamp(18px,4vw,48px);top:clamp(16px,3vw,34px);display:flex;align-items:center;gap:11px;z-index:2}',
      '#sh-lock .kc-lk-brand i{width:40px;height:40px;border-radius:13px;display:grid;place-items:center;color:var(--kc-on);background:linear-gradient(140deg,var(--kc-a),color-mix(in srgb,var(--kc-a) 75%,var(--kc-b)));box-shadow:0 6px 14px color-mix(in srgb,var(--kc-a) 20%,transparent)}',
      '#sh-lock .kc-lk-brand b{display:block;font-size:20px;font-weight:800;letter-spacing:-.03em;line-height:1}',
      '#sh-lock .kc-lk-brand small{display:block;margin-top:3px;font-size:12px;font-weight:700;letter-spacing:.16em;color:var(--ink-3)}',
      '#sh-lock .kc-lk-float{position:absolute;z-index:0;border-radius:22px;background:color-mix(in srgb,var(--surface) 88%,transparent);border:5px solid color-mix(in srgb,var(--surface) 92%,transparent);box-shadow:0 16px 36px color-mix(in srgb,var(--kc-a) 10%,rgba(0,0,0,.12));overflow:hidden;pointer-events:none}',
      '#sh-lock .kc-lk-float.a{left:7%;top:26%;width:190px;height:230px;rotate:-8deg;animation:kc-f1 7s ease-in-out infinite}',
      '#sh-lock .kc-lk-float.b{right:7%;top:20%;width:230px;height:150px;rotate:6deg;animation:kc-f2 8s ease-in-out infinite}',
      '#sh-lock .kc-lk-float.c{right:12%;bottom:18%;width:210px;height:74px;rotate:-3deg;animation:kc-f3 6.5s ease-in-out infinite;padding:14px;display:grid;gap:8px;align-content:center}',
      '#sh-lock .kc-lk-float.a .kc-pt{height:55%;background:linear-gradient(135deg,var(--kc-b),var(--kc-a))}',
      '#sh-lock .kc-lk-float .kc-bd{padding:12px;display:grid;gap:8px}',
      '#sh-lock .kc-lk-float.b .kc-bar{height:20px;background:color-mix(in srgb,var(--ink) 7%,var(--surface))}',
      '#sh-lock .kc-lk-float.b .kc-cta{width:45%;height:18px;border-radius:99px;background:linear-gradient(120deg,var(--kc-a),color-mix(in srgb,var(--kc-a) 72%,var(--kc-b)))}',
      '#sh-lock .kc-lk-foot{position:absolute;left:0;right:0;bottom:clamp(14px,3vw,30px);z-index:2;display:flex;flex-direction:column;align-items:center;gap:10px;font-size:12px;color:var(--ink-3);text-align:center;padding:0 16px}',
      'html body #sh-lf{position:relative;z-index:1;display:flex;flex-direction:column;width:min(430px,100%);padding:36px 32px 28px;gap:15px;border-radius:30px;border:1px solid transparent;',
      ' background:linear-gradient(color-mix(in srgb,var(--surface) 84%,transparent),color-mix(in srgb,var(--surface) 84%,transparent)) padding-box,linear-gradient(135deg,color-mix(in srgb,var(--kc-a) 45%,var(--line)),color-mix(in srgb,var(--kc-b) 45%,var(--line))) border-box;',
      ' box-shadow:0 24px 60px color-mix(in srgb,var(--kc-a) 12%,rgba(0,0,0,.18));backdrop-filter:blur(26px) saturate(150%);-webkit-backdrop-filter:blur(26px) saturate(150%);animation:kc-pop .55s cubic-bezier(.2,.8,.2,1) both}',
      'html body #sh-lf::before{align-self:center;display:inline-flex;align-items:center;gap:8px;margin:0;padding:7px 13px;border-radius:999px;font-size:12px;letter-spacing:.14em;color:var(--cv-accent-ink,var(--kc-a));background:color-mix(in srgb,var(--kc-a) 10%,var(--surface));border:1px solid color-mix(in srgb,var(--kc-a) 24%,var(--line))}',
      'html body #sh-lf .sh-lk{position:relative;margin:10px 0 6px;width:74px;height:74px;border-radius:24px;font-size:0;background:linear-gradient(140deg,var(--kc-a),color-mix(in srgb,var(--kc-a) 75%,var(--kc-b)))!important;color:var(--kc-on);box-shadow:0 10px 22px color-mix(in srgb,var(--kc-a) 22%,transparent)}',
      'html body #sh-lf .sh-lk::before{content:"";width:30px;height:30px;background:var(--kc-on);-webkit-mask:var(--kc-lock) center/contain no-repeat;mask:var(--kc-lock) center/contain no-repeat}',
      'html body #sh-lf .sh-lk::after{content:"";position:absolute;inset:0;border-radius:inherit;border:2px solid var(--kc-a);opacity:0;animation:kc-ring 3.6s ease-out infinite}',
      'html body #sh-lf h2{text-align:center;font-weight:800;font-size:clamp(24px,3.4vw,30px);letter-spacing:-.04em}',
      'html body #sh-lf p{text-align:center;color:var(--ink-2)}',
      'html body #sh-lock input{height:54px;border-radius:999px;border:1px solid color-mix(in srgb,var(--kc-a) 22%,var(--line));background:color-mix(in srgb,var(--surface) 92%,transparent);transition:border-color .2s,box-shadow .2s}',
      'html body #sh-lock input:focus,html body #sh-lock input:focus-visible{outline:0;border-color:var(--kc-a);box-shadow:0 0 0 4px color-mix(in srgb,var(--kc-a) 24%,transparent)}',
      'html body #sh-lock .sh-b{height:54px;border-radius:999px}',
      'html body[class][class] #sh-lock#sh-lock .sh-b.pri#sh-lg{border:0!important;color:var(--kc-on)!important;background:linear-gradient(120deg,var(--kc-a),color-mix(in srgb,var(--kc-a) 72%,var(--kc-b)))!important;background-image:linear-gradient(120deg,var(--kc-a),color-mix(in srgb,var(--kc-a) 72%,var(--kc-b)))!important;box-shadow:0 8px 18px color-mix(in srgb,var(--kc-a) 22%,transparent);transition:transform .2s,filter .2s}',
      'html body[class][class] #sh-lock#sh-lock .sh-b.pri#sh-lg:hover{transform:translateY(-1px);filter:brightness(1.05)}',
      'html body #sh-lock .sh-lnk{color:var(--cv-accent-ink,var(--kc-a))}',
      '#sh-lf.kc-shake{animation:kc-shake .5s both}',
      '@media(max-width:900px){#sh-lock .kc-lk-float{display:none}}',
      '@media(prefers-reduced-motion:reduce){#kc-home *,#kc-home *::before,#kc-home *::after,#sh-lock *,#sh-lock *::before,#sh-lock *::after{animation:none!important;transition:none!important}.kc-grad{background-position:0 0!important}}'
    ].join('\n');
  }


  /* ---------- Hệ nút toàn app (đồng bộ màu Spatial) ---------- */
  function btnCss() {
    var G = ':not(#kc9a#kc9b#kc9c)';                                     /* thắng guard 2-ID của P281/P282 */
    var DESIGN = ':not(:is(#canvasWrap,.stage,.gjs-editor,[class*=preview],[data-cv-swatch],.swatch,[data-cv229-theme],.kc-sw,#sh-lock) *)';
    var BAR = ':not(:is(header.top,.topRight,#side,.side,#ws-nav,.wsn) *)';
    var P = '.btn-primary,.btn.btn-primary,.cvExport,.mkBtn,#mkBtn,#ws-export,#ws-jgo,button[data-variant="primary"]';
    var A = 'html body[class] ';
    var tr = 'transition:transform .18s,box-shadow .2s,filter .2s,background-color .2s,border-color .2s,color .2s!important;';
    return [
      /* nút chính: gradient a→b, chữ tương phản theo theme */
      A + ':is(' + P + ')' + G + DESIGN + '{background-color:var(--kc-a)!important;background-image:linear-gradient(120deg,var(--kc-a),color-mix(in srgb,var(--kc-a) 72%,var(--kc-b)))!important;border:0!important;color:var(--kc-on)!important;border-radius:999px!important;box-shadow:0 4px 12px color-mix(in srgb,var(--kc-a) 20%,transparent)!important;' + tr + '}',
      A + ':is(' + P + '):is(:hover,:focus-visible)' + G + DESIGN + '{filter:brightness(1.05)!important;transform:translateY(-1px);box-shadow:0 6px 16px color-mix(in srgb,var(--kc-a) 28%,transparent)!important}',
      A + ':is(' + P + '):active' + G + DESIGN + '{transform:translateY(0) scale(.97);filter:none!important}',
      /* nút mềm */
      A + '.btn-soft' + G + DESIGN + BAR + '{background-color:color-mix(in srgb,var(--kc-a) 12%,var(--surface))!important;background-image:none!important;border:1px solid color-mix(in srgb,var(--kc-a) 30%,var(--line))!important;color:var(--cv-accent-ink,var(--kc-a))!important;border-radius:999px!important;' + tr + '}',
      A + '.btn-soft:is(:hover,:focus-visible)' + G + DESIGN + BAR + '{background-color:color-mix(in srgb,var(--kc-a) 22%,var(--surface))!important;border-color:var(--kc-a)!important;transform:translateY(-1px)}',
      /* nút viền / mặc định */
      A + ':is(.btn-ghost,.btn:not(.btn-primary):not(.btn-soft):not(.btn-danger))' + G + DESIGN + BAR + '{background-color:color-mix(in srgb,var(--surface) 90%,transparent)!important;background-image:none!important;border:1px solid var(--line)!important;color:var(--ink)!important;border-radius:999px!important;' + tr + '}',
      A + ':is(.btn-ghost,.btn:not(.btn-primary):not(.btn-soft):not(.btn-danger)):is(:hover,:focus-visible)' + G + DESIGN + BAR + '{border-color:var(--kc-a)!important;color:var(--cv-accent-ink,var(--kc-a))!important;transform:translateY(-1px)}',
      /* nút nguy hiểm: giữ màu đỏ, chỉ đổi hình dáng */
      A + '.btn-danger' + G + DESIGN + '{border-radius:999px!important;' + tr + '}',
      /* thanh trên: chỉ bo tròn, giữ màu của thanh */
      A + ':is(header.top,.topRight) :is(.btn,.btn-ghost,.btn-soft)' + G + '{border-radius:999px!important}',
      /* chip, tab nhỏ, nhãn lọc */
      A + ':is(.chip,.miniSeg button,.seg button)' + G + DESIGN + BAR + '{border-radius:999px!important;' + tr + '}',
      A + ':is(.chip,.miniSeg button,.seg button):is(.on,.active,[aria-pressed=true])' + G + DESIGN + BAR + '{background-image:none!important;background-color:var(--kc-a)!important;color:var(--kc-on)!important;border-color:transparent!important}',
      /* focus rõ ràng cho mọi nút */
      A + ':is(button,.btn,[role=button]):focus-visible' + G + DESIGN + '{outline:3px solid color-mix(in srgb,var(--kc-a) 50%,transparent)!important;outline-offset:2px!important}',
      '@media(prefers-reduced-motion:reduce){html body[class] :is(button,.btn){transition:none!important;transform:none!important}}'
    ].join('\n');
  }
  function css() { return baseCss() + '\n' + btnCss(); }

  /* ---------- Theme swatches (dùng chung Home + cổng khoá) ---------- */
  function swatches() {
    var cur = curTheme();
    return '<div class="kc-sw" role="group" aria-label="Màu Spatial">' + THEMES.map(function (x) {
      return '<button type="button" data-kc-theme="' + x.id + '" style="--sa:' + x.a + ';--sb:' + x.b + ';--sc:' + x.c + '" aria-label="Màu ' + x.name + '" title="' + x.name + '" aria-pressed="' + (x.id === cur) + '"></button>';
    }).join('') + '</div>';
  }

  function homeHTML() {
    var n = SPACES.reduce(function (s, x) { return s + x.tools.length; }, 0);
    var th = themeById(curTheme());
    return '' +
      '<section class="kc-hero" aria-labelledby="kc-h1">' +
      '<i class="kc-blob b1"></i><i class="kc-blob b2"></i><i class="kc-blob b3"></i>' +
      '<div class="kc-left">' +
      '<span class="kc-badge">' + svg('M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.3z') + SPACES.length + ' không gian · ' + n + ' công cụ · miễn phí, chạy ngay trên máy bạn</span>' +
      '<h1 class="kc-h1" id="kc-h1">Mô tả điều bạn cần.<br>CANVIO lo <span class="kc-grad">phần còn lại</span></h1>' +
      '<p class="kc-lead">Poster, CV, slide, website và video — tự chọn bảng màu, viết nội dung, dựng bố cục rồi đóng gói để xuất bản. Không cần tài khoản, không tốn AI trả phí.</p>' +
      '<form class="kc-search" id="kc-form" role="search" autocomplete="off">' + svg('M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3') +
      '<input id="kc-q" type="text" maxlength="160" placeholder="Thử: CV xin việc, poster khuyến mãi, slide họp…" aria-label="Bạn cần làm gì?"><button class="kc-go" type="submit">Bắt đầu</button></form>' +
      '<div class="kc-chips" id="kc-chips"><span>Gợi ý:</span>' + CHIPS.map(function (c) { return '<button type="button" class="kc-chip" data-kc-job="' + c[0] + '">' + c[1] + '</button>'; }).join('') +
      '<button type="button" class="kc-chip alt" id="kc-brief">✦ Trọn bộ từ brief</button></div>' +
      '</div>' +
      '<div class="kc-art" aria-hidden="false">' +
      '<div class="kc-slab" aria-hidden="true"></div>' +
      '<div class="kc-card kc-poster" aria-hidden="true"><div class="kc-pt"><b>TUYỂN<br>DỤNG</b></div><div class="kc-bd"><span class="kc-line" style="width:80%"></span><span class="kc-line" style="width:58%"></span></div></div>' +
      '<div class="kc-card kc-web" aria-hidden="true"><div class="kc-bar"><i></i><i></i><i></i></div><div class="kc-bd"><span class="kc-line" style="width:72%;height:12px"></span><span class="kc-line" style="width:90%"></span><span class="kc-cta"></span></div></div>' +
      '<div class="kc-tl"><small>MÀU SPATIAL</small><b id="kc-tn">' + th.name + '</b>' +
      '<div class="kc-clips" aria-hidden="true"><i style="flex:3"></i><i style="flex:2"></i><i style="flex:4"></i></div>' + swatches() + '</div>' +
      '</div></section>' +
      '<section class="kc-sec" aria-labelledby="kc-wh"><div class="kc-sh"><div><h2 id="kc-wh">Chọn không gian làm việc</h2><p>Mỗi studio dùng chung dự án, thương hiệu và kho tài nguyên.</p></div><span><kbd>Ctrl</kbd> + <kbd>K</kbd> để tìm mọi thứ</span></div>' +
      '<div class="kc-ws">' + SPACES.map(function (s) {
        return '<article class="kc-w"><div class="kc-ic">' + svg(s.i) + '</div><h3>' + s.t + '</h3><p>' + s.s + '</p><div class="kc-tools">' +
          s.tools.map(function (t) { return '<button type="button" data-kc-go="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div></article>';
      }).join('') + '</div></section>';
  }

  /* ---------- Hành vi ---------- */
  function runJob(key) {
    var b = $('#ws-jobs [data-j="' + key + '"]');
    if (b) { b.click(); return true; }
    go(JOB_FALLBACK[key] || 'studio'); return false;
  }
  function submitQuery(text) {
    text = (text || '').trim();
    var inp = $('#ws-jin'), btn = $('#ws-jgo');
    if (!text) { var q = $('#kc-q'); if (q) q.focus(); return false; }
    if (inp && btn) {
      inp.value = text; inp.dispatchEvent(new Event('input', { bubbles: true })); btn.click(); return true;
    }
    go('studio');
    var sp = $('#studioPrompt'); if (sp) sp.value = text;
    return false;
  }
  function setTheme(id) { try { if (w.CV229 && CV229.setTheme) CV229.setTheme(id); } catch (e) { /* giữ nguyên */ } syncTheme(true); }

  var lastTheme = null;
  function syncTheme(flash) {
    var id = curTheme(), th = themeById(id);
    if (flash && id === lastTheme) flash = false;
    lastTheme = id;
    $$('[data-kc-theme]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-kc-theme') === id ? 'true' : 'false'); });
    var tn = $('#kc-tn');
    if (tn && tn.textContent !== th.name) { tn.style.opacity = 0; setTimeout(function () { tn.textContent = th.name; tn.style.opacity = 1; }, 220); }
    if (flash) {
      var hero = $('.kc-hero');
      if (hero) { hero.classList.remove('kc-flash'); void hero.offsetWidth; hero.classList.add('kc-flash'); }
    }
  }

  function mountHome() {
    var home = $('#page-home');
    if (!home || $('#kc-home')) return !!$('#kc-home');
    var s = d.createElement('div'); s.id = 'kc-home'; s.innerHTML = homeHTML();
    home.insertBefore(s, home.firstChild);
    s.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-kc-go],[data-kc-job],[data-kc-theme],#kc-brief') : null;
      if (!t) return;
      if (t.hasAttribute('data-kc-go')) go(t.getAttribute('data-kc-go'));
      else if (t.hasAttribute('data-kc-job')) runJob(t.getAttribute('data-kc-job'));
      else if (t.hasAttribute('data-kc-theme')) {
        var r = t.getBoundingClientRect(), h = $('.kc-hero').getBoundingClientRect();
        var hero = $('.kc-hero'); hero.style.setProperty('--kc-fx', (r.left - h.left + r.width / 2) + 'px'); hero.style.setProperty('--kc-fy', (r.top - h.top + r.height / 2) + 'px');
        setTheme(t.getAttribute('data-kc-theme'));
      } else if (t.id === 'kc-brief') { var b = $('#cv250-home'); if (b) b.click(); else go('one'); }
    });
    $('#kc-form').addEventListener('submit', function (e) { e.preventDefault(); submitQuery($('#kc-q').value); });
    return true;
  }

  /* ---------- Cổng khoá ---------- */
  var LOCK_ICON = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><path d='M7 10V8a5 5 0 0110 0v2h1.2c.9 0 1.8.9 1.8 1.8v8.4c0 .9-.9 1.8-1.8 1.8H5.8C4.9 22 4 21.1 4 20.2v-8.4C4 10.9 4.9 10 5.8 10zm2 0h6V8a3 3 0 00-6 0zm3 4.2a1.6 1.6 0 00-.8 3v1.6h1.6v-1.6a1.6 1.6 0 00-.8-3z'/></svg>\")";
  function decorateLock() {
    var lk = $('#sh-lock');
    if (!lk || lk.getAttribute('data-kc') === '1') return !!lk;
    lk.setAttribute('data-kc', '1');
    lk.style.setProperty('--kc-lock', LOCK_ICON);
    var deco = d.createElement('div');
    deco.setAttribute('aria-hidden', 'true');
    deco.innerHTML = '<i class="kc-blob b1"></i><i class="kc-blob b2"></i><i class="kc-blob b3"></i>' +
      '<div class="kc-lk-brand"><i>' + svg('M5 5h14v14H5zM9 9h6v6H9z') + '</i><div><b>Canvio</b><small>SECURE WORKSPACE</small></div></div>' +
      '<div class="kc-lk-float a"><div class="kc-pt"></div><div class="kc-bd"><span class="kc-line" style="width:80%"></span><span class="kc-line" style="width:55%"></span></div></div>' +
      '<div class="kc-lk-float b"><div class="kc-bar"></div><div class="kc-bd"><span class="kc-line" style="width:70%;height:12px"></span><span class="kc-line" style="width:90%"></span><span class="kc-cta"></span></div></div>' +
      '<div class="kc-lk-float c"><div class="kc-clips"><i style="flex:3"></i><i style="flex:2"></i><i style="flex:4"></i></div><span class="kc-line" style="width:60%"></span></div>';
    while (deco.firstChild) lk.insertBefore(deco.firstChild, lk.firstChild);
    var foot = d.createElement('div'); foot.className = 'kc-lk-foot';
    foot.innerHTML = swatches() + '<span>Dữ liệu của bạn chỉ nằm trên trình duyệt này · PIN không rời khỏi máy</span>';
    lk.appendChild(foot);
    foot.addEventListener('click', function (e) {
      var t = e.target.closest ? e.target.closest('[data-kc-theme]') : null; if (t) setTheme(t.getAttribute('data-kc-theme'));
    });
    var lm = $('#sh-lm'), first = lm ? lm.textContent : '';
    if (lm && w.MutationObserver) new MutationObserver(function () {
      var f = $('#sh-lf'); if (!f || lm.textContent === first) return;
      f.classList.remove('kc-shake'); void f.offsetWidth; f.classList.add('kc-shake');
    }).observe(lm, { childList: true, characterData: true, subtree: true });
    return true;
  }

  /* ---------- Khởi tạo ---------- */
  function boot() {
    var st = d.createElement('style'); st.id = 'canvio-p293-css'; st.textContent = css(); d.head.appendChild(st);
    mountHome(); decorateLock(); syncTheme(false);
    if (w.MutationObserver) {
      new MutationObserver(function () { syncTheme(true); }).observe(d.body, { attributes: true, attributeFilter: ['class'] });
      new MutationObserver(function () { if (!$('#kc-home')) mountHome(); if (!$('#sh-lock[data-kc="1"]')) decorateLock(); }).observe(d.body, { childList: true });
      var ph = $('#page-home'); if (ph) new MutationObserver(function () { if (!$('#kc-home')) mountHome(); }).observe(ph, { childList: true });
    }
  }

  w.CVGatewayHomeP293 = {
    version: VERSION, themes: THEMES, mount: function () { return mountHome() && decorateLock(); },
    setTheme: setTheme, submit: submitQuery, job: runJob,
    tests: function () {
      var hero = $('.kc-hero'), r = {};
      r.mounted = !!$('#kc-home');
      r.oldHidden = ['#cvHero', '#ws-jobs', '#ws-cards', '#cv-hub110', '#cvux-home-launch', '#cvux-onboarding'].every(function (s) { var e = $(s); return !e || getComputedStyle(e).display === 'none'; });
      r.workspaces = $$('.kc-w').length === SPACES.length;
      r.toolsRoutable = $$('[data-kc-go]').every(function (b) { return !!$('#side [data-page="' + b.getAttribute('data-kc-go') + '"]') || !!(w.CV && CV.go); });
      r.themeSwatches = $$('#kc-home [data-kc-theme]').length === THEMES.length;
      r.heroVisible = !!hero && hero.getBoundingClientRect().height > 100;
      r.lockDecorated = !$('#sh-lock') || $('#sh-lock').getAttribute('data-kc') === '1';
      return r;
    }
  };
  if (w.CANVIO_MAP && CANVIO_MAP.api && CANVIO_MAP.api.indexOf('CVGatewayHomeP293') < 0) CANVIO_MAP.api.push('CVGatewayHomeP293');
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot, { once: true }); else boot();
})(window, document);

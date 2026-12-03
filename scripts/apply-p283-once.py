#!/usr/bin/env python3
"""One-shot P283 source integration. Keeps all existing CANVIO data and PIN code."""
from pathlib import Path

def read_bytes(path):
    return Path(path).read_bytes().decode("utf-8")

def write_bytes(path, value):
    Path(path).write_bytes(value.encode("utf-8"))

index_path = "index.html"
html = read_bytes(index_path)
if "canvio-p283-classic-fix" in html:
    raise SystemExit("P283 already present; refusing duplicate patch")
nl = "\r\n" if "\r\n" in html else "\n"
p109_at = html.find('<script id="canvio-lot109">')
start = html.find("function refresh(id){", p109_at)
end = html.find("function close(returnFocus)", start)
if p109_at < 0 or start < 0 or end < 0:
    raise SystemExit("Could not find the canonical P109 switcher refresh function")

replacement = """function pageLabelFor(id){
 if(!id||id==='home')return 'Tổng quan';
 var spaces=window.CVWS&&Array.isArray(window.CVWS.spaces)?window.CVWS.spaces:[];
 for(var i=0;i<spaces.length;i++){
  var space=spaces[i]||{};
  if(space.id===id){var own=space.title||space.label||space.name;if(own)return String(own);}
  var pages=Array.isArray(space.p)?space.p:[];
  for(var j=0;j<pages.length;j++){var item=pages[j];if(item&&item[0]===id&&item[1])return String(item[1]);}
 }
 var page=$('.page#page-'+id);
 if(page){var heading=$('.head h1, .head h2, h1, h2',page);if(heading&&heading.textContent.trim())return heading.textContent.trim().replace(/\\\\s+/g,' ').slice(0,48);}
 var crumb=$('#crumb');if(crumb&&crumb.textContent.trim())return crumb.textContent.trim().replace(/\\\\s+/g,' ').slice(0,48);
 return labelFor(routeForPage(id));
}
function refresh(id){
 var active=$('.page.active');
 var pageId=id||((active&&active.id)||'page-home').replace(/^page-/,'');
 if(pageId==='design'||pageId==='site'||pageId==='media'||pageId==='proj'||pageId==='ai'){
  pageId=((active&&active.id)||'page-home').replace(/^page-/,'');
 }
 current=routeForPage(pageId);
 var title=pageLabelFor(pageId);
 trigger.textContent='';
 var titleNode=document.createElement('span');titleNode.className='cvss-current-label';titleNode.textContent=title;trigger.appendChild(titleNode);
 var caret=document.createElement('span');caret.className='cvss-caret';caret.setAttribute('aria-hidden','true');caret.textContent='▾';trigger.appendChild(caret);
 trigger.setAttribute('aria-label','Không gian hiện tại: '+title+'. Mở danh sách không gian');
 wrap.dataset.current=current;wrap.dataset.page=pageId;
 menu.querySelectorAll('[data-route]').forEach(function(b){if(b.dataset.route===current)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
}
"""
html = html[:start] + replacement.replace("\n", nl) + html[end:]

style = r"""<style id="canvio-p283-classic-fix">
/* P283 · Classic shell typography/layout repair + Spatial-tokenized PIN experience. */
#cv-studio-switch{min-width:0;max-width:min(250px,34vw)}
#cv-studio-switch>[data-cv-studio-trigger]{min-width:0;max-width:100%;height:36px;gap:7px;font:600 13px/1.2 var(--cv-ui-font,"Inter",system-ui,sans-serif);box-sizing:border-box}
#cv-studio-switch .cvss-current-label{display:block;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#cv-studio-switch .cvss-caret{flex:0 0 auto;margin-left:1px}
#cv-studio-menu .cvss-label{font-family:var(--cv-ui-font,"Inter",system-ui,sans-serif);line-height:1.35;letter-spacing:.08em}
#cv-studio-menu button{min-width:0;line-height:1.35;white-space:normal;overflow-wrap:anywhere}
#cv-studio-menu button>span:nth-child(2){min-width:0;flex:1 1 auto}
#cv-studio-menu button small{flex:0 0 auto;white-space:nowrap}
#side .logo{min-width:0;flex:0 0 auto}
#side .logo>div:last-child{min-width:0;flex:1 1 auto}
#side .logo small{letter-spacing:.7px;line-height:1.35;white-space:normal;overflow-wrap:anywhere}
#side .cv229-side-launch{
 display:grid!important;grid-template-columns:32px minmax(0,1fr);grid-template-rows:auto auto;
 align-items:center;column-gap:10px;row-gap:3px;min-height:68px;min-width:0;width:100%;
 box-sizing:border-box;padding:10px 12px;margin:0 0 5px;border:1px solid var(--cv-accent-line,var(--brand-line,var(--line)));
 border-radius:14px;background:linear-gradient(145deg,var(--cv-accent-soft,var(--brand-soft,var(--surface-2))),var(--surface));
 color:var(--cv-accent-ink,var(--brand-ink,var(--ink)));text-align:left;
 box-shadow:0 4px 14px rgba(16,35,62,.07);font-family:var(--cv-ui-font,"Inter",system-ui,sans-serif);
 white-space:normal;overflow:visible;transform:none
}
#side .cv229-side-launch:hover{border-color:var(--cv-accent,var(--brand));box-shadow:0 7px 18px rgba(16,35,62,.10);transform:translateY(-1px)}
#side .cv229-side-launch>span{grid-column:1;grid-row:1 / span 2;align-self:center;width:30px;height:30px;display:grid;place-items:center;border-radius:10px;background:var(--surface);color:var(--cv-accent,var(--brand));font-size:17px;line-height:1}
#side .cv229-side-launch>b{grid-column:2;grid-row:1;display:block;min-width:0;margin:0;color:inherit;font-size:13px;font-weight:750;line-height:1.3;letter-spacing:0;white-space:normal;overflow-wrap:anywhere}
#side .cv229-side-launch>small{grid-column:2;grid-row:2;display:block;min-width:0;margin:0;color:var(--ink-3,var(--ink-2));font-size:12px;font-weight:450;line-height:1.35;white-space:normal;overflow-wrap:anywhere}
#side .userCard{flex:0 0 auto;min-width:0;box-sizing:border-box;gap:9px;background:linear-gradient(145deg,var(--cv-accent-soft,var(--brand-soft)),var(--surface))}
#side .userCard>div:nth-child(2){min-width:0;flex:1 1 auto}
#side .userCard b{line-height:1.3;white-space:normal;overflow-wrap:anywhere}
#side .userCard small{display:block;max-height:2.7em;line-height:1.35;white-space:normal;overflow-wrap:anywhere}
#side .userCard button{flex:0 0 30px}
.cv229-inspector-head{min-width:0}
.cv229-inspector-brand{min-width:0;flex:1 1 auto}
.cv229-inspector-brand strong{line-height:1.25;white-space:normal;overflow-wrap:anywhere}
.cv229-inspector-brand small{white-space:normal;line-height:1.35;overflow-wrap:anywhere}
#sh-lock{
 background:radial-gradient(ellipse at 50% 0%,var(--cv-accent-soft,var(--brand-soft,rgba(0,0,0,.06))) 0%,transparent 58%),
 linear-gradient(145deg,var(--surface-2,var(--surface)),var(--bg,var(--surface-2,var(--surface))));
 padding:24px;isolation:isolate;color:var(--ink);font-family:var(--cv-ui-font,"Inter","Segoe UI",system-ui,sans-serif)
}
#sh-lf{
 width:min(440px,100%);box-sizing:border-box;align-items:stretch;gap:16px;
 padding:38px 34px 30px;border:1px solid var(--line);border-radius:24px;
 background:var(--surface);color:var(--ink);box-shadow:0 32px 90px rgba(0,0,0,.24);
 backdrop-filter:blur(20px) saturate(135%);-webkit-backdrop-filter:blur(20px) saturate(135%);
}
#sh-lf::before{content:"CANVIO  /  SECURE WORKSPACE";display:block;margin-bottom:1px;color:var(--cv-accent-ink,var(--brand-ink,var(--ink-3)));font-size:11px;font-weight:750;letter-spacing:.16em;line-height:1.4}
#sh-lf .sh-lk{width:66px;height:66px;align-self:center;display:grid;place-items:center;border-radius:20px;background:linear-gradient(145deg,var(--cv-accent,var(--brand)),var(--cv-accent-ink,var(--brand-ink)));color:var(--cv-on-accent,#fff);font-size:30px;line-height:1;box-shadow:0 12px 28px var(--cv-accent-soft,rgba(0,0,0,.08))}
#sh-lf h2{margin:0;color:var(--ink);font-family:var(--cv-ui-font,"Inter","Segoe UI",system-ui,sans-serif);font-size:clamp(22px,3.2vw,26px);font-weight:750;line-height:1.2;letter-spacing:-.035em}
#sh-lf p{margin:0;color:var(--ink-2,var(--ink-3));font-family:var(--cv-ui-font,"Inter","Segoe UI",system-ui,sans-serif);font-size:14px;line-height:1.55}
#sh-lock input{width:100%;min-height:50px;box-sizing:border-box;border:1px solid var(--line);border-radius:13px;padding:0 16px;background:var(--surface-2,var(--surface));color:var(--ink);font:600 16px/1.3 var(--cv-ui-font,"Inter","Segoe UI",system-ui,sans-serif);text-align:center;letter-spacing:.22em}
#sh-lock input::placeholder{color:var(--ink-3);letter-spacing:.14em}
#sh-lock input:focus-visible{outline:3px solid var(--cv-accent-soft,var(--brand-soft));outline-offset:2px;border-color:var(--cv-accent,var(--brand));box-shadow:0 0 0 2px var(--cv-accent-soft,var(--brand-soft))}
#sh-lock .sh-b{width:100%;height:auto;min-height:50px;border-radius:13px;font:700 14px/1.2 var(--cv-ui-font,"Inter","Segoe UI",system-ui,sans-serif)}
#sh-lock .sh-b.pri{background:var(--cv-accent,var(--brand))!important;border:1px solid var(--cv-accent,var(--brand))!important;color:var(--cv-on-accent,#fff)!important;box-shadow:0 10px 22px var(--cv-accent-soft,rgba(0,0,0,.08))}
#sh-lock .sh-b.pri:hover{filter:brightness(1.04)}
#sh-lock .sh-lnk{align-self:center;padding:7px 10px;color:var(--cv-accent-ink,var(--brand-ink,var(--ink-2)));font:600 13px/1.3 var(--cv-ui-font,"Inter","Segoe UI",system-ui,sans-serif);text-underline-offset:3px}
#sh-toast{font-family:var(--cv-ui-font,"Inter","Segoe UI",system-ui,sans-serif);background:var(--surface-2,var(--ink));color:var(--ink)}
@media(max-width:600px){
 #cv-studio-switch{max-width:min(190px,32vw)}
 #side .cv229-side-launch{min-height:64px;padding:9px 10px;column-gap:8px}
 #side .userCard{gap:7px;padding:9px}
}
@media(max-width:480px){
 #sh-lock{padding:18px}
 #sh-lf{padding:29px 21px 23px;border-radius:21px;gap:14px}
 #sh-lf .sh-lk{width:58px;height:58px;border-radius:17px}
 #sh-lf h2{font-size:23px}
}
@media(prefers-reduced-motion:reduce){
 #sh-lock *,#sh-lock *::before,#side .cv229-side-launch{transition:none!important;animation:none!important;scroll-behavior:auto!important}
}
</style>
<script id="canvio-p283-classic-polish">
(function(w,d){
 'use strict';
 if(w.CANVIOClassicPolishP283)return;
 var style=d.getElementById('canvio-p283-classic-fix');
 w.CANVIOClassicPolishP283={version:'283.0.0',tests:function(){
  var sw=d.querySelector('#cv-studio-switch [data-cv-studio-trigger]'),css=style&&style.textContent||'';
  return {
   styleMounted:!!style,
   workspaceLabelIsDynamic:!!sw&&!!(w.CANVIOStudioSwitcherP109&&w.CANVIOStudioSwitcherP109.go)&&!(/Studio <span/.test(sw.innerHTML||'')),
   loginUsesSpatialAccent:css.indexOf('var(--cv-accent')>=0,
   loginUsesSpatialSurface:css.indexOf('var(--surface')>=0,
   sidebarUsesTypographyAndWrap:css.indexOf('#side .cv229-side-launch>b')>=0&&css.indexOf('overflow-wrap:anywhere')>=0,
   reducedMotionCovered:css.indexOf('prefers-reduced-motion:reduce')>=0
  };
 }};
})(window,document);
</script>
"""
if html.rfind("</body>") < 0:
    raise SystemExit("Missing body close tag")
html = html[:html.rfind("</body>")] + style.strip("\n").replace("\n", nl) + nl + html[html.rfind("</body>"):]
write_bytes(index_path, html)

sections = {
"CANVIO_AI_GUIDE.md": """## P283 — Classic shell polish + Spatial-synced PIN experience (2026-12-04)

- **Font / layout:** keep P281 as the typography owner; add an icon + two-line layout for the Spatial Workspace sidebar card, and repair flex/min-width/line-height/wrapping for the Workspace HR card and inspector heading so Vietnamese text does not collide at narrow widths.
- **Workspace switcher:** keep the existing P109 and router owners (CVWS.open / CV.go). pageLabelFor() reads page labels from CVWS.spaces[].p, then uses the page heading or breadcrumb as fallback; the top-bar button shows the actual page name instead of the fixed “Studio” string.
- **PIN overlay:** change presentation only for #sh-lock / #sh-lf; use live tokens owned by CV229/P230/P282 (--cv-accent, --cv-accent-soft, --surface, --line, --ink). The overlay inherits the active theme and changes with Spatial; no second theme state/store or reload.
- **Preserved:** P35 PIN hashing, rate-limit/backoff, forgot-PIN confirmation/wipe flow, Shield settings, local storage and IndexedDB owners. No new dependency/API/network request.
- **Source check:** add tests/p283/run-p283-source.cjs. This is source-level validation; it does not replace browser interaction on physical devices, Safari or Firefox.
""",
"CANVIO_ROADMAP.md": """## P283 — Classic shell / Workspace switcher / Spatial PIN visual sync (2026-12-04 · mainline patch)

- P109 switcher trigger is now page-aware: label comes from the existing CVWS workspace page registry, with page heading and breadcrumb fallback. Navigation still flows through CVWS.open and CV.go; no route or state store added.
- P283 repairs classic sidebar typography/layout using the P281 type scale and active Spatial semantic tokens. The Spatial card is a two-row grid so the icon and labels cannot collide; Workspace HR metadata wraps instead of overflowing.
- P35 PIN overlay is visually refreshed with a restrained glass surface and a theme-derived backdrop/button/icon. CSS inherits the active CV229/P230/P282 tokens (--cv-accent, --cv-accent-soft, --surface, --line, --ink), so all six Spatial palettes flow into the lock screen without a second theme state or reload.
- PIN verification, PBKDF2/hash parameters, failure backoff, forgotten-PIN wipe confirmation, and existing data owners are unchanged.
- Validation scope: source contract script tests/p283/run-p283-source.cjs; this does not certify physical-device, Safari/Firefox, assistive-tech or full production runtime behavior.
""",
"CANVIO_QA_REPORT.md": """## P283 — Classic shell typography, workspace label and PIN theme sync (2026-12-04)

- Added a page-aware title to the P109 top-bar switcher. Labels are resolved from the existing CVWS registry; heading and breadcrumb are fallbacks.
- Added CSS-only layout fixes for classic sidebar / Spatial Workspace / Workspace HR card, preserving P281 typography as the shared type owner.
- Restyled the P35 PIN dialog using active Spatial CSS variables. Theme changes flow through inherited tokens; no standalone theme setting was introduced.
- PIN logic and storage owners were not modified.
- Source contract: tests/p283/run-p283-source.cjs. Browser/device acceptance remains outstanding until this exact source is exercised in hosted Chromium and physical browsers.
"""
}
for path, section in sections.items():
    previous = read_bytes(path)
    if "## P283 —" not in previous:
        local_nl = "\r\n" if "\r\n" in previous else "\n"
        write_bytes(path, previous.rstrip("\r\n") + local_nl + local_nl + section.replace("\n", local_nl))

test = r"""const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const p109=(html.match(/<script id="canvio-lot109">([\s\S]*?)<\/script>/)||[])[1]||'';
const p35=(html.match(/<script id="canvio-lot35">([\s\S]*?)<\/script>/)||[])[1]||'';
const css=(html.match(/<style id="canvio-p283-classic-fix">([\s\S]*?)<\/style>/)||[])[1]||'';
const checks={
  singleP283Style:(html.match(/id="canvio-p283-classic-fix"/g)||[]).length===1,
  singleP283Module:(html.match(/id="canvio-p283-classic-polish"/g)||[]).length===1,
  p109ReadsWorkspaceRegistry:p109.includes('function pageLabelFor(id)')&&p109.includes('window.CVWS.spaces'),
  p109NoHardcodedStudioLabel:!p109.includes("trigger.innerHTML='Studio "),
  switcherHasDynamicText:p109.includes("trigger.textContent=''")&&p109.includes('titleNode.textContent=title'),
  sidebarLayoutIsGrid:css.includes('grid-template-columns:32px minmax(0,1fr)'),
  sidebarLabelsCanWrap:css.includes('overflow-wrap:anywhere'),
  loginUsesAccentTokens:css.includes('var(--cv-accent')&&css.includes('var(--cv-accent-soft'),
  loginUsesSurfaceTokens:css.includes('var(--surface)')&&css.includes('var(--line)'),
  loginNoFixedPurpleBackdrop:!/#1e1b4b|#4f46e5|#0d1a2b/.test(css),
  mobileAndReducedMotion:css.includes('@media(max-width:480px)')&&css.includes('prefers-reduced-motion:reduce'),
  pinHashAndBackoffPreserved:p35.includes('hashPin(pin,unb64(c.salt),c.iter)')&&p35.includes('Math.pow(2,c.fails/5-1)'),
  pinRecoveryFlowPreserved:p35.includes("function wipe()")&&p35.includes("toUpperCase()!=='XOA'")
};
for(const [name,ok] of Object.entries(checks))assert.equal(ok,true,name);
console.log('P283 source contract PASS '+Object.keys(checks).length+'/'+Object.keys(checks).length);
"""
Path("tests/p283/run-p283-source.cjs").parent.mkdir(parents=True,exist_ok=True)
write_bytes("tests/p283/run-p283-source.cjs",test)
p35_start = html.find('<script id="canvio-lot35">')
p35_end = html.find("</script>",p35_start)+9
if p35_start < 0 or p35_end <= p35_start or "function pageLabelFor(id)" not in html:
    raise SystemExit("P283 validation failed")
print("P283 patch generated")

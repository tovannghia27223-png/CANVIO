const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const p109=(html.match(/<script id="canvio-lot109">([\s\S]*?)<\/script>/)||[])[1]||'';
const p35=(html.match(/<script id="canvio-lot35">([\s\S]*?)<\/script>/)||[])[1]||'';
const css=(html.match(/<style id="canvio-p283-classic-fix">([\s\S]*?)<\/style>/)||[])[1]||'';
const sideIcon=(css.match(/#side \.cv229-side-launch>span\{([^}]*)\}/)||[])[1]||'';
const pinIcon=(css.match(/#sh-lf \.sh-lk\{([^}]*)\}/)||[])[1]||'';
const pinHeading=(css.match(/@media\(max-width:480px\)[\s\S]*?#sh-lf h2\{([^}]*)\}/)||[])[1]||'';
const checks={
  p283SidebarIconUsesP281Scale:/font-size:16px/.test(sideIcon),
  p283PinIconUsesP281Scale:/font-size:32px/.test(pinIcon),
  p283PinHeadingUsesP281Scale:/font-size:24px/.test(pinHeading),
  singleP283Style:(html.match(/id="canvio-p283-classic-fix"/g)||[]).length===1,
  singleP283Module:(html.match(/id="canvio-p283-classic-polish"/g)||[]).length===1,
  p109ReadsWorkspaceRegistry:p109.includes('function pageLabelFor(id)')&&p109.includes('window.CVWS.spaces'),
  p109NoHardcodedStudioLabel:!p109.includes("trigger.innerHTML='Studio "),
  p109WhitespaceNormalizationCorrect:p109.includes("replace(/\\s+")&&!p109.includes("replace(/\\\\s+"),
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

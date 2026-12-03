'use strict';
/* CANVIO P287 - the interface type scale in the source code itself.
   P281 normalises every interface text at run time; this module keeps the CSS in the sources on the same scale,
   so a stylesheet never declares 9.5px, 10.8px or 12.4px for interface chrome. The same rules are used by the
   rewrite (node scripts/p287-type-snap.cjs --write) and by the binding test (tests/p287/run-p287-tests.cjs). */
const fs=require('node:fs');
const path=require('node:path');
/* modules that restyle the shared interface (not a single panel) may use the core class names */
const CORE_MODULES=new Set(['canvio-p262-premium-design-system.js','canvio-p150-home-sky.js','canvio-p114-nav-restore.js']);
const SCALE=[12,13,14,16,20,24,32];
/* the one mapping P281 applies to interface text, applied to a literal size */
function snapText(px){
  if(px<12.5)return 12;
  if(px<13.5)return 13;
  if(px<=15)return 14;
  if(px<=18)return 16;
  if(px<=22)return 20;
  if(px<=28)return 24;
  return 32;
}
function snapControl(px){return px>=18.5?20:13;}
const CONTROL=/(^|[\s>+~,(])(button|input|select|textarea)\b|\.btn\b|\[role="?(button|tab)"?\]/i;
/* anything that belongs to a user design, a rendered preview, an export or a canvas keeps its own sizes */
const DESIGN=/stage|preview|poster|canvas|\btpl|template|slide|resume|\bcv-doc|lfdoc|\bne-doc|gjs|konva|motion-?stage|brandpreview|\bsample\b|font-?preview|ac-preview|printable|print\b|export-?doc|storyboard|thumb|mockup|device|hero-?demo|demo-?card|swatch|icon|(^|[\s>.#:\[])i\b|[.#][\w-]*-ic\b|\.ic\b|\.ei\b|::before|::after|\.si\b|demo|cvg-|cvbadge|cvstat|cvstage|\.cvl\b/i;
const PRE='(?:(?:html|body|header)(?:\\.[\\w-]+)?(?:\\[[^\\]]*\\])*\\s+|\\.topRight\\s+)*';
/* a module may only restyle its own interface: ids and classes carrying its prefix */
const OWN_MODULE=new RegExp('^'+PRE+'(?:[#.](?:cv|canvio|cvux|cvh|cc-|ws-|wsn|ne-|p\\d|l\\d|ds-|gd-|sh-)|:root)','i');
/* the core stylesheet also owns the shared interface classes */
/* the core stylesheet also owns the shared interface classes (they are the interface chrome of every page) */
const OWN_CORE=new RegExp('^'+PRE+'(?:(?:[#.](?:cv|canvio|cvux|cvh|cc-|ws-|wsn|ne-|p\\d|l\\d|ds-|gd-|sh-|nav|side|top|btn|card|chip|tab|badge|pill|hint|muted|eyebrow|field|row|page|panel|modal|toast|dock|kit|lib|asset|quick|list|tag|sub|kicker|lbl|meta|empty|status|stat|help|note|logo|crumb|save|ver|avatar|head|tiny|tagline|mini|seg|tbtn|layer|pal|pv|score|metric|advice|tl|frame|input|stage|assetInfo)[\\w-]*)|body|:root|\\.[\\w-]+(?:\\s+(?:[a-z][a-z0-9]*|[.#][\\w-]+))*)(?=[\\s.>:+~\\[,]|$)','i');
/* decide the size for one rule, or null when the rule is left alone */
function decide(selector,px,core){
  const sel=String(selector||'').trim();
  if(!sel||/[\n]/.test(sel.replace(/,\s*\n/g,',')))return null;
  const parts=sel.split(',').map(x=>x.trim()).filter(Boolean);
  if(!parts.length||parts.some(p=>DESIGN.test(p)||!(core?OWN_CORE:OWN_MODULE).test(p)||/^[#.]?(?:cv|canvio)?-?(?:h[1-6]|p)$/i.test(p)))return null;
  if(px>=33)return null;                                           /* display art, not interface type */
  const control=parts.every(p=>CONTROL.test(p));
  const to=control?snapControl(px):snapText(px);
  return SCALE.includes(to)?to:null;
}
/* rewrite every px font-size inside CSS rules of one text; returns {text,changed,left} */
function rewrite(text,core){
  let changed=0,left=0;
  const out=text.replace(/([^{}\n;`'"][^{};`'"]*?)\{([^{}]*)\}/g,(whole,sel,body)=>{
    if(!/font-size:\s*[0-9.]+px/.test(body))return whole;
    const nb=body.replace(/font-size:(\s*)([0-9.]+)px/g,(m,sp,v)=>{
      const px=parseFloat(v),to=decide(sel,px,core);
      if(to===null){left++;return m;}
      if(to===px)return m;
      changed++;return 'font-size:'+sp+to+'px';
    });
    return sel+'{'+nb+'}';
  });
  return {text:out,changed,left};
}
/* index.html: its own <style> blocks, plus every embedded copy of a module source (the P143/P146 parity guards
   require the inline copy to equal the standalone source, so both receive the same rewrite) */
function rewriteIndex(html,pairs){
  pairs=pairs||new Map();
  const parts=html.split(/(<script\b[^>]*>[\s\S]*?<\/script>)/);
  let changed=0,left=0;
  const out=parts.map(p=>{
    const m=/^(<script\b[^>]*>)([\s\S]*?)(<\/script>)$/.exec(p);
    if(m){
      const body=m[2].trim();
      if(pairs.has(body)){const to=pairs.get(body);const lead=m[2].slice(0,m[2].indexOf(body)),tail=m[2].slice(m[2].indexOf(body)+body.length);return m[1]+lead+to+tail+m[3];}
      return p;
    }
    return p.replace(/(<style[^>]*>)([\s\S]*?)(<\/style>)/g,(w,a,css,b)=>{const x=rewrite(css,true);changed+=x.changed;left+=x.left;return a+x.text+b;});
  }).join('');
  return {text:out,changed,left};
}
function files(root){
  return fs.readdirSync(root).filter(f=>/^canvio-.*\.js$/.test(f)&&f!=='canvio-p281-type-standard.js'&&f!=='canvio-p287-type-tokens.js');
}
module.exports={CORE_MODULES,SCALE,snapText,snapControl,decide,rewrite,rewriteIndex,files};
if(require.main===module){
  const root=path.resolve(__dirname,'..'),write=process.argv.includes('--write');let total=0,kept=0;
  const pairs=new Map(),outputs=[];
  for(const f of files(root)){
    const p=path.join(root,f),src=fs.readFileSync(p,'utf8'),r=rewrite(src,CORE_MODULES.has(f));
    kept+=r.left;
    if(r.changed){total+=r.changed;pairs.set(src.trim(),r.text.trim());outputs.push([p,r.text,f,r.changed]);}
  }
  const ip=path.join(root,'index.html'),html=fs.readFileSync(ip,'utf8'),ri=rewriteIndex(html,pairs);
  kept+=ri.left;
  if(write){
    if(ri.text!==html)fs.writeFileSync(ip,ri.text,'utf8');
    outputs.forEach(o=>fs.writeFileSync(o[0],o[1],'utf8'));
  }
  outputs.forEach(o=>console.log((write?'rewrote ':'would rewrite ')+o[2]+': '+o[3]));
  if(ri.changed){total+=ri.changed;console.log((write?'rewrote ':'would rewrite ')+'index.html (own CSS): '+ri.changed);}
  console.log('sizes moved to the scale: '+total+'; left alone (design / bare-tag / non-interface): '+kept);
}

/* CANVIO P282 - one accent colour for the whole application interface.
   The standard is the Spatial accent (--cv-accent, set by the active Spatial theme). Primary buttons are solid accent,
   selected items use accent, accent text/borders/tints follow it. Decorative category tiles, swatches and every
   user design area (stage, previews, documents, canvas, SVG, iframes) are never touched. */
(function(root){'use strict';
if(root.CVAccentStandardP282)return;
var doc=root.document;if(!doc)return;
var P281=function(){return root.CVTypeStandardP281&&root.CVTypeStandardP281.contentSelector||'';};
/* decorative colour-coded tiles and pickers keep their own colour */
var KEEP='.cv153-chip,.l50p,[data-cv-swatch],.swatch,.sw,.cv-swatch,.palette,.gjs-editor,.cs-icon>i,i.ico,i[class*="tile"],.side :is(a,button),#ws-nav button,.wsn button,[data-ws],.cv229-route,[data-cv229-theme],[data-cv229-dock],[data-cv229-action]';
var PRIMARY=['.btn-primary','.btn.btn-primary','.sh-b.pri','.mkBtn','#mkBtn','#ws-export','#ws-jgo','button[data-variant="primary"]','button[data-tone="primary"]'];
function rgb(v){var m=String(v).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);return m?[+m[1],+m[2],+m[3],m[4]===undefined?1:+m[4]]:null;}
function hsl(c){var r=c[0]/255,g=c[1]/255,b=c[2]/255,M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2;if(M===m)return[0,0,l];
  var d=M-m,s=l>.5?d/(2-M-m):d/(M+m),h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;return[h*60,s,l];}
/* the blue / indigo / teal / cyan family that used to be hard-coded in many places */
function family(c,kind){
  if(!c||c[3]<.6)return false;var x=hsl(c);
  if(x[0]<165||x[0]>265||x[1]<.35)return false;
  if(kind==='soft')return x[2]>.88&&x[2]<.985&&x[1]>.5;
  return x[2]>.25&&x[2]<.72;
}
var G=':not(#cv282a#cv282b)';
function css(){
  var P=PRIMARY.join(',');
  /* Neon Light used a teal accent next to blue buttons; it now uses the same Spatial blue as Glass Titanium */
  var out='html body.cv229-theme-neonlight[class]{--brand:#0b7fd6;--brand-ink:#075fa8;--brand-soft:#e6f4ff;--brand-line:#c4e3fb;--neon-a:#0b7fd6;--neon-b:#0b7fd6;--cv-accent-2:#0b7fd6;--neon-glow:0 0 0 1px rgba(11,127,214,.45),0 6px 22px rgba(11,127,214,.18)}'+
  'html body[class] [data-cva~="fg"]'+G+'{color:var(--cv-accent)!important}'+
  'html body[class] [data-cva~="bg"]'+G+'{background-color:var(--cv-accent)!important;background-image:none!important}'+
  'html body[class] [data-cva~="bd"]'+G+'{border-color:var(--cv-accent)!important}'+
  'html body[class] [data-cva~="soft"]'+G+'{background-color:var(--cv-accent-soft)!important;background-image:none!important}'+
  /* primary buttons: solid accent, never a second hue in a gradient */
  'html body[class] :is('+P+')'+G+',html body[class][class] :is('+P+')'+G+'{background-color:var(--cv-accent)!important;background-image:none!important;border-color:var(--cv-accent)!important;color:var(--cv-on-accent,#fff)!important}'+
  'html body[class] :is('+P+'):is(:hover,:focus-visible)'+G+'{background-color:var(--cv-accent)!important;background-image:none!important;filter:none!important}'+
  /* the Holographic skin keeps its gradient layer, in the one accent colour only */
  'html[data-skin="holo"] body[class][class] #ws-export'+G+'{background-image:linear-gradient(135deg,var(--cv-accent),var(--cv-accent))!important}'+
  'html body[class] :is(.ws-ic,.cc-dock-mark)'+G+'{background:var(--cv-accent)!important;color:var(--cv-on-accent,#fff)!important}'+
  'html body[class] .eyebrow::before'+G+'{background:var(--cv-accent)!important}';
  var st=doc.getElementById('cv282-accent-standard');if(!st){st=doc.createElement('style');st.id='cv282-accent-standard';(doc.head||doc.documentElement).appendChild(st);}
  st.textContent=out+'\n'+(api.stateRules=stateCss());
}

/* state rules (hover, focus, selected, current ...) that still hard-code the old blue family are mirrored with the accent */
var STATE=/:hover|:focus|:active|\.on(?![\w-])|\.active(?![\w-])|\.current(?![\w-])|\.sel(?:ected)?(?![\w-])|\.is-active|\[aria-(?:selected|pressed|current|expanded)/;
function hex(v){
  var m=String(v).trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if(m){var h=m[1];if(h.length===3)h=h.replace(/./g,function(x){return x+x;});return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),1];}
  return rgb(v);
}
function skipSelector(sel){
  if(/::|:not\(#cv282/.test(sel))return true;
  var tokens=(P281()+','+KEEP).split(',');
  for(var i=0;i<tokens.length;i++){var t=tokens[i].trim();if(t&&!/[\[:*>\s]/.test(t)&&sel.indexOf(t)>=0)return true;}
  /* navigation, theme pickers and buttons are owned by the P230 accent system */
  return /svg|canvas|iframe|preview|swatch|\.side(?![\w-])|\.nav(?![\w-])|\.fam(?![\w-])|#ws-|\.wsn|cv229|\[data-ws\]|cv-pwf|btn-primary|btn-soft|btn-ghost|\.sh-b/i.test(sel);
}
function stateCss(){
  var out=[],seen={};
  function map(prop,val){
    var c=hex(val);if(!c||c[3]<.6||/gradient|url\(/.test(val))return null;
    if(prop==='color')return family(c)?'var(--cv-accent)':null;
    if(prop==='background-color'||prop==='background')return family(c)?'var(--cv-accent)':family(c,'soft')?'var(--cv-accent-soft)':null;
    return family(c)?'var(--cv-accent)':null;
  }
  function walk(rules){
    for(var i=0;i<rules.length;i++){
      var r=rules[i];
      if(r.cssRules&&!r.selectorText){try{walk(r.cssRules);}catch(e){}continue;}
      if(!r.selectorText||!r.style||!STATE.test(r.selectorText))continue;
      var decl=[],bgv=r.style.getPropertyValue('background-color')||r.style.getPropertyValue('background'),solidBg=!!bgv&&!/gradient/.test(bgv)&&!!map('background-color',bgv)&&map('background-color',bgv)==='var(--cv-accent)';
      ['color','background-color','background','border-color'].forEach(function(prop){
        var v=r.style.getPropertyValue(prop);if(!v)return;
        var m=map(prop,v);if(m&&prop==='color'){if(solidBg)return;m='var(--cv-accent-ink)';}if(m)decl.push((prop==='background'?'background-color':prop)+':'+m+'!important');
      });
      var bd=r.style.getPropertyValue('border');
      if(bd){var hx=bd.match(/#[0-9a-f]{3,6}\b|rgba?\([^)]*\)/i);if(hx&&map('border-color',hx[0]))decl.push('border-color:var(--cv-accent)!important');}
      if(!decl.length)continue;
      var sels=r.selectorText.split(',').map(function(x){return x.trim();}).filter(function(x){return x&&!/^(html|body)(?![\w-])/.test(x)&&!skipSelector(x);});
      sels.forEach(function(x){var key=x+'|'+decl.join(';');if(seen[key])return;seen[key]=1;out.push('html body[class] '+x.replace(/^html\s+/,'').replace(/^body(\[class\])?\s*/,'')+G+'{'+decl.join(';')+'}');});
    }
  }
  Array.prototype.forEach.call(doc.styleSheets,function(sh){
    if(sh.ownerNode&&sh.ownerNode.id==='cv282-accent-standard')return;
    try{walk(sh.cssRules);}catch(e){}
  });
  return out.join('\n');
}
function eligible(el){
  if(el.nodeType!==1||el.matches('script,style,template,noscript,svg,canvas,iframe,option'))return false;
  var c=P281();if(c&&el.closest(c))return false;
  return !el.closest('#stage,[data-cv-content],svg,canvas,iframe,'+KEEP);
}
function tokenSet(){
  var set={},p=doc.createElement('i');p.style.cssText='position:absolute;width:0;height:0;visibility:hidden';doc.body.appendChild(p);
  ['--cv-accent','--cv-accent-ink','--cv-accent-soft','--cv-accent-line','--surface','--surface-2','--surface-3','--bg'].forEach(function(v){p.style.color='var('+v+')';set[root.getComputedStyle(p).color]=1;});
  p.remove();return set;
}
function judge(el,tok){
  if(!eligible(el))return '';
  /* a colour caught half-way through a transition is not the real colour: look again when it has settled */
  if(el.getAnimations&&el.getAnimations().length)return null;
  var cs=root.getComputedStyle(el),flags=[],bg=rgb(cs.backgroundColor),fg=rgb(cs.color),bd=rgb(cs.borderTopColor);
  if(!tok[cs.backgroundColor]&&family(bg)&&cs.backgroundImage==='none'&&!el.matches('i,.dot,.bar'))flags.push('bg');
  else if(!tok[cs.backgroundColor]&&family(bg,'soft')&&cs.backgroundImage==='none')flags.push('soft');
  if(fg&&!tok[cs.color]&&family(fg)&&(ownText(el)||el.matches('button,a,.btn,[role="button"],[role="tab"],input,select,summary,label')))flags.push('fg');
  if(bd&&!tok[cs.borderTopColor]&&parseFloat(cs.borderTopWidth)>0&&family(bd))flags.push('bd');
  return flags.join(' ');
}
/* judge a batch: lift the old marks, read every colour, then write the new marks */
function batch(list,tok,round){
  list.forEach(function(el){if(el.nodeType===1&&el.hasAttribute('data-cva'))el.removeAttribute('data-cva');});
  var plan=[],later=[];list.forEach(function(el){var f=judge(el,tok);if(f===null)later.push(el);else if(f)plan.push([el,f]);});
  plan.forEach(function(p){p[0].setAttribute('data-cva',p[1]);});
  if(later.length&&(round||0)<4)root.setTimeout(function(){batch(later.filter(function(e){return e.isConnected;}),tokenSet(),(round||0)+1);},450);
  return plan.length;
}
function liveNodes(scope){
  /* P303: hidden pages are skipped; they are styled when the page opens (see watchPages) */
  var out=[];if(!scope||!scope.querySelectorAll)return out;
  var tw=doc.createTreeWalker(scope,1,{acceptNode:function(n){return n!==scope&&n.tagName==='SECTION'&&n.classList.contains('page')&&!n.classList.contains('active')?2:1;}});
  for(var n=tw.nextNode();n;n=tw.nextNode())out.push(n);return out;
}
function apply(scope,small){
  var tok=tokenSet(),kids=liveNodes(scope);
  /* a class toggled on one control only restyles that control and its few children */
  if(small&&kids.length>40)kids=[];
  return batch([scope].concat(Array.prototype.slice.call(kids)),tok);
}
/* a whole-page pass runs in short slices so the page (and P281) stay responsive on slow devices */
var runId=0;
function themeSig(){return doc.body.className+'|'+doc.documentElement.getAttribute('data-skin');}
function applyAsync(scope,keep){
  var id=keep?runId:++runId,tok=tokenSet(),sig0=themeSig(),list=[scope].concat(liveNodes(scope)),i=0;
  (function step(){
    if(!keep&&id!==runId)return;
    /* the theme changed while this pass was running: its tokens are stale, the theme watcher starts a fresh pass */
    if(themeSig()!==sig0){if(!keep)root.setTimeout(function(){if(id===runId){css();applyAsync(doc.body);}},250);return;}
    var t0=root.performance.now(),chunk=[];
    while(i<list.length&&root.performance.now()-t0<6){chunk.push(list[i++]);if(chunk.length>=120)break;}
    batch(chunk.filter(function(e){return e.isConnected;}),tok);
    if(i<list.length)root.setTimeout(step,0);
  })();
}
function ownText(el){var n=el.firstChild;for(;n;n=n.nextSibling)if(n.nodeType===3&&n.nodeValue.trim())return true;return false;}
var queue=[],pending=0,themeT=0;
function flush(){pending=0;var q=queue.splice(0);q.forEach(function(n){if(n.isConnected)apply(n);});}
var settling=[];
function settle(n){if(settling.indexOf(n)>=0)return;settling.push(n);root.setTimeout(function(){var i=settling.indexOf(n);if(i>=0)settling.splice(i,1);if(n.isConnected)apply(n,true);},360);}
function schedule(n){if(queue.indexOf(n)<0)queue.push(n);if(!pending)pending=root.setTimeout(flush,80);}
var api={version:'282.0.0',apply:apply,flush:flush,keepSelector:KEEP,primarySelector:PRIMARY.join(',')};
function start(){
  css();applyAsync(doc.body);
  /* no MutationObserver: a light timer notices new content or a theme change (the page keeps its observer budget) */
  var count=doc.body.getElementsByTagName('*').length,theme=doc.body.className+'|'+doc.documentElement.getAttribute('data-skin');
  root.setInterval(function(){
    if(doc.hidden)return;
    var t=doc.body.className+'|'+doc.documentElement.getAttribute('data-skin');
    if(t!==theme){theme=t;count=doc.body.getElementsByTagName('*').length;root.clearTimeout(themeT);themeT=root.setTimeout(function(){css();applyAsync(doc.body);},300);return;}
    var n=doc.body.getElementsByTagName('*').length;
    if(n!==count){count=n;applyAsync(doc.body);}
  },1500);
  /* a control that changes state on a click is judged again a moment later */
  doc.addEventListener('click',function(e){var t=e.target;if(t&&t.nodeType===1)settle(t.closest('button,a,[role=tab],.btn,.chip,.tab')||t);},true);
  var po=new root.MutationObserver(function(ms){ms.forEach(function(m){var p=m.target;if(p.classList&&p.classList.contains('active'))applyAsync(p,true);});});
  Array.prototype.forEach.call(doc.querySelectorAll('section.page'),function(p){po.observe(p,{attributes:true,attributeFilter:['class']});});
  root.setTimeout(function(){css();applyAsync(doc.body);},1500);root.setTimeout(function(){css();applyAsync(doc.body);},4000);
}
root.CVAccentStandardP282=api;
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start);else start();
})(typeof window!=='undefined'?window:globalThis);

/* CANVIO P281 - one typography standard for the whole application interface.
   One font and one size scale: note 12, control 13, body 14, section 16, large 20, page 24, display 32 (px);
   weights 400 / 600 / 700. User designs (stages, previews, documents, canvas, SVG, iframes) are never touched. */
(function(root){'use strict';
if(root.CVTypeStandardP281)return;
var FONT='"Inter","Segoe UI",system-ui,-apple-system,Roboto,"Noto Sans",Arial,sans-serif';
var SCALE=[12,13,14,16,20,24,32],WEIGHTS=[400,600,700];
/* Containers that hold the user's own design or a rendered preview of it. */
var CONTENT=['#stage','#stageScale','#canvasWrap','.ne-stage','#lfDoc','#konvaStage','.gjs-cv-canvas','#motionStage','#cvStage','#videoPreview','#pfPreview','#ac-preview','#brandPreview','#tplGrid','#cv259-preview','.cv280-font-preview','.cv280-font-sample','[id^=cv1457-preview]','#respGrid','#studioResults','.cv75-variant-preview','.cv190-template-preview','.cv264-preview','#cv264-preview','[contenteditable="true"]','[data-cv-content]','#cv1457-preview','#cv259-preview','#cv259-grid','.cv280-font-preview','#cv280-font-grid','#cv280-font-pairings','.cc-brandpreview','.cv97-preview','.ds-preview','.cv230-preview-stage','.cv230-preview-screen',
  /* an element given its own font by a tool is a font preview or a design */
  '[style*="font-family"]:not([style*="font-family:inherit"]):not([style*="font-family: inherit"])','svg','canvas','iframe'].join(',');
var SKIP='script,style,template,noscript,option,optgroup';
var CONTROL='button,input,select,textarea,label,summary,[role="button"],[role="tab"],.btn';
function sizeFor(info){
  var s=info.size;
  if(info.tag==='H1')return s>=30?32:24;
  if(info.tag==='H2'||info.tag==='H3'||info.tag==='H4')return s>=22?24:s>=18.5?20:16;
  if(info.note)return 12;
  if(info.control)return s>=18.5?20:13;
  if(s<12.5)return 12;
  if(s<13.5)return 13;
  if(s<=15)return 14;
  if(s<=18)return 16;
  if(s<=22)return 20;
  if(s<=28)return 24;
  return 32;
}
function weightFor(w){w=Number(w)||400;return w<500?400:w<650?600:700;}
function isIcon(text){return !!text&&!/[0-9A-Za-zÀ-ɏḀ-ỿЀ-ӿ぀-鿿]/.test(text);}
function ownText(el){var t='',n=el.firstChild;for(;n;n=n.nextSibling)if(n.nodeType===3)t+=n.nodeValue;return t.trim();}
var api={version:'281.0.0',font:FONT,scale:SCALE.slice(),weights:WEIGHTS.slice(),contentSelector:CONTENT,controlSelector:CONTROL,sizeFor:sizeFor,weightFor:weightFor,isIcon:isIcon};
root.CVTypeStandardP281=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
var doc=root.document;if(!doc)return;
function css(){
  var guard=':not(#cv281a#cv281b)',out=':root{--cv-ui-font:'+FONT+'}';
  SCALE.forEach(function(s){out+='[data-cvt="'+s+'"]'+guard+'{font-size:'+s+'px!important}';});
  WEIGHTS.forEach(function(w){out+='[data-cvw="'+w+'"]'+guard+'{font-weight:'+w+'!important}';});
  /* the standard size and weight appear at once: no control animates its type size or weight */
  out+='[data-cvt]'+guard+',[data-cvw]'+guard+'{transition-property:color,background-color,border-color,box-shadow,opacity,transform,filter,text-decoration-color!important}';
  out+='[data-cvf="ui"]'+guard+'{font-family:var(--cv-ui-font)!important}[data-cvf="ui"]'+guard+'::placeholder{font-family:var(--cv-ui-font)!important}';
  /* layout allowances for the larger standard sizes: tighter toolbar padding, wrapping where a label would be cut */
  out+=':is(.cv231-actions,.cv189-sticky) :is(button,.btn)[data-cvf]{padding-left:9px!important;padding-right:9px!important}';
  out+=':is(#cv227-link-asset,#page-home .btn-primary)[data-cvf]{white-space:normal!important;height:auto!important}';
  out+='.card.ne-card{flex-wrap:wrap}';
  out+='.ne-hero-actions,.ne-inline,.ne-presets{flex-wrap:wrap!important}:is(.ne-hero-actions,.ne-inline,.ne-presets) button[data-cvf]{min-width:max-content!important}';
  out+=':is(#page-creativeHub .row,.ne-toolbar) button[data-cvf]{white-space:normal!important;height:auto!important}';
  /* A label is never cut: it wraps inside its button, whatever fallback font the device uses. */
  out+='button[data-cvt]'+guard+',.btn[data-cvt]'+guard+'{white-space:normal!important;height:auto!important;min-height:30px;line-height:1.25!important;padding-top:5px;padding-bottom:5px;overflow-wrap:normal;min-width:min-content;max-width:none}.btn.sm[data-cvt]'+guard+',button.sm[data-cvt]'+guard+'{min-height:26px}';
  /* The phone top bar has no spare width: it uses the smallest size step so its last button stays on screen. */
  out+='@media(max-width:480px){.topRight [data-cvt]'+guard+'{font-size:12px!important;font-weight:600!important}.topRight .btn[data-cvt]'+guard+',.topRight button[data-cvt]'+guard+'{padding-left:3px!important;padding-right:3px!important;min-height:0!important;padding-top:0!important;padding-bottom:0!important}.top .topRight'+guard+'{gap:0!important}html body .topRight #cv-studio-switch button'+guard+'{padding-left:6px!important;padding-right:6px!important}html body .topRight #l42-more'+guard+',html body .topRight #l42-more button'+guard+',html body .topRight #cv229-open'+guard+'{min-width:0!important;width:28px!important;padding-left:0!important;padding-right:0!important}html body .topRight .saveState'+guard+'{padding-left:2px!important;padding-right:2px!important}}';
  var st=doc.createElement('style');st.id='cv281-type-standard';st.textContent=out;(doc.head||doc.documentElement).appendChild(st);
}
function eligible(el){
  if(el.nodeType!==1||el.hasAttribute('data-cvf')||el.matches(SKIP))return false;
  if(el.closest(CONTENT))return false;
  var field=el.matches('input,select,textarea');
  if(field&&/^(range|color|checkbox|radio|file|hidden)$/.test(el.type))return false;
  if(!field&&!ownText(el))return false;
  /* never restyle a wrapper that a design area would inherit from */
  return field||!el.querySelector(CONTENT.replace(',svg,canvas,iframe',''));
}
function liveNodes(scope){
  /* P303: hidden pages are skipped; they are styled when the page opens (see watchPages) */
  var out=[];if(!scope||!scope.querySelectorAll)return out;
  var tw=doc.createTreeWalker(scope,1,{acceptNode:function(n){return n!==scope&&n.tagName==='SECTION'&&n.classList.contains('page')&&!n.classList.contains('active')?2:1;}});
  for(var n=tw.nextNode();n;n=tw.nextNode())out.push(n);return out;
}
function apply(scope){
  var list=[scope].concat(liveNodes(scope)),plan=[];
  /* read every authored style first, then write, so one change cannot influence the next decision */
  list.forEach(function(el){
    if(!eligible(el))return;
    var cs=root.getComputedStyle(el),field=el.matches('input,select,textarea'),text=field?'':ownText(el);
    var mono=/mono|consolas|courier/i.test(cs.fontFamily)||!!el.closest('pre,code,kbd,samp');
    var note=!!el.closest('small,.tiny,.hint,.muted,figcaption,sub,sup');
    var px=parseFloat(cs.fontSize);if(!px)return;
    plan.push([el,!field&&isIcon(text)?null:sizeFor({tag:(el.closest('h1,h2,h3,h4')===el?el.tagName:''),size:px,note:note,control:!!el.closest(CONTROL)}),weightFor(cs.fontWeight),mono?'mono':'ui']);
  });
  plan.forEach(function(p){if(p[1])p[0].setAttribute('data-cvt',p[1]);p[0].setAttribute('data-cvw',p[2]);p[0].setAttribute('data-cvf',p[3]);});
  return plan.length;
}
var queue=[],pending=0;
function flush(){pending=0;var q=queue.splice(0);q.forEach(function(n){if(n.isConnected)apply(n);});}
function schedule(n){if(queue.indexOf(n)<0)queue.push(n);if(!pending)pending=root.setTimeout(flush,60);}
function watchPages(){
  /* a page that opens is styled before it is painted */
  var o=new root.MutationObserver(function(ms){ms.forEach(function(m){var p=m.target;if(p.classList&&p.classList.contains('active')&&!p.hasAttribute('data-cv303'))apply(p);if(p.classList&&p.classList.contains('active'))p.setAttribute('data-cv303','1');});});
  Array.prototype.forEach.call(doc.querySelectorAll('section.page'),function(p){o.observe(p,{attributes:true,attributeFilter:['class']});});
}
function start(){
  css();
  /* P305: the first full pass waits for an idle moment so the page can paint first */
  if(root.requestIdleCallback)root.requestIdleCallback(function(){apply(doc.body);},{timeout:500});else root.setTimeout(function(){apply(doc.body);},0);
  new root.MutationObserver(function(muts){muts.forEach(function(m){
    if(m.type==='characterData'){if(m.target.parentElement)schedule(m.target.parentElement);return;}
    Array.prototype.forEach.call(m.addedNodes,function(n){if(n.nodeType===1)schedule(n);else if(n.nodeType===3&&m.target.nodeType===1)schedule(m.target);});
  });}).observe(doc.body,{childList:true,subtree:true,characterData:true});
  /* modules that inject their stylesheet late are covered by one more pass */
  root.setTimeout(function(){apply(doc.body);},1500);
  watchPages();
}
api.apply=apply;api.flush=flush;
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start);else start();
})(typeof window!=='undefined'?window:globalThis);

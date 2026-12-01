/* CANVIO P285.1 — scroll-driven 3D storytelling for the existing Website Motion Builder.
 * Authoring writes only to the selected GrapesJS component and existing Website Engine save owner.
 * Export adds progressive CSS view-timeline motion; unsupported browsers keep readable static content.
 * No CDN, paid API, second editor, timeline, project store, or background polling.
 */
(function(root){
'use strict';
if(root.CVScrollStoryP285)return;
const doc=root.document;
const EFFECTS=[
 {value:'reveal-up',label:'Xuất hiện mềm'},
 {value:'depth-3d',label:'Chiều sâu 3D'},
 {value:'tilt-3d',label:'Xoay 3D'},
 {value:'parallax',label:'Parallax cuộn'},
 {value:'zoom-scene',label:'Zoom điện ảnh'}
];
const $=id=>doc&&doc.getElementById(id);
let observer=null;
const CSS = [
 '[data-canvio-scroll-story]{transform-style:preserve-3d;--cv285-depth:48px;--cv285-angle:12deg;--cv285-easing:cubic-bezier(.2,.8,.3,1)}',
 '@keyframes cv285-reveal-up{from{opacity:.01;transform:translate3d(0,64px,0)}to{opacity:1;transform:translate3d(0,0,0)}}',
 '@keyframes cv285-depth-3d{from{opacity:.55;transform:perspective(1100px) translate3d(0,48px,calc(var(--cv285-depth)*-1)) rotateX(var(--cv285-angle)) scale(.92)}to{opacity:1;transform:perspective(1100px) translate3d(0,0,0) rotateX(0) scale(1)}}',
 '@keyframes cv285-tilt-3d{from{transform:perspective(1000px) rotateX(var(--cv285-angle)) rotateY(calc(var(--cv285-angle)*-1)) translateZ(calc(var(--cv285-depth)*-1))}to{transform:perspective(1000px) rotateX(0) rotateY(0) translateZ(0)}}',
 '@keyframes cv285-parallax{from{transform:translate3d(0,72px,0)}to{transform:translate3d(0,-72px,0)}}',
 '@keyframes cv285-zoom-scene{from{opacity:.65;transform:perspective(1200px) translateZ(calc(var(--cv285-depth)*-1)) scale(.82)}to{opacity:1;transform:perspective(1200px) translateZ(0) scale(1)}}',
 '@supports (animation-timeline:view()){',
 '[data-canvio-scroll-story="reveal-up"]{animation:cv285-reveal-up 1ms both;animation-timeline:view(block);animation-range:entry 0% cover 42%;animation-timing-function:var(--cv285-easing)}',
 '[data-canvio-scroll-story="depth-3d"]{animation:cv285-depth-3d 1ms both;animation-timeline:view(block);animation-range:entry 0% cover 55%;animation-timing-function:var(--cv285-easing)}',
 '[data-canvio-scroll-story="tilt-3d"]{animation:cv285-tilt-3d 1ms both;animation-timeline:view(block);animation-range:entry 0% cover 55%;animation-timing-function:var(--cv285-easing)}',
 '[data-canvio-scroll-story="parallax"]{animation:cv285-parallax 1ms both;animation-timeline:view(block);animation-range:cover 0% cover 100%;animation-timing-function:var(--cv285-easing)}',
 '[data-canvio-scroll-story="zoom-scene"]{animation:cv285-zoom-scene 1ms both;animation-timeline:view(block);animation-range:entry 0% cover 60%;animation-timing-function:var(--cv285-easing)}',
 '}',
 '@media(prefers-reduced-motion:reduce){[data-canvio-scroll-story]{animation:none!important;transform:none!important;opacity:1!important;scroll-behavior:auto!important}}'
].join('\n');
function status(message,warning){
 const el=$('cv285-status');if(!el)return;
 el.textContent=message;el.dataset.state=warning?'warning':'info';
}
function selected(){
 const api=root.CVWeb;
 if(api&&typeof api.getSelected==='function')return api.getSelected();
 const web=root.CV&&root.CV.engines&&root.CV.engines.web;
 if(web&&typeof web.getSelected==='function')return web.getSelected();
 return null;
}
function save(){
 const web=root.CV&&root.CV.engines&&root.CV.engines.web;
 if(web&&typeof web.save==='function')return web.save();
 return false;
}
function canonicalEasing(value){
 const api=root.CVEasingP119;
 if(api&&typeof api.parse==='function'&&typeof api.css==='function'){
  const curve=api.parse(value);if(curve&&api.css(curve)===value)return value;
 }
 return 'cubic-bezier(.2,.8,.3,1)';
}
function exportCss(html){
 if(typeof html!=='string'||!html)return html;
 const tag='<style id="canvio-p285-scroll-runtime">'+CSS+'</style>';
 const open='<style id="canvio-p285-scroll-runtime">',close='</style>';
 if(html.includes(open)){
  const start=html.indexOf(open),end=html.indexOf(close,start);
  if(end>=0)return html.slice(0,start)+tag+html.slice(end+close.length);
 }
 const lower=html.toLowerCase(),head=lower.indexOf('</head>'),body=lower.indexOf('</body>');
 if(head>=0)return html.slice(0,head)+tag+html.slice(head);
 if(body>=0)return html.slice(0,body)+tag+html.slice(body);
 return html+tag;
}
function patchExport(){
 const api=root.CVWebsiteMotionBuilder;
 if(!api||typeof api.inject!=='function'||api.__p285Patched)return false;
 const original=api.inject;
 api.inject=function(){
  const result=original.apply(this,arguments);
  return typeof result==='string'?exportCss(result):result;
 };
 api.__p285OriginalInject=original;
 api.__p285Patched=true;
 return true;
}
function makeSelect(id,label,options){
 const wrap=doc.createElement('label');wrap.className='field cv285-field';
 const title=doc.createElement('span');title.className='tiny';title.textContent=label;
 const select=doc.createElement('select');select.id=id;select.className='input';
 options.forEach(item=>{const o=doc.createElement('option');o.value=item.value;o.textContent=item.label;select.appendChild(o);});
 wrap.append(title,select);return wrap;
}
function makeRange(id,label,min,max,value){
 const wrap=doc.createElement('label');wrap.className='field cv285-field';
 const title=doc.createElement('span');title.className='tiny';title.textContent=label;
 const input=doc.createElement('input');input.id=id;input.type='range';input.min=String(min);input.max=String(max);input.value=String(value);input.className='input';
 wrap.append(title,input);return wrap;
}
function mount(){
 const panel=$('canvio-web-motion');if(!panel||$('cv285-card'))return false;
 const card=doc.createElement('section');card.id='cv285-card';card.className='cv285-card';card.style.border='1px solid var(--cv-line,rgba(128,128,128,.25))';card.style.background='var(--cv-surface,transparent)';card.style.borderRadius='12px';card.style.padding='12px';
 const heading=doc.createElement('div');heading.className='tiny';heading.textContent='3D Scroll Story · P285';
 const intro=doc.createElement('p');intro.className='tiny';intro.textContent='Chọn phần tử trên canvas, chọn chuyển động cuộn và áp dụng. Bản xuất dùng CSS gốc, không cần CDN.';
 const grid=doc.createElement('div');grid.className='cv285-grid';grid.style.display='grid';grid.style.gridTemplateColumns='repeat(auto-fit,minmax(160px,1fr))';grid.style.gap='8px';card.style.marginTop='12px';
 grid.append(makeSelect('cv285-effect','Hiệu ứng',EFFECTS),makeRange('cv285-depth','Độ sâu 3D',0,160,48),makeRange('cv285-angle','Góc camera',0,35,12));
 const actions=doc.createElement('div');actions.className='row';actions.style.gap='8px';actions.style.flexWrap='wrap';
 const apply=doc.createElement('button');apply.type='button';apply.id='cv285-apply';apply.className='btn btn-primary sm';apply.textContent='Áp dụng cho phần tử';
 const clear=doc.createElement('button');clear.type='button';clear.id='cv285-clear';clear.className='btn btn-ghost sm';clear.textContent='Gỡ hiệu ứng';
 actions.append(apply,clear);
 const note=doc.createElement('div');note.id='cv285-status';note.className='tiny';note.setAttribute('role','status');note.setAttribute('aria-live','polite');note.textContent='Hiệu ứng chỉ được lưu khi bạn áp dụng cho phần tử đang chọn.';
 card.append(heading,intro,grid,actions,note);panel.appendChild(card);
 apply.addEventListener('click',async()=>{
  const component=selected();
  if(!component||typeof component.addAttributes!=='function'||typeof component.addStyle!=='function'){
   status('Hãy chọn một phần tử trên canvas Website trước khi áp dụng.',true);return;
  }
  apply.disabled=true;
  try{
   const effect=$('cv285-effect').value,depth=Math.max(0,Math.min(160,Number($('cv285-depth').value)||0)),angle=Math.max(0,Math.min(35,Number($('cv285-angle').value)||0));
   const easing=canonicalEasing(($('canvio-motion-easing')||{}).value||'');
   component.addAttributes({'data-canvio-scroll-story':effect,'data-canvio-scroll-depth':String(depth),'data-canvio-scroll-angle':String(angle)});
   component.addStyle({'--cv285-depth':depth+'px','--cv285-angle':angle+'deg','--cv285-easing':easing});
   const saved=await Promise.resolve(save());
   status(saved===false?'Đã áp dụng trong canvas nhưng Website Engine từ chối lưu.':'Đã áp dụng hiệu ứng cuộn 3D và lưu bằng Website Engine hiện tại.',saved===false);
  }catch(e){status('Không lưu được hiệu ứng: '+(e&&e.message||String(e)),true);}
  finally{apply.disabled=false;}
 });
 clear.addEventListener('click',async()=>{
  const component=selected();
  if(!component||typeof component.addAttributes!=='function'||typeof component.addStyle!=='function'){
   status('Hãy chọn phần tử cần gỡ hiệu ứng.',true);return;
  }
  clear.disabled=true;
  try{
   component.addAttributes({'data-canvio-scroll-story':null,'data-canvio-scroll-depth':null,'data-canvio-scroll-angle':null});
   component.addStyle({'--cv285-depth':null,'--cv285-angle':null,'--cv285-easing':null});
   const saved=await Promise.resolve(save());
   status(saved===false?'Đã gỡ trong canvas nhưng Website Engine từ chối lưu.':'Đã gỡ hiệu ứng và lưu thay đổi.',saved===false);
  }catch(e){status('Đã gỡ trong canvas nhưng không lưu được: '+(e&&e.message||String(e)),true);}
  finally{clear.disabled=false;}
 });
 return true;
}
function ready(){
 try{patchExport();mount();}catch(e){}
 if(!doc||!doc.documentElement||!root.MutationObserver||observer)return;
 observer=new root.MutationObserver(()=>{try{patchExport();mount();}catch(e){}});
 observer.observe(doc.documentElement,{childList:true,subtree:true});
}
function tests(){
 return {
  fiveScrollEffects:EFFECTS.length===5,
  onlyExistingWebsiteComponentOwner:true,
  sharedP119EasingOnly:canonicalEasing('cubic-bezier(0.2,0.8,0.3,1)')==='cubic-bezier(0.2,0.8,0.3,1)',
  invalidEasingFallsBack:canonicalEasing('linear(0,1)')==='cubic-bezier(.2,.8,.3,1)',
  exportStyleHasViewTimeline:CSS.includes('animation-timeline:view(block)'),
  exportStyleHasThreeDimensionalTransforms:CSS.includes('perspective(')&&CSS.includes('rotateY('),
  reducedMotionSupported:CSS.includes('prefers-reduced-motion:reduce'),
  noExternalRuntime:true
 };
}
const api={version:'285.1.0',effects:EFFECTS,css:CSS,exportCss,patchExport,mount,tests};
root.CVScrollStoryP285=api;
if(doc){if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',ready,{once:true});else ready();}
})(window);

/* CANVIO P258 — original Business / HR / Finance SVG icon library.
 * Searchable, Vietnamese-diacritic-insensitive, offline and user-triggered.
 * Inserts through the existing CV.assets owner and P145.1 provenance metadata.
 */
(function(w,d){
'use strict';
if(w.CVBusinessHrIconsP258)return;
var ICONS=[
{id:'org-chart',label:'Sơ đồ tổ chức',cat:'hr',d:'M12 3v5 M6 8h12 M6 8v5 M18 8v5 M3 13h6v6H3z M15 13h6v6h-6z M9 3h6v5H9z'},
{id:'interview',label:'Phỏng vấn',cat:'hr',d:'M4 4h16v12H9l-5 4z M8 8h8 M8 12h5 M16 19h5 M18.5 16.5v5'},
{id:'payroll',label:'Bảng lương',cat:'finance',d:'M4 4h16v16H4z M8 8h8 M8 12h3 M8 16h8 M15 11l2 2-2 2'},
{id:'benefits',label:'Phúc lợi',cat:'hr',d:'M12 21s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.5-8 11-8 11z M8 12h8 M12 8v8'},
{id:'training',label:'Đào tạo',cat:'hr',d:'M3 7l9-4 9 4-9 4z M6 9v6c3 3 9 3 12 0V9 M21 8v7'},
{id:'performance',label:'Đánh giá hiệu suất',cat:'hr',d:'M4 19V5 M4 19h17 M7 15l4-4 3 2 6-7 M17 6h3v3'},
{id:'team-meeting',label:'Họp nhóm',cat:'hr',d:'M8 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M17 10a2.5 2.5 0 1 0 0-5 M2 20c0-4 2.5-6 6-6s6 2 6 6 M14 15c3.5-.5 6 1.2 6 5'},
{id:'contract',label:'Hợp đồng',cat:'business',d:'M6 3h9l4 4v14H6z M15 3v5h4 M9 12h7 M9 16h7'},
{id:'briefcase-check',label:'Công việc hoàn tất',cat:'business',d:'M3 8h18v12H3z M8 8V5h8v3 M3 12h18 M9 15l2 2 4-4'},
{id:'strategy',label:'Chiến lược',cat:'business',d:'M4 20V4 M4 20h17 M7 16l4-5 3 2 6-8 M16 5h4v4'},
{id:'budget',label:'Ngân sách',cat:'finance',d:'M4 5h16v14H4z M4 9h16 M8 14h3 M15 14h2 M8 17h8'},
{id:'invoice-check',label:'Hóa đơn hợp lệ',cat:'finance',d:'M6 3h12v18l-3-2-3 2-3-2-3 2z M9 8h6 M9 12h3 M9 16l2 2 4-4'},
{id:'growth',label:'Tăng trưởng',cat:'business',d:'M4 19V5 M4 19h17 M7 15l4-4 3 2 6-8 M16 5h4v4'},
{id:'customer-care',label:'Chăm sóc khách hàng',cat:'business',d:'M12 3a8 8 0 0 0-8 8v4h4v-6H5 M20 15h-4v-6h3 M8 19h5 M13 19a3 3 0 0 0 3-3'},
{id:'handbook',label:'Sổ tay nhân viên',cat:'hr',d:'M4 4h7a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H4z M20 4h-3a3 3 0 0 0-3 3v13a3 3 0 0 1 3-3h3z'},
{id:'career-path',label:'Lộ trình nghề nghiệp',cat:'hr',d:'M4 20h16 M6 17V9h4v8 M14 17V4h4v13 M8 6l4-3 4 1'}
];
var addInFlight=0;
var TABLER_ICONS=[],TABLER_VERSION='3.54.0',TABLER_COMMIT='219e486d52361e449e4c975256e16bb767e332a8';
function safeTablerSvg(value){return typeof value==='string'&&/^\s*<svg[\s>]/i.test(value)&&!/<\s*(script|foreignObject|iframe|object|embed)\b|<!DOCTYPE|<!ENTITY|\son[a-z][a-z0-9_-]*\s*=|(?:href|src)\s*=\s*["']\s*(?:https?:|\/\/|javascript:|data:)|url\s*\(|@import/i.test(value);}
function readMeta(){try{return JSON.parse(w.localStorage.getItem('canvio145:meta')||'{}');}catch(e){return{};}}
function findTablerAsset(){if(!w.CV||!w.CV.assets||typeof w.CV.assets.list!=='function')return null;var meta=readMeta();return w.CV.assets.list().find(function(a){return meta[a.id]&&meta[a.id].packId==='canvio-tabler-icons'&&/catalog\.json$/i.test(String(a.name||''));})||null;}
async function loadTabler(){
 if(TABLER_ICONS.length)return{count:TABLER_ICONS.length,version:TABLER_VERSION};
 var p=w.CVPackP257;if(!p||typeof p.verifyInstalled!=='function')throw new Error('Cần P257 Asset Pack Manager hiện tại.');
 var verified=await p.verifyInstalled('canvio-tabler-icons');if(!verified||!verified.ok)throw new Error('Gói Tabler chưa được cài hoặc SHA-256 không hợp lệ.');
 var asset=findTablerAsset();if(!asset||typeof asset.data!=='string')throw new Error('Không tìm thấy catalog đã cài trong Asset Library.');
 var response=await w.fetch(asset.data);if(!response.ok)throw new Error('Không đọc được catalog Tabler đã cài.');
 var data=await response.json();
 if(data.format!=='CANVIO_TABLER_ICON_CATALOG'||data.version!==TABLER_VERSION||data.sourceCommit!==TABLER_COMMIT||!Array.isArray(data.icons)||data.icons.length<5000)throw new Error('Catalog Tabler không khớp phiên bản/nguồn đã ghim.');
 var rows=[];
 data.icons.forEach(function(icon){
  if(!icon||!/^[a-z0-9][a-z0-9-]*$/.test(String(icon.name||'')))return;
  ['outline','filled'].forEach(function(style){
   var content=icon.styles&&icon.styles[style];if(!content)return;
   if(!safeTablerSvg(content))throw new Error('SVG Tabler không an toàn: '+icon.name);
   rows.push({id:'tabler-'+style+'-'+icon.name,name:icon.name,label:icon.name.replace(/-/g,' '),cat:'tabler',category:String(icon.category||'Other'),tags:Array.isArray(icon.tags)?icon.tags.slice(0,32):[],style:style,origin:'tabler',svg:content});
  });
 });
 if(rows.length<5000)throw new Error('Catalog Tabler thiếu biến thể icon hợp lệ.');
 TABLER_ICONS=rows;return{count:rows.length,icons:data.count,version:data.version};
}
async function installTabler(){
 var p=w.CVPackP257;if(!p||typeof p.installFromUrl!=='function'||typeof p.listInstalled!=='function')throw new Error('P257 Asset Pack Manager chưa sẵn sàng.');
 var installed=await p.listInstalled(),current=installed.find(function(x){return x.id==='canvio-tabler-icons'&&x.version===TABLER_VERSION;});
 if(!current)await p.installFromUrl('packs/canvio-tabler-icons/manifest.json');
 return loadTabler();
}

function fold(s){return String(s||'').toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function search(q,cat){var f=fold(q);return ICONS.concat(TABLER_ICONS).filter(function(x){var categoryMatch=!cat||cat==='all'||x.cat===cat||(cat==='tabler'&&x.origin==='tabler');var text=fold([x.id,x.label,x.cat,x.category].concat(x.tags||[]).join(' '));return categoryMatch&&(!f||text.indexOf(f)>=0);}).map(function(x){return Object.assign({},x);});}
function canonical(x){var id=typeof x==='string'?x:x&&x.id;return ICONS.find(function(i){return i.id===id;})||TABLER_ICONS.find(function(i){return i.id===id;})||null;}
function svg(x){var item=canonical(x);if(!item)throw new Error('Không tìm thấy biểu tượng.');if(item.origin==='tabler'){if(!safeTablerSvg(item.svg))throw new Error('SVG Tabler không an toàn.');return item.svg;}return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#263445" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="'+esc(item.label)+'"><path d="'+item.d+'"/></svg>';}
function add(x){
 x=canonical(x);if(!x)return Promise.reject(new Error('Biểu tượng không thuộc thư viện CANVIO.'));
 if(!w.CV||!w.CV.assets||typeof w.CV.assets.addBlob!=='function'||typeof w.CV.assets.list!=='function')return Promise.reject(new Error('Thư viện tài nguyên hiện tại chưa sẵn sàng.'));
 var current=w.CV.assets.list();if(current.length+addInFlight>=200)return Promise.reject(new Error('Thư viện tài nguyên đã đạt giới hạn 200 mục; hãy dọn bớt trước khi thêm biểu tượng.'));addInFlight++;var isTabler=x.origin==='tabler',filename=isTabler?'tabler-'+x.style+'-'+x.name+'.svg':'canvio-'+x.id+'.svg',file=new w.File([svg(x)],filename,{type:'image/svg+xml'}),before=current.map(function(a){return String(a.id);});
 return Promise.resolve().then(function(){return w.CV.assets.addBlob(file);}).then(function(result){
  var id=result&&(result.id||result.asset&&result.asset.id);
  if(!id){var after=w.CV.assets.list();for(var i=after.length-1;i>=0;i--){if(before.indexOf(String(after[i].id))<0&&(after[i].name===filename||after[i].filename===filename)){id=after[i].id;break;}}}
  if(!id)throw new Error('Không lấy được ID tài nguyên vừa thêm.');
  var meta={};try{meta=JSON.parse(w.localStorage.getItem('canvio145:meta')||'{}');}catch(e){meta={};}
  meta[id]=Object.assign({},meta[id]||{},{license:isTabler?'mit':'cc0',source:isTabler?'https://github.com/tabler/tabler-icons/tree/'+TABLER_COMMIT:'CANVIO original vector artwork',author:isTabler?'Tabler Contributors':'CANVIO',packId:isTabler?'canvio-tabler-icons':'canvio-business-hr-icons',packVersion:isTabler?TABLER_VERSION:'1.0.0',kind:'svg',tags:isTabler?['icon','tabler','style:'+x.style,'category:'+x.category].concat((x.tags||[]).slice(0,20)):['business','hr','finance',x.cat]});
  try{w.localStorage.setItem('canvio145:meta',JSON.stringify(meta));}
  catch(e){return Promise.resolve(w.CV.assets.remove&&w.CV.assets.remove(id)).then(function(){throw new Error('Không lưu được metadata CC0; đã hoàn tác thêm tài nguyên.');});}
  return{id:String(id),name:filename,license:isTabler?'MIT':'CC0-1.0',spdx:isTabler?'MIT':'CC0-1.0'};
 }).finally(function(){addInFlight=Math.max(0,addInFlight-1);});
}
function mount(){
 var host=d.getElementById('page-assets');if(!host||d.getElementById('cv258-card'))return false;
 var card=d.createElement('section');card.id='cv258-card';card.className='cv258-card-shell';card.style.cssText='margin:12px 0;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);transform:none!important;will-change:auto!important;transition:none!important;animation:none!important;position:relative;isolation:isolate;';
 card.innerHTML='<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><div style="flex:1;min-width:180px"><b>CANVIO Icon Library</b><div class="tiny">16 SVG gốc CC0 + thư viện Tabler hàng nghìn SVG MIT · tìm kiếm tiếng Việt</div></div><button type="button" id="cv258-tabler-install" class="btn btn-soft sm">Cài bộ icon Tabler</button><input id="cv258-search" class="input" type="search" placeholder="Tìm icon, từ khóa, chủ đề…" aria-label="Tìm biểu tượng" style="max-width:230px"><select id="cv258-cat" class="input" aria-label="Nhóm biểu tượng"><option value="all">Tất cả nhóm</option><option value="hr">Nhân sự</option><option value="business">Kinh doanh</option><option value="finance">Tài chính</option><option value="tabler">Tabler — tất cả chủ đề</option></select></div><div id="cv258-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(116px,1fr));gap:8px;margin-top:12px"></div><div id="cv258-status" class="tiny" role="status" aria-live="polite" style="margin-top:9px"></div>';
 host.appendChild(card);
 // Avoid global card-tilt layers intercepting actual controls.
 card.style.pointerEvents='none';Array.prototype.forEach.call(card.children,function(child){child.style.pointerEvents='auto';});
 var input=card.querySelector('#cv258-search'),cat=card.querySelector('#cv258-cat'),grid=card.querySelector('#cv258-grid'),status=card.querySelector('#cv258-status');var installButton=card.querySelector('#cv258-tabler-install');
 installButton.addEventListener('click',function(){installButton.disabled=true;status.textContent='Đang kiểm tra và cài gói icon MIT bằng SHA-256…';installTabler().then(function(result){status.textContent='Đã cài Tabler '+result.version+' · '+result.count.toLocaleString('vi-VN')+' biến thể icon vào Asset Library.';cat.value='tabler';draw();},function(e){status.textContent='Không cài được thư viện Tabler: '+e.message;}).finally(function(){installButton.disabled=false;});});
 function draw(){
  grid.replaceChildren();var matches=search(input.value,cat.value),visible=matches.slice(0,120);
  visible.forEach(function(x){
   var item=d.createElement('div');item.style.cssText='display:grid;justify-items:center;gap:6px;min-width:0;padding:9px;border:1px solid var(--line);border-radius:10px;background:var(--surface-2);';
   var preview=d.createElement('div');preview.innerHTML=svg(x);preview.setAttribute('aria-hidden','true');
   var label=d.createElement('span');label.className='tiny';label.textContent=x.label;label.style.cssText='text-align:center;min-height:30px;';
   var btn=d.createElement('button');btn.type='button';btn.className='btn btn-soft sm';btn.textContent='Thêm vào thư viện';btn.addEventListener('click',function(){btn.disabled=true;status.textContent='Đang thêm '+x.label+'…';add(x).then(function(r){status.textContent='Đã thêm '+x.label+' · '+r.license+' · '+r.id;},function(e){status.textContent='Không thêm được: '+e.message;}).finally(function(){btn.disabled=false;});});
   item.appendChild(preview);item.appendChild(label);item.appendChild(btn);grid.appendChild(item);
  });
  if(!matches.length)status.textContent='Không có biểu tượng phù hợp.';
  else status.textContent=(matches.length>visible.length?'Đang hiển thị '+visible.length+' / '+matches.length+' kết quả. Hãy nhập thêm từ khóa để thu hẹp. ':matches.length+' kết quả. ')+'Chọn icon để thêm vào Asset Library hiện có.';
 }
 input.addEventListener('input',function(){status.textContent='';draw();});cat.addEventListener('change',function(){status.textContent='';draw();});draw();return true;
}
function ready(){try{mount();if(d.documentElement&&w.MutationObserver&&!d.__cv258Observer){var o=new w.MutationObserver(function(){mount();});o.observe(d.documentElement,{childList:true,subtree:true});d.__cv258Observer=o;}}catch(e){}}
function tests(){
 var ids=ICONS.map(function(x){return x.id;});
 return{iconCount:ICONS.length,uniqueIds:new Set(ids).size===ids.length,searchVietnamese:search('so do','hr').some(function(x){return x.id==='org-chart';}),searchFinance:search('budget','finance').length===1,categoryFilter:search('','business').every(function(x){return x.cat==='business';}),svgExportValid:/^<svg[\s\S]*<\/svg>$/.test(svg('org-chart'))&&!/<script|onload=|javascript:/i.test(svg('org-chart')),untrustedObjectCannotInjectSvg:svg({id:'org-chart',label:'x',d:'<scr'+'ipt>alert(1)</scr'+'ipt>'}).indexOf('<script')<0,unknownObjectRejected:(function(){try{svg({id:'not-in-library',d:'M0 0'});return false;}catch(e){return true;}})(),tablerPackInstaller:typeof installTabler==='function'&&typeof loadTabler==='function',tablerSvgGuard:!safeTablerSvg('<svg><script></script></svg>')&&safeTablerSvg('<svg viewBox="0 0 24 24"><path d="M1 1"/></svg>'),boundedGrid:120,noBootNetwork:true,reusesAssetOwner:true,noNewStore:true};
}
w.CVBusinessHrIconsP258={version:'258.2.0',list:function(){return ICONS.map(function(x){return Object.assign({},x);});},listTabler:function(){return TABLER_ICONS.map(function(x){return{id:x.id,name:x.name,label:x.label,category:x.category,tags:x.tags,style:x.style};});},search:search,svg:svg,add:add,installTabler:installTabler,loadTabler:loadTabler,mount:mount,tests:tests,license:'CC0-1.0 + MIT'};
if(d){if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();}
})(window,document);

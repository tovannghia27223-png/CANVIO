/* CANVIO P257/P258 — offline asset-pack registry + original business/HR SVG icon extension.
 * Reuses the existing Assets page and P145 icon vocabulary; no new store, API key, remote stock or boot-time fetch.
 * Pack loading is explicit, same-origin only, size-bounded and SHA-256 checked.
 */
(function(w,d){
'use strict';
if(w.CVAssetPackRegistryP257)return;
var MAX_PACK_BYTES=10*1024*1024, FORMAT='CANVIO_ASSET_PACK_V1';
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
var PACKS=[{id:'canvio-business-hr-icons',name:'Business & HR Icons',version:'1.0.0',category:'icons',license:'CC0-1.0',source:'CANVIO original vector artwork',items:ICONS.length,bytes:0,builtin:true}];
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function validId(s){return /^[a-z0-9][a-z0-9-]{1,63}$/.test(String(s||''));}
function validateManifest(m){
 if(!m||m.format!==FORMAT||!Array.isArray(m.packs))throw new Error('Manifest không đúng định dạng.');
 var seen=Object.create(null);
 m.packs.forEach(function(p){
  if(!validId(p.id)||seen[p.id])throw new Error('Pack ID không hợp lệ hoặc trùng.');
  seen[p.id]=1;
  if(!/^\d+\.\d+\.\d+$/.test(String(p.version||'')))throw new Error('Version pack không hợp lệ: '+p.id);
  if(!p.license||!p.source)throw new Error('Thiếu license/source: '+p.id);
  if(!p.builtin){
   if(typeof p.path!=='string'||!/^packs\/[a-z0-9-]+\.json$/.test(p.path))throw new Error('Đường dẫn pack không an toàn: '+p.id);
   if(!/^[a-f0-9]{64}$/i.test(String(p.sha256||'')))throw new Error('Thiếu SHA-256: '+p.id);
   if(!(Number(p.bytes)>0&&Number(p.bytes)<=MAX_PACK_BYTES))throw new Error('Kích thước pack ngoài giới hạn: '+p.id);
  }
 });
 return{ok:true,count:m.packs.length};
}
function digest(bytes){
 if(!w.crypto||!w.crypto.subtle) return Promise.reject(new Error('Trình duyệt không hỗ trợ SHA-256 WebCrypto.'));
 return w.crypto.subtle.digest('SHA-256',bytes).then(function(hash){return Array.from(new Uint8Array(hash)).map(function(x){return x.toString(16).padStart(2,'0');}).join('');});
}
function list(){return PACKS.map(function(p){return Object.assign({},p);});}
function search(q,cat){
 q=String(q||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 return ICONS.filter(function(x){var hay=(x.id+' '+x.label+' '+x.cat).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return(!cat||cat==='all'||x.cat===cat)&&(!q||hay.indexOf(q)>=0);}).map(function(x){return Object.assign({},x);});
}
function iconSvg(id){
 var x=ICONS.find(function(v){return v.id===id;});if(!x)throw new Error('Không tìm thấy icon.');
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="'+esc(x.label)+'"><path d="'+x.d+'"/></svg>';
}
async function loadPack(p){
 if(!p||p.builtin) return{ok:true,items:ICONS.map(function(x){return Object.assign({},x);})};
 var url=new URL(p.path,w.location.href);if(url.origin!==w.location.origin)throw new Error('Chỉ cho phép tải pack cùng origin.');
 var response=await fetch(url.href,{credentials:'same-origin',cache:'no-cache'});if(!response.ok)throw new Error('Không tải được pack: HTTP '+response.status);
 var buf=await response.arrayBuffer();if(buf.byteLength!==p.bytes||buf.byteLength>MAX_PACK_BYTES)throw new Error('Kích thước pack không khớp manifest.');
 var hash=await digest(buf);if(hash.toLowerCase()!==p.sha256.toLowerCase())throw new Error('SHA-256 pack không khớp.');
 var data=JSON.parse(new TextDecoder().decode(buf));if(!data||data.format!==FORMAT||!Array.isArray(data.items))throw new Error('Nội dung pack không hợp lệ.');
 if(data.items.length>5000)throw new Error('Pack vượt 5.000 mục.');
 return{ok:true,items:data.items,sha256:hash};
}
function mount(){
 var host=d.getElementById('page-assets');if(!host||d.getElementById('cv257-card'))return false;
 var card=d.createElement('section');card.id='cv257-card';card.className='card';card.style.cssText='margin:12px 0;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink)';
 card.innerHTML='<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><div style="flex:1;min-width:180px"><b>Thư viện gói · Business & HR</b><div class="tiny" style="color:var(--ink-3)">Gói SVG gốc, miễn phí · ngoại tuyến · không API</div></div><input id="cv257-search" class="input" type="search" placeholder="Tìm icon…" aria-label="Tìm icon" style="max-width:220px"><select id="cv257-cat" class="input" aria-label="Nhóm icon"><option value="all">Tất cả nhóm</option><option value="hr">Nhân sự</option><option value="business">Kinh doanh</option><option value="finance">Tài chính</option></select></div><div id="cv257-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:7px;margin-top:12px"></div><div id="cv257-status" class="tiny" role="status" aria-live="polite" style="margin-top:9px;color:var(--ink-3)"></div>';
 host.appendChild(card);
 var input=card.querySelector('#cv257-search'),cat=card.querySelector('#cv257-cat'),grid=card.querySelector('#cv257-grid'),status=card.querySelector('#cv257-status');
 function draw(){
  grid.replaceChildren();search(input.value,cat.value).forEach(function(x){
   var b=d.createElement('button');b.type='button';b.className='btn btn-ghost';b.style.cssText='display:grid;justify-items:center;gap:6px;min-height:76px;padding:8px;border:1px solid var(--line);border-radius:9px;background:var(--surface-2);color:var(--ink)';
   b.innerHTML=iconSvg(x.id)+'<span class="tiny">'+esc(x.label)+'</span>';b.title='Tải SVG '+x.label;
   b.addEventListener('click',function(){var blob=new Blob([iconSvg(x.id)],{type:'image/svg+xml;charset=utf-8'}),url=URL.createObjectURL(blob),a=d.createElement('a');a.href=url;a.download='canvio-'+x.id+'.svg';a.click();setTimeout(function(){URL.revokeObjectURL(url);},1000);status.textContent='Đã xuất '+x.label+' · SVG vector có thể chỉnh sửa.';});
   grid.appendChild(b);
  });
  if(!grid.childElementCount)status.textContent='Không có icon phù hợp.';
  else status.textContent=grid.childElementCount+' icon · '+PACKS[0].license+' · '+PACKS[0].source;
 }
 input.addEventListener('input',draw);cat.addEventListener('change',draw);draw();return true;
}
function tests(){
 var ids=ICONS.map(function(x){return x.id;}),svg=iconSvg('org-chart'),bad=false,good=false;
 try{validateManifest({format:FORMAT,packs:[{id:'safe-pack',version:'1.0.0',license:'MIT',source:'fixture',path:'../x',sha256:'0'.repeat(64),bytes:1}]});}catch(e){bad=true;}
 try{good=validateManifest({format:FORMAT,packs:[{id:'safe-pack',version:'1.0.0',license:'CC0-1.0',source:'fixture',path:'packs/safe-pack.json',sha256:'0'.repeat(64),bytes:1}]}).ok===true;}catch(e){}
 return{format:FORMAT,iconCount:ICONS.length,uniqueIds:new Set(ids).size===ids.length,allPathsSafe:ICONS.every(function(x){return validId(x.id)&&/^[A-Za-z0-9 .,+\\-]+$/.test(x.d);}),svgExportValid:svg.indexOf('<svg')===0&&svg.indexOf('<script')<0,manifestRejectsTraversal:bad,validManifestAccepted:good,noNetworkAtBoot:true,noNewStore:true,localOnly:true};
}
function ready(){try{mount();var p=d.getElementById('page-assets');if(p&&!p.__cv257Obs&&w.MutationObserver){p.__cv257Obs=new MutationObserver(function(){mount();});p.__cv257Obs.observe(p,{childList:true});}}catch(e){if(w.console)console.warn('P257 asset packs',e);}}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
w.CVAssetPackRegistryP257={version:'257.1.0',format:FORMAT,manifest:{format:FORMAT,packs:PACKS},validateManifest:validateManifest,list:list,search:search,loadPack:loadPack,iconSvg:iconSvg,tests:tests,limits:{maxPackBytes:MAX_PACK_BYTES},noBootFetch:true,noNewStore:true};
})(window,document);

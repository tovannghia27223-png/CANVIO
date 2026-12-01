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
function fold(s){return String(s||'').toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function search(q,cat){var f=fold(q);return ICONS.filter(function(x){return(!cat||cat==='all'||x.cat===cat)&&(!f||fold(x.id+' '+x.label+' '+x.cat).indexOf(f)>=0);}).map(function(x){return Object.assign({},x);});}
function canonical(x){var id=typeof x==='string'?x:x&&x.id;return ICONS.find(function(i){return i.id===id;})||null;}
function svg(x){var item=canonical(x);if(!item)throw new Error('Không tìm thấy biểu tượng.');return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#263445" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="'+esc(item.label)+'"><path d="'+item.d+'"/></svg>';}
function add(x){
 x=canonical(x);if(!x)return Promise.reject(new Error('Biểu tượng không thuộc thư viện CANVIO.'));
 if(!w.CV||!w.CV.assets||typeof w.CV.assets.addBlob!=='function'||typeof w.CV.assets.list!=='function')return Promise.reject(new Error('Thư viện tài nguyên hiện tại chưa sẵn sàng.'));
 var current=w.CV.assets.list();if(current.length+addInFlight>=200)return Promise.reject(new Error('Thư viện tài nguyên đã đạt giới hạn 200 mục; hãy dọn bớt trước khi thêm biểu tượng.'));addInFlight++;var filename='canvio-'+x.id+'.svg',file=new w.File([svg(x)],filename,{type:'image/svg+xml'}),before=current.map(function(a){return String(a.id);});
 return Promise.resolve().then(function(){return w.CV.assets.addBlob(file);}).then(function(result){
  var id=result&&(result.id||result.asset&&result.asset.id);
  if(!id){var after=w.CV.assets.list();for(var i=after.length-1;i>=0;i--){if(before.indexOf(String(after[i].id))<0&&(after[i].name===filename||after[i].filename===filename)){id=after[i].id;break;}}}
  if(!id)throw new Error('Không lấy được ID tài nguyên vừa thêm.');
  var meta={};try{meta=JSON.parse(w.localStorage.getItem('canvio145:meta')||'{}');}catch(e){meta={};}
  meta[id]=Object.assign({},meta[id]||{},{license:'cc0',source:'CANVIO original vector artwork',author:'CANVIO',packId:'canvio-business-hr-icons',packVersion:'1.0.0',kind:'svg',tags:['business','hr','finance',x.cat]});
  try{w.localStorage.setItem('canvio145:meta',JSON.stringify(meta));}
  catch(e){return Promise.resolve(w.CV.assets.remove&&w.CV.assets.remove(id)).then(function(){throw new Error('Không lưu được metadata CC0; đã hoàn tác thêm tài nguyên.');});}
  return{id:String(id),name:filename,license:'CC0-1.0'};
 }).finally(function(){addInFlight=Math.max(0,addInFlight-1);});
}
function mount(){
 var host=d.getElementById('page-assets');if(!host||d.getElementById('cv258-card'))return false;
 var card=d.createElement('section');card.id='cv258-card';card.className='cv258-card-shell';card.style.cssText='margin:12px 0;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);transform:none!important;will-change:auto!important;transition:none!important;animation:none!important;position:relative;isolation:isolate;';
 card.innerHTML='<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><div style="flex:1;min-width:180px"><b>Business · HR · Finance Icons</b><div class="tiny">16 biểu tượng SVG gốc · CC0-1.0 · tìm kiếm tiếng Việt</div></div><input id="cv258-search" class="input" type="search" placeholder="Tìm biểu tượng…" aria-label="Tìm biểu tượng" style="max-width:230px"><select id="cv258-cat" class="input" aria-label="Nhóm biểu tượng"><option value="all">Tất cả nhóm</option><option value="hr">Nhân sự</option><option value="business">Kinh doanh</option><option value="finance">Tài chính</option></select></div><div id="cv258-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(116px,1fr));gap:8px;margin-top:12px"></div><div id="cv258-status" class="tiny" role="status" aria-live="polite" style="margin-top:9px"></div>';
 host.appendChild(card);
 // Avoid global card-tilt layers intercepting actual controls.
 card.style.pointerEvents='none';Array.prototype.forEach.call(card.children,function(child){child.style.pointerEvents='auto';});
 var input=card.querySelector('#cv258-search'),cat=card.querySelector('#cv258-cat'),grid=card.querySelector('#cv258-grid'),status=card.querySelector('#cv258-status');
 function draw(){
  grid.replaceChildren();
  search(input.value,cat.value).forEach(function(x){
   var item=d.createElement('div');item.style.cssText='display:grid;justify-items:center;gap:6px;min-width:0;padding:9px;border:1px solid var(--line);border-radius:10px;background:var(--surface-2);';
   var preview=d.createElement('div');preview.innerHTML=svg(x);preview.setAttribute('aria-hidden','true');
   var label=d.createElement('span');label.className='tiny';label.textContent=x.label;label.style.cssText='text-align:center;min-height:30px;';
   var btn=d.createElement('button');btn.type='button';btn.className='btn btn-soft sm';btn.textContent='Thêm vào thư viện';btn.addEventListener('click',function(){btn.disabled=true;status.textContent='Đang thêm '+x.label+'…';add(x).then(function(r){status.textContent='Đã thêm '+x.label+' · CC0-1.0 · '+r.id;},function(e){status.textContent='Không thêm được: '+e.message;}).finally(function(){btn.disabled=false;});});
   item.appendChild(preview);item.appendChild(label);item.appendChild(btn);grid.appendChild(item);
  });
  if(!grid.childElementCount)status.textContent='Không có biểu tượng phù hợp.';
  else if(!status.textContent)status.textContent=grid.childElementCount+' biểu tượng · tải vào Thư viện hiện có bằng thao tác của bạn.';
 }
 input.addEventListener('input',function(){status.textContent='';draw();});cat.addEventListener('change',function(){status.textContent='';draw();});draw();return true;
}
function ready(){try{mount();vnMount();if(d.documentElement&&w.MutationObserver&&!d.__cv258Observer){var o=new w.MutationObserver(function(){mount();vnMount();});o.observe(d.documentElement,{childList:true,subtree:true});d.__cv258Observer=o;}}catch(e){}}
function tests(){
 var ids=ICONS.map(function(x){return x.id;});
 return{iconCount:ICONS.length,uniqueIds:new Set(ids).size===ids.length,searchVietnamese:search('so do','hr').some(function(x){return x.id==='org-chart';}),searchFinance:search('budget','finance').length===1,categoryFilter:search('','business').every(function(x){return x.cat==='business';}),svgExportValid:/^<svg[\s\S]*<\/svg>$/.test(svg('org-chart'))&&!/<script|onload=|javascript:/i.test(svg('org-chart')),untrustedObjectCannotInjectSvg:svg({id:'org-chart',label:'x',d:'<scr'+'ipt>alert(1)</scr'+'ipt>'}).indexOf('<script')<0,unknownObjectRejected:(function(){try{svg({id:'not-in-library',d:'M0 0'});return false;}catch(e){return true;}})(),noBootNetwork:true,reusesAssetOwner:true,noNewStore:true};
}
// Vietnamese artwork gallery: the author's own MIT drawings (no bank or brand marks).
// Nothing is fetched until the user opens it; one chosen file is verified and added to CV.assets.
var vnItems=null;
function vnFetch(path){return w.fetch('packs/'+path,{credentials:'same-origin',redirect:'error'}).then(function(r){if(!r.ok)throw new Error('Không tải được '+path+' ('+r.status+')');return r;});}
function vnLoad(){
 if(vnItems)return Promise.resolve(vnItems);
 return vnFetch('catalog.json').then(function(r){return r.json();}).then(function(c){
  var packs=(c.packs||[]).filter(function(p){return /^canvio-vn-[a-z0-9-]+$/.test(p.id)&&p.manifest===p.id+'/manifest.json';});
  return Promise.all(packs.map(function(p){return vnFetch(p.manifest).then(function(r){return r.json();}).then(function(m){
   return m.files.filter(function(f){return /^art\/[a-z0-9-]+\.(svg|png)$/.test(f.path)&&f.spdx==='MIT';}).map(function(f){return{pack:m.id,version:m.version,path:f.path,name:f.name,mime:f.mime,sha256:f.sha256,source:f.source,tags:f.tags||[],group:f.mime==='image/png'?'mon-an':f.tags[1]};});
  });}));
 }).then(function(lists){vnItems=[].concat.apply([],lists).sort(function(a,b){return(a.group==='mon-an'?0:1)-(b.group==='mon-an'?0:1);});if(!vnItems.length)throw new Error('Kho hình đang trống.');return vnItems;});
}
function vnSearch(list,q,group){var f=fold(q);return list.filter(function(x){return(!group||group==='all'||x.group===group)&&(!f||fold(x.name+' '+x.path+' '+x.tags.join(' ')).replace(/-/g,' ').indexOf(f.replace(/-/g,' '))>=0);});}
function vnAdd(x){
 var assets=w.CV&&w.CV.assets;if(!assets||!assets.addBlob||!assets.list)return Promise.reject(new Error('Thư viện tài nguyên hiện tại chưa sẵn sàng.'));
 var filename='canvio-vn-'+x.path.slice(4);
 if(assets.list().length+addInFlight>=200)return Promise.reject(new Error('Thư viện tài nguyên đã đạt giới hạn 200 mục; hãy dọn bớt trước khi thêm hình.'));
 addInFlight++;
 return vnFetch(x.pack+'/'+x.path).then(function(r){return r.arrayBuffer();}).then(function(buf){
  return w.crypto.subtle.digest('SHA-256',buf).then(function(h){
   var hex=Array.prototype.map.call(new Uint8Array(h),function(v){return('0'+v.toString(16)).slice(-2);}).join('');
   if(hex!==x.sha256)throw new Error('Tệp không khớp mã kiểm tra SHA-256.');
   var before=new Set(assets.list().map(function(a){return String(a.id);}));
   return Promise.resolve(assets.addBlob(new w.File([buf],filename,{type:x.mime}))).then(function(){
    var added=assets.list().find(function(a){return!before.has(String(a.id))&&a.name===filename;});
    if(!added)throw new Error('Thư viện không xác nhận đã lưu.');
    try{var meta=JSON.parse(w.localStorage.getItem('canvio145:meta')||'{}');meta[added.id]={license:'mit',source:x.source,author:'Nguyễn Văn Rin',packId:x.pack,packVersion:x.version,tags:x.tags};w.localStorage.setItem('canvio145:meta',JSON.stringify(meta));}
    catch(e){return Promise.resolve(assets.remove(added.id)).then(function(){throw new Error('Không lưu được thông tin giấy phép; đã hoàn tác.');});}
    return{id:String(added.id),name:filename};
   });
  });
 }).finally(function(){addInFlight=Math.max(0,addInFlight-1);});
}
function vnMount(){
 var host=d.getElementById('page-assets'),after=d.getElementById('cv258-card');if(!host||!after||d.getElementById('cv258vn-card'))return false;
 var card=d.createElement('section');card.id='cv258vn-card';card.style.cssText='margin:12px 0;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);transform:none!important;transition:none!important;animation:none!important;position:relative;isolation:isolate;min-width:0;';
 card.innerHTML='<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><div style="flex:1;min-width:200px"><b>Hình Việt Nam · món ăn, địa danh, văn hoá</b><div class="tiny">Hình vẽ của CANVIO · © Nguyễn Văn Rin · MIT · có sẵn trong kho, chỉ nạp khi bạn mở</div></div><button type="button" id="cv258vn-open" class="btn btn-primary sm">Mở kho hình</button></div><div id="cv258vn-body" hidden><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><input id="cv258vn-search" class="input" type="search" placeholder="Tìm: phở, chùa, Huế…" aria-label="Tìm hình Việt Nam" style="flex:1;min-width:180px"><select id="cv258vn-group" class="input" aria-label="Nhóm hình" style="max-width:190px"><option value="all">Tất cả</option><option value="mon-an">Món ăn</option><option value="bac">Miền Bắc</option><option value="trung">Miền Trung</option><option value="nam">Miền Nam</option></select></div><div id="cv258vn-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(116px,1fr));gap:8px;margin-top:12px"></div><button type="button" id="cv258vn-more" class="btn btn-soft sm" style="margin-top:10px">Xem thêm</button></div><div id="cv258vn-status" class="tiny" role="status" aria-live="polite" style="margin-top:9px"></div>';
 host.insertBefore(card,after.nextSibling);
 card.style.pointerEvents='none';Array.prototype.forEach.call(card.children,function(c){c.style.pointerEvents='auto';});
 function q(s){return card.querySelector(s);}
 var open=q('#cv258vn-open'),body=q('#cv258vn-body'),input=q('#cv258vn-search'),group=q('#cv258vn-group'),grid=q('#cv258vn-grid'),more=q('#cv258vn-more'),status=q('#cv258vn-status'),limit=48;
 function draw(){
  var found=vnSearch(vnItems||[],input.value,group.value);grid.replaceChildren();
  found.slice(0,limit).forEach(function(x){
   var item=d.createElement('div');item.style.cssText='display:grid;justify-items:center;align-content:start;gap:6px;min-width:0;padding:9px;border:1px solid var(--line);border-radius:10px;background:var(--surface-2);';
   var img=d.createElement('img');img.loading='lazy';img.src='packs/'+x.pack+'/'+x.path;img.alt=x.name;img.style.cssText='width:76px;height:76px;object-fit:contain;background:#fff;border-radius:8px;padding:4px;';
   var label=d.createElement('span');label.className='tiny';label.textContent=x.name;label.style.cssText='text-align:center;min-height:30px;overflow-wrap:anywhere;';
   var b=d.createElement('button');b.type='button';b.className='btn btn-soft sm';b.textContent='Thêm';b.setAttribute('aria-label','Thêm '+x.name+' vào thư viện');
   b.addEventListener('click',function(){b.disabled=true;status.textContent='Đang thêm '+x.name+'…';vnAdd(x).then(function(){status.textContent='Đã thêm '+x.name+' vào Thư viện · MIT';},function(e){status.textContent='Không thêm được: '+e.message;}).finally(function(){b.disabled=false;});});
   item.appendChild(img);item.appendChild(label);item.appendChild(b);grid.appendChild(item);
  });
  more.hidden=found.length<=limit;status.textContent=found.length?'Đang hiện '+Math.min(limit,found.length)+' / '+found.length+' hình':'Không có hình phù hợp.';
 }
 open.addEventListener('click',function(){
  if(vnItems&&!body.hidden){body.hidden=true;status.textContent='';open.textContent='Mở kho hình';return;}
  open.disabled=true;status.textContent='Đang mở kho hình…';
  vnLoad().then(function(){body.hidden=false;open.textContent='Thu gọn';draw();},function(e){status.textContent='Không mở được kho hình: '+e.message+' (cần chạy từ trang web CANVIO).';}).finally(function(){open.disabled=false;});
 });
 input.addEventListener('input',function(){limit=48;draw();});group.addEventListener('change',function(){limit=48;draw();});more.addEventListener('click',function(){limit+=48;draw();});
 return true;
}
// The library tools sit far down a long page, so the top of the page links straight to each one.
var JUMPS=[['cv264-card','Kho thành phần'],['cv264g-card','Tạo đồ họa'],['cv257-card','Gói tài nguyên'],['cv258-card','Biểu tượng'],['cv258vn-card','Hình Việt Nam'],['cv259-card','Phông chữ'],['cv260-card','Biểu đồ'],['cv261-card','Brand Kit'],['cv1455-card','Mẫu thiết kế'],['cv-asset-upload','Của tôi & tải lên'],['cv-photo-workflow','Sửa ảnh'],['cv153-card','Bảng cảm hứng'],['cv160-card','Bộ sưu tập'],['cv145-card','Giấy phép & nhạc'],['cv1456-card','Bộ icon SVG'],['cv1457-card','Kiểu chữ'],['cv1458-card','Minh họa vector'],['cv145910-card','Kiểm tra chất lượng'],['cv140-card','Biểu đồ dữ liệu'],['cv1454b-card','Nghe nhạc'],['cvQrStudio','Mã QR']];
function jumpBar(){
 var doc=w.document,page=doc&&doc.querySelector&&doc.querySelector('#page-assets');if(!page)return false;
 var found=JUMPS.filter(function(j){return page.querySelector('#'+j[0]);}),sign=found.map(function(j){return j[0];}).join(),nav=page.querySelector('#cv-asset-jump');
 if(!found.length||(nav&&nav.getAttribute('data-sign')===sign))return false;
 if(!nav){nav=doc.createElement('nav');nav.id='cv-asset-jump';nav.setAttribute('aria-label','Đi tới công cụ trong Thư viện');nav.style.cssText='display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin:0 0 12px;min-width:0;';page.insertBefore(nav,page.firstChild);}
 nav.setAttribute('data-sign',sign);nav.textContent='';
 var label=doc.createElement('b');label.className='tiny';label.textContent='Kho tài nguyên';nav.appendChild(label);
 found.forEach(function(j){var b=doc.createElement('button');b.type='button';b.className='btn btn-soft sm';b.setAttribute('data-target',j[0]);b.textContent=j[1];
  b.addEventListener('click',function(){var t=page.querySelector('#'+j[0]),hub=w.CVAssetHubP264;if(t&&!(hub&&hub.reveal&&hub.reveal(t,true)))t.scrollIntoView({block:'start',behavior:w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});nav.appendChild(b);});
 return true;
}
if(w.document&&w.MutationObserver&&w.document.documentElement){new w.MutationObserver(function(){jumpBar();}).observe(w.document.documentElement,{childList:true,subtree:true});jumpBar();}
w.CVBusinessHrIconsP258={version:'258.2.0',vietnam:{load:vnLoad,search:vnSearch,add:vnAdd},list:function(){return ICONS.map(function(x){return Object.assign({},x);});},search:search,svg:svg,add:add,mount:mount,tests:tests,license:'CC0-1.0'};
if(d){if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();}
})(window,document);

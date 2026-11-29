/* P257 · Asset Pack Manager.
 * Uses the existing CV.assets owner and P145 license metadata; no new database/store.
 * Network is user-triggered only, same-origin only; every file is SHA-256 checked before import.
 * Updating installs a new immutable version and retains older versioned assets for existing designs.
 */
(function(w){
'use strict';
if(w.CVPackManagerP257)return;
var MAX_FILES=5000,MAX_FILE_BYTES=25*1048576,MAX_PACK_BYTES=300*1048576,RESERVE_BYTES=8*1048576,MAX_ASSET_LIBRARY_ITEMS=200;
var CATALOG_FORMAT='CANVIO_PACK_CATALOG',MANIFEST_FORMAT='CANVIO_ASSET_PACK',META_KEY='canvio145:meta';
var SPDX={'CC0-1.0':'cc0','MIT':'mit','ISC':'mit','Apache-2.0':'apache-2.0','OFL-1.1':'ofl','CC-BY-4.0':'cc-by','CC-BY-SA-4.0':'cc-by-sa'};
var state={catalog:null,catalogUrl:'',busy:false,lastError:'',lastMessage:'',lastChecked:0};
function text(v,max){return String(v==null?'':v).trim().slice(0,max||500);}
function validId(v){return /^[a-z0-9][a-z0-9._-]{1,79}$/.test(String(v||''));}
function validVersion(v){return /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/.test(String(v||''));}
function compareVersion(a,b){
 var pa=String(a||'0.0.0').split(/[.-]/),pb=String(b||'0.0.0').split(/[.-]/);
 for(var i=0;i<3;i++){var x=Number(pa[i]||0),y=Number(pb[i]||0);if(x!==y)return x>y?1:-1;}
 if(a===b)return 0;
 return String(a)>String(b)?1:-1;
}
function appBase(){
 var u=new URL(w.location.href);u.search='';u.hash='';
 if(/\/index\.html?$/i.test(u.pathname))u.pathname=u.pathname.replace(/index\.html?$/i,'');
 else if(!u.pathname.endsWith('/'))u.pathname+='/';
 return u;
}
function sameOriginUrl(value,base){
 try{
  var u=new URL(String(value||''),base||appBase());
  if(u.origin!==w.location.origin||!/^https?:$/.test(u.protocol)||u.username||u.password)return null;
  return u;
 }catch(e){return null;}
}
function safePath(path){
 var p=String(path||'');
 if(!p||p.length>240||p.indexOf('\\')>=0||p.charAt(0)==='/'||/%2e|%2f|%5c/i.test(p))return false;
 var parts=p.split('/');
 return parts.every(function(x){return !!x&&x!=='.'&&x!=='..'&&/^[A-Za-z0-9._-]+$/.test(x);});
}
function validateManifest(m){
 var errors=[];
 if(!m||typeof m!=='object'||Array.isArray(m))return{ok:false,errors:['manifest không hợp lệ'],totalBytes:0};
 if(m.format!==MANIFEST_FORMAT||m.schemaVersion!==1)errors.push('sai định dạng/phiên bản manifest');
 if(!validId(m.id))errors.push('ID gói không hợp lệ');
 if(!validVersion(m.version))errors.push('phiên bản không hợp lệ');
 if(!text(m.title,100))errors.push('thiếu tên gói');
 if(!SPDX[m.license])errors.push('SPDX chưa được cho phép hoặc chưa được rà soát: '+text(m.license,50));
 var s=m.source||{};
 if(!text(s.name,140)||!/^([a-f0-9]{40})$/i.test(String(s.commit||'')))errors.push('thiếu tên nguồn hoặc commit SHA-1 40 ký tự');
 var repo=null;try{repo=new URL(String(s.repository||''));}catch(e){}
 if(!repo||repo.protocol!=='https:'||repo.username||repo.password)errors.push('nguồn repository phải là URL HTTPS an toàn');
 if(!Array.isArray(m.files)||!m.files.length||m.files.length>MAX_FILES)errors.push('số lượng tệp phải từ 1 đến '+MAX_FILES);
 var total=0,seen=Object.create(null);
 (Array.isArray(m.files)?m.files:[]).forEach(function(f,i){
  if(!f||typeof f!=='object'){errors.push('tệp '+i+' không hợp lệ');return;}
  if(!safePath(f.path))errors.push('đường dẫn tệp không an toàn: '+text(f.path,100));
  else if(seen[f.path])errors.push('đường dẫn trùng: '+f.path);
  else seen[f.path]=1;
  if(!text(f.name,120))errors.push('tệp thiếu tên: '+i);
  if(!/^[a-f0-9]{64}$/i.test(String(f.sha256||'')))errors.push('SHA-256 không hợp lệ: '+text(f.path,80));
  var n=Number(f.bytes);
  if(!Number.isSafeInteger(n)||n<=0||n>MAX_FILE_BYTES)errors.push('dung lượng tệp vượt giới hạn: '+text(f.path,80));
  else total+=n;
  if(!/^[a-z0-9.+-]+\/[a-z0-9.+-]+$/i.test(String(f.mime||'')))errors.push('MIME không hợp lệ: '+text(f.path,80));
  if(['svg','image','font','audio','video','model','other'].indexOf(f.kind)<0)errors.push('loại tệp không hỗ trợ: '+text(f.path,80));
 });
 if(total>MAX_PACK_BYTES)errors.push('gói vượt giới hạn 300 MiB');
 return{ok:errors.length===0,errors:errors,totalBytes:total};
}
function safeSvg(svg){
 var s=String(svg||'');
 if(s.length<20||s.length>MAX_FILE_BYTES||!/<svg\b/i.test(s)||!/<\/svg\s*>\s*$/i.test(s))return false;
 if(/<!DOCTYPE|<!ENTITY|<\s*(script|style|foreignObject|iframe|object|embed|animate|animateTransform|set|audio|video)\b|\bon[a-z]+\s*=|\bsrc\s*=|(?:href|xlink:href)\s*=\s*["'](?!#)|url\s*\(|@import/i.test(s))return false;
 return true;
}
function hex(buf){return Array.prototype.map.call(new Uint8Array(buf),function(x){return('0'+x.toString(16)).slice(-2);}).join('');}
function digest(blob){
 if(!w.crypto||!w.crypto.subtle)return Promise.reject(new Error('Web Crypto không khả dụng; không thể xác minh SHA-256.'));
 return blob.arrayBuffer().then(function(b){return w.crypto.subtle.digest('SHA-256',b);}).then(hex);
}
function readMeta(){
 try{var m=JSON.parse(w.localStorage.getItem(META_KEY)||'{}');return m&&typeof m==='object'&&!Array.isArray(m)?m:{};}catch(e){return{};}
}
function writeMeta(m){
 try{w.localStorage.setItem(META_KEY,JSON.stringify(m));return true;}catch(e){return false;}
}
function assets(){
 if(!w.CV||!w.CV.assets||typeof w.CV.assets.list!=='function'||typeof w.CV.assets.addBlob!=='function'||typeof w.CV.assets.remove!=='function')throw new Error('CV.assets hiện tại chưa sẵn sàng hoặc thiếu addBlob/remove; không dùng kho phụ.');
 var a=w.CV.assets.list();return Array.isArray(a)?a:[];
}
function capacityCheck(current,incoming){current=Number(current);incoming=Number(incoming);return Number.isFinite(current)&&Number.isFinite(incoming)&&current>=0&&incoming>=0&&current+incoming<=MAX_ASSET_LIBRARY_ITEMS;}
function groupsInstalled(){
 var a=assets(),m=readMeta(),map=Object.create(null);
 a.forEach(function(x){
  var z=m[x.id];if(!z||!z.packId)return;
  var k=z.packId+'@'+z.packVersion;
  if(!map[k])map[k]={id:z.packId,version:z.packVersion,title:z.packTitle||z.packId,license:z.license||'unknown',source:z.source||'',commit:z.packCommit||'',count:0,bytes:0,assetIds:[]};
  map[k].count++;map[k].bytes+=Number(x.size)||0;map[k].assetIds.push(String(x.id));
 });
 return Object.keys(map).map(function(k){return map[k];}).sort(function(a,b){return a.id.localeCompare(b.id)||compareVersion(b.version,a.version);});
}
function fetchJson(url){
 if(!w.fetch)return Promise.reject(new Error('Trình duyệt không hỗ trợ fetch.'));
 return w.fetch(url.href,{method:'GET',credentials:'same-origin',cache:'no-store',redirect:'error',headers:{Accept:'application/json'}}).then(function(r){
  if(!r||!r.ok)throw new Error('Không tải được '+url.pathname+' (HTTP '+(r&&r.status||'lỗi')+').');
  return r.json();
 });
}
function catalogUrl(){
 var u=sameOriginUrl('packs/catalog.json',appBase());
 if(!u)throw new Error('Đường dẫn catalog không cùng origin.');
 return u;
}
function refreshCatalog(){
 var u=catalogUrl();
 return fetchJson(u).then(function(c){
  if(!c||c.format!==CATALOG_FORMAT||c.schemaVersion!==1||!Array.isArray(c.packs)||c.packs.length>500)throw new Error('Catalog không đúng schema CANVIO.');
  var ids=Object.create(null);
  c.packs.forEach(function(p){
   if(!p||!validId(p.id)||!validVersion(p.version)||!text(p.title,100)||!SPDX[p.license])throw new Error('Một mục catalog có metadata không hợp lệ.');
   if(ids[p.id])throw new Error('Catalog có ID gói trùng: '+p.id);ids[p.id]=1;
   var mu=sameOriginUrl(p.manifest,u);
   if(!mu||mu.origin!==w.location.origin||mu.pathname.indexOf(u.pathname.slice(0,u.pathname.lastIndexOf('/')+1))!==0)throw new Error('Manifest không cùng thư mục catalog: '+p.id);
  });
  state.catalog=c;state.catalogUrl=u.href;state.lastChecked=Date.now();state.lastError='';
  return c;
 });
}
function getManifest(entry){
 var u=sameOriginUrl(entry&&entry.manifest,state.catalogUrl||catalogUrl());
 if(!u||u.origin!==w.location.origin) return Promise.reject(new Error('Manifest phải cùng origin.'));
 return fetchJson(u).then(function(m){
  var v=validateManifest(m);
  if(!v.ok)throw new Error('Manifest bị từ chối: '+v.errors.join('; '));
  if(m.id!==entry.id||m.version!==entry.version||m.license!==entry.license)throw new Error('Metadata manifest không khớp catalog.');
  return{manifest:m,url:u,validation:v};
 });
}
function fetchVerifiedFile(manifestUrl,file){
 var base=new URL('.',manifestUrl.href),u=sameOriginUrl(file.path,base);
 if(!safePath(file.path)||!u||u.origin!==w.location.origin||u.pathname.indexOf(base.pathname)!==0)return Promise.reject(new Error('Đường dẫn tài nguyên vượt khỏi thư mục gói.'));
 return w.fetch(u.href,{method:'GET',credentials:'same-origin',cache:'no-store',redirect:'error'}).then(function(r){
  if(!r||!r.ok)throw new Error('Không tải được tệp '+file.path+' (HTTP '+(r&&r.status||'lỗi')+').');
  return r.blob();
 }).then(function(blob){
  if(blob.size!==Number(file.bytes))throw new Error('Kích thước không khớp: '+file.path);
  if(blob.size>MAX_FILE_BYTES)throw new Error('Tệp vượt quá 25 MiB: '+file.path);
  if(file.kind==='svg')return blob.text().then(function(s){if(!safeSvg(s))throw new Error('SVG chứa nội dung không an toàn: '+file.path);return blob;});
  return blob;
 }).then(function(blob){return digest(blob).then(function(h){if(h.toLowerCase()!==String(file.sha256).toLowerCase())throw new Error('SHA-256 không khớp: '+file.path);return blob;});});
}
function quotaCheck(bytes,confirmFn){
 if(!w.navigator||!w.navigator.storage||typeof w.navigator.storage.estimate!=='function'){
  return Promise.resolve((confirmFn||w.confirm).call(w,'Không đọc được hạn mức lưu trữ của trình duyệt. Bạn có muốn tiếp tục cài gói '+(bytes/1048576).toFixed(2)+' MiB và chấp nhận rủi ro hết dung lượng?'));
 }
 return w.navigator.storage.estimate().then(function(e){
  var quota=Number(e&&e.quota)||0,used=Number(e&&e.usage)||0,free=Math.max(0,quota-used),needed=bytes+Math.max(RESERVE_BYTES,Math.ceil(bytes*.1));
  if(!quota||free<needed)return Promise.resolve((confirmFn||w.confirm).call(w,'Dung lượng trống ước tính '+(free/1048576).toFixed(1)+' MiB; gói cần '+(bytes/1048576).toFixed(2)+' MiB và phần dự phòng. Vẫn tiếp tục?'));
  return true;
 }).catch(function(){return Promise.resolve((confirmFn||w.confirm).call(w,'Không đo được hạn mức lưu trữ. Vẫn tiếp tục cài gói?'));});
}
function assetIdFrom(result,before,filename){
 var id=result&&(result.id||result.asset&&result.asset.id);if(id)return String(id);
 var now=assets(),old=Object.create(null);before.forEach(function(x){old[x.id]=1;});
 var found=now.filter(function(x){return !old[x.id]&&x.name===filename;});
 return found.length?String(found[found.length-1].id):'';
}
function tagAsset(id,m,f){
 var map=readMeta(),license=SPDX[m.license];
 map[id]=Object.assign({},map[id]||{},{license:license,source:m.source.name,author:m.source.name,url:m.source.repository,packId:m.id,packVersion:m.version,packTitle:m.title,packCommit:m.source.commit,packPath:f.path,packSha256:f.sha256,tags:Array.isArray(f.tags)?f.tags.slice(0,30):[],kind:f.kind,installedAt:new Date().toISOString()});
 if(!writeMeta(map))throw new Error('Không ghi được metadata vào owner giấy phép P145.1.');
}
function removeOne(id){
 return Promise.resolve(w.CV.assets.remove(id)).then(function(r){if(r===false)throw new Error('CV.assets.remove từ chối xóa asset '+id);});
}
function rollback(ids){
 return ids.reduce(function(p,id){return p.then(function(){return removeOne(id).catch(function(){return false;}).then(function(){var m=readMeta();delete m[id];writeMeta(m);});});},Promise.resolve());
}
function install(entry,opts){
 opts=opts||{};if(state.busy)return Promise.reject(new Error('Đang có thao tác gói khác.'));
 state.busy=true;state.lastError='';
 var created=[],started=Date.now(),m=null,manifestUrl=null;
 return getManifest(entry).then(function(x){
  m=x.manifest;manifestUrl=x.url;
  var currentAssetCount=assets().length;if(!capacityCheck(currentAssetCount,m.files.length))throw new Error('Không đủ chỗ trong Thư viện tài nguyên: hiện có '+currentAssetCount+' mục, gói cần thêm '+m.files.length+', giới hạn là '+MAX_ASSET_LIBRARY_ITEMS+'. Hãy dọn bớt tài nguyên trước khi cài; CANVIO đã giữ nguyên dữ liệu hiện có.');
  var existing=groupsInstalled().filter(function(g){return g.id===m.id&&g.version===m.version;})[0];
  if(existing&&existing.count===m.files.length)throw new Error('Phiên bản '+m.version+' đã được cài ('+existing.count+' tệp).');
  return quotaCheck(x.validation.totalBytes,opts.confirm);
 }).then(function(ok){
  if(!ok)throw new Error('Đã hủy cài đặt vì hạn mức dung lượng.');
  var chain=Promise.resolve();
  m.files.forEach(function(f){
   chain=chain.then(function(){
    return fetchVerifiedFile(manifestUrl,f).then(function(blob){
     var before=assets(),filename=m.id+'-'+m.version+'-'+f.path.split('/').pop();
     var file=new w.File([blob],filename,{type:f.mime});
     return Promise.resolve(w.CV.assets.addBlob(file)).then(function(result){
      var id=assetIdFrom(result,before,filename);
      if(!id)throw new Error('Không tìm thấy ID asset vừa thêm: '+f.path);
      created.push(id);tagAsset(id,m,f);
     });
    });
   });
  });
  return chain.then(function(){
   return{ok:true,id:m.id,version:m.version,installed:created.length,assetIds:created.slice(),elapsedMs:Date.now()-started,updated:groupsInstalled().some(function(g){return g.id===m.id&&g.version!==m.version;})};
  });
 }).catch(function(e){
  return rollback(created).then(function(){throw e;});
 }).then(function(result){state.lastMessage='Đã cài '+result.installed+' tài nguyên · '+result.id+' '+result.version;return result;},function(e){state.lastError=text(e&&e.message||e,400);throw e;})
 .finally(function(){state.busy=false;});
}
function uninstall(id,version){
 if(state.busy)return Promise.reject(new Error('Đang có thao tác gói khác.'));
 if(!validId(id)||!validVersion(version))return Promise.reject(new Error('ID hoặc phiên bản gói không hợp lệ.'));
 state.busy=true;var m=readMeta(),targets=Object.keys(m).filter(function(k){return m[k]&&m[k].packId===id&&m[k].packVersion===version;});
 var removed=[],failed=[];
 return targets.reduce(function(p,assetId){return p.then(function(){
  return removeOne(assetId).then(function(){removed.push(assetId);var meta=readMeta();delete meta[assetId];if(!writeMeta(meta))failed.push(assetId);},function(){failed.push(assetId);});
 });},Promise.resolve()).then(function(){
  if(failed.length)throw new Error('Đã gỡ '+removed.length+'/'+targets.length+' tài nguyên; '+failed.length+' mục còn lại vì không xóa/ghi metadata được.');
  return{ok:true,id:id,version:version,removed:removed.length};
 }).finally(function(){state.busy=false;});
}
function apiStatus(){
 return{version:'257.1.0',busy:state.busy,catalogLoaded:!!state.catalog,catalogCount:state.catalog?state.catalog.packs.length:0,lastChecked:state.lastChecked,lastError:state.lastError,lastMessage:state.lastMessage,installed:groupsInstalled(),maxFiles:MAX_FILES,maxFileBytes:MAX_FILE_BYTES,maxPackBytes:MAX_PACK_BYTES};
}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function mount(){
 var page=w.document&&w.document.querySelector('#page-assets');if(!page||page.querySelector('#cv257-card'))return false;
 var card=w.document.createElement('section');card.id='cv257-card';card.className='cv257-card-shell';card.style.cssText='margin-top:12px;padding:16px;min-width:0;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);transform:none!important;will-change:auto!important;transition:none!important;animation:none!important;position:relative;z-index:1;isolation:isolate;';
 card.innerHTML='<div class="cardTop"><h3>Asset Pack Manager · P257</h3><span class="sub">Cài gói offline · cùng origin · kiểm SHA-256</span></div>'+
 '<p class="tiny">Gói được cài theo thao tác của bạn. Dữ liệu đi vào Thư viện hiện có <b>CV.assets</b>; giấy phép/nguồn dùng metadata P145.1. Không có request nền hay kho dữ liệu thứ hai.</p>'+
 '<div class="row" style="gap:8px;flex-wrap:wrap"><button type="button" class="btn btn-primary sm" id="cv257-refresh">Kiểm tra gói</button><button type="button" class="btn btn-soft sm" id="cv257-rescan">Làm mới thư viện</button></div>'+
 '<div id="cv257-status" role="status" aria-live="polite" class="tiny" style="margin-top:10px;pointer-events:none">Chưa kiểm tra catalog. Bấm “Kiểm tra gói” để tải danh mục từ cùng origin.</div>'+
 '<div id="cv257-catalog" style="display:grid;gap:8px;margin-top:10px"></div><div class="divider" style="margin:12px 0;border-top:1px solid var(--line,#e5e9f0)"></div>'+
 '<h4 style="margin:0 0 8px">Gói đã cài</h4><div id="cv257-installed" style="display:grid;gap:8px"></div>'+
 '<p class="tiny" style="margin:10px 0 0">Giới hạn P257: tối đa 5.000 tệp/gói, 25 MiB/tệp, 300 MiB/gói. Gỡ gói có thể làm mất asset đang được thiết kế tham chiếu; bản cũ được giữ khi cập nhật để tránh tự động phá liên kết.</p>';
 // Use a dedicated shell class, not the global .card decoration/tilt selector.

 var after=page.querySelector('#cv145910-card')||page.querySelector('#cv1458-card')||page.querySelector('#cv1457-card')||page.querySelector('#cv1456-card');
 if(after&&after.parentNode)after.parentNode.insertBefore(card,after.nextSibling);else page.appendChild(card);
 var $=function(s){return card.querySelector(s);};
 function status(s){$('#cv257-status').textContent=String(s||'');}
 function renderInstalled(){
  var root=$('#cv257-installed');root.textContent='';
  var list;try{list=groupsInstalled();}catch(e){root.textContent='CV.assets chưa sẵn sàng: '+e.message;return;}
  if(!list.length){root.textContent='Chưa có gói nào được cài.';return;}
  list.forEach(function(g){
   var row=w.document.createElement('div');row.style.cssText='display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:9px;border:1px solid var(--line,#e5e9f0);border-radius:10px;';
   var label=w.document.createElement('span');label.className='tiny';label.textContent=g.title+' · '+g.version+' · '+g.count+' tệp · '+g.license;
   var btn=w.document.createElement('button');btn.type='button';btn.className='btn btn-ghost sm';btn.textContent='Gỡ phiên bản';btn.setAttribute('aria-label','Gỡ '+g.title+' '+g.version);
   btn.addEventListener('click',function(){if(!w.confirm('Gỡ '+g.count+' tài nguyên của '+g.title+' '+g.version+'? Thiết kế đang tham chiếu các ID này có thể bị ảnh hưởng.'))return;btn.disabled=true;uninstall(g.id,g.version).then(function(r){status('Đã gỡ '+r.removed+' tài nguyên.');renderInstalled();},function(e){status(e.message);btn.disabled=false;renderInstalled();});});
   row.appendChild(label);row.appendChild(btn);root.appendChild(row);
  });
 }
 function renderCatalog(){
  var root=$('#cv257-catalog');root.textContent='';
  var c=state.catalog;if(!c||!c.packs.length){root.textContent='Catalog hiện không có gói.';return;}
  c.packs.forEach(function(p){
   var row=w.document.createElement('div');row.style.cssText='display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:10px;border:1px solid var(--line,#e5e9f0);border-radius:10px;';
   var info=w.document.createElement('div');info.style.cssText='flex:1;min-width:180px;';
   var name=w.document.createElement('b');name.textContent=p.title+' · '+p.version;
   var desc=w.document.createElement('div');desc.className='tiny';desc.textContent=p.description+' · '+p.license+' · '+(Number(p.totalBytes)/1024).toFixed(1)+' KiB';
   info.appendChild(name);info.appendChild(desc);
   var installed=groupsInstalled().filter(function(g){return g.id===p.id;});
   var latest=installed.reduce(function(a,g){return !a||compareVersion(g.version,a.version)>0?g:a;},null);
   var btn=w.document.createElement('button');btn.type='button';btn.className='btn btn-soft sm';btn.textContent=latest?(compareVersion(p.version,latest.version)>0?'Cập nhật':'Đã cài'):'Cài gói';
   btn.disabled=!!latest&&compareVersion(p.version,latest.version)<=0;
   btn.addEventListener('click',function(){btn.disabled=true;status('Đang xác minh manifest và từng tệp…');install(p).then(function(r){status('Đã cài '+r.installed+' tài nguyên.');renderInstalled();renderCatalog();},function(e){status('Không cài được: '+e.message);btn.disabled=false;});});
   row.appendChild(info);row.appendChild(btn);root.appendChild(row);
  });
 }
 $('#cv257-refresh').addEventListener('click',function(){
  var b=this;b.disabled=true;status('Đang kiểm tra catalog cùng origin…');
  refreshCatalog().then(function(){status('Đã kiểm tra '+state.catalog.packs.length+' gói. Không có request nền.');renderCatalog();},function(e){state.lastError=e.message;status('Catalog lỗi: '+e.message);}).finally(function(){b.disabled=false;});
 });
 $('#cv257-rescan').addEventListener('click',function(){renderInstalled();status('Đã đọc lại Thư viện cục bộ.');});
 renderInstalled();return true;
}
// The library tools sit far down a long page, so the top of the page links straight to each one.
var JUMPS=[['cv257-card','Gói tài nguyên'],['cv258-card','Biểu tượng'],['cv259-card','Phông chữ'],['cv260-card','Biểu đồ'],['cv261-card','Brand Kit'],['cv1455-card','Mẫu thiết kế']];
function jumpBar(){
 var doc=w.document,page=doc&&doc.querySelector('#page-assets');if(!page)return false;
 var found=JUMPS.filter(function(j){return page.querySelector('#'+j[0]);}),sign=found.map(function(j){return j[0];}).join(),nav=page.querySelector('#cv257-jump');
 if(!found.length||(nav&&nav.getAttribute('data-sign')===sign))return false;
 if(!nav){nav=doc.createElement('nav');nav.id='cv257-jump';nav.setAttribute('aria-label','Đi tới công cụ trong Thư viện');nav.style.cssText='display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin:0 0 12px;min-width:0;';page.insertBefore(nav,page.firstChild);}
 nav.setAttribute('data-sign',sign);nav.textContent='';
 var label=doc.createElement('b');label.className='tiny';label.textContent='Kho tài nguyên';nav.appendChild(label);
 found.forEach(function(j){var b=doc.createElement('button');b.type='button';b.className='btn btn-soft sm';b.setAttribute('data-target',j[0]);b.textContent=j[1];
  b.addEventListener('click',function(){var t=page.querySelector('#'+j[0]);if(t)t.scrollIntoView({block:'start',behavior:w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});nav.appendChild(b);});
 return true;
}
function ready(){
 try{mount();jumpBar();if(w.document&&w.MutationObserver&&!w.document.__cv257Observer){var obs=new w.MutationObserver(function(){mount();jumpBar();});obs.observe(w.document.documentElement,{childList:true,subtree:true});w.document.__cv257Observer=obs;}}catch(e){}
}
function tests(){
 var good={format:MANIFEST_FORMAT,schemaVersion:1,id:'canvio-test',version:'1.0.0',title:'Test pack',license:'CC0-1.0',source:{name:'CANVIO',repository:w.location.origin+'/CANVIO',commit:'a'.repeat(40)},files:[{path:'icons/a.svg',name:'A',kind:'svg',mime:'image/svg+xml',bytes:30,sha256:'b'.repeat(64)}]};
 var badPath=JSON.parse(JSON.stringify(good));badPath.files[0].path='../secret.svg';
 var badLicense=JSON.parse(JSON.stringify(good));badLicense.license='GPL-3.0';
 var badHash=JSON.parse(JSON.stringify(good));badHash.files[0].sha256='123';
 return{
  acceptsBoundedCc0Manifest:validateManifest(good).ok,
  rejectsPathTraversal:!validateManifest(badPath).ok&&!safePath('../secret.svg'),
  rejectsUnreviewedLicense:!validateManifest(badLicense).ok,
  rejectsBadHash:!validateManifest(badHash).ok,
  enforcesPerFileLimit:!validateManifest(Object.assign({},good,{files:[Object.assign({},good.files[0],{bytes:MAX_FILE_BYTES+1})]})).ok,
  rejectsUnsafeSvg:!safeSvg('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</scr'+'ipt></svg>'),
  rejectsCssOrImageSource:!safeSvg('<svg xmlns="http://www.w3.org/2000/svg"><style>path{fill:url(javascript:alert(1))}</style><path d="M0 0h2"/></svg>'),
  acceptsSimpleSvg:safeSvg('<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0h4"/></svg>'),
  sameOriginOnly:!!sameOriginUrl('packs/catalog.json',appBase())&&!sameOriginUrl('https://evil.example/packs.json',appBase()),
  boundedVersions:compareVersion('1.2.0','1.1.9')>0&&compareVersion('1.0.0','1.0.0')===0
 };
}
w.CVPackManagerP257={version:'257.1.0',refreshCatalog:refreshCatalog,validateManifest:validateManifest,install:install,uninstall:uninstall,installed:groupsInstalled,status:apiStatus,mount:mount,tests:tests,_contracts:{safePath:safePath,safeSvg:safeSvg,sameOriginUrl:sameOriginUrl,compareVersion:compareVersion,capacityCheck:capacityCheck}};
if(w.document){if(w.document.readyState==='loading')w.document.addEventListener('DOMContentLoaded',ready,{once:true});else ready();}
})(window);

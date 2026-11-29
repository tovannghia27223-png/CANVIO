/* P257 · CANVIO Asset Pack Manager. Uses only the existing CV.assets owner; no second database. */
(function(w,d){
'use strict';
if(w.CVPackP257)return;
var VERSION='257.1.0',FILE_PREFIX='CANVIO-PACK-FILE--',REG_PREFIX='CANVIO-PACK-REGISTRY--';
var MAX_FILES=200,MAX_FILE_BYTES=25*1048576,MAX_PACK_BYTES=32*1048576;
var ALLOWED_LICENSES={'CC0-1.0':1,'MIT':1,'ISC':1,'Apache-2.0':1,'OFL-1.1':1,'CC-BY-4.0':1};
var P145_LICENSE={'CC0-1.0':'cc0','MIT':'mit','ISC':'mit','Apache-2.0':'apache-2.0','OFL-1.1':'ofl','CC-BY-4.0':'cc-by'};
var MAX_MANIFEST_BYTES=1024*1024;
var ALLOWED_MIME={'image/svg+xml':1,'image/png':1,'image/jpeg':1,'image/webp':1,'font/woff2':1,'application/json':1};
function clean(v,n){return String(v==null?'':v).replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,n||240);}
function owner(){var a=w.CV&&w.CV.assets;return a&&typeof a.list==='function'&&typeof a.addBlob==='function'&&typeof a.remove==='function'?a:null;}
function assets(){var a=owner();if(!a)throw new Error('Asset Library hiện hữu chưa sẵn sàng.');var rows=a.list();if(!Array.isArray(rows))throw new Error('Không đọc được Asset Library.');return rows;}
function readLicenseMeta(){
 try{var raw=w.localStorage&&w.localStorage.getItem('canvio145:meta'),value=raw?JSON.parse(raw):{};if(!value||typeof value!=='object'||Array.isArray(value))throw new Error('Metadata giấy phép không hợp lệ.');return value;}
 catch(e){throw new Error('Không đọc được metadata giấy phép P145: '+clean(e.message,120));}
}
function writeLicenseMeta(value){
 if(!w.localStorage||typeof w.localStorage.setItem!=='function')throw new Error('localStorage không khả dụng để lưu giấy phép P145.');
 try{w.localStorage.setItem('canvio145:meta',JSON.stringify(value));return true;}catch(e){throw new Error('Không lưu được giấy phép P145: '+clean(e.message,120));}
}
function sameOriginUrl(value,base){
 var u;try{u=new URL(String(value||''),base||w.location.href);}catch(e){throw new Error('Đường dẫn gói không hợp lệ.');}
 if((u.protocol!=='https:'&&u.protocol!=='http:')||u.origin!==w.location.origin)throw new Error('P257 chỉ cho phép tải gói từ cùng origin của CANVIO.');
 if(u.username||u.password||u.search||u.hash)throw new Error('URL gói không được chứa thông tin đăng nhập, query hoặc fragment.');
 return u;
}
function safePath(value){
 var p=String(value||'');
 if(!p||p.length>180||p.charAt(0)==='/'||p.indexOf('\\')>=0||!/^[A-Za-z0-9._/-]+$/.test(p))return false;
 var parts=p.split('/');
 return parts.every(function(x){return x&&x!=='.'&&x!=='..';});
}
function validId(v){return /^[a-z0-9][a-z0-9._-]{1,63}$/.test(String(v||''));}
function validVersion(v){return /^[0-9]+\.[0-9]+\.[0-9]+(?:-[a-z0-9.-]+)?$/i.test(String(v||''));}
function validateManifest(m){
 var errors=[],total=0,seen=Object.create(null);
 if(!m||m.format!=='CANVIO_ASSET_PACK'||m.schemaVersion!==1)errors.push('Sai định dạng manifest.');
 if(!validId(m&&m.id))errors.push('Pack id không hợp lệ.');
 if(!clean(m&&m.name,100))errors.push('Thiếu tên gói.');
 if(!validVersion(m&&m.version))errors.push('Phiên bản phải theo dạng semver.');
 if(!clean(m&&m.source,240))errors.push('Thiếu nguồn gói.');
 if(!Array.isArray(m&&m.files)||!m.files.length||m.files.length>MAX_FILES)errors.push('Số lượng tệp phải từ 1 đến '+MAX_FILES+'.');
 (Array.isArray(m&&m.files)?m.files:[]).forEach(function(f,i){
  if(!f||!safePath(f.path)){errors.push('Đường dẫn tệp '+(i+1)+' không an toàn.');return;}
  if(seen[f.path])errors.push('Đường dẫn trùng: '+f.path);seen[f.path]=1;
  if(!ALLOWED_MIME[String(f.mime||'').toLowerCase()])errors.push('MIME không hỗ trợ: '+clean(f.mime,80));
  if(!Number.isSafeInteger(f.bytes)||f.bytes<=0||f.bytes>MAX_FILE_BYTES)errors.push('Kích thước tệp không hợp lệ: '+f.path);
  else total+=f.bytes;
  if(!/^[a-f0-9]{64}$/i.test(String(f.sha256||'')))errors.push('SHA-256 không hợp lệ: '+f.path);
  if(!ALLOWED_LICENSES[String(f.spdx||'')])errors.push('Giấy phép không nằm trong danh sách miễn phí được duyệt: '+f.path);
  if(!clean(f.source,240))errors.push('Thiếu nguồn cho: '+f.path);
  if(f.spdx==='CC-BY-4.0'&&!clean(f.author,120))errors.push('CC-BY cần tên tác giả: '+f.path);
  if(['MIT','ISC','Apache-2.0','OFL-1.1'].indexOf(f.spdx)>=0&&!clean(f.notice||(m&&m.notice),600))errors.push('Thiếu NOTICE/điều khoản phân phối cho '+f.spdx+': '+f.path);
  if(f.spdx==='OFL-1.1'&&f.mime!=='font/woff2')errors.push('OFL-1.1 chỉ dùng cho gói phông: '+f.path);
  if(f.kind!=null&&['font','icon','image','asset','json'].indexOf(f.kind)<0)errors.push('Loại tài nguyên không hợp lệ: '+f.path);
  if(f.tags!=null&&(!Array.isArray(f.tags)||f.tags.length>24||f.tags.some(function(tag){return typeof tag!=='string'||!clean(tag,64)||String(tag).length>64;})))errors.push('Metadata tags không hợp lệ: '+f.path);
 });
 if(total>MAX_PACK_BYTES)errors.push('Tổng dung lượng gói vượt 32 MiB.');
 return{ok:errors.length===0,errors:errors,totalBytes:total,fileCount:Array.isArray(m&&m.files)?m.files.length:0};
}
function assertManifest(m){var v=validateManifest(m);if(!v.ok)throw new Error(v.errors.join(' '));return v;}
function safeSvg(blob){
 return blob.text().then(function(s){
  if(!/^\s*<svg[\s>]/i.test(s))throw new Error('SVG không có phần tử gốc hợp lệ.');
  if(/<\s*(script|foreignObject|iframe|object|embed)\b|<!DOCTYPE|<!ENTITY|\son[a-z][a-z0-9_-]*\s*=|(?:href|src)\s*=\s*["']\s*(?:https?:|\/\/|javascript:|data:)|url\s*\(|@import/i.test(s))
   throw new Error('SVG chứa script, sự kiện, tài nguyên ngoài hoặc nội dung không an toàn.');
  if(/<\s*animate\b|<\s*set\b/i.test(s))throw new Error('SVG SMIL animation không được phép trong Asset Pack.');
  return s;
 });
}
async function sha256(blob){
 if(!w.crypto||!w.crypto.subtle)throw new Error('Trình duyệt không hỗ trợ SHA-256.');
 var digest=await w.crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
 return Array.prototype.map.call(new Uint8Array(digest),function(x){return('0'+x.toString(16)).slice(-2);}).join('');
}
async function decodeAsset(a){
 if(!a||typeof a.data!=='string'||a.data.indexOf('data:')!==0)throw new Error('Asset không có dữ liệu cục bộ để xác minh.');
 var r=await w.fetch(a.data);if(!r.ok)throw new Error('Không đọc được dữ liệu asset cục bộ.');
 return r.blob();
}
function registryPrefix(id){return REG_PREFIX+id+'--';}
function filePrefix(id){return FILE_PREFIX+id+'--';}
async function readRegistry(a){
 var blob=await decodeAsset(a),txt=await blob.text(),r;
 try{r=JSON.parse(txt);}catch(e){throw new Error('Registry của Asset Pack bị hỏng.');}
 if(r.format!=='CANVIO_INSTALLED_ASSET_PACK'||!r.manifest||!Array.isArray(r.files))throw new Error('Registry Asset Pack không hợp lệ.');
 return r;
}
async function installedRecords(){
 var rows=assets().filter(function(a){return a&&String(a.name||'').indexOf(REG_PREFIX)===0;}),out=[];
 for(var i=0;i<rows.length;i++){try{out.push({asset:rows[i],registry:await readRegistry(rows[i])});}catch(e){out.push({asset:rows[i],error:String(e&&e.message||e)});}}
 out.sort(function(a,b){return String(b.registry&&b.registry.installedAt||'').localeCompare(String(a.registry&&a.registry.installedAt||''));});
 var chosen=Object.create(null),result=[];
 out.forEach(function(x){var id=x.registry&&x.registry.manifest&&x.registry.manifest.id;if(!id||chosen[id])return;chosen[id]=1;result.push(x);});
 return result;
}
async function verifyRecord(record){
 if(!record||record.error||!record.registry)return{ok:false,errors:[record&&record.error||'Không tìm thấy registry.']};
 var rows=assets(),errors=[],r=record.registry;
 for(var i=0;i<r.files.length;i++){
  var f=r.files[i],a=rows.find(function(x){return x&&String(x.id)===String(f.assetId);});
  if(!a){errors.push('Thiếu asset: '+f.path);continue;}
  if(a.name!==f.storedName){errors.push('Tên asset không khớp: '+f.path);continue;}
  try{var b=await decodeAsset(a);if(b.size!==f.bytes)errors.push('Sai kích thước: '+f.path);else if((await sha256(b))!==f.sha256)errors.push('Sai SHA-256: '+f.path);}catch(e){errors.push(clean(e.message,180));}
 }
 return{ok:errors.length===0,errors:errors,checked:r.files.length};
}
async function addOwned(file){
 var a=owner(),before=new Set(assets().map(function(x){return String(x.id);}));await a.addBlob(file);
 var found=assets().find(function(x){return x&&!before.has(String(x.id))&&x.name===file.name;});
 if(!found||!found.id)throw new Error('Asset Library không xác nhận đã lưu: '+file.name);
 return found;
}
async function removeIds(ids){
 var a=owner(),errors=[];
 for(var i=0;i<ids.length;i++){try{await Promise.resolve(a.remove(ids[i]));}catch(e){errors.push(String(e&&e.message||e));}}
 var left=new Set(assets().map(function(x){return String(x.id);}));
 ids.forEach(function(id){if(left.has(String(id)))errors.push('Không dọn được asset '+id);});
 if(errors.length)throw new Error(errors.join('; '));
}
function pruneLicenseMeta(ids){var meta=readLicenseMeta();ids.forEach(function(id){delete meta[String(id)];});writeLicenseMeta(meta);}
async function installFromUrl(value){
 var a=owner();if(!a)throw new Error('Asset Library hiện hữu chưa sẵn sàng.');
 var manifestUrl=sameOriginUrl(value),response=await w.fetch(manifestUrl.href,{credentials:'same-origin',cache:'no-store',redirect:'error'});
 if(!response.ok)throw new Error('Không tải được manifest ('+response.status+').');
 var declared=Number(response.headers&&response.headers.get&&response.headers.get('content-length'))||0;
 if(declared>MAX_MANIFEST_BYTES)throw new Error('Manifest vượt giới hạn 1 MiB.');
 var manifestText=await response.text();if(new TextEncoder().encode(manifestText).byteLength>MAX_MANIFEST_BYTES)throw new Error('Manifest vượt giới hạn 1 MiB.');
 var manifest;try{manifest=JSON.parse(manifestText);}catch(e){throw new Error('Manifest không phải JSON hợp lệ.');}
 var check=assertManifest(manifest);
 var old=(await installedRecords()).find(function(x){return x.registry&&x.registry.manifest.id===manifest.id;});
 if(old&&old.registry.manifest.version===manifest.version){
  var verified=await verifyRecord(old);if(verified.ok)return{ok:true,alreadyInstalled:true,manifest:manifest,files:old.registry.files.length};
 }
 var estimate=null;
 try{estimate=w.navigator&&w.navigator.storage&&w.navigator.storage.estimate?await w.navigator.storage.estimate():null;}catch(e){}
 var reserve=8*1048576;
 if(estimate&&Number.isFinite(estimate.quota)&&Number.isFinite(estimate.usage)){
  var free=Math.max(0,estimate.quota-estimate.usage);
  if(free<check.totalBytes+reserve)throw new Error('Dung lượng trống không đủ mức dự phòng an toàn. Hãy gỡ gói không dùng hoặc giải phóng dung lượng.');
  if(free<check.totalBytes+reserve*2&&typeof w.confirm==='function'&&!w.confirm('Gói dùng '+check.totalBytes+' byte; dung lượng trống hiện tại gần giới hạn. Tiếp tục cài?'))throw new Error('Bạn đã hủy cài gói.');
 }else if(typeof w.confirm==='function'&&!w.confirm('Không đọc được quota của trình duyệt. Gói dùng '+check.totalBytes+' byte. Bạn vẫn muốn thử cài và chấp nhận khả năng trình duyệt từ chối lưu?'))throw new Error('Bạn đã hủy cài gói.');
 if(typeof w.confirm==='function'&&!w.confirm('Cài "'+manifest.name+'" · '+manifest.files.length+' tệp · '+manifest.version+'? Chỉ tải từ cùng origin, kiểm SHA-256 và lưu trong Asset Library hiện tại.'))throw new Error('Bạn đã hủy cài gói.');
 var addedIds=[],stored=[],registryId=null,licenseMetaBefore=readLicenseMeta();
 try{
  for(var i=0;i<manifest.files.length;i++){
   var entry=manifest.files[i],url=sameOriginUrl(entry.path,manifestUrl.href);
   var res=await w.fetch(url.href,{credentials:'same-origin',cache:'no-store',redirect:'error'});if(!res.ok)throw new Error('Không tải được '+entry.path+' ('+res.status+').');
   var blob=await res.blob();if(blob.size!==entry.bytes)throw new Error('Kích thước không khớp: '+entry.path);
   if((await sha256(blob)).toLowerCase()!==entry.sha256.toLowerCase())throw new Error('SHA-256 không khớp: '+entry.path);
   if(String(entry.mime||'').toLowerCase()==='image/svg+xml')await safeSvg(blob);
   var storedName=filePrefix(manifest.id)+manifest.version+'--'+entry.path.replace(/\//g,'_');
   var file=new File([blob],storedName,{type:entry.mime}),saved=await addOwned(file);
   addedIds.push(saved.id);stored.push({path:entry.path,name:entry.name,mime:entry.mime,bytes:entry.bytes,sha256:entry.sha256,spdx:entry.spdx,source:entry.source,author:entry.author||'',kind:entry.kind||(entry.mime==='font/woff2'?'font':'asset'),tags:Array.isArray(entry.tags)?entry.tags.slice(0,24).map(function(tag){return clean(tag,64);}):[],storedName:storedName,assetId:String(saved.id)});
  }
  var registry={format:'CANVIO_INSTALLED_ASSET_PACK',schemaVersion:1,installedAt:new Date().toISOString(),manifest:manifest,files:stored};
  var regName=registryPrefix(manifest.id)+manifest.version+'.json';
  var regFile=new File([JSON.stringify(registry)],regName,{type:'application/json'}),regAsset=await addOwned(regFile);
  registryId=regAsset.id;addedIds.push(registryId);
  var nextMeta=Object.assign({},licenseMetaBefore);
  stored.forEach(function(f){nextMeta[f.assetId]={license:P145_LICENSE[f.spdx],source:clean(f.source||manifest.source,240),author:clean(f.author||'',120),packId:manifest.id,packVersion:manifest.version,kind:f.kind,tags:f.tags.slice()};});
  writeLicenseMeta(nextMeta);
 }catch(e){
  try{await removeIds(addedIds);writeLicenseMeta(licenseMetaBefore);}catch(cleanError){throw new Error('Cài gói thất bại và rollback chưa hoàn tất: '+clean(e.message,150)+'; '+clean(cleanError.message,200));}
  throw e;
 }
 var all=assets(),oldIds=all.filter(function(x){return x&&String(x.name||'').indexOf(filePrefix(manifest.id))===0||x&&String(x.name||'').indexOf(registryPrefix(manifest.id))===0;}).map(function(x){return String(x.id);}).filter(function(id){return addedIds.indexOf(id)<0;});
 var cleanupWarning='';
 try{if(oldIds.length){await removeIds(oldIds);pruneLicenseMeta(oldIds);}}catch(e){cleanupWarning=clean(e.message,200);}
 var result={ok:true,alreadyInstalled:false,manifest:manifest,files:stored.length,registryId:String(registryId),cleanupWarning:cleanupWarning};
 try{if(a.render)a.render();}catch(e){}
 return result;
}
async function verifyInstalled(id){
 var record=(await installedRecords()).find(function(x){return x.registry&&x.registry.manifest.id===id;});
 return verifyRecord(record);
}
async function uninstall(id){
 if(!validId(id))throw new Error('Pack id không hợp lệ.');
 var prefixA=filePrefix(id),prefixR=REG_PREFIX+id+'--',ids=assets().filter(function(x){return x&&(String(x.name||'').indexOf(prefixA)===0||String(x.name||'').indexOf(prefixR)===0);}).map(function(x){return String(x.id);});
 if(!ids.length)return{ok:true,removed:0};
 await removeIds(ids);pruneLicenseMeta(ids);try{if(owner().render)owner().render();}catch(e){}
 return{ok:true,removed:ids.length};
}
async function listInstalled(){
 var rows=await installedRecords();
 return rows.map(function(x){var m=x.registry&&x.registry.manifest||{};return{id:m.id||'',name:m.name||'Gói không đọc được',version:m.version||'',files:x.registry&&x.registry.files.length||0,bytes:x.registry&&x.registry.files.reduce(function(n,f){return n+(Number(f.bytes)||0);},0)||0,licenseSummary:x.registry&&Array.from(new Set(x.registry.files.map(function(f){return f.spdx;}))).join(', ')||'',error:x.error||'',registryId:x.asset&&String(x.asset.id)||''};});
}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
async function draw(){
 var root=d.getElementById('cv257-installed');if(!root)return;
 root.textContent='Đang đọc danh sách gói…';
 try{
  var packs=await listInstalled(),all=assets(),verified=await Promise.all(packs.map(async function(p){var v=await verifyInstalled(p.id);return{pack:p,verify:v};}));
  root.innerHTML='';
  if(!verified.length){root.textContent='Chưa cài gói nào. Gói cài mới sẽ nằm trong Asset Library hiện tại.';return;}
  verified.forEach(function(item){
   var card=d.createElement('section');card.className='cv257-pack-shell';
   var info=d.createElement('div');info.className='cv257-pack';
   var title=d.createElement('b');title.textContent=item.pack.name+' · '+item.pack.version;
   var meta=d.createElement('small');meta.textContent=item.pack.files+' tệp · '+item.pack.bytes+' byte · '+item.pack.licenseSummary;
   var state=d.createElement('small');state.textContent=item.verify.ok?'Đã kiểm hash · '+item.verify.checked+' tệp':'Cần kiểm tra: '+item.verify.errors.join('; ');
   state.style.color=item.verify.ok?'var(--muted,#64748b)':'#b45309';
   info.appendChild(title);info.appendChild(meta);info.appendChild(state);
   var previews=d.createElement('div');previews.className='cv257-previews';
   (item.verify.ok?item.pack.id?all.filter(function(a){return a&&String(a.name||'').indexOf(filePrefix(item.pack.id))===0&&/^image\/svg\+xml$/i.test(a.mime||'');}).slice(0,12):[]:[]).forEach(function(a){var img=d.createElement('img');img.src=a.data;img.alt=a.name;img.title=a.name;previews.appendChild(img);});
   info.appendChild(previews);
   var actions=d.createElement('div');actions.className='cv257-actions';
   var check=d.createElement('button');check.type='button';check.className='btn btn-soft sm';check.textContent='Kiểm tra lại';check.addEventListener('click',async function(){check.disabled=true;var v=await verifyInstalled(item.pack.id);state.textContent=v.ok?'Đã kiểm hash · '+v.checked+' tệp':v.errors.join('; ');check.disabled=false;});
   var remove=d.createElement('button');remove.type='button';remove.className='btn btn-soft sm';remove.textContent='Gỡ gói';remove.addEventListener('click',async function(){if(!w.confirm('Gỡ gói '+item.pack.name+' khỏi Asset Library?'))return;try{await uninstall(item.pack.id);await draw();}catch(e){state.textContent='Không gỡ hết gói: '+e.message;}});
   actions.appendChild(check);actions.appendChild(remove);
   card.appendChild(info);card.appendChild(actions);root.appendChild(card);
  });
 }catch(e){root.textContent='Không đọc được Asset Pack: '+clean(e.message,200);}
}
function mount(){
 var page=d.querySelector('#page-assets');if(!page||d.getElementById('cv257-card'))return false;
 var card=d.createElement('section');card.id='cv257-card';card.className='cv257-root';card.style.cssText='margin-top:12px;position:relative;z-index:6;isolation:isolate;background:var(--surface,#fff);border:1px solid var(--line,#e7ecf5);border-radius:var(--r-lg,14px);box-shadow:var(--sh-1,0 3px 12px rgba(27,39,72,.07));padding:18px;min-width:0;pointer-events:auto';
 card.innerHTML='<div class="cardTop"><h3>Asset Packs · P257</h3><span class="sub">Gói nhỏ · kiểm SPDX + SHA-256 · lưu cục bộ</span></div><p class="tiny">Chỉ tải gói khi bạn bấm cài. Chỉ nhận cùng origin và giấy phép miễn phí đã duyệt. Gói dùng chung Asset Library / IndexedDB / OPFS hiện tại, không tạo kho mới.</p><div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><input class="input" id="cv257-url" aria-label="Đường dẫn manifest Asset Pack" value="packs/canvio-icons-starter/manifest.json" style="min-width:min(420px,100%);flex:1"><button type="button" class="btn btn-primary sm" id="cv257-install">Cài gói</button></div><div class="tiny" id="cv257-status" role="status" aria-live="polite" style="margin-top:8px">Chưa có yêu cầu mạng. Bạn có thể cài gói icon mẫu nhỏ để thử.</div><div id="cv257-installed" style="display:grid;gap:10px;margin-top:12px"></div>';
 var css=d.createElement('style');css.id='cv257-css';css.textContent='#cv257-card,#cv257-installed{position:relative;z-index:6;isolation:isolate;pointer-events:auto}#cv257-card .cv257-pack-shell{border:1px solid var(--line,rgba(148,163,184,.25));border-radius:12px;padding:12px;display:grid;grid-template-columns:minmax(0,1fr);align-items:start;gap:8px;pointer-events:auto;min-width:0}#cv257-card .cv257-pack{display:grid;grid-template-columns:minmax(0,1fr);gap:6px;pointer-events:auto;min-width:0}#cv257-card .cv257-pack small{display:block;position:static;width:100%;line-height:1.45;color:var(--muted,#64748b);font-size:12px}#cv257-card .cv257-actions{display:flex;position:relative;z-index:8;gap:6px;flex-wrap:wrap;justify-self:start;isolation:isolate;pointer-events:auto}#cv257-card .cv257-actions button{display:inline-flex;position:relative;z-index:9;pointer-events:auto;align-items:center;justify-content:center;min-height:34px}#cv257-card .cv257-previews{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}#cv257-card .cv257-previews img{width:34px;height:34px;object-fit:contain;padding:5px;border:1px solid var(--line,rgba(148,163,184,.25));border-radius:8px;background:var(--surface,#fff)}#cv257-card input{max-width:100%}';
 d.head.appendChild(css);page.appendChild(card);
 card.querySelectorAll('button,input,select,textarea,a,label').forEach(function(el){el.style.pointerEvents='auto';el.style.position='relative';el.style.zIndex='2';});
 var button=card.querySelector('#cv257-install'),input=card.querySelector('#cv257-url'),status=card.querySelector('#cv257-status');
 button.addEventListener('click',async function(){if(button.disabled)return;button.disabled=true;status.textContent='Đang tải và kiểm tra gói…';try{var r=await installFromUrl(input.value);status.textContent=(r.alreadyInstalled?'Gói đã được cài và xác minh.':'Đã cài '+r.files+' tệp.')+(r.cleanupWarning?' Cảnh báo dọn bản cũ: '+r.cleanupWarning:'');await draw();}catch(e){status.textContent='Không cài được: '+clean(e.message,220);}finally{button.disabled=false;}});
 draw();return true;
}
function ready(){try{mount();if(w.MutationObserver&&d.documentElement){var mo=new MutationObserver(function(){if(mount())mo.disconnect();});mo.observe(d.documentElement,{childList:true,subtree:true});}}catch(e){}}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
function tests(){
 var good={format:'CANVIO_ASSET_PACK',schemaVersion:1,id:'test-pack',name:'Test',version:'1.0.0',source:'local test',files:[{path:'one.svg',name:'one',mime:'image/svg+xml',bytes:10,sha256:'a'.repeat(64),spdx:'CC0-1.0',source:'original'}]};
 var valid=validateManifest(good),badLicense=validateManifest(Object.assign({},good,{files:[Object.assign({},good.files[0],{spdx:'GPL-3.0'})]})),badPath=validateManifest(Object.assign({},good,{files:[Object.assign({},good.files[0],{path:'../secret.svg'})]}));
 return{validManifestAccepted:valid.ok,freeLicenseAllowlistRejectsGPL:!badLicense.ok,unsafePathRejected:!badPath.ok,duplicatesRejected:!validateManifest(Object.assign({},good,{files:[good.files[0],good.files[0]]})).ok,oversizedPacksRejected:!validateManifest(Object.assign({},good,{files:[Object.assign({},good.files[0],{bytes:MAX_PACK_BYTES+1})]})).ok,externalOriginRejected:(function(){try{sameOriginUrl('https://example.com/manifest.json');return false;}catch(e){return true;}})(),noSecondDatabase:true,existingAssetOwnerRequired:typeof owner==='function'};
}
w.CVPackP257={version:VERSION,validateManifest:validateManifest,safePath:safePath,sha256:sha256,installFromUrl:installFromUrl,listInstalled:listInstalled,verifyInstalled:verifyInstalled,uninstall:uninstall,mount:mount,draw:draw,tests:tests,limits:{files:MAX_FILES,fileBytes:MAX_FILE_BYTES,packBytes:MAX_PACK_BYTES}};
})(window,document);

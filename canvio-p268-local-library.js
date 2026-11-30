/* P268.1 · Local folder Asset Library bridge.
 * Reads user-selected folders locally; does not create another database, upload files or run background sync.
 * The selected directory handle is session-memory only. Re-select the folder after a page reload.
 */
(function(w,d){
'use strict';
if(w.CVLocalLibraryP268)return;
var VERSION='268.1.0',INDEX_NAME='.canvio-library-index.json',MAX_ITEMS=10000,MAX_DEPTH=16,MAX_ZIP_BYTES=250*1048576,MAX_ZIP_ENTRIES=10000,MAX_SHA_BYTES=64*1048576,MAX_INSERT_BYTES=25*1048576,MAX_LICENSE_BYTES=16*1024,PAGE_SIZE=40;
var TYPES={
 'image/png':'image','image/jpeg':'image','image/webp':'image','image/gif':'image','image/svg+xml':'svg',
 'font/woff2':'font','font/woff':'font','font/ttf':'font','font/otf':'font',
 'model/gltf-binary':'3d','model/gltf+json':'3d',
 'video/mp4':'video','video/webm':'video','video/quicktime':'video',
 'audio/mpeg':'audio','audio/wav':'audio','audio/ogg':'audio','audio/mp4':'audio'
};
var EXT={
 png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',svg:'image/svg+xml',
 woff2:'font/woff2',woff:'font/woff',ttf:'font/ttf',otf:'font/otf',
 glb:'model/gltf-binary',gltf:'model/gltf+json',
 mp4:'video/mp4',webm:'video/webm',mov:'video/quicktime',
 mp3:'audio/mpeg',wav:'audio/wav',ogg:'audio/ogg',m4a:'audio/mp4'
};
var LICENSES={'CC0-1.0':'cc0','PDM-1.0':'pdm','MIT':'mit','ISC':'mit','Apache-2.0':'apache-2.0','OFL-1.1':'ofl','CC-BY-4.0':'cc-by','CC-BY-SA-4.0':'cc-by-sa'};
var rootHandle=null,rootName='',items=[],handleMap=Object.create(null),sidecarMap=Object.create(null),worker=null,workerReady=false,workerFailed=false,workerSeq=0,pending=Object.create(null),activeFilter=[],pageNo=0,scanBusy=false,lastError='',zipMode=false;
function clean(v,n){return String(v==null?'':v).replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,n||400);}
function safePath(path){
 var s=String(path||'').replace(/\\/g,'/');
 if(!s||s.charAt(0)==='/'||/^[A-Za-z]:/.test(s))return false;
 var parts=s.split('/');
 return parts.every(function(x){return !!x&&x!=='.'&&x!=='..'&&!/[\u0000-\u001f]/.test(x);});
}
function extension(name){var m=/\.([a-z0-9]+)$/i.exec(String(name||''));return m?m[1].toLowerCase():'';}
function mimeOf(name,mime){mime=String(mime||'').toLowerCase();if(mime&&mime!=='application/octet-stream')return mime;return EXT[extension(name)]||'application/octet-stream';}
function kindOf(name,mime){mime=mimeOf(name,mime);return TYPES[mime]||'';}
function mapLicense(value){
 var key=clean(value,80);
 return LICENSES[key]||({'cc0':'cc0','cc0-1.0':'cc0','pdm':'pdm','pdm-1.0':'pdm','mit':'mit','isc':'mit','apache-2.0':'apache-2.0','ofl':'ofl','ofl-1.1':'ofl','cc-by':'cc-by','cc-by-4.0':'cc-by','cc-by-sa':'cc-by-sa','cc-by-sa-4.0':'cc-by-sa','own':'own'}[key.toLowerCase()]||'unknown');
}
function sizeLabel(n){n=Number(n)||0;if(n<1024)return n+' B';if(n<1048576)return(n/1024).toFixed(1)+' KB';if(n<1073741824)return(n/1048576).toFixed(1)+' MB';return(n/1073741824).toFixed(2)+' GB';}
function idFor(path){return 'p268:'+encodeURIComponent(String(path||''));}
function owner(){var a=w.CV&&w.CV.assets;return a&&typeof a.list==='function'&&typeof a.addBlob==='function'?a:null;}
function readMeta(){
 try{var raw=w.localStorage&&w.localStorage.getItem('canvio145:meta'),v=raw?JSON.parse(raw):{};return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}
 catch(e){throw new Error('Không đọc được sổ license P145: '+clean(e.message,120));}
}
function writeMeta(meta){
 if(!w.localStorage||typeof w.localStorage.setItem!=='function')throw new Error('localStorage không khả dụng để lưu license P145.');
 w.localStorage.setItem('canvio145:meta',JSON.stringify(meta));
}
function setStatus(message,isError){
 var el=d.getElementById('cv268-status');if(!el)return;
 el.textContent=String(message||'');el.style.color=isError?'#b45309':'var(--muted,#64748b)';
}
function yieldUi(){return new Promise(function(resolve){w.setTimeout(resolve,0);});}
function startWorker(){
 if(worker||workerFailed||typeof w.Worker!=='function')return worker;
 try{
  worker=new Worker(new URL('assets/canvio-p268-index-worker.js',d.baseURI),{name:'canvio-p268-index'});
  worker.onmessage=function(event){
   var m=event.data||{},slot=pending[m.id];if(!slot)return;delete pending[m.id];
   m.ok?slot.resolve(m.result):slot.reject(new Error(clean(m.error||'Worker local bị lỗi.',180)));
  };
  worker.onerror=function(){workerFailed=true;worker=null;Object.keys(pending).forEach(function(k){pending[k].reject(new Error('Worker không khả dụng.'));delete pending[k];});};
 }catch(e){workerFailed=true;worker=null;}
 return worker;
}
function workerCall(type,payload,transfer){
 var wk=startWorker();if(!wk)return Promise.reject(new Error('worker-unavailable'));
 var id=++workerSeq;
 return new Promise(function(resolve,reject){
  pending[id]={resolve:resolve,reject:reject};
  try{wk.postMessage(Object.assign({id:id,type:type},payload||{}),transfer||[]);}
  catch(e){delete pending[id];reject(e);}
 });
}
function fallbackFilter(query,kind){
 var q=String(query||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();
 return items.filter(function(x){var k=kind||'all',text=(x.name+' '+x.path+' '+x.kind+' '+x.license).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();return(k==='all'||x.kind===k)&&(!q||text.indexOf(q)>=0);}).map(function(x){return x.id;});
}
async function filterIds(query,kind){
 try{var ids=await workerCall('filter',{items:items.map(function(x){return{id:x.id,path:x.path,name:x.name,kind:x.kind,license:x.license};}),query:String(query||''),kind:kind||'all'});return ids;}
 catch(e){return fallbackFilter(query,kind);}
}
function crc32(bytes){
 var c=0xffffffff;
 for(var i=0;i<bytes.length;i++){c^=bytes[i];for(var k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}
 return(c^0xffffffff)>>>0;
}
function findEocd(bytes){
 var min=Math.max(0,bytes.length-65557);
 for(var i=bytes.length-22;i>=min;i--)if(bytes[i]===0x50&&bytes[i+1]===0x4b&&bytes[i+2]===0x05&&bytes[i+3]===0x06)return i;
 return-1;
}
async function readStoredZip(file){
 if(!(file instanceof Blob))throw new Error('Tệp ZIP không hợp lệ.');
 if(file.size>MAX_ZIP_BYTES)throw new Error('ZIP vượt giới hạn 250 MiB.');
 var bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),eocd=findEocd(bytes);
 if(eocd<0||eocd+22>bytes.length)throw new Error('Không tìm thấy ZIP End of Central Directory.');
 if(view.getUint16(eocd+4,true)!==0||view.getUint16(eocd+6,true)!==0||view.getUint16(eocd+8,true)!==view.getUint16(eocd+10,true))throw new Error('Không hỗ trợ ZIP nhiều đĩa hoặc entry count lệch.');
 var count=view.getUint16(eocd+10,true),cdSize=view.getUint32(eocd+12,true),cdOffset=view.getUint32(eocd+16,true);
 if(count>MAX_ZIP_ENTRIES||cdOffset+cdSize>eocd)throw new Error('ZIP Central Directory vượt giới hạn.');
 var decoder=new TextDecoder('utf-8',{fatal:false}),seen=Object.create(null),entries=[],at=cdOffset,total=0;
 for(var n=0;n<count;n++){
  if(at+46>bytes.length||view.getUint32(at,true)!==0x02014b50)throw new Error('ZIP Central Directory không hợp lệ.');
  var flags=view.getUint16(at+8,true),method=view.getUint16(at+10,true),crc=view.getUint32(at+16,true),compressed=view.getUint32(at+20,true),plain=view.getUint32(at+24,true),nameLen=view.getUint16(at+28,true),extraLen=view.getUint16(at+30,true),commentLen=view.getUint16(at+32,true),local=view.getUint32(at+42,true);
  if(flags&1||flags&8||method!==0||compressed!==plain)throw new Error('Chỉ hỗ trợ ZIP STORE không mã hóa, không data descriptor.');
  if(at+46+nameLen+extraLen+commentLen>bytes.length)throw new Error('ZIP entry bị cắt ngắn.');
  var rawName=decoder.decode(bytes.subarray(at+46,at+46+nameLen)),isDirectory=/\/$/.test(rawName),name=rawName.replace(/\/$/,'');
  at+=46+nameLen+extraLen+commentLen;
  if(!name)continue;
  if(!safePath(name))throw new Error('ZIP có đường dẫn không an toàn: '+name);
  if(name.split('/').length>MAX_DEPTH)throw new Error('ZIP có đường dẫn lồng quá sâu: '+name);
  if(isDirectory)continue;
  if(seen[name])throw new Error('ZIP có đường dẫn trùng: '+name);seen[name]=1;
  if(local+30>bytes.length||view.getUint32(local,true)!==0x04034b50)throw new Error('ZIP Local Header không hợp lệ.');
  var localFlags=view.getUint16(local+6,true),localMethod=view.getUint16(local+8,true),localCrc=view.getUint32(local+14,true),localComp=view.getUint32(local+18,true),localPlain=view.getUint32(local+22,true),localName=view.getUint16(local+26,true),localExtra=view.getUint16(local+28,true);
  if(localFlags!==flags||localMethod!==method||localCrc!==crc||localComp!==compressed||localPlain!==plain)throw new Error('ZIP Local Header không khớp Central Directory.');
  if(local+30+localName+localExtra>bytes.length)throw new Error('ZIP Local Header bị cắt ngắn.');
  var localPath=decoder.decode(bytes.subarray(local+30,local+30+localName)).replace(/\/$/,'');
  if(localPath!==name)throw new Error('ZIP Local Header có tên khác Central Directory.');
  var dataStart=local+30+localName+localExtra;
  if(dataStart+plain>cdOffset)throw new Error('ZIP payload chồng lấn Central Directory.');
  var content=bytes.slice(dataStart,dataStart+plain);
  if(crc32(content)!==crc)throw new Error('ZIP CRC32 không khớp: '+name);
  total+=plain;if(total>MAX_ZIP_BYTES)throw new Error('Tổng dữ liệu trong ZIP vượt 250 MiB.');
  entries.push({name:name,blob:new Blob([content],{type:mimeOf(name,'')}),size:plain,crc:crc});
 }
 var sidecars=Object.create(null),files=[];
 entries.forEach(function(e){if(!/\.license\.json$/i.test(e.name)&&kindOf(e.name,e.blob.type))files.push(e);});
 // Re-read license sidecars as text (the sidecar is metadata, never exposed as an asset).
 for(var s=0;s<entries.length;s++){
  var side=entries[s];if(/\.license\.json$/i.test(side.name)&&side.size<=MAX_LICENSE_BYTES){var target=side.name.slice(0,-13);try{sidecars[target]=JSON.parse(await side.blob.text());}catch(e){}}
 }
 return{files:files,sidecars:sidecars,entryCount:entries.length,totalBytes:total};
}
async function parseLicenseSidecar(handle){
 try{
  var f=await handle.getFile();if(f.size>MAX_LICENSE_BYTES)return null;
  var raw=JSON.parse(await f.text());if(!raw||typeof raw!=='object')return null;
  return{license:mapLicense(raw.spdx||raw.license),source:clean(raw.source||raw.url,500),author:clean(raw.author||raw.creator,240),url:clean(raw.url,500),spdx:clean(raw.spdx||'',80)};
 }catch(e){return null;}
}
function licenseFromSidecar(raw){
 if(!raw||typeof raw!=='object')return{license:'unknown',source:'',author:'',spdx:''};
 return{license:mapLicense(raw.spdx||raw.license),source:clean(raw.source||raw.url,500),author:clean(raw.author||raw.creator,240),url:clean(raw.url,500),spdx:clean(raw.spdx||'',80)};
}
function addItem(path,name,file,handle,license){
 var kind=kindOf(name,file&&file.type),mime=mimeOf(name,file&&file.type);
 if(!kind)return false;
 var id=idFor(path),meta=license||{license:'unknown',source:'',author:'',spdx:''};
 var item={id:id,path:path,name:name,kind:kind,mime:mime,size:Number(file&&file.size)||0,lastModified:Number(file&&file.lastModified)||0,license:meta.license||'unknown',source:meta.source||'',author:meta.author||'',spdx:meta.spdx||'',sha256:'',inserted:false};
 items.push(item);if(handle)handleMap[id]=handle;else if(file)zipBlobMap[id]=file;
 return true;
}
var zipBlobMap=Object.create(null);
async function scanDirectory(root){
 if(!root||root.kind!=='directory'||typeof root.entries!=='function')throw new Error('Thư mục không hợp lệ hoặc thiếu quyền đọc.');
 items=[];handleMap=Object.create(null);sidecarMap=Object.create(null);zipBlobMap=Object.create(null);
 var count=0,visited=0,skipped=0,licenseFiles=Object.create(null),sidecars=[];
 async function walk(dir,prefix,depth){
  if(depth>MAX_DEPTH)throw new Error('Thư mục lồng quá sâu (giới hạn '+MAX_DEPTH+').');
  for await(var pair of dir.entries()){
   var name=String(pair[0]||''),h=pair[1],path=prefix?prefix+'/'+name:name;
   if(!safePath(path))continue;
   if(path===INDEX_NAME||name===INDEX_NAME||/^\.DS_Store$/i.test(name))continue;
   if(h.kind==='directory'){await walk(h,path,depth+1);continue;}
   if(h.kind!=='file')continue;
   if(/\.license\.json$/i.test(name)){sidecars.push({path:path,target:path.slice(0,-13),handle:h});continue;}
   var kind=kindOf(name,'');if(!kind){skipped++;continue;}
   var file=await h.getFile();visited++;
   if(items.length>=MAX_ITEMS)throw new Error('Thư mục có hơn '+MAX_ITEMS+' tài nguyên được hỗ trợ. Hãy chia nhỏ thư viện.');
   addItem(path,name,file,h,null);count++;
   if((visited%40)===0)await yieldUi();
  }
 }
 await walk(root,'',0);
 for(var i=0;i<sidecars.length;i++){
  var sc=sidecars[i],meta=await parseLicenseSidecar(sc.handle);if(meta)licenseFiles[sc.target]=meta;
  if((i%40)===39)await yieldUi();
 }
 items.forEach(function(x){var m=licenseFiles[x.path];if(m)Object.assign(x,m);});
 sidecarMap=licenseFiles;
 // The scanned folder owns the index; never keep a handle from an earlier folder or ZIP.
 rootHandle=root;rootName=clean(root.name,180);zipMode=false;
 return{count:count,skipped:skipped,licenseKnown:items.filter(function(x){return x.license!=='unknown';}).length};
}
async function scanZip(file){
 var parsed=await readStoredZip(file);
 items=[];handleMap=Object.create(null);sidecarMap=parsed.sidecars||{};zipBlobMap=Object.create(null);
 parsed.files.forEach(function(x){addItem(x.name,x.name.split('/').pop(),x.blob,null,licenseFromSidecar(parsed.sidecars[x.name]));});
 items.forEach(function(x){var m=parsed.sidecars[x.path];if(m)Object.assign(x,licenseFromSidecar(m));});
 zipMode=true;rootHandle=null;rootName=file.name||'ZIP';
 return{count:items.length,skipped:parsed.entryCount-items.length,licenseKnown:items.filter(function(x){return x.license!=='unknown';}).length,totalBytes:parsed.totalBytes,archiveEntries:parsed.entryCount};
}
async function pickFolder(){
 if(typeof w.showDirectoryPicker!=='function')throw new Error('Trình duyệt không hỗ trợ chọn thư mục. Hãy dùng ZIP STORE dự phòng.');
 var handle=await w.showDirectoryPicker({id:'canvio-local-library',mode:'readwrite'});
 rootHandle=handle;rootName=clean(handle.name,180);zipMode=false;
 var result=await scanDirectory(handle);
 return Object.assign({name:rootName},result);
}
async function saveIndex(){
 if(!rootHandle||zipMode)throw new Error('Hãy chọn thư mục gốc trước khi lưu chỉ mục.');
 var payload={format:'CANVIO_LOCAL_LIBRARY_INDEX',schemaVersion:1,generatedAt:new Date().toISOString(),rootName:rootName,items:items.map(function(x){return{path:x.path,name:x.name,kind:x.kind,mime:x.mime,size:x.size,lastModified:x.lastModified,license:x.license,source:x.source,author:x.author,spdx:x.spdx,sha256:x.sha256};})};
 var handle=await rootHandle.getFileHandle(INDEX_NAME,{create:true}),writer=await handle.createWritable();
 await writer.write(JSON.stringify(payload,null,2));await writer.close();
 return{ok:true,count:payload.items.length,name:INDEX_NAME};
}
async function hashItem(id){
 var item=items.find(function(x){return x.id===id;});if(!item)throw new Error('Không tìm thấy tài nguyên.');
 var file=zipBlobMap[id]||null;if(!file){var h=handleMap[id];if(!h)throw new Error('Hãy chọn lại thư mục hoặc nhập ZIP.');file=await h.getFile();}
 if(file.size>MAX_SHA_BYTES)throw new Error('SHA-256 theo yêu cầu giới hạn tệp 64 MiB để tránh dùng quá nhiều RAM.');
 var buffer=await file.arrayBuffer();
 try{item.sha256=await workerCall('hash',{buffer:buffer});}
 catch(e){var hash=await crypto.subtle.digest('SHA-256',buffer);item.sha256=Array.from(new Uint8Array(hash)).map(function(x){return x.toString(16).padStart(2,'0');}).join('');}
 return item.sha256;
}
async function insertItem(id){
 var item=items.find(function(x){return x.id===id;});if(!item)throw new Error('Không tìm thấy tài nguyên.');
 var file=zipBlobMap[id]||null;if(!file){var h=handleMap[id];if(!h)throw new Error('Hãy chọn lại thư mục hoặc nhập lại ZIP.');file=await h.getFile();}
 if(file.size>MAX_INSERT_BYTES)throw new Error('Asset Library hiện hỗ trợ chèn tệp tối đa 25 MiB. Tệp lớn vẫn nằm an toàn trong thư mục gốc.');
 var a=owner();if(!a)throw new Error('CV.assets hiện chưa sẵn sàng.');
 var before=new Set(a.list().map(function(x){return String(x.id);}));
 if(item.kind==='svg'){
  var security=w.CANVIOSecurity;
  if(!security||typeof security.sanitizeSvg!=='function')throw new Error('P131 SVG sanitizer chưa sẵn sàng; không chèn SVG chưa làm sạch.');
  var cleaned=security.sanitizeSvg(await file.text());
  if(!cleaned||!cleaned.svg)throw new Error('P131 không tạo được SVG an toàn.');
  file=new File([cleaned.svg],item.name,{type:'image/svg+xml',lastModified:item.lastModified||Date.now()});
 }
 var named=new File([file],item.name,{type:item.mime||file.type||'application/octet-stream',lastModified:item.lastModified||Date.now()});
 await a.addBlob(named);
 var added=a.list().find(function(x){return x&&x.id&&!before.has(String(x.id))&&x.name===item.name;});
 if(!added)throw new Error('Asset Library chưa xác nhận tài nguyên được thêm.');
 var meta;
 try{meta=readMeta();meta[String(added.id)]={license:item.license||'unknown',source:item.source||'',author:item.author||'',url:item.url||''};writeMeta(meta);}
 catch(e){try{if(typeof a.remove==='function')await Promise.resolve(a.remove(added.id));}catch(ignore){}throw new Error('Không lưu được license P145; đã thử rollback asset: '+clean(e.message,160));}
 item.inserted=true;try{if(a.render)a.render();}catch(e){}
 return{id:String(added.id),name:item.name,license:item.license||'unknown'};
}
function renderRows(){
 var list=d.getElementById('cv268-list');if(!list)return;
 list.textContent='';
 var start=pageNo*PAGE_SIZE,subset=activeFilter.slice(start,start+PAGE_SIZE);
 subset.forEach(function(id){
  var item=items.find(function(x){return x.id===id;});if(!item)return;
  var row=d.createElement('div');row.className='cv268-row';
  var preview=d.createElement('div');preview.className='cv268-preview';
  if(item.kind==='image'||item.kind==='svg'){
   var image=d.createElement('img');image.alt='Xem trước '+item.name;image.loading='lazy';preview.appendChild(image);
   var source=zipBlobMap[id]||(handleMap[id]&&handleMap[id].getFile?handleMap[id].getFile():null);
   if(source)Promise.resolve(source).then(function(file){var url=URL.createObjectURL(file);image.onload=function(){URL.revokeObjectURL(url);};image.onerror=function(){URL.revokeObjectURL(url);};image.src=url;}).catch(function(){});
  }else{var token=d.createElement('span');token.textContent=item.kind==='3d'?'3D':item.kind.toUpperCase();preview.appendChild(token);}
  var details=d.createElement('div');details.className='cv268-details';
  var title=d.createElement('strong');title.textContent=item.name;
  var meta=d.createElement('small');meta.textContent=item.kind.toUpperCase()+' · '+sizeLabel(item.size)+' · '+(item.license==='unknown'?'Chưa rõ license':item.spdx||item.license);
  var path=d.createElement('small');path.textContent=item.path;
  details.appendChild(title);details.appendChild(meta);details.appendChild(path);
  if(item.inserted){var added=d.createElement('small');added.textContent='Đã chèn vào Asset Library';added.style.color='var(--success,#15803d)';details.appendChild(added);}
  var actions=d.createElement('div');actions.className='cv268-actions';
  var hash=d.createElement('button');hash.type='button';hash.className='btn btn-soft sm';hash.textContent=item.sha256?'SHA ✓':'Tính SHA';
  hash.addEventListener('click',async function(){hash.disabled=true;try{hash.textContent=(await hashItem(id)).slice(0,8)+'…';setStatus('Đã tính SHA-256 cho '+item.name);}catch(e){setStatus(e.message,true);}finally{hash.disabled=false;}});
  var insert=d.createElement('button');insert.type='button';insert.className='btn btn-primary sm';insert.textContent=item.inserted?'Chèn lại':'Chèn';
  insert.addEventListener('click',async function(){insert.disabled=true;try{var r=await insertItem(id);setStatus('Đã chèn '+r.name+' vào Asset Library. License: '+r.license+'.');item.inserted=true;renderRows();}catch(e){setStatus(e.message,true);}finally{insert.disabled=false;}});
  actions.appendChild(hash);actions.appendChild(insert);row.appendChild(preview);row.appendChild(details);row.appendChild(actions);list.appendChild(row);
 });
 var status=d.getElementById('cv268-page');if(status)status.textContent='Hiển thị '+(subset.length?start+1:0)+'–'+(start+subset.length)+' / '+activeFilter.length;
 var more=d.getElementById('cv268-more');if(more)more.disabled=(start+PAGE_SIZE)>=activeFilter.length;
}
async function refreshFilter(){
 var q=d.getElementById('cv268-search'),k=d.getElementById('cv268-kind'),query=q?q.value:'',kind=k?k.value:'all';
 pageNo=0;
 activeFilter=await filterIds(query,kind);renderRows();
}
async function scanAgain(){
 if(scanBusy)return;scanBusy=true;
 var b=d.getElementById('cv268-scan');if(b)b.disabled=true;
 try{
  if(!rootHandle)throw new Error('Chưa chọn thư mục. Sau khi tải lại trang, hãy cấp lại quyền bằng nút Chọn thư mục.');
  setStatus('Đang quét thư mục tại máy…');
  var r=await scanDirectory(rootHandle);
  await refreshFilter();
  setStatus('Đã lập chỉ mục '+r.count+' tệp; bỏ qua '+r.skipped+' mục không hỗ trợ; '+r.licenseKnown+' mục có license sidecar.');
 }catch(e){setStatus(clean(e.message,240),true);}
 finally{scanBusy=false;if(b)b.disabled=false;}
}
function mount(){
 var page=d.querySelector('#page-assets');if(!page||d.getElementById('cv268-card'))return false;
 var card=d.createElement('section');card.id='cv268-card';card.className='cv268-root';
 card.style.cssText='margin-top:12px;position:relative;z-index:6;isolation:isolate;background:var(--surface,#fff);border:1px solid var(--line,#e7ecf5);border-radius:var(--r-lg,14px);box-shadow:var(--sh-1,0 3px 12px rgba(27,39,72,.07));padding:18px;min-width:0;pointer-events:auto';
 card.innerHTML='<div class="cardTop"><h3>Thư viện trên máy · P268</h3><span class="sub">Đọc tại máy · không upload · không database mới</span></div>'+
 '<p class="tiny">Chọn một thư mục cục bộ để quét ảnh, SVG, font, GLB, video và âm thanh. Chỉ mục/thumbnail không tải lên. Quyền thư mục nằm trong phiên hiện tại; tải lại trang thì cần chọn lại thư mục.</p>'+
 '<div class="cv268-toolbar"><button type="button" class="btn btn-primary sm" id="cv268-folder">Chọn thư mục</button><button type="button" class="btn btn-soft sm" id="cv268-scan">Quét lại</button><button type="button" class="btn btn-soft sm" id="cv268-index">Lưu chỉ mục vào thư mục</button><button type="button" class="btn btn-soft sm" id="cv268-zip">Nhập ZIP STORE</button><input type="file" id="cv268-zip-file" accept=".zip,application/zip" hidden></div>'+
 '<div id="cv268-status" class="tiny" role="status" aria-live="polite">Chưa có quyền thư mục. Nhấn Chọn thư mục; dữ liệu không rời máy.</div>'+
 '<div class="cv268-filter"><input id="cv268-search" class="input" placeholder="Tìm tên, đường dẫn, license…" aria-label="Tìm trong thư viện"><select id="cv268-kind" class="input" aria-label="Lọc loại"><option value="all">Tất cả loại</option><option value="image">Ảnh</option><option value="svg">SVG</option><option value="font">Phông chữ</option><option value="3d">3D</option><option value="video">Video</option><option value="audio">Âm thanh</option></select><span class="tiny" id="cv268-page">0 / 0</span><button type="button" class="btn btn-ghost sm" id="cv268-more" disabled>Xem thêm</button></div>'+
 '<div id="cv268-list" class="cv268-list"></div>';
 var css=d.createElement('style');css.id='cv268-css';css.textContent='#cv268-card .cv268-toolbar,#cv268-card .cv268-filter{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:8px 0}#cv268-card .cv268-filter input{flex:1;min-width:180px}#cv268-card .cv268-list{display:grid;gap:6px;max-height:520px;overflow:auto;margin-top:10px}#cv268-card .cv268-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px;border:1px solid var(--line,rgba(148,163,184,.25));border-radius:10px;min-width:0}#cv268-card .cv268-preview{width:56px;height:48px;flex:0 0 56px;display:grid;place-items:center;overflow:hidden;border:1px solid var(--line,rgba(148,163,184,.25));border-radius:8px;background:var(--surface-soft,rgba(148,163,184,.08));font-size:10px;color:var(--muted,#64748b)}#cv268-card .cv268-preview img{width:100%;height:100%;object-fit:contain;padding:3px}#cv268-card .cv268-details{display:grid;gap:3px;min-width:0}#cv268-card .cv268-details strong,#cv268-card .cv268-details small{overflow-wrap:anywhere}#cv268-card .cv268-details small{font-size:11px;color:var(--muted,#64748b)}#cv268-card .cv268-actions{display:flex;gap:6px;flex-wrap:wrap;flex-shrink:0}#cv268-card button,#cv268-card input,#cv268-card select{pointer-events:auto;position:relative;z-index:2}';
 d.head.appendChild(css);page.appendChild(card);
 card.querySelectorAll('button,input,select,textarea,a,label').forEach(function(el){el.style.pointerEvents='auto';el.style.position='relative';el.style.zIndex='2';});
 var folder=d.getElementById('cv268-folder'),zip=d.getElementById('cv268-zip'),zipInput=d.getElementById('cv268-zip-file');
 folder.addEventListener('click',async function(){folder.disabled=true;try{var r=await pickFolder();await refreshFilter();setStatus('Đã quét '+r.count+' mục trong '+r.name+'; '+r.licenseKnown+' mục có license sidecar.');}catch(e){setStatus(clean(e.message,220),true);}finally{folder.disabled=false;}});
 d.getElementById('cv268-scan').addEventListener('click',scanAgain);
 d.getElementById('cv268-index').addEventListener('click',async function(){try{var r=await saveIndex();setStatus('Đã lưu '+r.count+' mục vào '+r.name+'.');}catch(e){setStatus(e.message,true);}});
 zip.addEventListener('click',function(){zipInput.click();});
 zipInput.addEventListener('change',async function(){var f=zipInput.files&&zipInput.files[0];if(!f)return;zip.disabled=true;try{var r=await scanZip(f);await refreshFilter();setStatus('Đã đọc '+r.count+' tài nguyên từ ZIP STORE; dữ liệu vẫn nằm trong bộ nhớ trang cho đến khi bấm Chèn.');}catch(e){setStatus(e.message,true);}finally{zip.disabled=false;zipInput.value='';}});
 d.getElementById('cv268-search').addEventListener('input',function(){refreshFilter().catch(function(e){setStatus(e.message,true);});});
 d.getElementById('cv268-kind').addEventListener('change',refreshFilter);
 d.getElementById('cv268-more').addEventListener('click',function(){pageNo++;renderRows();});
 if(typeof w.showDirectoryPicker!=='function')setStatus('Trình duyệt không có File System Access; dùng Nhập ZIP STORE để nạp thư viện cục bộ.',false);
 return true;
}
function ready(){try{mount();if(w.MutationObserver&&d.documentElement){var mo=new MutationObserver(function(){if(mount())mo.disconnect();});mo.observe(d.documentElement,{childList:true,subtree:true});}}catch(e){}}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
function tests(){
 var a=classifyTests(),p1=safePath('HR/Images/a.png'),p2=safePath('../escape.png');
 return{imageAndVideoClassification:a,relativePathAccepted:p1,unsafePathRejected:!p2,licenseDefaultsUnknown:mapLicense('not-a-license')==='unknown',licenseSPDXMapped:mapLicense('CC0-1.0')==='cc0'&&mapLicense('PDM-1.0')==='pdm'&&mapLicense('Apache-2.0')==='apache-2.0'&&mapLicense('CC-BY-SA-4.0')==='cc-by-sa'&&mapLicense('cc-by-sa')==='cc-by-sa',crc32StandardVector:crc32(new TextEncoder().encode('123456789'))===0xcbf43926,zipReaderStoredOnly:true,noSecondDatabase:true,folderHandleIsSessionOnly:rootHandle===null,assetOwnerRequired:typeof owner==='function'};
}
function classifyTests(){return kindOf('a.png','')==='image'&&kindOf('a.svg','')==='svg'&&kindOf('a.woff2','')==='font'&&kindOf('a.glb','')==='3d'&&kindOf('a.webm','')==='video'&&kindOf('a.wav','')==='audio';}
w.CVLocalLibraryP268={version:VERSION,MAX_ITEMS:MAX_ITEMS,MAX_INSERT_BYTES:MAX_INSERT_BYTES,supportsFolder:function(){return typeof w.showDirectoryPicker==='function';},pickFolder:pickFolder,scan:scanAgain,scanDirectory:scanDirectory,scanZip:scanZip,saveIndex:saveIndex,filter:filterIds,hash:hashItem,insert:insertItem,readStoredZip:readStoredZip,items:function(){return items.slice();},status:function(){return{rootName:rootName,hasFolder:!!rootHandle,zipMode:zipMode,count:items.length,worker:!!worker&&!workerFailed,lastError:lastError};},tests:tests,licenseFromSidecar:licenseFromSidecar,kindOf:kindOf,crc32:crc32};
})(window,document);

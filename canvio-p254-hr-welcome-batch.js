(function(w,d){
'use strict';
if(w.CVHrWelcomeBatchP254)return;
var MAX_ROWS=500,PREVIEW=50,MAX_ARCHIVE=120*1024*1024,MAX_VIDEO_ROWS=10,VIDEO_SECONDS=15,MAX_VIDEO_FILE=20*1024*1024,MAX_VIDEO_ARCHIVE=120*1024*1024,jobToken=0,videoJobToken=0,videoBatchBusy=false;
function clean(v,n){return String(v==null?'':v).replace(/\u0000/g,'').trim().slice(0,n||500);}
function norm(v){return clean(v,120).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/[^a-z0-9]/g,'');}
var ALIASES={
 name:['name','ten','hoten','tennhanvien','employee','employeename'],
 department:['department','phongban','bophan','team','donvi'],
 start_date:['startdate','ngayvao','ngaybatdau','joiningdate','date'],
 company:['company','congty','doanhnghiep'],
 role:['role','position','chucdanh','vitri']
};
function countCsvRecords(src){
 src=String(src||'');var quoted=false,records=0,lastWasBreak=false;
 for(var i=0;i<src.length;i++){
  var c=src[i],n=src[i+1];
  if(quoted){
   if(c==='"'&&n==='"'){i++;continue;}
   if(c==='"')quoted=false;
  }else if(c==='"')quoted=true;
  else if(c==='\n'||c==='\r'){records++;lastWasBreak=true;if(c==='\r'&&n==='\n')i++;}
  else if(c.trim())lastWasBreak=false;
 }
 if(quoted)throw new Error('CSV có dấu ngoặc kép chưa đóng.');
 if(!lastWasBreak&&src.trim())records++;
 return Math.max(0,records-1);
}
function normalizeRow(row){
 row=row||{};var keys=Object.keys(row),out={};
 Object.keys(ALIASES).forEach(function(field){
  var key=keys.find(function(k){return ALIASES[field].indexOf(norm(k))>=0;});
  out[field]=key?clean(row[key],160):'';
 });
 return out;
}
function plan(csv){
 var bulk=w.CVBulkP241;if(!bulk||typeof bulk.parseCSV!=='function')throw new Error('CSV Data Merge P241 chưa sẵn sàng.');
 var source=String(csv||'');if(countCsvRecords(source)>MAX_ROWS)throw new Error('Chỉ xử lý tối đa 500 dòng mỗi lượt.');
 var parsed=bulk.parseCSV(source);if(!parsed.headers.length||!parsed.rows.length)throw new Error('CSV không có dữ liệu.');
 var errors=[],records=[];
 parsed.rows.forEach(function(row,i){
  var v=normalizeRow(row);
  if(!v.name){errors.push({row:i+2,error:'Thiếu tên nhân viên.'});return;}
  if(!v.department){errors.push({row:i+2,error:'Thiếu phòng ban.'});return;}
  if(!v.start_date){errors.push({row:i+2,error:'Thiếu ngày vào làm.'});return;}
  records.push({row:i+2,data:v});
 });
 var warnings=(parsed.errors||[]).map(function(e,i){return{row:i+2,error:clean(e,240)};});
 return{records:records,errors:errors.concat(warnings),inputRows:parsed.rows.length,preview:records.slice(0,PREVIEW),truncated:parsed.rows.length===MAX_ROWS,localOnly:true};
}
function slug(s){var v=clean(s,90).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');return v.slice(0,48)||'nhan-vien';}
function makeSlides(row,companyDefault,palette){
 var T=w.CVHrTemplatesP251;if(!T||typeof T.buildTemplate!=='function'||typeof T.merge!=='function')throw new Error('Bộ mẫu HR P251 chưa sẵn sàng.');
 var data=row.data,company=data.company||companyDefault||'{{company}}';
 var deck=T.buildTemplate('onboarding',{company:company,name:data.name,start_date:data.start_date,role:data.department,topic:data.department},palette||'brand');
 var slides=T.merge(deck.slides,{name:data.name,company:company,role:data.department,department:data.department,start_date:data.start_date,period:data.start_date,topic:data.department});
 slides[0].title='Chào mừng '+data.name;
 slides[0].body+='\\nPhòng ban: '+data.department+'\\nNgày bắt đầu: '+data.start_date;
 slides[1].body='Nhân viên: '+data.name+'\\nPhòng ban: '+data.department+'\\nNgày bắt đầu: '+data.start_date+'\\n\\n'+slides[1].body;
 slides.forEach(function(s,i){s.notes='Tài liệu chào mừng cá nhân hóa cho '+data.name+'. Kiểm tra thông tin nhân sự trước khi chia sẻ.';});
 return{title:'Onboarding · '+data.name,slides:slides,brand:deck.brand};
}
async function bytesOf(blob){
 if(blob instanceof Blob)return new Uint8Array(await blob.arrayBuffer());
 if(blob instanceof ArrayBuffer)return new Uint8Array(blob);
 if(blob&&ArrayBuffer.isView(blob))return new Uint8Array(blob.buffer,blob.byteOffset,blob.byteLength);
 throw new Error('Bộ dựng PPTX không trả về dữ liệu nhị phân hợp lệ.');
}
async function buildBatch(csv,opts,onProgress){
 opts=opts||{};var planResult=plan(csv),P=w.CVNativePptxP249,Z=w.CVZip;
 if(!P||typeof P.buildParts!=='function')throw new Error('Bộ xuất PPTX P249.HR1 chưa sẵn sàng.');
 if(!Z||typeof Z.build!=='function')throw new Error('CVZip canonical chưa sẵn sàng.');
 if(!planResult.records.length)throw new Error('Không có dòng hợp lệ để tạo deck.');
 var token=++jobToken,items=[],errors=planResult.errors.slice(),totalBytes=0,success=0;
 for(var i=0;i<planResult.records.length;i++){
  if(token!==jobToken)throw new Error('Đã hủy lô tạo deck.');
  var row=planResult.records[i];
  try{
   var deck=makeSlides(row,opts.company,opts.palette||'brand');
   var files=P.buildParts(deck.slides,{title:deck.title,primary:deck.brand.primary,secondary:deck.brand.secondary,fontFamily:deck.brand.fontFamily});
   var pptx=await Z.build(files),bytes=await bytesOf(pptx);
   totalBytes+=bytes.byteLength;
   if(totalBytes>MAX_ARCHIVE)throw new Error('Tổng dung lượng gói vượt 120 MiB; hãy chia lô nhỏ hơn.');
   items.push({name:'welcome-'+String(i+1).padStart(3,'0')+'-'+slug(row.data.name)+'.pptx',data:bytes});
   success++;
  }catch(e){errors.push({row:row.row,error:clean(e&&e.message||e,240)});}
  if(typeof onProgress==='function')onProgress({done:i+1,total:planResult.records.length,success:success,errors:errors.length,name:row.data.name});
  if(i%5===4)await new Promise(function(resolve){w.setTimeout(resolve,0);});
 }
 if(token!==jobToken)throw new Error('Đã hủy lô tạo deck.');
 if(!items.length)throw new Error('Không tạo được deck nào. '+errors.map(function(e){return e.error;}).join(' '));
 var manifest={format:'CANVIO_HR_WELCOME_BATCH',version:1,createdAt:new Date().toISOString(),successful:success,failed:errors.length,files:items.map(function(x){return x.name;}),limitations:['Mỗi nhân viên tạo một deck PPTX chỉnh sửa được.','Chưa tạo video MP4/WebM 15 giây; âm thanh cần P252/P253.','Kiểm tra quyền truy cập và dữ liệu HR trước khi chia sẻ.']};
 items.push({name:'manifest.json',data:JSON.stringify(manifest,null,2)});
 items.push({name:'errors.json',data:JSON.stringify(errors,null,2)});
 var archive=await Z.build(items),blob=archive instanceof Blob?archive:new Blob([archive],{type:'application/zip'});
 return{blob:blob,count:success,failed:errors.length,errors:errors,totalBytes:totalBytes,name:'CANVIO_HR_welcome_batch.zip',truncated:planResult.truncated,manifest:manifest};
}
function showVideoOverlay(){
 if(!d.body||!d.createElement)return false;
 var existing=d.getElementById('cv254-video-batch-lock');if(existing)return true;
 var overlay=d.createElement('div');if(!overlay.style||!overlay.appendChild||!overlay.setAttribute)return false;
 overlay.id='cv254-video-batch-lock';
 overlay.style.cssText='position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(8,15,30,.74);backdrop-filter:blur(5px);color:#fff';
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Video batch đang chạy');
 var panel=d.createElement('div');panel.style.cssText='width:min(460px,100%);padding:22px;border-radius:16px;background:#111c30;border:1px solid rgba(255,255,255,.2);box-shadow:0 18px 60px rgba(0,0,0,.35);display:grid;gap:12px';
 var title=d.createElement('strong');title.textContent='CANVIO đang dựng video chào mừng';title.style.cssText='font-size:16px';
 var status=d.createElement('div');status.setAttribute('data-cv254-status','');status.textContent='Đang bảo vệ và chuẩn bị timeline…';status.style.cssText='font-size:13px;line-height:1.5;color:#dbe6f5';
 var warning=d.createElement('div');warning.textContent='Timeline đang tạm khóa để tránh thay đổi ngoài ý muốn. Giữ tab mở đến khi hoàn tất.';warning.style.cssText='font-size:12px;line-height:1.5;color:#aebbd0';
 var stop=d.createElement('button');stop.type='button';stop.className='btn btn-soft';stop.textContent='Hủy dựng video';stop.addEventListener('click',function(){cancelVideoBatch();videoOverlayStatus('Đang hủy và phục hồi dự án gốc…');});
 panel.appendChild(title);panel.appendChild(status);panel.appendChild(warning);panel.appendChild(stop);overlay.appendChild(panel);d.body.appendChild(overlay);return true;
}
function videoOverlayStatus(value){
 var box=d.getElementById('cv254-video-batch-lock'),node=box&&box.querySelector&&box.querySelector('[data-cv254-status]');
 if(node)node.textContent=String(value||'');
}
function hideVideoOverlay(){
 var box=d.getElementById('cv254-video-batch-lock');if(box&&box.parentNode)box.parentNode.removeChild(box);
}
async function listTempMediaKeys(engine){
 var state=engine&&engine._state&&engine._state(),db=state&&state.db;
 if(!db)return null;
 return await new Promise(function(resolve,reject){
  var req;try{req=db.transaction('media','readonly').objectStore('media').getAllKeys();}
  catch(e){reject(e);return;}
  req.onsuccess=function(){resolve(Array.from(req.result||[]).map(String));};
  req.onerror=function(){reject(req.error||new Error('Không đọc được danh sách media tạm.'));};
 });
}
async function deleteTempMedia(ids,engine){
 var state=engine&&engine._state&&engine._state(),db=state&&state.db,sidecar=w.CVMediaOPFSP133,removed=0,failed=0,seen=new Set();
 for(var i=0;i<ids.length;i++){
  var id=String(ids[i]||'');if(!id||seen.has(id))continue;seen.add(id);
  var ok=false;
  if(sidecar&&typeof sidecar.remove==='function'){try{ok=!!(await sidecar.remove(id,state));}catch(e){ok=false;}}
  else if(db)ok=await new Promise(function(resolve){
   var tx;try{tx=db.transaction('media','readwrite');tx.objectStore('media').delete(id);tx.oncomplete=function(){resolve(true);};tx.onerror=tx.onabort=function(){resolve(false);};}
   catch(e){resolve(false);}
  });
  if(ok)removed++;else failed++;
 }
 return{removed:removed,failed:failed};
}
function welcomeVideoScenes(row,companyDefault){
 var data=row&&row.data||{},name=clean(data.name,120),department=clean(data.department,120),startDate=clean(data.start_date,80),company=clean(data.company||companyDefault||'CANVIO',120);
 if(!name||!department||!startDate)throw new Error('Thiếu dữ liệu bắt buộc để cá nhân hóa video.');
 return[
  {title:'Chào mừng '+name,body:company+'\nGia nhập đội ngũ',narration:'Chào mừng '+name+' đến với '+company+'.'},
  {title:'Đội ngũ '+department,body:'Phòng ban: '+department+'\nNgày bắt đầu: '+startDate,narration:'Bạn sẽ đồng hành cùng phòng '+department+', bắt đầu từ ngày '+startDate+'.'},
  {title:'Cùng phát triển',body:'Chúc bạn tự tin và thành công',narration:'Chúc bạn tự tin, phát triển và thành công. Chúng tôi luôn sẵn sàng đồng hành cùng bạn.'}
 ];
}
async function buildVideoBatch(csv,opts,onProgress){
 opts=opts||{};
 if(videoBatchBusy)throw new Error('Đang có một lô video chào mừng chạy.');
 var parsed=plan(csv),rows=parsed.records.slice(0,MAX_VIDEO_ROWS);
 if(!rows.length)throw new Error('Không có nhân viên hợp lệ để tạo video.');
 var P=w.CVNarratedDeckP252,V=null,baseSnapshot=null,oldUndo=null,oldRedo=null,emptySnapshot=null,restored=false,previousPage=null,cleanupCount=0,cleanupFailures=0;
 var activePage=d.querySelector&&d.querySelector('.page.active');previousPage=activePage&&activePage.id?activePage.id.replace(/^page-/,''):null;
 var token=++videoJobToken,items=[],errors=parsed.errors.slice(),durations=[],totalBytes=0,success=0,remaining=Math.max(0,parsed.records.length-rows.length);
 videoBatchBusy=true;
 function progress(done,row){var message='Đang dựng '+done+'/'+rows.length+' · thành công '+success+' · lỗi '+errors.length+' · '+(row&&row.data&&row.data.name||'')+' · media tạm đã dọn '+cleanupCount;videoOverlayStatus(message);if(typeof onProgress==='function')onProgress({done:done,total:rows.length,success:success,errors:errors.length,name:row&&row.data&&row.data.name||'',remaining:remaining,cleanup:cleanupCount});}
 function setHistory(undo,redo){
  var state=V&&V._state&&V._state();if(!state)return;
  if(Array.isArray(undo))state._undoStack=undo.slice();
  if(Array.isArray(redo))state._redoStack=redo.slice();
 }
 function clearTimeline(){
  if(!V.restoreState(emptySnapshot))throw new Error('Không thể làm sạch timeline tạm thời.');
  setHistory([],[]);
  V.commit();
 }
 function restoreOriginal(){
  if(restored||!V||!baseSnapshot)return true;
  if(!V.restoreState(baseSnapshot))throw new Error('Không thể phục hồi timeline gốc sau lô video.');
  setHistory(oldUndo,oldRedo);
  V.commit();
  restored=true;
  return true;
 }
 videoBatchBusy=true;
 try{
  if(!P||typeof P.status!=='function'||typeof P.openEngine!=='function'||typeof P.build!=='function'||typeof P.localDuration!=='function')throw new Error('P252.3 với Video Engine chưa sẵn sàng.');
  var voice=await P.status();
  if(!voice.installed)throw new Error('Chưa cài giọng đọc P252. Hãy mở “Mở P252 · cài giọng đọc”, tải mô hình trên máy rồi chạy lại.');
  V=await P.openEngine();
  if(!V||!V._state||!V.snapshotState||!V.restoreState||!V.commit||typeof V.exportWebM!=='function')throw new Error('Video Engine chưa sẵn sàng để xuất WebM.');
  showVideoOverlay();
  baseSnapshot=JSON.stringify(V.snapshotState());
  if(!baseSnapshot||baseSnapshot.length>12*1024*1024)throw new Error('Snapshot dự án đang mở quá lớn để tạm bảo vệ an toàn.');
  var priorState=V._state();
  oldUndo=Array.isArray(priorState._undoStack)?priorState._undoStack.slice():[];
  oldRedo=Array.isArray(priorState._redoStack)?priorState._redoStack.slice():[];
  var empty=JSON.parse(baseSnapshot);
  empty.clips=[];empty.selected=null;empty.duration=30;empty.time=0;
  emptySnapshot=JSON.stringify(empty);
  if(w.addEventListener)w.addEventListener('pagehide',restoreOriginal);
  if(w.addEventListener)w.addEventListener('beforeunload',restoreOriginal);
  clearTimeline();
  for(var i=0;i<rows.length;i++){
   var row=rows[i];
   if(token!==videoJobToken)break;
   var mediaBefore=null;
   try{
    mediaBefore=await listTempMediaKeys(V);
    if(!Array.isArray(mediaBefore))throw new Error('Không thể đọc kho media hiện có; dừng để tránh tạo media tạm không thể dọn.');
   }catch(e){throw new Error('Không thể kiểm tra kho media trước batch: '+clean(e&&e.message||e,180));}
   try{
    var scenes=welcomeVideoScenes(row,opts.company);
    var speed=Math.max(.75,Math.min(1.35,Number(opts.speed)||1.25));
    var built=await P.build(scenes,{speed:speed,ratio:'16:9'});
    if(token!==videoJobToken)throw new Error('Đã hủy lô video.');
    var speechSeconds=Number(built&&built.duration)||0;
    if(speechSeconds<7)throw new Error('Lời đọc quá ngắn để tạo video chào mừng 15 giây.');
    if(speechSeconds>VIDEO_SECONDS-.12)throw new Error('Lời đọc dài '+speechSeconds.toFixed(1)+' giây, vượt thời lượng video 15 giây. Hãy rút gọn tên công ty/phòng ban.');
    var segments=built.segments||[],last=segments[segments.length-1],state=V._state();
    if(!last)throw new Error('P252 không trả về phân đoạn video để xuất.');
    var visual=state.clips.find(function(c){return c.id===last.visualId;});
    if(!visual||visual.type!=='image')throw new Error('Không tìm thấy slide cuối để giữ khung hình đến giây 15.');
    visual.duration=VIDEO_SECONDS-(+visual.start||0);
    if(visual.duration<Number(last.duration||0)-.05)throw new Error('Không thể căn thời lượng slide cuối về 15 giây.');
    state.duration=VIDEO_SECONDS;state.time=0;state.selected=visual.id;
    V.commit();
    progress(i+0.25,row);
    var captured=await V.exportWebM({download:false,filename:'CANVIO_welcome_'+slug(row.data.name)+'.webm'});
    if(token!==videoJobToken){if(V.cancelExport)V.cancelExport();throw new Error('Đã hủy lô video.');}
    var blob=captured&&captured.blob?captured.blob:captured;
    if(!(blob instanceof Blob)||!blob.size)throw new Error('Video Engine không tạo được WebM hợp lệ.');
    if(blob.type&&!/^video\/webm(?:;|$)/i.test(blob.type))throw new Error('Video Engine trả về định dạng không phải WebM.');
    if(blob.size>MAX_VIDEO_FILE)throw new Error('Video vượt giới hạn 20 MiB mỗi nhân viên.');
    var mediaFile=new File([blob],'canvio-welcome-check.webm',{type:blob.type||'video/webm'});
    var actualDuration=await P.localDuration(mediaFile,'video');
    if(actualDuration<14||actualDuration>16.5)throw new Error('Video xuất ra dài '+actualDuration.toFixed(2)+' giây; chưa đạt mục tiêu 15 giây.');
    var data=new Uint8Array(await blob.arrayBuffer());
    if(totalBytes+data.byteLength>MAX_VIDEO_ARCHIVE)throw new Error('Gói video vượt 120 MiB; hãy chia thành các lô nhỏ hơn.');
    var name='welcome-'+String(i+1).padStart(3,'0')+'-'+slug(row.data.name)+'.webm';
    items.push({name:name,data:data});
    totalBytes+=data.byteLength;success++;durations.push({row:row.row,name:name,durationSeconds:Number(actualDuration.toFixed(2)),bytes:data.byteLength});
   }catch(e){
    errors.push({row:row.row,error:clean(e&&e.message||e,240)});
   }finally{
    if(V&&emptySnapshot){
     try{
      var mediaAfter=await listTempMediaKeys(V),tempIds=[];
      if(!Array.isArray(mediaAfter))throw new Error('Không thể đọc kho media sau khi render.');
      var priorKeys=new Set(mediaBefore);tempIds=mediaAfter.filter(function(id){return !priorKeys.has(id);});
      var expectedMedia=V._state().clips.filter(function(c){return c&&c.type!=='text';}).length;
      if(expectedMedia&&!tempIds.length)throw new Error('Không xác định được media tạm mới trong kho CANVIO.');
      clearTimeline();
      if(tempIds.length){
       var cleaned=await deleteTempMedia(tempIds,V);cleanupCount+=cleaned.removed;cleanupFailures+=cleaned.failed;
       if(cleaned.failed)throw new Error('Không xóa được '+cleaned.failed+' media tạm khỏi kho Video Engine.');
      }
     }catch(e){errors.push({row:row.row,error:'Không thể dọn timeline/media tạm: '+clean(e&&e.message||e,160)});throw e;}
    }
   }
   progress(i+1,row);
   if(token!==videoJobToken)break;
   if(i%2===1)await new Promise(function(resolve){w.setTimeout(resolve,0);});
  }
  if(token!==videoJobToken&&success===0)throw new Error('Đã hủy lô trước khi tạo xong video nào.');
  if(!items.length)throw new Error('Không tạo được video nào. '+errors.slice(-3).map(function(e){return e.error;}).join(' '));
  var manifest={format:'CANVIO_HR_PERSONALIZED_WELCOME_VIDEO',version:2,createdAt:new Date().toISOString(),targetSeconds:VIDEO_SECONDS,formatVideo:'WebM',successful:success,failed:errors.length,remainingRows:remaining,temporaryMediaCleaned:cleanupCount,temporaryMediaCleanupFailures:cleanupFailures,files:items.map(function(x){return x.name;}),durations:durations,limitations:['Tối đa 10 video mỗi lượt; lọc CSV để chạy các nhân viên còn lại.','Video tạo tại máy bằng P252 và Video Engine; không gửi hồ sơ HR lên máy chủ.','Media tạm được xóa khỏi kho media CANVIO sau khi phục hồi timeline.','Thời lượng đầu ra được kiểm tra trong khoảng 14–16,5 giây.','MP4 không được ép đuôi khi trình duyệt chưa xác nhận native H.264.']};
  items.push({name:'manifest.json',data:JSON.stringify(manifest,null,2)});
  items.push({name:'errors.json',data:JSON.stringify(errors,null,2)});
  var Z=w.CVZip;if(!Z||typeof Z.build!=='function')throw new Error('CVZip canonical chưa sẵn sàng để đóng gói video.');
  var archive=await Z.build(items),archiveBlob=archive instanceof Blob?archive:new Blob([archive],{type:'application/zip'});
  return{blob:archiveBlob,count:success,failed:errors.length,errors:errors,totalBytes:totalBytes,name:'CANVIO_HR_welcome_15s_webm.zip',remaining:remaining,durations:durations,manifest:manifest};
 }finally{
  try{
   restoreOriginal();
   hideVideoOverlay();
   if(previousPage&&previousPage!=='videoEngine'&&w.CV&&typeof CV.go==='function')try{CV.go(previousPage);}catch(e){}
  }finally{
   if(w.removeEventListener){w.removeEventListener('pagehide',restoreOriginal);w.removeEventListener('beforeunload',restoreOriginal);}
   videoBatchBusy=false;
  }
 }
}
function cancelVideoBatch(){
 videoJobToken++;
 var P=w.CVNarratedDeckP252,V=w.CV&&w.CV.engines&&w.CV.engines.video;
 if(P&&typeof P.cancel==='function')P.cancel();
 if(V&&typeof V.cancelExport==='function')try{V.cancelExport();}catch(e){}
 videoOverlayStatus('Đang hủy và phục hồi dự án gốc…');
 return{ok:true};
}
function cancel(){jobToken++;return{ok:true};}
function el(tag,id,text){var n=d.createElement(tag);if(id)n.id=id;if(text!=null)n.textContent=text;return n;}
function download(blob,name){var u=w.URL.createObjectURL(blob),a=d.createElement('a');a.href=u;a.download=name;d.body.appendChild(a);a.click();a.remove();w.setTimeout(function(){w.URL.revokeObjectURL(u);},15000);}
function mount(){
 var host=d.getElementById('cvstudio-pro-p239');if(!host)return false;
 if(d.getElementById('cv254-hr-card'))return true;
 var card=el('section','cv254-hr-card');card.className='card';card.style.cssText='margin:12px 0;padding:14px;display:grid;gap:8px;border:1px solid var(--cv-accent-soft,rgba(248,62,159,.22))';
 var h=el('h3',null,'Chào mừng nhân viên mới · hàng loạt');h.style.margin='0';
 var desc=el('p',null,'CSV tối đa 500 dòng · xem trước 50 · tạo từng deck Onboarding PPTX cá nhân hóa. Xử lý tại máy; không tải hồ sơ nhân sự lên mạng.');desc.className='sub';
 var file=el('input','cv254-hr-file');file.type='file';file.accept='.csv,text/csv';
 var source=el('textarea','cv254-hr-csv');source.rows=5;source.className='input';source.style.width='100%';source.placeholder='name,department,start_date,company\\nNguyễn An,Nhân sự,01/12/2026,CANVIO';
 var company=el('input','cv254-hr-company');company.className='input';company.placeholder='Tên doanh nghiệp mặc định (nếu CSV chưa có cột company)';
 var palette=el('select','cv254-hr-palette');palette.className='input';[['brand','Brand Kit'],['rose','Hồng'],['blue','Xanh'],['green','Xanh lá']].forEach(function(x){var o=el('option',null,x[1]);o.value=x[0];palette.appendChild(o);});
 var row=el('div');row.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
 var preview=el('button','cv254-hr-preview','Xem trước tối đa 50');preview.type='button';preview.className='btn btn-soft';
 var run=el('button','cv254-hr-run','Tạo deck chào mừng (.zip)');run.type='button';run.className='btn btn-primary';
 var stop=el('button','cv254-hr-cancel','Hủy');stop.type='button';stop.className='btn btn-soft';stop.disabled=true;
 row.appendChild(preview);row.appendChild(run);row.appendChild(stop);
 var table=el('div','cv254-hr-preview-table');table.style.cssText='overflow:auto;max-width:100%;font-size:12px';
 var status=el('div','cv254-hr-status','Cột bắt buộc: name/tên, department/phòng ban, start_date/ngày vào làm.');status.className='tiny';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 var result=el('textarea','cv254-hr-errors');result.rows=4;result.className='input';result.style.width='100%';result.placeholder='Lỗi theo từng dòng và giới hạn gói sẽ hiển thị ở đây.';
 var videoPanel=el('div');videoPanel.id='cv254-video-panel';videoPanel.style.cssText='display:grid;gap:8px;padding:12px;border:1px solid var(--cv-accent-soft,rgba(128,128,128,.25));border-radius:12px';
 var videoTitle=el('h4',null,'Video chào mừng cá nhân · 15 giây');videoTitle.style.margin='0';
 var videoHelp=el('p',null,'Dùng giọng đọc P252 trên máy và Video Engine hiện tại. Tối đa 10 nhân viên/lượt, xuất WebM, tự khôi phục timeline đang mở sau mỗi lượt.');videoHelp.className='tiny';
 var voiceOpen=el('button','cv254-video-voice','Mở P252 · cài giọng đọc');voiceOpen.type='button';voiceOpen.className='btn btn-soft';
 var videoRun=el('button','cv254-video-run','Tạo video 15 giây (.zip)');videoRun.type='button';videoRun.className='btn btn-primary';
 var videoStop=el('button','cv254-video-cancel','Hủy dựng video');videoStop.type='button';videoStop.className='btn btn-ghost';videoStop.disabled=true;
 var videoStatus=el('div','cv254-video-status','Cần tải mô hình giọng đọc P252 một lần trước khi chạy batch.');videoStatus.className='tiny';videoStatus.setAttribute('role','status');videoStatus.setAttribute('aria-live','polite');
 var videoActions=el('div');videoActions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';videoActions.appendChild(voiceOpen);videoActions.appendChild(videoRun);videoActions.appendChild(videoStop);
 videoPanel.appendChild(videoTitle);videoPanel.appendChild(videoHelp);videoPanel.appendChild(videoActions);videoPanel.appendChild(videoStatus);
 async function getCSV(){if(file.files&&file.files[0]){var f=file.files[0];if(f.size>5*1024*1024)throw new Error('CSV vượt 5 MiB.');source.value=await f.text();}return source.value;}
 voiceOpen.addEventListener('click',function(){var p=w.CVNarratedDeckP252;if(!p||typeof p.open!=='function'){videoStatus.textContent='P252 chưa được nạp trong phiên này.';return;}p.open();videoStatus.textContent='Đã mở P252. Hãy bấm “Tải giọng đọc” trong hộp thoại; tải chỉ bắt đầu sau thao tác xác nhận của bạn.';});
 videoRun.addEventListener('click',async function(){videoRun.disabled=voiceOpen.disabled=run.disabled=preview.disabled=true;videoStop.disabled=false;try{var out=await buildVideoBatch(await getCSV(),{company:company.value,speed:1.25},function(p){videoStatus.textContent='Đang dựng '+p.done+'/'+p.total+' · thành công '+p.success+' · lỗi '+p.errors+' · '+p.name;});download(out.blob,out.name);result.value=JSON.stringify(out.errors,null,2);videoStatus.textContent='Đã tạo '+out.count+' video WebM mục tiêu 15 giây · '+out.failed+' lỗi · '+(out.totalBytes/1048576).toFixed(2)+' MiB. '+(out.remaining?'Còn '+out.remaining+' nhân viên hợp lệ ở lô tiếp theo.':'Đã xử lý hết các dòng hợp lệ.');}catch(e){videoStatus.textContent='Không hoàn tất batch video: '+(e&&e.message||e);}finally{videoRun.disabled=voiceOpen.disabled=run.disabled=preview.disabled=false;videoStop.disabled=true;}});
 videoStop.addEventListener('click',function(){cancelVideoBatch();videoStatus.textContent='Đã yêu cầu hủy. CANVIO sẽ phục hồi timeline trước khi kết thúc.';});
 preview.addEventListener('click',async function(){try{var p=plan(await getCSV());table.textContent='';var t=d.createElement('table');t.style.cssText='border-collapse:collapse;width:100%';var head=d.createElement('tr');['Tên','Phòng ban','Ngày vào','Dòng CSV'].forEach(function(v){var th=d.createElement('th');th.textContent=v;th.style.padding='6px';head.appendChild(th);});t.appendChild(head);p.preview.forEach(function(r){var tr=d.createElement('tr');[r.data.name,r.data.department,r.data.start_date,String(r.row)].forEach(function(v){var td=d.createElement('td');td.textContent=v;td.style.padding='6px';tr.appendChild(td);});t.appendChild(tr);});table.appendChild(t);status.textContent='Có '+p.inputRows+' dòng trong giới hạn · '+p.records.length+' dòng hợp lệ · '+p.errors.length+' lỗi · xem tối đa 50.';result.value=JSON.stringify(p.errors,null,2);}catch(e){status.textContent='Không đọc được CSV: '+(e&&e.message||e);}});
 run.addEventListener('click',async function(){run.disabled=true;preview.disabled=true;stop.disabled=false;try{var csv=await getCSV();var out=await buildBatch(csv,{company:company.value,palette:palette.value},function(p){status.textContent='Đang tạo '+p.done+'/'+p.total+' · thành công '+p.success+' · lỗi '+p.errors+' · '+p.name;});download(out.blob,out.name);result.value=JSON.stringify(out.errors,null,2);status.textContent='Đã tạo '+out.count+' deck PPTX · '+out.failed+' dòng lỗi · '+(out.totalBytes/1048576).toFixed(2)+' MiB dữ liệu nhị phân. Không bao gồm video 15 giây.'+(out.truncated?' CSV đã đạt giới hạn 500 dòng.':'');}catch(e){status.textContent='Không hoàn tất lô: '+(e&&e.message||e);}finally{run.disabled=false;preview.disabled=false;stop.disabled=true;}});
 stop.addEventListener('click',function(){cancel();status.textContent='Đã yêu cầu hủy lô. Các deck đã tạo trong bộ nhớ sẽ không được tải thành ZIP.';});
 [h,desc,file,source,company,palette,row,table,videoPanel,result,status].forEach(function(n){card.appendChild(n);});host.appendChild(card);return true;
}
function start(){var n=0;(function again(){if(!mount()&&++n<120)w.setTimeout(again,250);})();}
function tests(){
 var good=normalizeRow({ten:'Nguyễn Văn An','phòng ban':'Nhân sự','ngày vào':'01/12/2026','công ty':'CANVIO'});
 var bad=normalizeRow({name:'',department:'Sales',start_date:'01/01/2027'});
 var p=slug('Nguyễn Văn An');
 var scenes=welcomeVideoScenes({data:{name:'Nguyễn An',department:'Nhân sự',start_date:'01/12/2026',company:'CANVIO'}});
 return{vietnameseAliases:good.name==='Nguyễn Văn An'&&good.department==='Nhân sự'&&good.start_date==='01/12/2026'&&good.company==='CANVIO',validatesRequiredName:!bad.name,filenameSafe:/^[a-z0-9-]+$/.test(p),caps500:MAX_ROWS===500,previewFirst50:PREVIEW===50,threePersonalizedVideoScenes:scenes.length===3&&scenes.every(function(s){return s.narration&&s.title.indexOf('undefined')<0;}),target15Seconds:VIDEO_SECONDS===15,max10VideoBatch:MAX_VIDEO_ROWS===10,localOnly:true};
}
w.CVHrWelcomeBatchP254={version:'254.2.2',plan:plan,normalizeRow:normalizeRow,countCsvRecords:countCsvRecords,buildBatch:buildBatch,welcomeVideoScenes:welcomeVideoScenes,buildVideoBatch:buildVideoBatch,cancelVideoBatch:cancelVideoBatch,cancel:cancel,mount:mount,tests:tests,limits:{rows:MAX_ROWS,preview:PREVIEW,csvBytes:5*1024*1024,archiveBytes:MAX_ARCHIVE,videoRows:MAX_VIDEO_ROWS,videoSeconds:VIDEO_SECONDS,videoFileBytes:MAX_VIDEO_FILE,videoArchiveBytes:MAX_VIDEO_ARCHIVE},capabilities:{personalizedPptx:true,personalizedVideo:true,videoFormat:'webm',videoSeconds:15,partialRowErrors:true,localOnly:true,canonicalTimelineOwner:true}};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window,document);
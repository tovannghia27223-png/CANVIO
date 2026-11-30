/* P252 · Deck → bài giảng có giọng đọc tiếng Việt chạy trên máy.
 * Nothing is fetched until the user opens this dialog; the voice model is downloaded only after the user
 * presses the download button, verified by SHA-256 and kept in Cache Storage (delete button provided).
 * Clips go into the canonical Video Engine timeline; one Video Engine undo step removes them all. */
(function(w,d){
'use strict';
if(w.CVNarratedDeckP252)return;
var CACHE='canvio-p252-voice-v1',KEY_PATH='__p252-voice__/';
var MAX_SCENES=20,MAX_TITLE=140,MAX_NARRATION=900,MAX_CHUNK=90,LEAD=0.25,GAP=0.2,TAIL=0.45;
var manifestPromise=null,voiceWorker=null,voiceReady=null,pending={},seq=0,busy=false,downloadAbort=null;

function clean(v,n){return String(v==null?'':v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,'').trim().slice(0,n||500);}
function asset(path){return new URL('assets/'+path,d.baseURI||w.location.href).href;}
function mb(bytes){return Math.round(bytes/1048576);}

/* ---------- text ---------- */
/* Only the spoken text is normalised; subtitles keep what the user wrote. */
function normalize(text){
 var t=clean(text,MAX_NARRATION*2).normalize('NFC');
 t=t.replace(/https?:\/\/\S+/gi,' đường dẫn ');
 t=t.replace(/\b(ngày\s+)?(\d{1,2})[\/.-](\d{1,2})[\/.-]((?:19|20)\d{2})\b/gi,function(all,p,a,b,y){return(+a>=1&&+a<=31&&+b>=1&&+b<=12)?'ngày '+(+a)+' tháng '+(+b)+' năm '+y:all;});
 t=t.replace(/\bngày\s+(\d{1,2})\/(\d{1,2})(?![\/\d])/gi,function(all,a,b){return(+a<=31&&+b<=12)?'ngày '+(+a)+' tháng '+(+b):all;});
 t=t.replace(/\b([01]?\d|2[0-3])[:h]([0-5]\d)(?!\d)/g,function(all,h,m){return(+h)+' giờ'+(+m?' '+(+m)+' phút':'');});
 t=t.replace(/\d{1,3}(?:\.\d{3})+(?!\d)/g,function(n){return n.replace(/\./g,'');});
 t=t.replace(/(\d),(\d)/g,'$1 phẩy $2');
 t=t.replace(/(\d)\s*(?:VNĐ|VND|đ)(?![A-Za-zÀ-ỹ])/g,'$1 đồng').replace(/\bVN[ĐD](?![A-Za-zÀ-ỹ])/g,'đồng');
 t=t.replace(/(\d)\s*[-–]\s*(\d)/g,'$1 đến $2').replace(/(\d)\s*%/g,'$1 phần trăm').replace(/&/g,' và ');
 t=t.replace(/^\s*[•·▪*-]\s+/gm,'').replace(/[“”"()\[\]{}<>#*_]/g,' ');
 return t.replace(/\s+/g,' ').trim();
}
/* Split narration into subtitle-sized chunks without cutting words; every chunk gets its own audio so cue timing is exact. */
function chunks(text){
 var out=[];
 clean(text,MAX_NARRATION).split(/\n+/).forEach(function(line){
  line=line.replace(/^\s*[•·▪*-]\s+/,'').replace(/\s+/g,' ').trim();if(!line)return;
  (line.match(/[^.!?…;]+(?:[.!?…;]+(?=\s|$)|[.!?…;]+(?!\s)[^.!?…;]*)?|[.!?…;]+/g)||[line]).forEach(function(sentence){
   var rest=sentence.trim();
   while(rest.length>MAX_CHUNK){
    var head=rest.slice(0,MAX_CHUNK+1),cut=head.lastIndexOf(', ');
    if(cut<MAX_CHUNK*0.45)cut=head.lastIndexOf(' ');else cut+=1;
    if(cut<=0)cut=MAX_CHUNK;
    out.push(rest.slice(0,cut).trim());rest=rest.slice(cut).trim();
   }
   if(/[\p{L}\p{N}]/u.test(rest))out.push(rest);
  });
 });
 return out;
}
function validate(scenes){
 if(!Array.isArray(scenes)||!scenes.length)throw new Error('Chưa có cảnh nào để đọc.');
 if(scenes.length>MAX_SCENES)throw new Error('Tối đa '+MAX_SCENES+' cảnh mỗi lượt (máy 7 GB RAM).');
 return scenes.map(function(s,i){
  var title=clean(s&&s.title,MAX_TITLE),body=clean(s&&s.body,700),narration=String(s&&s.narration||'').trim();
  if(narration.length>MAX_NARRATION)throw new Error('Lời đọc cảnh '+(i+1)+' dài quá '+MAX_NARRATION+' ký tự. Hãy tách thành hai cảnh.');
  narration=clean(narration,MAX_NARRATION);
  if(!chunks(narration).length)throw new Error('Cảnh '+(i+1)+' chưa có lời đọc.');
  return{title:title||('Cảnh '+(i+1)),body:body,narration:narration};
 });
}
function fromDeck(){
 var P=w.CVBriefPackP239,pack=P&&P.read&&P.read(),slides=pack&&pack.documents&&pack.documents.slides&&pack.documents.slides.slides;
 if(!Array.isArray(slides)||!slides.length)return[];
 return slides.slice(0,MAX_SCENES).map(function(s){
  var title=clean(s.title,MAX_TITLE),body=clean(Array.isArray(s.bullets)&&!s.body?s.bullets.join('\n'):s.body,700),notes=clean(s.notes||s.speakerNotes,MAX_NARRATION);
  /* Template reminders addressed to the editor are not a script. */
  if(/kiểm tra (thông tin|nội dung)|trước khi (chia sẻ|phát hành|sử dụng)/i.test(notes))notes='';
  return{title:title,body:body,narration:notes||clean([title,body].filter(Boolean).join('. ').replace(/([.!?…])\./g,'$1'),MAX_NARRATION)};
 });
}
function fromTopic(topic,opts){
 var T=w.CVTopicVideoP253;if(!T||!T.build)throw new Error('Bộ kịch bản chủ đề P253 chưa sẵn sàng.');
 opts=opts||{};
 return T.build(topic,opts).scenes.map(function(s){return{title:s.title,body:s.caption,narration:s.voiceover};});
}
/* ---------- voice model: manifest, download, cache ---------- */
function manifest(){
 if(!manifestPromise)manifestPromise=w.fetch(asset('tts/P252-TTS-MANIFEST.json'),{cache:'no-cache'}).then(function(r){
  if(!r.ok)throw new Error('Không đọc được thông tin giọng đọc (HTTP '+r.status+').');return r.json();
 }).then(function(m){
  var x=m&&m.model;if(!x||m.format!=='CANVIO_P252_TTS_MANIFEST'||!/^https:\/\/huggingface\.co\//.test(x.url)||!/^[a-f0-9]{64}$/.test(x.sha256)||!(x.bytes>0))throw new Error('Thông tin giọng đọc không hợp lệ.');
  return m;
 }).catch(function(e){manifestPromise=null;if(w.location.protocol==='file:')throw new Error('Giọng đọc chỉ chạy khi mở CANVIO qua địa chỉ web (https), không chạy từ tệp trên máy.');throw e;});
 return manifestPromise;
}
function cacheKey(m){return asset(KEY_PATH+m.model.sha256);}
function openCache(){if(!w.caches||!w.crypto||!w.crypto.subtle)throw new Error('Trình duyệt này không lưu được giọng đọc. Hãy mở CANVIO bằng Chrome qua địa chỉ https.');return w.caches.open(CACHE);}
async function status(){
 var m=await manifest(),cache=await openCache(),hit=await cache.match(cacheKey(m));
 return{installed:!!hit,bytes:m.model.bytes,voice:m.model.id,license:m.model.license,ramGB:w.navigator.deviceMemory||null,supported:!!(w.Worker&&w.WebAssembly&&w.indexedDB)};
}
async function sha256(buffer){return Array.from(new Uint8Array(await w.crypto.subtle.digest('SHA-256',buffer))).map(function(x){return x.toString(16).padStart(2,'0');}).join('');}
async function download(onProgress){
 if(downloadAbort)throw new Error('Đang tải giọng đọc.');
 var ctl=downloadAbort=new AbortController();
 try{
  var m=await manifest(),cache=await openCache();
  if(w.navigator.storage&&w.navigator.storage.estimate){var est=await w.navigator.storage.estimate();if(est.quota&&est.quota-(est.usage||0)<m.model.bytes*1.5)throw new Error('Trình duyệt không còn đủ chỗ để lưu giọng đọc (cần khoảng '+mb(m.model.bytes*1.5)+' MB).');}
  var response=await w.fetch(m.model.url,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok||!response.body)throw new Error('Tải giọng đọc thất bại (HTTP '+response.status+').');
  var reader=response.body.getReader(),data=new Uint8Array(m.model.bytes),got=0;
  for(;;){
   var step=await reader.read();if(step.done)break;
   if(got+step.value.length>data.length){await reader.cancel();throw new Error('Tệp tải về lớn hơn dự kiến nên đã bị loại.');}
   data.set(step.value,got);got+=step.value.length;if(onProgress)onProgress(got,data.length);
  }
  if(got!==data.length)throw new Error('Tải chưa đủ tệp ('+mb(got)+'/'+mb(data.length)+' MB). Hãy thử lại.');
  if(await sha256(data.buffer)!==m.model.sha256)throw new Error('Tệp giọng đọc không khớp mã kiểm tra nên đã bị loại.');
  if(ctl.signal.aborted)throw new DOMException('Đã huỷ','AbortError');
  await cache.put(cacheKey(m),new Response(data,{headers:{'Content-Type':'application/octet-stream','Content-Length':String(data.length)}}));
  return{ok:true,bytes:got};
 }catch(e){if(e&&e.name==='AbortError')throw new Error('Đã huỷ tải giọng đọc.');throw e;}
 finally{downloadAbort=null;}
}
function cancelDownload(){if(downloadAbort)downloadAbort.abort();}
function unload(reason){
 if(voiceWorker){voiceWorker.terminate();voiceWorker=null;}
 voiceReady=null;var p=pending;pending={};Object.keys(p).forEach(function(k){p[k].reject(new Error(reason||'Đã dừng giọng đọc.'));});
}
async function remove(){unload();if(w.caches)await w.caches.delete(CACHE);return{ok:true};}

/* ---------- synthesis ---------- */
function call(message,transfer,onProgress){
 return new Promise(function(resolve,reject){var id=++seq;pending[id]={resolve:resolve,reject:reject,progress:onProgress};message.id=id;voiceWorker.postMessage(message,transfer||[]);});
}
function ensureVoice(){
 if(voiceReady)return voiceReady;
 voiceReady=(async function(){
  var m=await manifest(),cache=await openCache(),hit=await cache.match(cacheKey(m));
  if(!hit)throw new Error('Chưa có giọng đọc trên máy. Hãy bấm “Tải giọng đọc” trước.');
  var model=await hit.arrayBuffer();
  if(model.byteLength!==m.model.bytes){await cache.delete(cacheKey(m));throw new Error('Giọng đọc đã lưu bị thiếu dữ liệu. Hãy tải lại.');}
  voiceWorker=new w.Worker(asset('canvio-vi-tts-worker.js'));
  voiceWorker.onmessage=function(e){var x=e.data||{};if(x.type==='progress'){Object.keys(pending).forEach(function(k){if(pending[k].progress)pending[k].progress(x.done,x.total);});return;}var job=pending[x.id];if(!job)return;delete pending[x.id];if(x.type==='error')job.reject(new Error(x.error));else job.resolve(x);};
  voiceWorker.onerror=function(e){unload('Bộ máy giọng đọc gặp lỗi: '+(e.message||'không khởi động được'));};
  await call({action:'init',model:model},[model]);
 })().catch(function(e){unload();throw e;});
 return voiceReady;
}
function wav(parts,rate){
 var length=parts.reduce(function(n,p){return n+p.length;},0),buffer=new ArrayBuffer(44+length*2),v=new DataView(buffer),o=44;
 function text(at,s){for(var i=0;i<s.length;i++)v.setUint8(at+i,s.charCodeAt(i));}
 text(0,'RIFF');v.setUint32(4,36+length*2,true);text(8,'WAVE');text(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);text(36,'data');v.setUint32(40,length*2,true);
 parts.forEach(function(p){for(var i=0;i<p.length;i++,o+=2){var s=Math.max(-1,Math.min(1,p[i]));v.setInt16(o,s<0?s*32768:s*32767,true);}});
 return new Blob([buffer],{type:'audio/wav'});
}
/* One scene → one WAV plus the exact start/duration of each subtitle chunk inside it. */
async function synthesizeScene(narration,speed,onProgress){
 await ensureVoice();
 var texts=chunks(narration),spoken=texts.map(function(t){return normalize(t)||t;});
 var r=await call({action:'speak',sentences:spoken,speed:Math.max(0.75,Math.min(1.35,Number(speed)||1))},[],onProgress);
 var rate=r.sampleRate,silence=function(sec){return new Float32Array(Math.round(sec*rate));},parts=[silence(LEAD)],at=parts[0].length,cues=[];
 r.chunks.forEach(function(samples,i){
  cues.push({text:texts[i],start:at/rate,duration:samples.length/rate});parts.push(samples);at+=samples.length;
  var pause=silence(i===r.chunks.length-1?TAIL:GAP);parts.push(pause);at+=pause.length;
 });
 return{blob:wav(parts,rate),duration:at/rate,cues:cues,sampleRate:rate};
}

/* ---------- slide image ---------- */
function colour(id,fallback){var e=d.getElementById(id),v=e&&e.value;return /^#[0-9a-f]{6}$/i.test(v||'')?v:fallback;}
function wrap(ctx,text,width){
 var lines=[];String(text||'').split('\n').forEach(function(raw){var line='';raw.split(/\s+/).filter(Boolean).forEach(function(word){var test=line?line+' '+word:word;if(line&&ctx.measureText(test).width>width){lines.push(line);line=word;}else line=test;});if(line)lines.push(line);});return lines;
}
function slideImage(scene,index,total,ratio){
 var portrait=ratio==='9:16',W=portrait?720:1280,H=portrait?1280:720,m=portrait?56:96,c=d.createElement('canvas');
 c.width=W;c.height=H;var x=c.getContext('2d');
 var primary=colour('bPrimary','#4f46e5'),secondary=colour('bSecondary','#0ea5e9'),font='"Be Vietnam Pro",Inter,"Segoe UI",system-ui,sans-serif';
 var bg=x.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#0b1020');bg.addColorStop(1,'#151b34');x.fillStyle=bg;x.fillRect(0,0,W,H);
 [[W*.88,H*.08,portrait?250:430,primary],[W*.99,H*.62,portrait?220:300,secondary]].forEach(function(o){var g=x.createRadialGradient(o[0],o[1],0,o[0],o[1],o[2]);g.addColorStop(0,o[3]+'66');g.addColorStop(1,o[3]+'00');x.fillStyle=g;x.fillRect(0,0,W,H);});
 var bar=x.createLinearGradient(m,0,m+(portrait?150:180),0);bar.addColorStop(0,primary);bar.addColorStop(1,secondary);x.fillStyle=bar;x.fillRect(m,portrait?82:92,portrait?150:180,8);
 x.textBaseline='top';x.fillStyle='#93a0c4';x.font='600 '+(portrait?20:24)+'px '+font;x.fillText(String(index+1).padStart(2,'0')+' / '+String(total).padStart(2,'0'),m,portrait?112:128);
 var size=portrait?48:60,title,maxWidth=W-2*m;
 do{x.font='800 '+size+'px '+font;title=wrap(x,scene.title,maxWidth);size-=portrait?3:4;}while(title.length>(portrait?3:2)&&size>=(portrait?30:36));
 var y=portrait?180:182,th=(size+4)*(portrait?1.18:1.22);x.fillStyle='#ffffff';title.slice(0,4).forEach(function(l){x.fillText(l,m,y);y+=th;});
 y+=portrait?24:22;
 /* Keep the lower band free for timed subtitles in the Video Engine. */
 var limit=H-(portrait?250:190),bodySize=portrait?28:32,body;
 do{x.font='400 '+bodySize+'px '+font;body=wrap(x,scene.body,maxWidth);bodySize-=2;}while(body.length*(bodySize+2)*(portrait?1.42:1.5)>limit-y&&bodySize>=(portrait?18:22));
 var lh=(bodySize+2)*(portrait?1.42:1.5),room=Math.max(0,Math.floor((limit-y)/lh));x.fillStyle='#d7defa';
 body.slice(0,room).forEach(function(l,i){x.fillText(i===room-1&&body.length>room?l+' …':l,m,y);y+=lh;});
 return new Promise(function(resolve,reject){c.toBlob(function(b){b?resolve(b):reject(new Error('Không dựng được ảnh cảnh '+(index+1)+'.'));},'image/png');});
}
/* ---------- timeline ---------- */
function engine(){var v=w.CV&&CV.engines&&CV.engines.video;if(!v||!v.importFiles||!v._state||!v._pro||!v.restoreState)throw new Error('Video Engine chưa sẵn sàng.');return v;}
async function openEngine(){
 var v=engine(),page=d.getElementById('page-videoEngine'),wait=function(ms){return new Promise(function(r){setTimeout(r,ms);});};
 if(!page||!page.classList.contains('active')){
  CV.go('videoEngine');
  /* Entering an editor restores its Project Vault copy shortly afterwards; adding clips earlier would lose them. */
  await wait(700);
  var vault=w.CANVIOPersistentProjects;if(vault&&vault.restore)await vault.restore('videoEngine');
 }
 for(var i=0;i<100&&!v._state().loaded;i++)await wait(60);
 if(!v._state().loaded)throw new Error('Video Engine chưa nạp xong dự án. Hãy thử lại.');
 return v;
}
async function addMedia(v,file){
 var before={};v._state().clips.forEach(function(c){before[c.id]=true;});
 await v.importFiles({target:{files:[file],value:''}});
 var made=v._state().clips.filter(function(c){return!before[c.id];})[0];
 if(!made)throw new Error('Video Engine không nhận '+file.name+'.');
 return made;
}
function mediaKind(file){
 var type=String(file&&file.type||'').toLowerCase(),name=String(file&&file.name||'').toLowerCase();
 if(['image/png','image/jpeg','image/webp'].indexOf(type)>=0||/\.(png|jpe?g|webp)$/.test(name))return'image';
 if(['video/mp4','video/webm'].indexOf(type)>=0||/\.(mp4|webm)$/.test(name))return'video';
 throw new Error('Ảnh/video cảnh chỉ hỗ trợ PNG, JPEG, WebP, MP4 hoặc WebM.');
}
function validateLocalInputs(mediaFiles,musicFile,sceneCount){
 mediaFiles=Array.isArray(mediaFiles)?mediaFiles.slice():[];
 if(mediaFiles.length>Math.min(8,sceneCount))throw new Error('Tối đa 8 tệp ảnh/video, mỗi tệp ứng với một cảnh theo thứ tự chọn.');
 var total=0,kinds=[];
 mediaFiles.forEach(function(file,i){
  if(!file||!Number.isFinite(Number(file.size))||file.size<=0)throw new Error('Tệp cảnh '+(i+1)+' không hợp lệ.');
  var kind=mediaKind(file),cap=(kind==='image'?15:40)*1024*1024;
  if(file.size>cap)throw new Error('Tệp cảnh '+(i+1)+' vượt giới hạn '+(kind==='image'?15:40)+' MiB.');
  total+=file.size;kinds.push(kind);
 });
 if(musicFile){
  var type=String(musicFile.type||'').toLowerCase(),name=String(musicFile.name||'').toLowerCase();
  if(!(['audio/wav','audio/x-wav','audio/mpeg','audio/mp3','audio/mp4','audio/ogg','audio/webm'].indexOf(type)>=0||/\.(wav|mp3|m4a|ogg|webm)$/.test(name)))throw new Error('Nhạc nền chỉ hỗ trợ WAV, MP3, M4A, OGG hoặc WebM.');
  if(!Number.isFinite(Number(musicFile.size))||musicFile.size<=0||musicFile.size>30*1024*1024)throw new Error('Nhạc nền phải lớn hơn 0 và không vượt 30 MiB.');
  total+=musicFile.size;
 }
 if(total>100*1024*1024)throw new Error('Tổng media đã chọn vượt 100 MiB. Hãy giảm dung lượng hoặc chia cảnh.');
 return{mediaFiles:mediaFiles,mediaKinds:kinds,musicFile:musicFile||null,totalBytes:total};
}
function localDuration(file,kind){
 return new Promise(function(resolve,reject){
  var node=d.createElement(kind==='video'?'video':'audio'),url='';
  var finished=false,timer=w.setTimeout(function(){finish(new Error('Không đọc được thời lượng tệp '+String(file.name||'media')+'.'));},20000);
  function finish(err){
   if(finished)return;finished=true;var duration=Number(node.duration);w.clearTimeout(timer);node.onloadedmetadata=node.onerror=null;
   try{node.pause();node.removeAttribute('src');if(node.load)node.load();}catch(e){}
   if(url)w.URL.revokeObjectURL(url);
   if(err)reject(err);else if(Number.isFinite(duration)&&duration>0)resolve(duration);else reject(new Error('Tệp '+String(file.name||'media')+' không có thời lượng hợp lệ.'));
  }
  node.preload='metadata';node.onloadedmetadata=function(){finish();};node.onerror=function(){finish(new Error('Trình duyệt không đọc được tệp '+String(file.name||'media')+'.'));};
  try{url=w.URL.createObjectURL(file);node.src=url;}catch(e){finish(e);}
 });
}
async function build(input,opts){
 opts=opts||{};if(busy)throw new Error('Đang tạo một bài giảng khác.');
 var scenes=validate(input),files=validateLocalInputs(opts.mediaFiles,opts.musicFile,scenes.length),ratio=opts.ratio==='9:16'?'9:16':'16:9',report=opts.onProgress||function(){};busy=true;
 try{
  var videoDurations={},musicDuration=0,rendered=[],totalDuration=0;
  /* Inspect local file metadata before any timeline mutation or media import. */
  for(var f=0;f<files.mediaFiles.length;f++)if(files.mediaKinds[f]==='video')videoDurations[f]=await localDuration(files.mediaFiles[f],'video');
  if(files.musicFile)musicDuration=await localDuration(files.musicFile,'audio');
  /* Synthesize and render all scenes first: an error or cancel leaves the timeline untouched. */
  for(var i=0;i<scenes.length;i++){
   report('Đang đọc cảnh '+(i+1)+'/'+scenes.length+'…',i,scenes.length);
   var voice=await synthesizeScene(scenes[i].narration,opts.speed),mediaFile=files.mediaFiles[i]||null,kind=mediaFile?files.mediaKinds[i]:'generated';
   if(kind==='video'&&videoDurations[i]+0.05<voice.duration)throw new Error('Video cảnh '+(i+1)+' ngắn hơn lời đọc ('+videoDurations[i].toFixed(1)+'s / '+voice.duration.toFixed(1)+'s). Hãy chọn video dài hơn hoặc dùng ảnh.');
   totalDuration+=voice.duration;
   rendered.push({voice:voice,image:kind==='generated'?await slideImage(scenes[i],i,scenes.length,ratio):null,mediaFile:mediaFile,mediaKind:kind});
  }
  if(files.musicFile&&musicDuration+0.05<totalDuration)throw new Error('Nhạc nền ngắn hơn tổng lời đọc ('+musicDuration.toFixed(1)+'s / '+totalDuration.toFixed(1)+'s). Hãy chọn tệp dài hơn.');
  report('Đang đưa vào timeline…',scenes.length,scenes.length);
  var v=await openEngine();
  [1,2,3].forEach(function(t){if(v.trackState(t).locked)throw new Error('Track '+t+' đang khoá. Mở khoá rồi thử lại.');});
  var original=JSON.stringify(v.snapshotState()),at=v._state().clips.reduce(function(m,c){return Math.max(m,(+c.start||0)+(+c.duration||0));},0),baseAt=at,segments=[],stamp=Date.now().toString(36),soundtrack=null;
  v._pro.pushUndo();
  if(typeof v.setRatio==='function')v.setRatio(ratio,{undo:false});
  try{
   for(var j=0;j<rendered.length;j++){
    var item=rendered[j],n=String(j+1).padStart(2,'0'),length=item.voice.duration,visualFile=item.mediaFile||new File([item.image],'Bai-giang-'+n+'-slide.png',{type:'image/png'});
    var visual=await addMedia(v,visualFile);
    visual.start=at;visual.duration=length;
    if(item.mediaKind==='video'){visual.volume=0;visual.trimIn=0;visual.trimOut=null;}
    var sound=await addMedia(v,new File([item.voice.blob],'Bai-giang-'+n+'-giong-doc.wav',{type:'audio/wav'}));
    sound.start=at;sound.duration=length;sound.volume=1;
    item.voice.cues.forEach(function(cue,k){v._state().clips.push({id:'p252-'+stamp+'-'+j+'-'+k,name:'Caption',type:'text',text:cue.text,start:at+cue.start,duration:cue.duration,track:3,captionStyle:{fontSize:30,position:'bottom'}});});
    segments.push({start:at,duration:length,visualId:visual.id,visualType:item.mediaKind==='generated'?'image':item.mediaKind,audioId:sound.id,captions:item.voice.cues.length});
    at+=length;
   }
   if(files.musicFile){
    soundtrack=await addMedia(v,files.musicFile);soundtrack.start=baseAt;soundtrack.duration=totalDuration;soundtrack.volume=0.14;
   }
  }catch(e){v.restoreState(original);var stack=v._state()._undoStack;if(stack&&stack[stack.length-1]===original)stack.pop();throw e;}
  var state=v._state();state.duration=Math.max(30,at+1);state.selected=segments[0].audioId;state.time=segments[0].start+LEAD;
  v.commit();
  return{ok:true,scenes:segments.length,duration:totalDuration,segments:segments,soundtrackId:soundtrack&&soundtrack.id||null,ratio:ratio,mediaCount:files.mediaFiles.length};
 }finally{busy=false;unload();}
}
function cancel(){unload('Đã huỷ tạo bài giảng.');}

/* ---------- dialog ---------- */
function el(tag,props,kids){var n=d.createElement(tag);Object.keys(props||{}).forEach(function(k){if(k==='text')n.textContent=props[k];else if(k==='class')n.className=props[k];else n.setAttribute(k,props[k]);});(kids||[]).forEach(function(c){if(c)n.appendChild(c);});return n;}
var CSS='#cv252{position:fixed;inset:0;margin:auto;height:fit-content;border:0;padding:0;border-radius:20px;width:min(760px,calc(100vw - 24px));max-height:calc(100dvh - 24px);background:var(--surface,#fff);color:var(--text,#171a2b);box-shadow:0 30px 80px rgba(8,12,32,.45)}#cv252::backdrop{background:rgba(8,12,30,.62);backdrop-filter:blur(5px)}#cv252 .w{display:grid;grid-template-rows:auto 1fr auto;max-height:calc(100dvh - 24px)}#cv252 header{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;padding:20px 22px 14px;border-bottom:1px solid var(--line,#e5e8f2)}#cv252 h3{margin:0;font-size:20px;letter-spacing:-.01em}#cv252 p{margin:4px 0 0}#cv252 .b{overflow:auto;padding:16px 22px;display:grid;gap:14px;align-content:start}#cv252 .voice{display:grid;gap:8px;padding:14px;border:1px solid var(--line,#e5e8f2);border-radius:14px;background:var(--surface-2,#f6f7fc)}#cv252 .r{display:flex;gap:8px;flex-wrap:wrap;align-items:center}#cv252 .scene{display:grid;gap:6px;padding:12px;border:1px solid var(--line,#e5e8f2);border-radius:14px}#cv252 input.input,#cv252 textarea.input{width:100%;box-sizing:border-box}#cv252 footer{padding:12px 22px 18px;border-top:1px solid var(--line,#e5e8f2);display:grid;gap:8px}#cv252 progress{width:100%;height:8px;accent-color:var(--cv-accent,#7c5cff)}#cv252 [hidden]{display:none!important}';
function openDialog(){
 var old=d.getElementById('cv252');if(old){if(!old.open)old.showModal();return old;}
 if(!d.getElementById('cv252-style'))d.head.appendChild(el('style',{id:'cv252-style',text:CSS}));
 var dlg=el('dialog',{id:'cv252','aria-labelledby':'cv252-title'});
 function button(id,label,cls){return el('button',{id:id,type:'button','class':'btn '+(cls||'btn-soft')+' sm',text:label});}
 var close=button('cv252-close','Đóng','btn-ghost');
 var voiceInfo=el('div',{id:'cv252-voice-info','class':'tiny',role:'status','aria-live':'polite',text:'Đang kiểm tra giọng đọc…'});
 var get=button('cv252-download','Tải giọng đọc','btn-primary'),stop=button('cv252-cancel-download','Huỷ tải','btn-ghost'),del=button('cv252-remove','Xoá giọng khỏi máy','btn-ghost'),bar=el('progress',{id:'cv252-download-bar',max:'100',value:'0','aria-label':'Tiến độ tải giọng đọc'});
 [get,stop,del,bar].forEach(function(n){n.hidden=true;});
 var licence=el('div',{'class':'tiny',text:'Giọng vais1000 (dữ liệu VAIS-1000, CC BY 4.0 — ghi nguồn khi phát hành). Giọng được huấn luyện tiếp từ một giọng tiếng Anh có dữ liệu gốc chỉ dành cho nghiên cứu: hãy cân nhắc trước khi dùng thương mại. Bộ phiên âm eSpeak NG theo GPL-3.0. Văn bản được đọc ngay trên máy, không gửi đi đâu.'});
 var voiceBox=el('section',{'class':'voice'},[el('b',{text:'Giọng đọc tiếng Việt trên máy'}),voiceInfo,bar,el('div',{'class':'r'},[get,stop,del]),licence]);
 var fromDeckButton=button('cv252-from-deck','Lấy từ deck đang mở'),topic=el('input',{id:'cv252-topic','class':'input',maxlength:'180',placeholder:'hoặc nhập chủ đề video HR…','aria-label':'Chủ đề video HR',style:'flex:1;min-width:180px'}),fromTopicButton=button('cv252-from-topic','Tạo kịch bản'),addButton=button('cv252-add','+ Thêm cảnh','btn-ghost');
 var list=el('div',{id:'cv252-scenes',style:'display:grid;gap:10px'});
 var body=el('div',{'class':'b'},[voiceBox,el('div',{'class':'r'},[fromDeckButton,topic,fromTopicButton,addButton]),list]);
 var speed=el('select',{id:'cv252-speed','class':'input','aria-label':'Tốc độ đọc',style:'width:auto'});[['0.9','Chậm'],['1','Vừa'],['1.12','Nhanh']].forEach(function(o){var n=el('option',{value:o[0],text:o[1]});if(o[0]==='1')n.selected=true;speed.appendChild(n);});
 var listen=button('cv252-listen','Nghe thử cảnh đầu'),make=button('cv252-build','Đưa vào timeline video','btn-primary'),abort=button('cv252-cancel','Huỷ','btn-ghost');abort.hidden=true;
 var message=el('div',{id:'cv252-status','class':'tiny',role:'status','aria-live':'polite',text:'Kiểm tra lời đọc từng cảnh rồi đưa vào timeline. Một lần Hoàn tác sẽ gỡ toàn bộ.'});
 var player=el('audio',{id:'cv252-player',controls:'',style:'width:100%'});player.hidden=true;
 var foot=el('footer',{},[message,player,el('div',{'class':'r'},[speed,listen,make,abort])]);
 dlg.appendChild(el('div',{'class':'w'},[el('header',{},[el('div',{},[el('h3',{id:'cv252-title',text:'Bài giảng có giọng đọc'}),el('p',{'class':'tiny',text:'Mỗi cảnh thành một slide, giọng đọc và phụ đề trên timeline video.'})]),close]),body,foot]));
 d.body.appendChild(dlg);
 var installed=false,working=false,url=null;
 function say(t){message.textContent=t;}
 function sync(){make.disabled=listen.disabled=working||!installed||!list.children.length;abort.hidden=!working;fromDeckButton.disabled=fromTopicButton.disabled=addButton.disabled=del.disabled=working;}
 function add(scene){
  scene=scene||{title:'',body:'',narration:''};
  var title=el('input',{'class':'input','data-f':'title',maxlength:String(MAX_TITLE),placeholder:'Tiêu đề slide','aria-label':'Tiêu đề slide'}),text=el('textarea',{'class':'input','data-f':'body',rows:'2',maxlength:'700',placeholder:'Nội dung hiện trên slide','aria-label':'Nội dung slide'}),voice=el('textarea',{'class':'input','data-f':'narration',rows:'3',maxlength:String(MAX_NARRATION),placeholder:'Lời đọc (cũng là phụ đề)','aria-label':'Lời đọc'}),drop=button('', 'Bỏ cảnh','btn-ghost');
  drop.removeAttribute('id');title.value=scene.title||'';text.value=scene.body||'';voice.value=scene.narration||'';
  var row=el('div',{'class':'scene'},[title,text,el('label',{'class':'tiny',text:'Lời đọc'}),voice,el('div',{'class':'r'},[drop])]);
  drop.onclick=function(){if(working)return;row.remove();sync();};list.appendChild(row);
 }
 function fill(scenes){list.textContent='';scenes.forEach(add);sync();}
 function read(){return Array.from(list.children).map(function(row){var o={};row.querySelectorAll('[data-f]').forEach(function(n){o[n.getAttribute('data-f')]=n.value;});return o;});}
 async function refresh(){
  try{
   var s=await status();installed=s.installed;
   get.hidden=installed;del.hidden=!installed;stop.hidden=true;bar.hidden=true;
   get.textContent='Tải giọng đọc (≈'+mb(s.bytes)+' MB)';
   voiceInfo.textContent=!s.supported?'Trình duyệt này không chạy được giọng đọc trên máy.':installed?'Đã có trên máy. Dùng được cả khi mạng yếu.':'Chưa tải. Bấm nút để tải một lần từ Hugging Face (≈'+mb(s.bytes)+' MB, thêm khoảng 29 MB bộ máy đọc khi dùng).'+(s.ramGB&&s.ramGB<4?' Máy báo ít RAM, có thể chạy chậm.':'');
   if(!s.supported)get.disabled=true;
  }catch(e){installed=false;voiceInfo.textContent=e.message;get.hidden=true;del.hidden=true;}
  sync();
 }
 get.onclick=async function(){
  get.hidden=true;stop.hidden=false;bar.hidden=false;bar.value=0;voiceInfo.textContent='Đang tải…';
  try{await download(function(got,total){bar.value=got/total*100;voiceInfo.textContent='Đang tải '+mb(got)+' / '+mb(total)+' MB';});await refresh();say('Đã tải và kiểm tra giọng đọc.');}
  catch(e){await refresh();say(e.message);}
 };
 stop.onclick=cancelDownload;
 del.onclick=async function(){await remove();await refresh();say('Đã xoá giọng đọc khỏi máy.');};
 fromDeckButton.onclick=function(){var s=fromDeck();if(!s.length){say('Chưa có deck nào đang mở. Tạo deck ở Studio Pro hoặc thêm cảnh.');return;}fill(s);say('Đã lấy '+s.length+' slide. Sửa lời đọc nếu cần.');};
 fromTopicButton.onclick=function(){try{fill(fromTopic(topic.value));say('Kịch bản mẫu để bạn sửa lại theo tài liệu đã duyệt.');}catch(e){say(e.message);}};
 addButton.onclick=function(){if(list.children.length>=MAX_SCENES){say('Tối đa '+MAX_SCENES+' cảnh.');return;}add();sync();list.lastChild.querySelector('input').focus();};
 function begin(){working=true;sync();player.pause();}
 function end(){working=false;sync();}
 listen.onclick=async function(){
  begin();say('Đang tạo giọng đọc thử…');
  try{var first=validate(read().slice(0,1))[0],r=await synthesizeScene(first.narration,speed.value);if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(r.blob);player.src=url;player.hidden=false;say('Cảnh đầu dài '+r.duration.toFixed(1)+' giây.');var p=player.play();if(p)p.catch(function(){});}
  catch(e){say(e.message);}finally{end();}
 };
 make.onclick=async function(){
  begin();
  try{var r=await build(read(),{speed:speed.value,onProgress:function(t){say(t);}});say('Đã thêm '+r.scenes+' đoạn ('+r.duration.toFixed(1)+' giây).');dlg.close();if(w.CV&&CV.toast)CV.toast('Đã thêm bài giảng '+r.scenes+' đoạn vào timeline. Bấm Hoàn tác một lần để gỡ.');}
  catch(e){say(e.message);}finally{end();}
 };
 abort.onclick=cancel;
 close.onclick=function(){dlg.close();};
 dlg.addEventListener('close',function(){cancel();cancelDownload();player.pause();});
 dlg.addEventListener('cv252-open',function(){refresh();});
 var deck=fromDeck();if(deck.length)fill(deck);else add();
 dlg.showModal();refresh();return dlg;
}
function open(){var existing=d.getElementById('cv252'),dlg=openDialog();if(existing)dlg.dispatchEvent(new Event('cv252-open'));return dlg;}

/* ---------- entry points ---------- */
function entry(id,label){var b=el('button',{id:id,type:'button','class':'btn btn-soft sm',text:label});b.addEventListener('click',open);return b;}
function mount(){
 var anchor=d.querySelector('.engine-toolbar button[onclick*="CV.engines.video.addText"]');
 if(anchor&&!d.getElementById('cv252-open-video'))anchor.parentNode.insertBefore(entry('cv252-open-video','Giọng đọc tiếng Việt'),anchor.nextSibling);
 var host=d.getElementById('cvstudio-pro-p239');
 if(host&&!d.getElementById('cv252-open-studio')){var card=el('section',{id:'cv252-card','class':'card',style:'margin:12px 0;padding:14px;display:grid;gap:8px'},[el('h3',{text:'Deck → bài giảng có giọng đọc',style:'margin:0'}),el('p',{'class':'sub',text:'Đọc tiếng Việt ngay trên máy, có phụ đề, đưa thẳng vào timeline video.'}),el('div',{},[entry('cv252-open-studio','Tạo bài giảng')])]);host.appendChild(card);}
 return!!(d.getElementById('cv252-open-video')&&d.getElementById('cv252-open-studio'));
}
function start(){var tries=0;(function tick(){if(!mount()&&++tries<40)setTimeout(tick,500);})();}

w.CVNarratedDeckP252={version:'252.3.0',normalize:normalize,chunks:chunks,validate:validate,fromDeck:fromDeck,fromTopic:fromTopic,mediaKind:mediaKind,localDuration:localDuration,status:status,download:download,cancelDownload:cancelDownload,remove:remove,synthesizeScene:synthesizeScene,slideImage:slideImage,build:build,openEngine:openEngine,cancel:cancel,open:open,mount:mount};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window,document);

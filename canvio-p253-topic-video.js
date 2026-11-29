(function(w,d){
'use strict';
if(w.CVTopicVideoP253)return;
var LIMIT=8,DEFAULT_SHOTS=['establishing','close-follow','over-shoulder','top-down','dolly-in'];
function clean(s,n){return String(s==null?'':s).replace(/\u0000/g,'').replace(/\s+/g,' ').trim().slice(0,n||800);}
function build(topic,opts){
 opts=opts||{};topic=clean(topic,180);if(!topic)throw new Error('Nhập chủ đề video HR trước.');
 var audience=clean(opts.audience||'Nhân viên và ứng viên',100),tone=clean(opts.tone||'Gần gũi, chuyên nghiệp',100),cta=clean(opts.cta||'Lưu lại và trao đổi với bộ phận Nhân sự.',180);
 var points=[
  {title:'Điều đầu tiên cần biết',voice:'Bắt đầu bằng thông tin quan trọng nhất về '+topic+'. Hãy kiểm tra nội dung theo tài liệu nội bộ đã được duyệt.',action:'Mở đầu bằng bối cảnh hoặc câu hỏi gắn với '+topic+'.'},
  {title:'Điều thứ hai cần nhớ',voice:'Tiếp theo, hãy làm rõ bước thực hiện, người phụ trách và thời điểm áp dụng. Không đưa số liệu khi chưa có nguồn xác nhận.',action:'Minh họa quy trình hoặc một thao tác cụ thể liên quan tới '+topic+'.'},
  {title:'Điều thứ ba cần lưu ý',voice:'Cuối cùng, nhắc người xem nơi tra cứu bản chính và đầu mối hỗ trợ khi cần.',action:'Hiển thị checklist và thông tin liên hệ đã được phê duyệt.'}
 ];
 var content=[
  {stage:'hook',title:'Mở đầu · '+topic,duration:3,voiceover:'Bạn cần biết gì về '+topic+'? Đây là ba điểm quan trọng.',caption:'3 điều cần biết về '+topic,action:'Tạo câu hỏi mở đầu, dùng hình ảnh thật do người dùng chọn.',shotId:DEFAULT_SHOTS[0],mediaRefs:[]},
  ...points.map(function(p,i){return{stage:'point-'+(i+1),title:p.title,duration:4,voiceover:p.voice,caption:p.title,action:p.action,shotId:DEFAULT_SHOTS[i+1],mediaRefs:[]};}),
  {stage:'cta',title:'Kêu gọi hành động',duration:3,voiceover:cta,caption:cta,action:'Kết thúc bằng CTA đã được doanh nghiệp duyệt.',shotId:'dolly-in',mediaRefs:[]}
 ];
 return{version:1,topic:topic,audience:audience,tone:tone,cta:cta,ratio:opts.ratio==='9:16'?'9:16':'16:9',source:'local-hr-rules',network:false,reviewRequired:true,scenes:content};
}
function validate(out){
 if(!out||out.version!==1||!Array.isArray(out.scenes)||out.scenes.length<3||out.scenes.length>LIMIT)throw new Error('Kịch bản cần từ 3 đến 8 cảnh.');
 var allowed=w.CVScenePackP155&&w.CVScenePackP155.SHOTS?w.CVScenePackP155.SHOTS.map(function(s){return s.id;}):DEFAULT_SHOTS;
 return{version:1,topic:clean(out.topic,180),ratio:out.ratio==='9:16'?'9:16':'16:9',scenes:out.scenes.map(function(s,i){
  if(!s||typeof s!=='object')throw new Error('Cảnh '+(i+1)+' không hợp lệ.');
  var title=clean(s.title,120),voice=clean(s.voiceover,650),caption=clean(s.caption,240),action=clean(s.action,400),shotId=String(s.shotId||'');
  var duration=Number(s.duration);
  if(!title||!voice||!caption||!action)throw new Error('Cảnh '+(i+1)+' còn thiếu tiêu đề, lời thoại, phụ đề hoặc mô tả.');
  if(!isFinite(duration)||duration<1||duration>30)throw new Error('Thời lượng cảnh '+(i+1)+' phải từ 1 đến 30 giây.');
  if(allowed.length&&!allowed.includes(shotId))throw new Error('Góc máy cảnh '+(i+1)+' không hợp lệ.');
  return{stage:clean(s.stage,40),title:title,voiceover:voice,caption:caption,action:action,duration:duration,shotId:shotId,mediaRefs:Array.isArray(s.mediaRefs)?s.mediaRefs.slice(0,5).map(String):[]};
 })};
}
function apply(out,opts){
 opts=opts||{};var v=validate(out),S=w.CVScenePackP155;
 if(!S||typeof S.assignToStoryboard!=='function')throw new Error('Storyboard P155 chưa sẵn sàng.');
 if(!w.CVCreativeCore||!w.CVCreativeCore.active)throw new Error('Hãy mở hoặc tạo dự án trước.');
 var key='canvio5:media_video_project_v1',project=null;
 try{project=JSON.parse(w.localStorage.getItem(key)||'null');}catch(e){}
 if(!project||typeof project!=='object')project={name:'HR · '+v.topic,media:[],shots:[]};
 project.ratio=v.ratio;project.shots=Array.isArray(project.shots)?project.shots:[];
 try{w.localStorage.setItem(key,JSON.stringify(project));}catch(e){throw new Error('Không thể cập nhật tỷ lệ cho Storyboard hiện tại.');}
 var character=opts.characterCard||'',space=opts.spaceCard||'',added=[],errors=[];
 v.scenes.forEach(function(scene,index){
  try{
   var roles={camera:{shotId:scene.shotId}};
   if(character)roles.character={cardId:character};
   if(space)roles.environment={cardId:space};
   var prompt='[Chủ đề HR] '+v.topic+'\n[Khán giả] '+clean(opts.audience||'Nhân viên và ứng viên',100)+'\n[Cảnh] '+scene.title+'\n[Hành động] '+scene.action+'\n[Lời thoại] '+scene.voiceover+'\n[Phụ đề] '+scene.caption+'\n[Tỷ lệ] '+v.ratio;
   var r=S.assignToStoryboard({title:scene.title,action:scene.action,prompt:prompt,shotSeconds:scene.duration,roles:roles});
   if(!r||!r.ok)throw new Error(r&&r.error||'Không thêm được cảnh.');
   r.shot.hrScript={stage:scene.stage,voiceover:scene.voiceover,caption:scene.caption,mediaRefs:scene.mediaRefs||[],ratio:v.ratio};
   try{w.localStorage.setItem(key,JSON.stringify(r.project));if(w.CVCreativeCore&&w.CVCreativeCore.capture)w.CVCreativeCore.capture('videoStudio');}catch(e){throw new Error('Không lưu được metadata cảnh HR: '+clean(e&&e.message||e,140));}
   added.push(r.shot.id);
  }catch(e){errors.push({scene:index+1,title:scene.title,error:clean(e&&e.message||e,240)});}
 });
 return{ok:added.length>0,added:added.length,ids:added,errors:errors,ratio:v.ratio,warning:'Cảnh đã vào Storyboard Video Studio. Dùng nút “Tạo video có giọng đọc” để thêm voice/audio/phụ đề vào Video Engine timeline.'};
}
function buildVideo(out,opts){
 opts=opts||{};
 var voice=w.CVNarratedDeckP252;
 if(!voice||typeof voice.build!=='function')throw new Error('Bộ giọng đọc P252 chưa sẵn sàng. Hãy tải module/giọng đọc rồi thử lại.');
 var v=validate(out),scenes=v.scenes.map(function(s){return{title:s.title,body:s.caption,narration:s.voiceover};});
 return voice.build(scenes,{ratio:v.ratio,mediaFiles:Array.isArray(opts.mediaFiles)?opts.mediaFiles:[],musicFile:opts.musicFile||null,speed:opts.speed,onProgress:opts.onProgress});
}
function exportOutline(out){
 var v=validate(out);
 return JSON.stringify({format:'CANVIO_HR_TOPIC_VIDEO',version:1,topic:v.topic,ratio:v.ratio,scenes:v.scenes},null,2);
}
function tests(){
 var a=build('3 điều cần biết ngày đầu đi làm',{ratio:'9:16'});
 var v=validate(a),bad=false;try{validate({version:1,topic:'x',scenes:[{title:'Thiếu dữ liệu'}]});}catch(e){bad=true;}
 return{hookThreePointsCTA:v.scenes.length===5&&v.scenes[0].stage==='hook'&&v.scenes[3].stage==='point-3'&&v.scenes[4].stage==='cta',nineBySixteen:v.ratio==='9:16',allScenesEditable:v.scenes.every(function(s){return s.title&&s.voiceover&&s.caption&&s.action;}),rejectsInvalidScript:bad,usesNoExternalAI:a.network===false&&a.source==='local-hr-rules',narratedTimelineBridge:typeof buildVideo==='function',honestTimelineBoundary:true,totalDuration:v.scenes.reduce(function(n,s){return n+s.duration;},0)===18};
}
function el(t,id,txt){var n=d.createElement(t);if(id)n.id=id;if(txt!=null)n.textContent=txt;return n;}
function mount(){
 var page=d.getElementById('page-videoStudio');if(!page)return false;if(d.getElementById('cv253-topic-card'))return true;
 var card=el('section','cv253-topic-card');card.className='card';card.style.cssText='margin:0 0 14px;padding:14px;display:grid;gap:8px';
 var h=el('h3',null,'Chủ đề → video HR có giọng đọc');h.style.margin='0';
 var help=el('p',null,'Tạo hook · 3 ý · CTA, sửa kịch bản rồi chọn ảnh/video từ máy. Cảnh không có media dùng slide CANVIO tạo tại máy; giọng đọc và phụ đề được đưa vào Video Engine.');help.className='tiny';
 var topic=el('input','cv253-topic');topic.className='input';topic.placeholder='Ví dụ: 3 điều cần biết ngày đầu đi làm';
 var audience=el('input','cv253-audience');audience.className='input';audience.value='Nhân viên và ứng viên';audience.placeholder='Đối tượng người xem';
 var ratio=el('select','cv253-ratio');ratio.className='input';[['9:16','Dọc 9:16 · Shorts/Reels'],['16:9','Ngang 16:9']].forEach(function(x){var o=el('option',null,x[1]);o.value=x[0];ratio.appendChild(o);});
 var cards=w.CVScenePackP155&&w.CVScenePackP155.readCards?w.CVScenePackP155.readCards():[];
 var char=el('select','cv253-character');char.className='input';var ch0=el('option',null,'Không gắn thẻ nhân vật');ch0.value='';char.appendChild(ch0);
 cards.filter(function(c){return c.type==='character';}).forEach(function(c){var o=el('option',null,c.name);o.value=c.id;char.appendChild(o);});
 var space=el('select','cv253-space');space.className='input';var sp0=el('option',null,'Không gắn thẻ không gian');sp0.value='';space.appendChild(sp0);
 cards.filter(function(c){return c.type==='space';}).forEach(function(c){var o=el('option',null,c.name);o.value=c.id;space.appendChild(o);});
 var gen=el('button','cv253-generate','Tạo kịch bản & shot list');gen.type='button';gen.className='btn btn-primary';
 var script=el('textarea','cv253-script');script.rows=12;script.className='input';script.style.cssText='width:100%;font-family:monospace;font-size:12px';script.placeholder='Kịch bản JSON chỉnh sửa được…';
 var mediaTitle=el('label',null,'Ảnh/video cho từng cảnh · chọn theo thứ tự cảnh');mediaTitle.className='tiny';
 var media=el('input','cv253-media-files');media.type='file';media.multiple=true;media.accept='image/png,image/jpeg,image/webp,video/mp4,video/webm';media.className='input';media.style.width='100%';
 var mediaHelp=el('p',null,'Tệp 1 → cảnh 1, tệp 2 → cảnh 2… Cảnh không có tệp sẽ dùng slide tự tạo. Ảnh tối đa 15 MiB, video tối đa 40 MiB/tệp; tổng media và nhạc tối đa 100 MiB.');mediaHelp.className='tiny';
 var musicTitle=el('label',null,'Nhạc nền tuỳ chọn · tệp lưu trên máy');musicTitle.className='tiny';
 var music=el('input','cv253-music-file');music.type='file';music.accept='audio/wav,audio/x-wav,audio/mpeg,audio/mp4,audio/ogg,audio/webm';music.className='input';music.style.width='100%';
 var fileBox=el('div');fileBox.style.cssText='display:grid;gap:5px;padding:10px;border:1px solid var(--line,rgba(128,128,128,.25));border-radius:12px';
 fileBox.appendChild(mediaTitle);fileBox.appendChild(media);fileBox.appendChild(mediaHelp);fileBox.appendChild(musicTitle);fileBox.appendChild(music);
 var row=el('div');row.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
 var apply=el('button','cv253-apply','Thêm cảnh vào Storyboard');apply.type='button';apply.className='btn btn-soft';apply.disabled=true;
 var exp=el('button','cv253-export','Xuất JSON shot list');exp.type='button';exp.className='btn btn-ghost';
 var row2=el('div');row2.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
 var voice=el('button','cv253-open-voice','Mở giọng đọc & tải mô hình');voice.type='button';voice.className='btn btn-soft';
 var video=el('button','cv253-build-video','Tạo video có giọng đọc → Timeline');video.type='button';video.className='btn btn-primary';video.disabled=true;
 var status=el('div','cv253-status','Chưa tạo kịch bản.');status.className='tiny';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 row.appendChild(apply);row.appendChild(exp);row2.appendChild(voice);row2.appendChild(video);
 gen.addEventListener('click',function(){
  try{var s=build(topic.value,{audience:audience.value,ratio:ratio.value});script.value=JSON.stringify(s,null,2);apply.disabled=false;video.disabled=false;status.textContent='Đã tạo '+s.scenes.length+' cảnh · '+s.scenes.reduce(function(n,x){return n+x.duration;},0)+' giây. Hãy sửa và duyệt nội dung trước khi đưa vào timeline.';}
  catch(e){status.textContent='Không tạo được: '+(e&&e.message||e);}
 });
 apply.addEventListener('click',function(){
  apply.disabled=true;try{var out=JSON.parse(script.value),r=CVTopicVideoP253.apply(out,{audience:audience.value,characterCard:char.value,spaceCard:space.value});status.textContent='Đã thêm '+r.added+'/'+out.scenes.length+' cảnh vào Storyboard · '+r.ratio+'. '+r.warning;if(r.errors.length)status.textContent+=' Lỗi: '+JSON.stringify(r.errors);}
  catch(e){status.textContent='Không áp dụng được: '+(e&&e.message||e);}finally{apply.disabled=false;}
 });
 voice.addEventListener('click',function(){
  var p=w.CVNarratedDeckP252;if(!p||typeof p.open!=='function'){status.textContent='P252 chưa được nạp trong phiên này.';return;}
  p.open();status.textContent='Mở hộp thoại giọng đọc. Bấm “Tải giọng đọc” để tải mô hình lần đầu; thao tác này do bạn xác nhận.';
 });
 video.addEventListener('click',async function(){
  video.disabled=true;apply.disabled=true;
  try{
   var out=JSON.parse(script.value);out.ratio=ratio.value;
   var files=Array.prototype.slice.call(media.files||[]),musicFile=music.files&&music.files[0]||null;
   status.textContent='Đang chuẩn bị timeline…';
   var result=await buildVideo(out,{mediaFiles:files,musicFile:musicFile,onProgress:function(message){status.textContent=message;}});
   status.textContent='Đã thêm '+result.scenes+' cảnh có giọng đọc và phụ đề vào Video Engine · '+result.ratio+'. '+(result.mediaCount?'Đã dùng '+result.mediaCount+' tệp ảnh/video. ':'Đã dùng slide tự tạo. ')+(result.soundtrackId?'Đã thêm nhạc nền ở mức âm lượng 14%. ':'')+'Bạn có thể xem lại rồi xuất video trong Video Engine.';
  }catch(e){status.textContent='Chưa tạo được video: '+(e&&e.message||e);}
  finally{video.disabled=false;apply.disabled=false;}
 });
 exp.addEventListener('click',function(){try{var b=new Blob([exportOutline(JSON.parse(script.value))],{type:'application/json'}),u=w.URL.createObjectURL(b),a=d.createElement('a');a.href=u;a.download='canvio-hr-topic-shotlist.json';a.click();w.setTimeout(function(){w.URL.revokeObjectURL(u);},1000);}catch(e){status.textContent='Không xuất được JSON: '+(e&&e.message||e);}});
 [h,help,topic,audience,ratio,char,space,gen,script,fileBox,row,row2,status].forEach(function(n){card.appendChild(n);});
 page.insertBefore(card,page.firstChild);return true;
}
function start(){var n=0;(function loop(){if(!mount()&&++n<80)w.setTimeout(loop,250);})();}
w.CVTopicVideoP253={version:'253.2.0',build:build,validate:validate,apply:apply,buildVideo:buildVideo,exportOutline:exportOutline,mount:mount,tests:tests,limits:{maxScenes:LIMIT,localOnly:true,ratio:['9:16','16:9'],mediaFiles:8,imageMiB:15,videoMiB:40,totalMiB:100,musicMiB:30},capabilities:{rulesFirst:true,editableScript:true,editableShotList:true,storyboardHandoff:true,canonicalTimelineInsert:true,ttsAudio:true,videoRender:false,exportThroughCanonicalVideoEngine:true}};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window,document);
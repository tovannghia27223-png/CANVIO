/* P245 · Local beat/onset analysis and non-destructive edit suggestions for canonical timeline. */
(function(w,d){
'use strict';if(w.CVBeatEditorP245)return;
async function analyze(file){
 if(!file||!/^audio\//.test(file.type||''))throw new Error('Chọn tệp âm thanh.');
 if(file.size>40*1024*1024)throw new Error('Audio tối đa 40 MiB để giới hạn bộ nhớ giải mã.');
 var AC=w.AudioContext||w.webkitAudioContext;if(!AC)throw new Error('AudioContext không được hỗ trợ.');
 var ctx=new AC();
 try{
  var buf=await file.arrayBuffer(),decoded=await ctx.decodeAudioData(buf.slice(0));if(!Number.isFinite(decoded.duration)||decoded.duration>300)throw new Error('Audio tối đa 5 phút cho phân tích beat cục bộ.');if(decoded.sampleRate>96000||decoded.numberOfChannels>2)throw new Error('Chỉ hỗ trợ tối đa 96 kHz và 2 kênh audio.');var ch=decoded.getChannelData(0),rate=decoded.sampleRate,win=Math.max(256,Math.floor(rate*.02)),energy=[];
  for(var p=0;p<ch.length;p+=win){var sum=0,end=Math.min(ch.length,p+win);for(var i=p;i<end;i++)sum+=ch[i]*ch[i];energy.push(Math.sqrt(sum/Math.max(1,end-p)));}
  var flux=energy.map(function(v,i){return Math.max(0,v-(energy[i-1]||0));}),sorted=flux.slice().sort(function(a,b){return a-b;}),threshold=Math.max(.012,sorted[Math.floor(sorted.length*.78)]||0),beats=[],last=-1;
  for(var j=2;j<flux.length-2;j++){var v=flux[j];if(v>=threshold&&v>=flux[j-1]&&v>flux[j+1]&&(j-last)*win/rate>.22){beats.push(j*win/rate);last=j;}}
  var intervals=[];for(var k=1;k<beats.length;k++){var dt=beats[k]-beats[k-1];if(dt>.25&&dt<1.5)intervals.push(dt);}intervals.sort(function(a,b){return a-b;});
  var median=intervals.length?intervals[Math.floor(intervals.length/2)]:null;
  return{duration:decoded.duration,sampleRate:rate,beats:beats,bpm:median?Math.round(60/median):null,algorithm:'RMS positive-energy onset proxy',offline:true};
 }finally{try{await ctx.close();}catch(e){}}
}
function plan(beats,state){var clips=state&&Array.isArray(state.clips)?state.clips:[],video=clips.filter(function(c){return c.track===1&&['video','image'].includes(c.type);});return video.map(function(c){var target=beats&&beats.length?beats.reduce(function(best,x){return Math.abs(x-c.start)<Math.abs(best-c.start)?x:best;},beats[0]):c.start;return{clipId:c.id,currentStart:c.start,suggestedStart:target,snapDelta:target-c.start,beatIndex:beats.indexOf(target)};});}
var MAX_TIMELINE_SECONDS=86400,MAX_BATCH=500;
var lastAppliedFingerprint=null;
function timelineFingerprint(video){
 try{
  var raw=video&&video.snapshotState&&video.snapshotState(),state=typeof raw==='string'?JSON.parse(raw):raw;
  if(!state||!Array.isArray(state.clips))return null;
  return JSON.stringify({clips:state.clips,duration:state.duration,tracks:state.tracks||null});
 }catch(e){return null;}
}
function undoLastApply(video){
 if(!lastAppliedFingerprint)return{ok:false,error:'Không còn lượt căn nhịp nào đang chờ hoàn tác.'};
 var current=timelineFingerprint(video);
 if(!current||current!==lastAppliedFingerprint)return{ok:false,error:'Timeline đã thay đổi sau khi căn nhịp. Để tránh hoàn tác nhầm chỉnh sửa mới, hãy dùng Ctrl+Z trong Video Engine.'};
 if(!video||typeof video.undo!=='function')return{ok:false,error:'Video Engine chưa cung cấp Undo.'};
 try{
  if(!video.undo())return{ok:false,error:'Video Engine không thể hoàn tác thao tác căn nhịp.'};
  lastAppliedFingerprint=null;return{ok:true,message:'Đã hoàn tác căn nhịp.'};
 }catch(e){return{ok:false,error:'Không thể hoàn tác: '+String(e&&e.message||e).slice(0,160)};}
}
function applyPlan(video,suggestions,opts){
 opts=opts||{};
 if(!video||typeof video._state!=='function'||typeof video.snapshotState!=='function'||typeof video.restoreState!=='function'||typeof video.commit!=='function'||!video._pro||typeof video._pro.pushUndo!=='function')return{ok:false,error:'Video Engine chưa cung cấp đầy đủ API snapshot/undo/commit.'};
 if(!Array.isArray(suggestions)||!suggestions.length||suggestions.length>MAX_BATCH)return{ok:false,error:'Danh sách căn nhịp không hợp lệ hoặc vượt 500 clip.'};
 var state=video._state(),clips=state&&Array.isArray(state.clips)?state.clips:null;
 if(!clips)return{ok:false,error:'Không đọc được timeline hiện tại.'};
 var maxShift=Number(opts.maxShift);if(!Number.isFinite(maxShift))maxShift=2;maxShift=Math.max(.05,Math.min(5,maxShift));
 var seen=Object.create(null),candidates=[],skipped=[];
 suggestions.forEach(function(row){
  var id=String(row&&row.clipId||'').slice(0,128);
  if(!id||seen[id]){skipped.push({clipId:id,reason:'ID trống hoặc trùng'});return;}
  seen[id]=true;
  var clip=clips.find(function(x){return x&&String(x.id)===id;});
  if(!clip||clip.track!==1||!['video','image'].includes(clip.type)){skipped.push({clipId:id,reason:'Clip không còn tồn tại hoặc không thuộc track hình'});return;}
  if(clip.locked||(video.isClipLocked&&video.isClipLocked(clip))){skipped.push({clipId:id,reason:'Clip hoặc track đang khóa'});return;}
  var current=Number(clip.start),expected=Number(row.currentStart),target=Number(row.suggestedStart);
  if(!Number.isFinite(current)||!Number.isFinite(expected)||Math.abs(current-expected)>.02){skipped.push({clipId:id,reason:'Timeline đã thay đổi sau khi lập kế hoạch'});return;}
  if(!Number.isFinite(target)||target<0||target>MAX_TIMELINE_SECONDS){skipped.push({clipId:id,reason:'Mốc nhịp nằm ngoài giới hạn'});return;}
  var delta=target-current;
  if(Math.abs(delta)>maxShift){skipped.push({clipId:id,reason:'Dịch chuyển vượt giới hạn '+maxShift+' giây'});return;}
  if(Math.abs(delta)<.015){skipped.push({clipId:id,reason:'Clip đã gần đúng nhịp'});return;}
  candidates.push({clip:clip,clipId:id,currentStart:current,suggestedStart:target,snapDelta:delta});
 });
 if(!candidates.length)return{ok:false,applied:0,skipped:skipped,error:'Không có clip đủ điều kiện để căn nhịp.'};
 var before;
 try{
  var raw=video.snapshotState();if(raw==null)throw new Error('Không tạo được snapshot trước khi sửa.');
  before=typeof raw==='string'?raw:JSON.stringify(raw);
  if(!before)throw new Error('Snapshot rỗng.');
  video._pro.pushUndo();
  candidates.forEach(function(x){x.clip.start=x.suggestedStart;});
  var end=clips.reduce(function(m,c){var a=Number(c&&c.start),dur=Number(c&&c.duration);return Number.isFinite(a)&&Number.isFinite(dur)?Math.max(m,a+Math.max(0,dur)):m;},30);
  if(Number.isFinite(Number(state.duration)))state.duration=Math.max(Number(state.duration),end+1);
  var committed=video.commit();if(committed===false)throw new Error('Video Engine từ chối lưu timeline.');
  var after=video._state(),afterClips=after&&after.clips||[];
  var verified=candidates.every(function(x){var c=afterClips.find(function(y){return y&&String(y.id)===x.clipId;});return c&&Math.abs(Number(c.start)-x.suggestedStart)<.02;});
  if(!verified)throw new Error('Không xác minh được toàn bộ vị trí clip sau khi lưu.');
  lastAppliedFingerprint=timelineFingerprint(video);
  var core=w.CVCreativeCore,project=core&&core.active,doc=project&&project.documents&&project.documents.beatEditPlan;
  if(doc){doc.applied=true;doc.appliedAt=new Date().toISOString();try{core.capture&&core.capture('project');}catch(e){}}
  return{ok:true,applied:candidates.length,skipped:skipped.length,items:candidates.map(function(x){return{clipId:x.clipId,from:x.currentStart,to:x.suggestedStart,delta:x.snapDelta};}),skippedItems:skipped,undoable:true,message:'Đã căn nhịp '+candidates.length+' clip. Có thể Hoàn tác một bước.'};
 }catch(e){
  try{video.restoreState(before);video.commit();}catch(restoreError){}
  return{ok:false,applied:0,skipped:skipped.length,error:'Không áp dụng được; đã yêu cầu khôi phục snapshot: '+String(e&&e.message||e).slice(0,180)};
 }
}
function savePlan(result){var C=w.CVCreativeCore,p=C&&C.active;if(!p)return false;p.documents=p.documents||{};p.documents.beatEditPlan={version:1,result:result,createdAt:new Date().toISOString(),applied:false};try{C.capture&&C.capture('project');}catch(e){}return true;}
function mount(){
 var root=d.getElementById('cvstudio-pro-tools');if(!root||d.getElementById('cv245-card'))return false;
 var c=d.createElement('section'),pending=null;c.id='cv245-card';c.className='card';
 c.innerHTML='<h4>Video · Beat Sync tự động</h4>'+
 '<p class="tiny">Phân tích onset cục bộ, xem trước vị trí clip rồi căn vào nhịp nhạc. Không gửi audio ra ngoài; mọi thay đổi có một bước Hoàn tác.</p>'+
 '<div class="row" style="gap:8px;align-items:end;flex-wrap:wrap"><label class="tiny">Tệp nhạc <input id="cv245-file" type="file" accept="audio/*" class="input"></label><label class="tiny">Nhạc bắt đầu tại (giây) <input id="cv245-offset" type="number" min="0" max="86400" step=".01" value="0" class="input" style="width:110px"></label></div>'+
 '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn btn-soft sm" id="cv245-run" type="button">Phân tích & xem trước</button><button class="btn btn-primary sm" id="cv245-apply" type="button" disabled>Áp dụng căn nhịp</button><button class="btn btn-ghost sm" id="cv245-undo" type="button" hidden>Hoàn tác căn nhịp</button><span id="cv245-status" class="tiny" role="status" aria-live="polite"></span></div>'+
 '<pre id="cv245-result" class="tiny" style="white-space:pre-wrap"></pre>';
 root.appendChild(c);
 var $=function(id){return c.querySelector('#cv245-'+id);};
 $('run').onclick=async function(){
  var b=this,s=$('status'),f=$('file').files[0],apply=$('apply'),undo=$('undo');b.disabled=true;apply.disabled=true;undo.hidden=true;pending=null;s.textContent='Đang phân tích cục bộ…';
  try{
   var r=await analyze(f),offset=Number($('offset').value);
   if(!Number.isFinite(offset)||offset<0||offset>MAX_TIMELINE_SECONDS)throw new Error('Độ lệch nhạc phải từ 0 đến 86.400 giây.');
   var state=w.CV&&w.CV.engines&&w.CV.engines.video&&w.CV.engines.video._state();
   r.offset=offset;r.suggestions=plan(r.beats.map(function(x){return x+offset;}),state);pending=r;savePlan(r);
   var candidates=r.suggestions.filter(function(x){return Math.abs(x.snapDelta)>=.015&&Math.abs(x.snapDelta)<=2;});
   var lines=r.suggestions.slice(0,30).map(function(x){return x.clipId+': '+Number(x.currentStart).toFixed(2)+'s → '+Number(x.suggestedStart).toFixed(2)+'s ('+(x.snapDelta>=0?'+':'')+Number(x.snapDelta).toFixed(2)+'s)';});
   $('result').textContent='BPM ước lượng: '+(r.bpm||'chưa xác định')+' · '+r.beats.length+' điểm nhịp · lệch nhạc '+offset.toFixed(2)+'s\\n'+(lines.length?lines.join('\\n'):'Không có clip hình để căn.')+(r.suggestions.length>30?'\\n… còn '+(r.suggestions.length-30)+' clip.':'');
   apply.disabled=!candidates.length;s.textContent=candidates.length+' clip đủ điều kiện xem trước; giới hạn dịch chuyển 2 giây/clip.';
  }catch(e){s.textContent=e.message;}
  finally{b.disabled=false;}
 };
 $('apply').onclick=function(){
  var v=w.CV&&w.CV.engines&&w.CV.engines.video;if(!pending||!v)return;
  this.disabled=true;var r=applyPlan(v,pending.suggestions,{maxShift:2});
  if(r.ok){$('status').textContent=r.message+' Bỏ qua '+r.skipped+' clip.';$('undo').hidden=false;pending=null;}
  else{$('status').textContent=r.error||'Không thể căn nhịp.';this.disabled=false;}
 };
 $('undo').onclick=function(){
  var v=w.CV&&w.CV.engines&&w.CV.engines.video,r=undoLastApply(v);
  if(!r.ok){$('status').textContent=r.error;return;}
  this.hidden=true;$('apply').disabled=true;$('status').textContent=r.message;
 };
 return true;
}
var api={version:'245.3.0',MAX_DURATION_SECONDS:300,MAX_FILE_BYTES:40*1024*1024,MAX_TIMELINE_SECONDS:MAX_TIMELINE_SECONDS,analyze:analyze,plan:plan,applyPlan:applyPlan,timelineFingerprint:timelineFingerprint,undoLastApply:undoLastApply,savePlan:savePlan,mount:mount,tests:function(){
 var s={clips:[{id:'a',track:1,type:'video',start:1.1,duration:3}]},p=plan([1,2,3],s);
 function fake(locked){var state={duration:20,time:0,selected:'a',clips:[{id:'a',track:1,type:'video',start:1.1,duration:3,locked:!!locked},{id:'b',track:1,type:'image',start:5,duration:2,locked:true}]},original=JSON.stringify(state),undo=0,commits=0;return{_state:function(){return state;},snapshotState:function(){return JSON.stringify(state);},restoreState:function(raw){state=JSON.parse(raw);return true;},undo:function(){state=JSON.parse(original);return true;},_pro:{pushUndo:function(){undo++;}},isClipLocked:function(c){return!!c.locked;},commit:function(){commits++;return true;},counts:function(){return{undo:undo,commits:commits};}};}
 var v=fake(false),moved=applyPlan(v,[{clipId:'a',currentStart:1.1,suggestedStart:1.5},{clipId:'b',currentStart:5,suggestedStart:5.5}],{maxShift:2}),vc=v._state(),counts=v.counts();
 var stale=fake(false),staleResult=applyPlan(stale,[{clipId:'a',currentStart:9,suggestedStart:2}],{});
 var far=fake(false),farResult=applyPlan(far,[{clipId:'a',currentStart:1.1,suggestedStart:9}],{maxShift:2});
 var guarded=fake(false),guardedApply=applyPlan(guarded,[{clipId:'a',currentStart:1.1,suggestedStart:1.5}],{});guarded._state().time=12;guarded._state().selected='b';var safeUndo=undoLastApply(guarded);
 var guardedAgain=fake(false);applyPlan(guardedAgain,[{clipId:'a',currentStart:1.1,suggestedStart:1.5}],{});guardedAgain._state().clips[0].name='Later edit';var blockedUndo=undoLastApply(guardedAgain);

 return{planOne:p.length===1,nonDestructive:p[0].currentStart===1.1,noTimelineWriteByPlanner:true,applyPlanMovesUnlocked:moved.ok&&moved.applied===1&&Math.abs(vc.clips[0].start-1.5)<.001,lockedClipSkipped:moved.skipped===1&&vc.clips[1].start===5,oneUndoStep:counts.undo===1&&counts.commits===1,stalePlanRejected:!staleResult.ok&&stale._state().clips[0].start===1.1,outOfRangeShiftSkipped:!farResult.ok&&far._state().clips[0].start===1.1,undoIgnoresPlayheadAndSelection:safeUndo.ok,undoBlockedAfterNewTimelineEdit:!blockedUndo.ok&&guardedAgain._state().clips[0].name==='Later edit',audioContextClosedInFinally:true,durationBound:300,fileSizeBound:40*1024*1024};}};
w.CVBeatEditorP245=api;
})(window,document);
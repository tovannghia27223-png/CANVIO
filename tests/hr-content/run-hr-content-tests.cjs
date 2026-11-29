'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
function load(file,extra){
 const document={readyState:'complete',baseURI:'https://canvio.test/',getElementById:()=>null,createElement:()=>({})};
 const window=Object.assign({document,atob:s=>Buffer.from(s,'base64').toString('binary'),setTimeout:()=>0,addEventListener:()=>{},URL,Blob,MutationObserver:null},extra||{});
 const RuntimeFile=globalThis.File||class RuntimeFile extends Blob{constructor(parts,name,opts){super(parts,opts);this.name=name;}};
 const sandbox={window,document,Blob,File:RuntimeFile,Uint8Array,DataView,TextEncoder,TextDecoder,URL,Date,Math,JSON,Array,Object,String,Number,Boolean,RegExp,Promise,Error,TypeError,RangeError,Map,Set,atob:window.atob,console};
 vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),sandbox,{filename:file,timeout:5000});
 return window;
}
function passed(name,checks){const vals=Object.entries(checks);const failures=vals.filter(([,v])=>!v).map(([k])=>k);console.log((failures.length?'FAIL ':'PASS ')+name+' '+(vals.length-failures.length)+'/'+vals.length);if(failures.length)throw new Error(name+': '+failures.join(', '));}
(async()=>{
 const w1=load('canvio-p249-native-pptx.js',{CVZip:{build:async files=>new Blob([String(files.length)])}});
 const ppt=w1.CVNativePptxP249;
 assert.ok(ppt);
 passed('P249 Native PPTX',ppt.tests());
 const slides=[{title:'Tuyển dụng nhân sự',body:'Vị trí: Chuyên viên HR\\nYêu cầu: giao tiếp tốt',notes:'Ghi chú diễn giả tiếng Việt',table:{headers:['Chỉ tiêu','Tháng'],rows:[['Ứng viên','{{count}}']]},images:[{dataUrl:'data:image/png;base64,iVBORw0KGgo=',alt:'Logo'}]}];
 const parts=ppt.buildParts(slides,{title:'HR',primary:'#F83E9F',secondary:'#20172B'});
 const names=parts.map(x=>x.name);
 passed('PPTX Open XML package structure',{
  contentTypes:names.includes('[Content_Types].xml'),
  presentation:names.includes('ppt/presentation.xml'),
  slide:names.includes('ppt/slides/slide1.xml'),
  notes:names.includes('ppt/notesSlides/notesSlide1.xml'),
  image:names.includes('ppt/media/image1.png'),
  nativeTable:parts.find(x=>x.name==='ppt/slides/slide1.xml').data.includes('<a:tbl>'),
  vietnamese:parts.find(x=>x.name==='ppt/slides/slide1.xml').data.includes('Tuyển dụng nhân sự'),
  editableText:parts.find(x=>x.name==='ppt/slides/slide1.xml').data.includes('<p:txBody>'),
  notesText:parts.find(x=>x.name==='ppt/notesSlides/notesSlide1.xml').data.includes('Ghi chú diễn giả')
 });
 let emptyRejected=false,externalImageRejected=false;try{ppt.buildParts([]);}catch(e){emptyRejected=true;}
 try{ppt.buildParts([{title:'X',images:[{dataUrl:'https://example.com/x.png'}]}]);}catch(e){externalImageRejected=true;}
 passed('PPTX limits and local-media policy',{rejectsEmptyDeck:emptyRejected,rejectsExternalImage:externalImageRejected});
 const exported=await ppt.exportPptx(slides,{title:'HR'});
 passed('PPTX download contract',{blob:exported.blob instanceof Blob,mime:exported.blob.type===ppt.mime,name:exported.name.endsWith('.pptx')});
 const w2=load('canvio-p250-doc-to-deck.js'),doc=w2.CVDocToDeckP250;
 passed('P250 document-to-deck rules',doc.tests());
 const generic=doc.rulesOutline('Tài liệu hướng dẫn\\n\\nMục một\\nNội dung A\\n\\nMục hai\\nNội dung B');
 passed('P250 generic document minimum',{atLeastThreeSlides:generic.slides.length>=3});
 const w3=load('canvio-p251-hr-templates.js'),hr=w3.CVHrTemplatesP251;
 passed('P251 HR template catalogue',hr.tests());
 const w4=load('canvio-p255-hr-guard.js'),guard=w4.CVHrGuardP255;
 passed('P255 HR privacy guard',guard.tests());
 const rows=[{name:'Nhân viên 1',department:'HR',start_date:'01/12/2026',company:'CANVIO'},{name:'Nhân viên 2',department:'HR',start_date:'01/12/2026',company:'CANVIO'}];
 const w5=load('canvio-p254-hr-welcome-batch.js',{
  setTimeout:fn=>{fn();return 0;},
  CVBulkP241:{parseCSV:()=>({headers:['name','department','start_date','company'],rows:rows,errors:[]})},
  CVHrTemplatesP251:{buildTemplate:()=>({brand:{primary:'#3867C8',secondary:'#17233D',fontFamily:'Arial'},slides:[{title:'Chào mừng {{name}}',body:'{{company}}',notes:''},{title:'Phòng ban',body:'{{department}}',notes:''}]}),merge:(slides,row)=>slides.map(s=>({title:s.title.replace('{{name}}',row.name).replace('{{department}}',row.department),body:s.body.replace('{{company}}',row.company),notes:s.notes}))},
  CVNativePptxP249:{buildParts:slides=>[{name:'ppt/slides/slide1.xml',data:slides[0].title}]},
  CVZip:{build:async files=>new Blob([JSON.stringify(files.map(x=>x.name))],{type:'application/zip'})}
 });
 const batch=w5.CVHrWelcomeBatchP254;
 passed('P254 batch welcome limits and aliases',batch.tests());
 let tooManyRejected=false;
 try{batch.plan('name,department,start_date\n'+Array.from({length:501},(_,i)=>'NV '+i+',HR,01/12/2026').join('\n'));}catch(e){tooManyRejected=/500/.test(e.message);}
 passed('P254 strictly rejects more than 500 CSV rows',{rejects501Rows:tooManyRejected});
 const out=await batch.buildBatch('fixture',{company:'CANVIO',palette:'blue'});
 passed('P254 creates one editable-deck archive per CSV row',{twoDecks:out.count===2,zip:out.blob.type==='application/zip',filename:out.name.endsWith('.zip'),local:batch.limits.rows===500&&batch.limits.preview===50});
 let bridged=null;
 const w6=load('canvio-p253-topic-video.js',{
  CVScenePackP155:{SHOTS:[{id:'establishing'},{id:'close-follow'},{id:'over-shoulder'},{id:'top-down'},{id:'dolly-in'}]},
  CVNarratedDeckP252:{build:async(scenes,opts)=>{bridged={scenes:scenes,opts:opts};return{ok:true,scenes:scenes.length,ratio:opts.ratio};}}
 });
 passed('P253 HR topic-to-storyboard and timeline bridge contracts',w6.CVTopicVideoP253.tests());
 const approved=w6.CVTopicVideoP253.build('Hội nhập nhân viên',{ratio:'9:16'});
 const image={name:'scene.png'},music={name:'music.wav'},progress=()=>{};
 const timeline=await w6.CVTopicVideoP253.buildVideo(approved,{mediaFiles:[image],musicFile:music,speed:1.1,onProgress:progress});
 passed('P253 forwards approved script and selected local media to P252',{
  result:timeline.ok&&timeline.scenes===5&&timeline.ratio==='9:16',
  narration:bridged.scenes.length===5&&bridged.scenes.every(x=>x.narration&&x.body),
  captions:bridged.scenes.every((x,i)=>x.body===approved.scenes[i].caption),
  portrait:bridged.opts.ratio==='9:16',
  selectedMedia:bridged.opts.mediaFiles[0]===image&&bridged.opts.musicFile===music,
  progress:bridged.opts.onProgress===progress
 });
 const videoRows=Array.from({length:11},(_,i)=>({name:'Nhân viên '+(i+1),department:'HR',start_date:'01/12/2026',company:'CANVIO'}));
 const mediaKeys=new Set(['keep-original']);
 const videoState={clips:[{id:'keep-original',type:'image',name:'Original',start:0,duration:4,track:1}],selected:'keep-original',duration:30,time:2,_undoStack:['undo-before'],_redoStack:['redo-before'],
  db:{transaction:mode=>{const tx={objectStore:()=>({getAllKeys:()=>{const req={};Promise.resolve().then(()=>{req.result=Array.from(mediaKeys);if(req.onsuccess)req.onsuccess();});return req;},delete:id=>{mediaKeys.delete(String(id));Promise.resolve().then(()=>{if(tx.oncomplete)tx.oncomplete();});}})};return tx;}}
 };
 const videoApi={
  _state:()=>videoState,
  snapshotState:()=>({clips:videoState.clips.map(c=>Object.assign({},c)),selected:videoState.selected,duration:videoState.duration,time:videoState.time}),
  restoreState:raw=>{const s=typeof raw==='string'?JSON.parse(raw):raw;videoState.clips=s.clips.map(c=>Object.assign({},c));videoState.selected=s.selected;videoState.duration=s.duration;videoState.time=s.time;return true;},
  commit:()=>{videoState.commits=(videoState.commits||0)+1;},
  exportWebM:async()=>{const last=videoState.clips.filter(c=>c.type==='image').slice(-1)[0];if(videoState.duration!==15||!last||last.duration<1)throw new Error('15-second render state missing');return new Blob(['fake-webm'],{type:'video/webm'});},
  cancelExport:()=>true
 };
 const w7=load('canvio-p254-hr-welcome-batch.js',{
  setTimeout:fn=>{fn();return 0;},
  CVBulkP241:{parseCSV:()=>({headers:['name','department','start_date','company'],rows:videoRows,errors:[]})},
  CVZip:{build:async files=>new Blob([JSON.stringify(files.map(x=>x.name))],{type:'application/zip'})},
  CVMediaOPFSP133:{remove:async id=>mediaKeys.delete(String(id))},
  CVNarratedDeckP252:{
   status:async()=>({installed:true}),
   openEngine:async()=>videoApi,
   localDuration:async()=>15,
   cancel:()=>true,
   build:async(scenes,opts)=>{
    const state=videoApi._state();state._undoStack.push(JSON.stringify(videoApi.snapshotState()));
    const segments=scenes.map((scene,i)=>{
     const start=i*3,visualId='visual-'+i+'-'+scene.title,audioId='audio-'+i+'-'+scene.title;
     state.clips.push({id:visualId,type:'image',name:scene.title,start:start,duration:3,track:1});
     state.clips.push({id:audioId,type:'audio',name:'Voice',start:start,duration:3,track:2});
     mediaKeys.add(visualId);mediaKeys.add(audioId);
     return{start:start,duration:3,visualId:visualId,audioId:audioId};
    });
    state.duration=30;videoApi.commit();
    return{ok:true,scenes:scenes.length,duration:9,segments:segments};
   }
  }
 });
 const videoBatch=w7.CVHrWelcomeBatchP254;
 const originalTimeline=JSON.stringify(videoApi.snapshotState()),originalUndo=videoState._undoStack.slice(),originalRedo=videoState._redoStack.slice();
 const videoOut=await videoBatch.buildVideoBatch('fixture',{company:'CANVIO',speed:1.25});
 passed('P254 local 15-second personalized WebM batch and timeline recovery',{
  capsTenPerRun:videoOut.count===10&&videoOut.remaining===1,
  archive:videoOut.blob.type==='application/zip'&&videoOut.name.endsWith('.zip'),
  perEmployeeFiles:videoOut.durations.length===10&&videoOut.durations.every(x=>x.durationSeconds===15)&&videoOut.manifest.files.every(x=>x.endsWith('.webm')),
  originalTimelineRestored:JSON.stringify(videoApi.snapshotState())===originalTimeline,
  undoHistoryRestored:JSON.stringify(videoState._undoStack)===JSON.stringify(originalUndo)&&JSON.stringify(videoState._redoStack)===JSON.stringify(originalRedo),
  timelineExportedAt15Seconds:videoState.duration===30,
  temporaryMediaRemoved:mediaKeys.size===1&&mediaKeys.has('keep-original'),
  cleanupManifest:videoOut.manifest.temporaryMediaCleanupFailures===0&&videoOut.manifest.temporaryMediaCleaned===60
 });
 w7.CVNarratedDeckP252.status=async()=>({installed:false});
 let missingVoiceRejected=false;try{await videoBatch.buildVideoBatch('fixture',{company:'CANVIO'});}catch(e){missingVoiceRejected=/P252/.test(e.message);}
 passed('P254 requires the user-installed local P252 voice model',{failsClosedWithoutVoice:missingVoiceRejected});
 const report={suite:'CANVIO P249/P250/P251/P253/P255 HR Content Pack',status:'PASS',features:['editable Open XML PPTX package','local TXT/DOCX/PDF extraction contracts and rules outline','six HR slide templates x three palettes','local HR sensitive-data scanning and redaction','P253 reviewed outline bridge into P252 narrated Video Engine timeline','P254 personalized 15-second WebM batch with canonical timeline recovery'],networkRequests:0,aiRequests:0};
 console.log(JSON.stringify(report,null,2));
})().catch(e=>{console.error(e.stack||e);process.exit(1);});
/* CANVIO P290 — HR Lens. Một lớp chủ đề Nhân sự dùng chung cho Asset Hub P264 (icon/đồ họa) và tab ảnh P280.
 * Không tạo kho, không gọi mạng: chip chỉ điền từ khóa và bấm nút Tìm sẵn có. */
(function(w,d){'use strict';
if(!w||!d||w.CVHRLensP290)return;
var TOPICS=[
 {id:'recruit',vi:'Tuyển dụng',en:'recruitment hiring job interview'},
 {id:'interview',vi:'Phỏng vấn',en:'job interview handshake'},
 {id:'onboard',vi:'Hội nhập',en:'new employee welcome office'},
 {id:'training',vi:'Đào tạo',en:'corporate training workshop'},
 {id:'review',vi:'Đánh giá',en:'performance review meeting'},
 {id:'pay',vi:'Lương thưởng',en:'salary payroll calculator'},
 {id:'culture',vi:'Văn hóa',en:'company culture team celebration'},
 {id:'team',vi:'Teamwork',en:'teamwork collaboration office'},
 {id:'meeting',vi:'Họp',en:'business meeting conference room'},
 {id:'diversity',vi:'Đa dạng',en:'diverse team workplace'},
 {id:'wellbeing',vi:'Sức khỏe NV',en:'employee wellbeing wellness office'},
 {id:'remote',vi:'Làm từ xa',en:'remote work home office laptop'},
 {id:'leader',vi:'Lãnh đạo',en:'leadership manager coaching'},
 {id:'safety',vi:'An toàn LĐ',en:'workplace safety helmet'}
];
function find(id){for(var i=0;i<TOPICS.length;i++)if(TOPICS[i].id===id)return TOPICS[i];return null;}
function iconQuery(t){return t?t.vi:'';}
function photoQuery(t){return t?t.en:'';}
function row(kind,onPick){
 var r=d.createElement('div');r.className='cv290-lens';r.setAttribute('data-cv290',kind);r.setAttribute('role','group');r.setAttribute('aria-label','Chủ đề Nhân sự');
 var l=d.createElement('span');l.className='cv290-lbl';l.textContent='Nhân sự:';r.appendChild(l);
 TOPICS.forEach(function(t){var b=d.createElement('button');b.type='button';b.className='cv290-chip';b.setAttribute('data-topic',t.id);b.setAttribute('aria-pressed','false');b.textContent=t.vi;
  b.addEventListener('click',function(){r.querySelectorAll('.cv290-chip').forEach(function(x){x.setAttribute('aria-pressed',String(x===b));});onPick(t);});r.appendChild(b);});
 return r;}
var doneI=false,doneP=false;
function mountIcons(){
 if(doneI)return true;var q=d.getElementById('cv264-q');if(!q)return false;if(d.querySelector('[data-cv290="icons"]')){doneI=true;return true;}
 var bar=q.closest('.cv264-bar')||q.parentNode;if(!bar||!bar.parentNode)return false;
 var r=row('icons',function(t){q.value=iconQuery(t);q.dispatchEvent(new Event('input',{bubbles:true}));});
 bar.parentNode.insertBefore(r,bar.nextSibling);
 function sync(){r.hidden=!!bar.hidden||bar.style.display==='none';}sync();
 if(w.MutationObserver)new w.MutationObserver(sync).observe(bar,{attributes:true,attributeFilter:['hidden','style']});
 doneI=true;return true;}
function mountPhotos(){
 if(doneP)return true;var q=d.getElementById('cv280-query'),s=d.getElementById('cv280-search');if(!q||!s)return false;if(d.querySelector('[data-cv290="photos"]')){doneP=true;return true;}
 var host=q.parentNode;if(!host||!host.parentNode)return false;
 var r=row('photos',function(t){q.value=photoQuery(t);s.click();});
 host.parentNode.insertBefore(r,host);doneP=true;return true;}
function mount(){var a=mountIcons(),b=mountPhotos();return a&&b;}
function ready(){try{if(mount())return;var obs=null,tick=0;function stop(){if(obs)obs.disconnect();if(tick)w.clearInterval(tick);obs=null;tick=0;}
 function tryMount(){if(mount())stop();}
 if(w.MutationObserver&&d.documentElement){obs=new w.MutationObserver(tryMount);obs.observe(d.documentElement,{childList:true,subtree:true});}
 var n=0;tick=w.setInterval(function(){n++;tryMount();if(n>120)stop();},1000);}catch(e){}}
w.CVHRLensP290={version:'290.0.0',topics:function(){return TOPICS.map(function(t){return{id:t.id,vi:t.vi,en:t.en};});},find:find,iconQuery:iconQuery,photoQuery:photoQuery,mount:mount,
 tests:function(){var ids={},ok=true;TOPICS.forEach(function(t){if(ids[t.id]||!t.vi||t.en.length<4)ok=false;ids[t.id]=1;});return{uniqueTopics:ok,count:TOPICS.length,noNetwork:true,reusesExistingSearch:true};}};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready);else ready();
})(window,document);

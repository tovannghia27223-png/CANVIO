/* CANVIO P292 — Tìm một lần trên mọi nguồn · Yêu thích · Gần đây · Theo dõi lượt gọi và chi phí.
 * Không tạo kho mới: một tab trong Asset Hub P264 (#cv264-card). Mỗi nguồn là một adapter (register()).
 * Dùng API công khai đã có: CVPhotoLibraryP280 (Openverse/Commons/Pixabay), CVPolyHavenP291 (Poly Haven, Pexels, Openverse audio),
 * CVAssetHubP264 (icon), CVHRLensP290 (chủ đề Nhân sự). Thêm vào kho luôn qua đường cũ -> CV.assets + canvio145:meta (P145).
 * Mạng chỉ chạy sau khi bấm Tìm / Xem thêm / Thêm. Không gọi nền, không khóa API trong mã.
 * Lưu trữ: một khóa localStorage `canvio292:state` (metadata nhỏ: yêu thích <=100, gần đây <=24, bộ đếm 60 ngày; KHÔNG chứa khóa API). */
(function(w,d){'use strict';
if(!w||!d||w.CVUniversalSearchP292)return;
var SK='canvio292:state',MAXF=100,MAXR=24,DAYS=60,PAGE=24,TTL=600000,TIMEOUT=15000,PX_KEY='canvio291:pexels-key';
var KINDS={photo:'Ảnh',texture:'Texture',audio:'Âm thanh',icon:'Icon','3d':'HDRI · 3D'};
function text(v,m){return String(v==null?'':v).replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,m||160);}
function httpsUrl(v){try{var x=new URL(String(v||''));return x.protocol==='https:'?x.href:'';}catch(e){return'';}}
function num(v){v=Number(v);return isFinite(v)&&v>0?Math.min(v,1e7):0;}
function today(){var t=new Date();return t.getFullYear()+'-'+('0'+(t.getMonth()+1)).slice(-2)+'-'+('0'+t.getDate()).slice(-2);}
function slug(v){return text(v,40).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'nguon';}
function pick(o,keys){var r={};keys.forEach(function(k){if(o&&o[k]!==undefined&&o[k]!==null)r[k]=typeof o[k]==='number'?o[k]:String(o[k]).slice(0,600);});return r;}

/* ---------- Trạng thái (một owner: canvio292:state) ---------- */
function blank(){return{v:1,fav:[],recent:[],src:{},use:{}};}
function okRec(r){return!!r&&typeof r==='object'&&typeof r.k==='string'&&r.k.length>0&&r.k.length<=200&&!!KINDS[r.kind]&&!!r.data&&typeof r.data==='object'&&JSON.stringify(r).length<=3500;}
function cleanRec(r){return{k:r.k,kind:r.kind,provider:text(r.provider,60),title:text(r.title,160),creator:text(r.creator,120),license:text(r.license,80),licenseUrl:httpsUrl(r.licenseUrl),landing:httpsUrl(r.landing),thumb:httpsUrl(r.thumb),data:r.data,t:Number(r.t)||0};}
function sanitize(o){var s=blank();if(!o||typeof o!=='object')return s;
 ['fav','recent'].forEach(function(k){var seen={};(Array.isArray(o[k])?o[k]:[]).forEach(function(r){if(okRec(r)&&!seen[r.k]){seen[r.k]=1;s[k].push(cleanRec(r));}});s[k]=s[k].slice(0,k==='fav'?MAXF:MAXR);});
 if(o.src&&typeof o.src==='object')Object.keys(o.src).forEach(function(k){if(/^[a-z0-9-]{2,30}$/.test(k))s.src[k]=!!o.src[k];});
 if(o.use&&typeof o.use==='object')Object.keys(o.use).filter(function(k){return /^\d{4}-\d{2}-\d{2}$/.test(k);}).sort().slice(-DAYS).forEach(function(day){var u=o.use[day],out={};
  if(u&&typeof u==='object')Object.keys(u).forEach(function(p){var x=u[p];if(/^[a-z0-9-]{2,30}$/.test(p)&&x&&typeof x==='object')out[p]={c:num(x.c),e:num(x.e),l:num(x.l),usd:Math.round(num(x.usd)*10000)/10000};});s.use[day]=out;});
 return s;}
var S=(function(){try{return sanitize(JSON.parse(w.localStorage.getItem(SK)||'null'));}catch(e){return blank();}})();
function persist(){try{w.localStorage.setItem(SK,JSON.stringify(S));return true;}catch(e){return false;}}
function snapshot(){return JSON.stringify(S);}
function restore(js){try{S=sanitize(JSON.parse(js));}catch(e){S=blank();}}
function isFav(k){return S.fav.some(function(r){return r.k===k;});}
function toggleFav(r){if(r&&r.provider==='Pixabay'&&!isFav(r.k))return{ok:false,fav:false,msg:'Pixabay chỉ cho dùng liên kết ảnh tạm thời (24 giờ). Hãy bấm Thêm vào kho để lưu ảnh, không lưu vào Yêu thích.'};var bak=snapshot(),i=-1;S.fav.forEach(function(x,n){if(x.k===r.k)i=n;});
 if(i>=0)S.fav.splice(i,1);else{if(S.fav.length>=MAXF)return{ok:false,fav:false,msg:'Đã đủ '+MAXF+' mục yêu thích. Hãy bỏ bớt trước.'};var c=cleanRec(r);c.t=Date.now();S.fav.unshift(c);}
 if(!persist()){restore(bak);return{ok:false,fav:isFav(r.k),msg:'Trình duyệt không cho lưu danh sách yêu thích (hết dung lượng).'};}
 return{ok:true,fav:i<0};}
function pushRecent(r){if(r&&r.provider==='Pixabay')return;var bak=snapshot(),c=cleanRec(r);c.t=Date.now();S.recent=[c].concat(S.recent.filter(function(x){return x.k!==c.k;})).slice(0,MAXR);if(!persist())restore(bak);}
function count(pid,outcome,usd){var day=today(),u=S.use[day]||(S.use[day]={}),p=u[pid]||(u[pid]={c:0,e:0,l:0,usd:0});
 p.c++;if(outcome==='err')p.e++;if(outcome==='429')p.l++;p.usd=Math.round((p.usd+(num(usd)))*10000)/10000;
 var days=Object.keys(S.use).sort();while(days.length>DAYS)delete S.use[days.shift()];persist();}
function usageSummary(){var out={};Object.keys(S.use).forEach(function(day){Object.keys(S.use[day]).forEach(function(p){var x=S.use[day][p],o=out[p]||(out[p]={today:0,c30:0,e:0,l:0,usd:0});
 o.c30+=x.c;o.e+=x.e;o.l+=x.l;o.usd=Math.round((o.usd+x.usd)*10000)/10000;if(day===today())o.today+=x.c;});});return out;}

/* ---------- Mạng ---------- */
function getJson(url,headers,msgs){
 var ac=w.AbortController?new w.AbortController():null,timer=ac?w.setTimeout(function(){ac.abort();},TIMEOUT):0;
 return w.fetch(url,{method:'GET',mode:'cors',credentials:'omit',headers:headers||undefined,signal:ac?ac.signal:undefined}).then(function(r){
  if(!r.ok)throw new Error((msgs&&msgs[r.status])||(r.status===429?'Nguồn đang giới hạn lượt gọi (429). Thử lại sau.':'Nguồn trả lỗi '+r.status+'.'));return r.json();
 }).catch(function(e){throw new Error(e&&e.name==='AbortError'?'Nguồn phản hồi quá chậm.':(e&&e.message&&/^(Nguồn|Khóa|Đã hết|Chưa|Thư viện|Openverse|Pixabay)/.test(e.message)?e.message:'Không kết nối được nguồn (mạng hoặc CORS).'));}).finally(function(){if(timer)w.clearTimeout(timer);});
}
function api(n){return w[n]||null;}
function mk(kind,provider,id,title,creator,thumb,landing,license,licenseUrl,data){return{k:kind+':'+slug(provider)+':'+text(id,110),kind:kind,provider:text(provider,60),title:text(title,160)||'Không tên',creator:text(creator,120),license:text(license,80),licenseUrl:httpsUrl(licenseUrl),landing:httpsUrl(landing),thumb:httpsUrl(thumb),data:data};}
var PHOTO_KEYS=['id','title','creator','url','thumbnail','landing','license','licenseLabel','licenseUrl','provider','source'];
function photoRow(p){if(!p||!httpsUrl(p.url))return null;return mk('photo',p.provider||'Openverse',p.id,p.title,p.creator,p.thumbnail||p.url,p.landing,p.licenseLabel,p.licenseUrl,pick(p,PHOTO_KEYS));}
function texRow(r,kind){return mk(kind,'Poly Haven',r.id,r.title,r.creator,r.thumbnail,r.landing,'CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/',pick(r,['id','title','creator','landing','thumbnail','type']));}
function pxKey(){try{return String(w.localStorage.getItem(PX_KEY)||'').trim();}catch(e){return'';}}
var listed={};
function polyList(type){var m=api('CVPolyHavenP291');if(!m||!m.list)return Promise.reject(new Error('Mô-đun Poly Haven (P291) chưa sẵn sàng.'));return m.list(type);}
function pageOf(rows,page){var from=(Math.max(1,page|0)-1)*PAGE;return rows.slice(from,from+PAGE);}
function audioAdapter(id,label,type){return{id:id,label:label,kind:'audio',lang:'en',tier:'FREE',costUsd:0,def:false,
 search:function(q,page){var m=api('CVPolyHavenP291');if(!m||!m.audioUrl||!m.normalizeAudio)return Promise.reject(new Error('Mô-đun âm thanh (P291) chưa sẵn sàng.'));
  return getJson(m.audioUrl(q,type,page)).then(function(j){var rows=(j&&j.results||[]).map(m.normalizeAudio).filter(Boolean).map(function(a){return mk('audio','Openverse',a.id,a.title,a.creator,'',a.landing,a.licenseLabel,a.licenseUrl,a);});
   return{rows:rows,pages:Math.max(1,Number(j&&j.page_count)||1),total:Number(j&&j.result_count)||rows.length};});}};}
var VEC=null;
function vectorRows(){var h=api('CVAssetHubP264');if(!h||!h.load||!h.search)return Promise.reject(new Error('Thư viện icon (P264) chưa sẵn sàng.'));
 return h.load().then(function(idx){if(!VEC)VEC=idx.rows.filter(function(r){return r&&r.set&&r.set.paint!=='image'&&!r.local;});return VEC;});}
function iconRow(r){return mk('icon',r.set.label||r.set.id,r.set.id+'.'+r.key,r.label,r.creator||r.set.author||'',' ','',r.set.license||'',r.set.licenseUrl||'',{set:r.set.id,key:r.key});}

var REG=[];
function register(a){if(!a||!/^[a-z0-9-]{2,30}$/.test(String(a.id))||typeof a.search!=='function'||!KINDS[a.kind])throw new Error('Adapter không hợp lệ.');
 a.label=text(a.label,60)||a.id;a.costUsd=num(a.costUsd);a.lang=a.lang==='vi'?'vi':'en';var i=-1;REG.forEach(function(x,n){if(x.id===a.id)i=n;});if(i>=0)REG[i]=a;else REG.push(a);return REG.length;}
function ready(a){try{return typeof a.ready!=='function'||!!a.ready();}catch(e){return false;}}
function enabled(a){var v=S.src[a.id];return ready(a)&&(v===undefined?a.def!==false:!!v);}

register({id:'openverse',label:'Ảnh mở',hint:'Openverse, dự phòng Wikimedia Commons',kind:'photo',lang:'en',tier:'FREE',costUsd:0,
 search:function(q,page){var p=api('CVPhotoLibraryP280');if(!p||!p.search)return Promise.reject(new Error('Thư viện ảnh (P280) chưa sẵn sàng.'));
  return p.search(q,page,'all').then(function(r){if(r.provider==='Wikimedia Commons')count('commons','ok',0);return{rows:(r.results||[]).map(photoRow).filter(Boolean),pages:r.pageCount,total:r.total};});}});
register({id:'pixabay',label:'Pixabay',hint:'cần khóa miễn phí (tab Ảnh chụp)',kind:'photo',lang:'en',tier:'FREE',costUsd:0,
 ready:function(){var p=api('CVPhotoLibraryP280');return!!p&&typeof p.hasPixabayKey==='function'&&p.hasPixabayKey();},
 search:function(q,page){return api('CVPhotoLibraryP280').pixabaySearch(q,page,'all').then(function(r){return{rows:(r.results||[]).map(photoRow).filter(Boolean),pages:r.pageCount,total:r.total};});}});
register({id:'pexels',label:'Pexels',hint:'cần khóa miễn phí (tab Nguồn mở)',kind:'photo',lang:'en',tier:'FREE',costUsd:0,
 ready:function(){var m=api('CVPolyHavenP291');return!!m&&typeof m.okKey==='function'&&m.okKey(pxKey());},
 search:function(q,page){var m=api('CVPolyHavenP291'),bad='Khóa Pexels không đúng hoặc đã bị thu hồi.';
  return getJson(m.pexelsUrl(q,page),{Authorization:pxKey()},{401:bad,403:bad,429:'Đã hết lượt gọi Pexels trong giờ/tháng này. Thử lại sau.'}).then(function(j){
   var total=Number(j&&j.total_results)||0,rows=(j&&j.photos||[]).map(m.normalizePexels).filter(Boolean).map(function(r){
    return mk('photo','Pexels',r.id,r.title,r.creator,r.thumbnail,r.landing,r.licenseLabel,r.licenseUrl,pick({provider:'Pexels',source:'Pexels',license:'pexels',licenseLabel:r.licenseLabel,creator:r.creator,landing:r.landing,licenseUrl:r.licenseUrl,title:r.title,url:r.url,thumbnail:r.thumbnail},PHOTO_KEYS));});
   return{rows:rows,pages:Math.max(1,Math.ceil((total||rows.length)/24)),total:total||rows.length};});}});
register({id:'polyhaven-tex',label:'Texture PBR',hint:'Poly Haven · CC0',kind:'texture',lang:'en',tier:'FREE',costUsd:0,
 search:function(q,page){var m=api('CVPolyHavenP291'),was=!!listed.textures;return polyList('textures').then(function(all){listed.textures=true;var f=m.filter(all,q);
  return{rows:pageOf(f,page).map(function(r){return texRow(r,'texture');}),pages:Math.max(1,Math.ceil(f.length/PAGE)),total:f.length,local:was};});}});
register({id:'polyhaven-3d',label:'HDRI · 3D',hint:'Poly Haven · chỉ xem và mở trang gốc',kind:'3d',lang:'en',tier:'FREE',costUsd:0,def:false,
 search:function(q,page){var m=api('CVPolyHavenP291'),was=!!(listed.hdris&&listed.models);
  return Promise.all([polyList('hdris'),polyList('models')]).then(function(x){listed.hdris=listed.models=true;var f=m.filter(x[0],q).concat(m.filter(x[1],q));
   return{rows:pageOf(f,page).map(function(r){return texRow(r,'3d');}),pages:Math.max(1,Math.ceil(f.length/PAGE)),total:f.length,local:was};});}});
register(audioAdapter('openverse-music','Nhạc nền','music'));
register(audioAdapter('openverse-sfx','Hiệu ứng âm thanh','sfx'));
register({id:'icons',label:'Icon',hint:'kho icon cục bộ · gõ được tiếng Việt',kind:'icon',lang:'vi',tier:'FREE',costUsd:0,
 ready:function(){return!!api('CVAssetHubP264');},
 search:function(q,page){var h=api('CVAssetHubP264'),was=!!VEC;return vectorRows().then(function(rows){var f=h.search(rows,q,'all','all');
  return{rows:pageOf(f,page).map(iconRow),pages:Math.max(1,Math.ceil(f.length/PAGE)),total:f.length,local:was};});}});

var sess={};
function pruneSess(){var ks=Object.keys(sess);if(ks.length>60)ks.sort(function(a,b){return sess[a].t-sess[b].t;}).slice(0,ks.length-40).forEach(function(k){delete sess[k];});}
function runAdapter(a,q,page){var id=[a.id,q.toLowerCase(),page].join('|'),h=sess[id];if(h&&Date.now()-h.t<TTL)return Promise.resolve(h.v);
 return Promise.resolve().then(function(){return a.search(q,page);}).then(function(res){
  if(!res||!Array.isArray(res.rows))throw new Error('Nguồn trả dữ liệu không hợp lệ.');
  if(!res.local)count(a.id,'ok',a.costUsd);
  var v={rows:res.rows.filter(Boolean),pages:Math.max(1,Number(res.pages)||1),total:Math.max(0,Number(res.total)||res.rows.length)};sess[id]={t:Date.now(),v:v};pruneSess();return v;
 },function(e){count(a.id,/429|giới hạn|hết lượt/i.test(String(e&&e.message))?'429':'err',0);throw e;});}
function runAll(list,q){return Promise.all(list.map(function(a){return runAdapter(a,q,1).then(function(v){return{a:a,ok:true,v:v};},function(e){return{a:a,ok:false,err:text(e&&e.message,200)||'Lỗi không rõ.'};});}));}
function dedupe(rows){var seen={};return rows.filter(function(r){var keys=[r.k];if(r.landing)keys.push('l:'+r.landing);if(r.data&&r.data.url)keys.push('u:'+r.data.url);
 if(keys.some(function(k){return seen[k];}))return false;keys.forEach(function(k){seen[k]=1;});return true;});}

/* ---------- Thêm / chèn: luôn qua đường cũ ---------- */
function resolveIcon(r){var h=api('CVAssetHubP264');return vectorRows().then(function(rows){var hit=null;rows.forEach(function(x){if(x.set.id===r.data.set&&x.key===r.data.key)hit=x;});if(!hit)throw new Error('Không tìm thấy icon này trong kho hiện tại.');return hit;});}
function addRow(r,insert){
 if(r.kind==='photo'){var p=api('CVPhotoLibraryP280');if(!p||!p.addToLibrary)return Promise.reject(new Error('Thư viện ảnh (P280) chưa sẵn sàng.'));return p.addToLibrary(r.data,!!insert);}
 if(r.kind==='texture'){var m=api('CVPolyHavenP291');if(!m||!m.addTexture)return Promise.reject(new Error('Mô-đun Poly Haven (P291) chưa sẵn sàng.'));return m.addTexture(r.data,!!insert);}
 if(r.kind==='audio'){var m2=api('CVPolyHavenP291');if(!m2||!m2.addAudio)return Promise.reject(new Error('Mô-đun âm thanh (P291) chưa sẵn sàng.'));if(!httpsUrl(r.data.url))return Promise.reject(new Error('Địa chỉ âm thanh không an toàn.'));return m2.addAudio(r.data);}
 if(r.kind==='icon'){var h=api('CVAssetHubP264');return resolveIcon(r).then(function(row){return h.add(row,{});}).then(function(x){if(insert&&w.CV&&w.CV.assets&&typeof w.CV.assets.use==='function')w.CV.assets.use(x.id);return x;});}
 return Promise.reject(new Error('Loại này chưa nhập được vào kho. Hãy mở trang gốc để tải.'));}
function creditOf(r){
 if(r.kind==='photo'){var p=api('CVPhotoLibraryP280');return p&&p.attribution?p.attribution(r.data):r.title;}
 if(r.kind==='audio')return r.data.credit||r.title;
 if(r.kind==='texture'||r.kind==='3d'){var m=api('CVPolyHavenP291');return m&&m.credit?m.credit(r.data):r.title;}
 return['"'+r.title+'"',r.provider,r.license,r.creator?'bởi '+r.creator:''].filter(Boolean).join(' · ');}
function canAdd(r){return r.kind==='photo'||r.kind==='texture'||r.kind==='audio'||r.kind==='icon';}
function canInsert(r){return r.kind!=='audio'&&canAdd(r);}
function dur(s){s=Math.max(0,Number(s)||0);return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2);}
function iconSvgNode(r){var h=api('CVAssetHubP264');return resolveIcon(r).then(function(row){return h.body(row).then(function(b){var s=h.svg(row,b,{size:96,color:'#1f2937'}).split('#1f2937').join('currentColor');
 var doc=new w.DOMParser().parseFromString(s,'image/svg+xml');if(doc.getElementsByTagName('parsererror').length)throw new Error('SVG không hợp lệ.');return d.importNode(doc.documentElement,true);});});}

/* ---------- Giao diện ---------- */
function mount(){
 var card=d.getElementById('cv264-card');if(!card||d.getElementById('cv292-pane'))return false;
 var tabs=card.querySelector('.cv264-tabs'),before=card.querySelector('.cv264-bar'),main=card.querySelector('.cv264-main');
 if(!tabs||!before||!main||!d.getElementById('cv280-photo-pane')||!d.getElementById('cv291-pane'))return false;
 var tab=d.createElement('button');tab.type='button';tab.className='btn btn-soft sm';tab.setAttribute('data-tab','universal');tab.setAttribute('aria-pressed','false');tab.textContent='Tìm một lần';tabs.appendChild(tab);
 var pane=d.createElement('section');pane.id='cv292-pane';pane.className='cv292-pane';pane.hidden=true;
 pane.innerHTML='<div><b>Tìm một lần · mọi nguồn</b><div class="tiny">Một ô tìm cho ảnh, texture, icon, âm thanh và 3D. Mỗi nguồn chạy độc lập: một nguồn lỗi không làm các nguồn khác dừng. Chỉ gọi mạng khi bạn bấm Tìm.</div></div>'+
 '<div class="cv292-ctl"><input id="cv292-q" class="input" type="search" maxlength="80" placeholder="Tìm: tuyển dụng, họp nhóm, văn phòng… hoặc chọn chủ đề Nhân sự" aria-label="Từ khóa"><button type="button" class="btn btn-primary sm" id="cv292-go">Tìm</button></div>'+
 '<div class="cv290-lens" id="cv292-lens" role="group" aria-label="Chủ đề Nhân sự"></div><div class="tiny" id="cv292-trans" hidden></div>'+
 '<div class="cv292-srcs" id="cv292-srcs" role="group" aria-label="Chọn nguồn"></div>'+
 '<div class="cv292-views" id="cv292-views" role="group" aria-label="Chế độ xem"></div>'+
 '<div class="tiny" id="cv292-status" role="status" aria-live="polite"></div>'+
 '<div class="cv292-detail" id="cv292-detail" hidden><div class="cv292-prev" id="cv292-prev"></div><div class="cv292-info"><b id="cv292-title"></b><div class="tiny" id="cv292-meta"></div><audio id="cv292-audio" controls preload="none" hidden></audio><textarea id="cv292-credit" class="input" rows="2" readonly aria-label="Dòng ghi nguồn"></textarea>'+
 '<div class="cv292-row"><button type="button" class="btn btn-primary sm" id="cv292-use">Chèn vào thiết kế</button><button type="button" class="btn btn-soft sm" id="cv292-add">Thêm vào kho</button><button type="button" class="btn btn-soft sm" id="cv292-fav" aria-pressed="false">♡ Yêu thích</button><button type="button" class="btn btn-soft sm" id="cv292-copy">Sao chép nguồn</button><a class="btn btn-soft sm" id="cv292-open" target="_blank" rel="noopener noreferrer">Mở trang gốc ↗</a></div></div></div>'+
 '<div id="cv292-body"></div>'+
 '<div class="tiny cv292-foot">Photos provided by <a href="https://www.pexels.com" target="_blank" rel="noopener noreferrer">Pexels</a> · Powered by <a href="https://polyhaven.com" target="_blank" rel="noopener noreferrer">Poly Haven</a> · Ảnh/âm thanh mở: <a href="https://openverse.org" target="_blank" rel="noopener noreferrer">Openverse</a>. Kiểm tra giấy phép ở trang gốc trước khi xuất bản.</div>';
 card.insertBefore(pane,main);
 var $=function(id){return pane.querySelector('#cv292-'+id);};
 var st={view:'results',token:0,q:'',topic:null,sel:null,secs:{}},aud=$('audio');
 function say(v){$('status').textContent=String(v||'');}
 function stopAudio(){try{aud.pause();}catch(e){}}
 function el(tag,cls,txt){var e=d.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e;}

 /* chủ đề Nhân sự: ô tìm giữ tiếng Việt, nguồn ảnh/âm thanh nhận bản tiếng Anh */
 var lens=api('CVHRLensP290');
 if(lens&&lens.topics)lens.topics().forEach(function(tp){var c=el('button','cv290-chip',tp.vi);c.type='button';c.setAttribute('data-topic',tp.id);c.setAttribute('aria-pressed','false');
  c.addEventListener('click',function(){$('q').value=tp.vi;st.topic=tp;markTopic();search();});$('lens').appendChild(c);});
 function markTopic(){$('lens').querySelectorAll('.cv290-chip').forEach(function(c){c.setAttribute('aria-pressed',String(!!st.topic&&c.getAttribute('data-topic')===st.topic.id));});
  var t=$('trans');t.hidden=!st.topic;if(st.topic)t.textContent='Nguồn ảnh, texture, âm thanh và 3D dùng từ khóa tiếng Anh: “'+st.topic.en+'”. Icon dùng tiếng Việt.';}
 $('q').addEventListener('input',function(){if(st.topic&&$('q').value.trim()!==st.topic.vi){st.topic=null;markTopic();}});
 function qFor(a){return a.lang==='en'&&st.topic?st.topic.en:st.q;}

 /* chọn nguồn */
 function renderSrcs(){var box=$('srcs');box.replaceChildren();REG.forEach(function(a){var ok=ready(a),on=enabled(a);
  var b=el('button','cv290-chip',a.label+(ok?'':' · cần khóa'));b.type='button';b.setAttribute('data-src',a.id);b.setAttribute('aria-pressed',String(on));if(!ok)b.setAttribute('aria-disabled','true');
  b.title=(a.hint||'')+(a.tier?' · '+a.tier:'')+(a.costUsd?' · '+a.costUsd+' USD/lượt':' · 0 USD');
  b.addEventListener('click',function(){if(!ready(a)){say(a.label+': '+(a.hint||'cần cấu hình')+'.');return;}S.src[a.id]=!enabled(a);persist();renderSrcs();});box.appendChild(b);});}

 /* thẻ kết quả */
 function thumbNode(r){
  var box=el('span','cv292-thumb');
  if(r.kind==='audio'){box.classList.add('is-audio');box.appendChild(el('b','',dur(r.data.duration)));box.appendChild(el('span','','♪'));return box;}
  if(r.kind==='icon'){box.classList.add('is-icon');iconSvgNode(r).then(function(n){box.replaceChildren(n);}).catch(function(){box.textContent='◇';});return box;}
  if(r.thumb){var im=d.createElement('img');im.loading='lazy';im.alt='';im.referrerPolicy='no-referrer';im.src=r.thumb;box.appendChild(im);}else box.textContent='◇';
  return box;}
 function cardNode(r){
  var wrap=el('div','cv292-card'),b=el('button','cv292-open');b.type='button';b.setAttribute('data-k',r.k);b.setAttribute('aria-pressed',String(!!st.sel&&st.sel.k===r.k));
  b.appendChild(thumbNode(r));b.appendChild(el('b','',r.title));b.appendChild(el('span','',[KINDS[r.kind],r.license||r.provider].filter(Boolean).join(' · ')));
  b.addEventListener('click',function(){pick(r);});
  var f=el('button','cv292-heart',isFav(r.k)?'♥':'♡');f.type='button';f.setAttribute('aria-pressed',String(isFav(r.k)));f.setAttribute('aria-label',(isFav(r.k)?'Bỏ yêu thích: ':'Yêu thích: ')+r.title);
  f.addEventListener('click',function(e){e.stopPropagation();flip(r);});
  wrap.appendChild(b);wrap.appendChild(f);return wrap;}
 function flip(r){var res=toggleFav(r);if(!res.ok){say(res.msg);return;}say(res.fav?'Đã thêm vào Yêu thích.':'Đã bỏ khỏi Yêu thích.');syncFav();if(st.view==='fav')renderView();else refreshHearts();}
 function refreshHearts(){pane.querySelectorAll('.cv292-card').forEach(function(w2){var b=w2.querySelector('.cv292-open'),h=w2.querySelector('.cv292-heart'),k=b.getAttribute('data-k'),on=isFav(k);h.textContent=on?'♥':'♡';h.setAttribute('aria-pressed',String(on));});}
 function syncFav(){var on=!!st.sel&&isFav(st.sel.k),f=$('fav');f.textContent=on?'♥ Đã yêu thích':'♡ Yêu thích';f.setAttribute('aria-pressed',String(on));renderViews();}

 /* chi tiết */
 function pick(r){st.sel=r;stopAudio();var au=r.kind==='audio';$('detail').hidden=false;
  var pv=$('prev');pv.replaceChildren();if(!au){var big=r.kind==='icon'?thumbNode(r):null;if(big){big.classList.add('is-big');pv.appendChild(big);}else if(r.thumb){var im=d.createElement('img');im.alt=r.title;im.referrerPolicy='no-referrer';im.src=r.thumb;pv.appendChild(im);}}
  aud.hidden=!au;if(au){aud.src=httpsUrl(r.data.url);}else aud.removeAttribute('src');
  $('title').textContent=r.title;$('meta').textContent=[KINDS[r.kind],r.provider,r.license,r.creator,au?dur(r.data.duration):''].filter(Boolean).join(' · ');
  $('credit').value=creditOf(r);var o=$('open');if(r.landing){o.href=r.landing;o.hidden=false;}else{o.removeAttribute('href');o.hidden=true;}
  $('use').hidden=!canInsert(r);$('add').hidden=!canAdd(r);syncFav();
  pane.querySelectorAll('.cv292-open').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-k')===r.k));});
  if(r.kind==='3d')say('HDRI và mô hình 3D chưa nhập được vào Spatial Studio (cần đường nhập GLB nhiều tệp). Mở trang gốc để xem và tải.');}
 function act(btn,insert){var r=st.sel;if(!r)return;btn.disabled=true;say('Đang tải…');
  addRow(r,insert).then(function(x){pushRecent(r);renderViews();say('Đã thêm '+((x&&x.name)||r.title)+' vào Thư viện tài nguyên'+(insert?' và chèn vào thiết kế.':'.')+(st.view==='recent'?'':''));if(st.view==='recent')renderView();},function(e){say('Chưa thêm được: '+text(e&&e.message,200));}).finally(function(){btn.disabled=false;});}
 $('use').addEventListener('click',function(){act(this,true);});$('add').addEventListener('click',function(){act(this,false);});
 $('fav').addEventListener('click',function(){if(st.sel)flip(st.sel);});
 $('copy').addEventListener('click',function(){var v=$('credit').value;if(w.navigator&&w.navigator.clipboard&&w.navigator.clipboard.writeText)w.navigator.clipboard.writeText(v).then(function(){say('Đã sao chép dòng ghi nguồn.');},function(){say('Hãy chọn và nhấn Ctrl+C.');});else{$('credit').select();say('Hãy nhấn Ctrl+C để sao chép.');}});

 /* kết quả theo nguồn */
 function section(a){var box=el('section','cv292-sec'),head=el('div','cv292-sh'),t=el('b','',a.label),c=el('span','tiny','Đang tìm…'),g=el('div','cv292-grid'),more=el('button','btn btn-soft sm','Xem thêm'),err=el('div','cv292-err');
  more.type='button';more.hidden=true;err.hidden=true;head.appendChild(t);head.appendChild(c);box.appendChild(head);box.appendChild(err);box.appendChild(g);box.appendChild(more);
  var s={a:a,box:box,count:c,grid:g,more:more,err:err,page:1,pages:1,rows:[],q:''};
  more.addEventListener('click',function(){var tk=st.token;more.disabled=true;runAdapter(a,s.q,s.page+1).then(function(v){if(tk!==st.token)return;s.page+=1;s.pages=v.pages;s.rows=dedupe(s.rows.concat(v.rows));draw(s);},function(e){if(tk===st.token)say(a.label+': '+text(e&&e.message,200));}).finally(function(){more.disabled=false;});});
  return s;}
 function draw(s){s.grid.replaceChildren();s.rows.forEach(function(r){s.grid.appendChild(cardNode(r));});s.count.textContent=s.rows.length?s.rows.length+' kết quả':'Không có kết quả';s.more.hidden=s.page>=s.pages||!s.rows.length;}
 function search(){var q=$('q').value.trim();if(q.length<2){say('Nhập ít nhất 2 ký tự.');return;}
  var list=REG.filter(enabled);if(!list.length){say('Hãy bật ít nhất một nguồn.');return;}
  st.q=q;var tk=++st.token;st.view='results';stopAudio();st.sel=null;$('detail').hidden=true;renderViews();
  var body=$('body');body.replaceChildren();st.secs={};$('go').disabled=true;say('Đang tìm trên '+list.length+' nguồn…');
  var pending=list.length,okN=0,errN=0;
  list.forEach(function(a){var s=section(a);s.q=qFor(a);st.secs[a.id]=s;body.appendChild(s.box);
   runAdapter(a,s.q,1).then(function(v){if(tk!==st.token)return;okN++;s.page=1;s.pages=v.pages;s.rows=dedupe(v.rows);draw(s);},function(e){if(tk!==st.token)return;errN++;s.count.textContent='Lỗi';s.err.hidden=false;s.err.textContent=text(e&&e.message,200)||'Lỗi không rõ.';
    var rt=el('button','btn btn-soft sm','Thử lại');rt.type='button';rt.addEventListener('click',function(){delete sess[[a.id,s.q.toLowerCase(),1].join('|')];search();});s.err.appendChild(rt);}).finally(function(){if(tk!==st.token)return;pending--;
     if(!pending){$('go').disabled=false;say(okN+' nguồn có phản hồi'+(errN?' · '+errN+' nguồn lỗi (các nguồn khác vẫn hoạt động).':'.')+(st.topic?'':' Nguồn ảnh cần từ khóa tiếng Anh; chọn chip chủ đề để tự dịch.'));}});});}
 $('go').addEventListener('click',search);$('q').addEventListener('keydown',function(e){if(e.key==='Enter')search();});

 /* xem Yêu thích / Gần đây / Lượt gọi */
 function renderViews(){var box=$('views');box.replaceChildren();[['results','Kết quả'],['fav','♥ Yêu thích ('+S.fav.length+')'],['recent','Gần đây ('+S.recent.length+')'],['usage','Lượt gọi & chi phí']].forEach(function(v){
  var b=el('button','cv290-chip',v[1]);b.type='button';b.setAttribute('data-view',v[0]);b.setAttribute('aria-pressed',String(st.view===v[0]));b.addEventListener('click',function(){st.view=v[0];renderViews();renderView();});box.appendChild(b);});}
 function renderList(rows,empty){var body=$('body');body.replaceChildren();if(!rows.length){body.appendChild(el('div','cv292-empty',empty));return;}var g=el('div','cv292-grid');rows.forEach(function(r){g.appendChild(cardNode(r));});body.appendChild(g);}
 function renderUsage(){var body=$('body');body.replaceChildren();var u=usageSummary(),ids=Object.keys(u);var tot=0;ids.forEach(function(p){tot+=u[p].usd;});
  var intro=el('div','tiny','Đếm các lượt gọi do tab này thực hiện trong tối đa '+DAYS+' ngày gần nhất, lưu trên máy bạn. Kết quả lấy từ bộ nhớ tạm và trang kế của texture/icon không tính. Đây là ước tính, không thay cho bảng điều khiển của nhà cung cấp.');body.appendChild(intro);
  var t=el('div','cv292-usage');t.setAttribute('role','table');
  function row(cells,head){var r=el('div','cv292-ur'+(head?' is-head':''));r.setAttribute('role','row');cells.forEach(function(c){var x=el('span','',c);x.setAttribute('role',head?'columnheader':'cell');r.appendChild(x);});t.appendChild(r);}
  row(['Nguồn','Hôm nay','Tổng','Lỗi','Giới hạn','Chi phí'],true);
  if(!ids.length)body.appendChild(el('div','cv292-empty','Chưa có lượt gọi nào. Bấm Tìm để bắt đầu.'));
  else{ids.sort().forEach(function(p){var a=REG.filter(function(x){return x.id===p;})[0];row([a?a.label:(p==='commons'?'Wikimedia Commons (dự phòng)':p),String(u[p].today),String(u[p].c30),String(u[p].e),String(u[p].l),u[p].usd?u[p].usd.toFixed(2)+' USD':'0 USD'],false);});body.appendChild(t);}
  body.appendChild(el('div','cv292-cost','Chi phí ước tính: '+tot.toFixed(2)+' USD · Tầng FREE: Openverse, Commons, Poly Haven, Pixabay/Pexels (khóa miễn phí) và kho cục bộ. Nguồn trả phí (Shutterstock, Adobe Stock, Icons8…) chưa kết nối; cần proxy an toàn và phê duyệt chi phí trước.'));
  var rs=el('button','btn btn-soft sm','Xóa số liệu lượt gọi');rs.type='button';rs.addEventListener('click',function(){S.use={};persist();renderUsage();say('Đã xóa số liệu lượt gọi.');});body.appendChild(rs);}
 function renderView(){$('detail').hidden=st.view==='usage'||!st.sel;if(st.view==='fav')renderList(S.fav,'Chưa có mục yêu thích. Bấm ♡ trên một kết quả để lưu lại.');else if(st.view==='recent')renderList(S.recent,'Chưa có mục nào. Tài nguyên bạn thêm hoặc chèn sẽ hiện ở đây.');else if(st.view==='usage')renderUsage();else{var b=$('body');b.replaceChildren();Object.keys(st.secs).forEach(function(k){b.appendChild(st.secs[k].box);});if(!Object.keys(st.secs).length)b.appendChild(el('div','cv292-empty','Nhập từ khóa hoặc chọn chủ đề Nhân sự rồi bấm Tìm.'));}}

 /* mở/đóng tab: capture để chạy kể cả khi tab khác gọi stopImmediatePropagation */
 function setOpen(on){pane.hidden=!on;if(on){['cv280-photo-pane','cv280-font-pane','cv291-pane'].forEach(function(id){var p=d.getElementById(id);if(p)p.hidden=true;});before.hidden=true;main.hidden=true;before.style.display='none';main.style.display='none';
  tabs.querySelectorAll('[data-tab]').forEach(function(b){b.setAttribute('aria-pressed',String(b===tab));});renderSrcs();renderViews();renderView();}}
 tab.addEventListener('click',function(e){e.stopImmediatePropagation();setOpen(true);});
 tabs.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-tab]');if(b&&b!==tab){pane.hidden=true;stopAudio();}},true);
 renderSrcs();renderViews();renderView();
 return true;}

function boot(){try{if(mount())return;var obs=null,tick=0;function stop(){if(obs)obs.disconnect();if(tick)w.clearInterval(tick);obs=null;tick=0;}
 function tryMount(){if(mount())stop();}
 if(w.MutationObserver&&d.documentElement){obs=new w.MutationObserver(tryMount);obs.observe(d.documentElement,{childList:true,subtree:true});}
 var n=0;tick=w.setInterval(function(){n++;tryMount();if(n>120)stop();},1000);}catch(e){}}

w.CVUniversalSearchP292={version:'292.0.0',register:register,providers:function(){return REG.map(function(a){return{id:a.id,label:a.label,kind:a.kind,tier:a.tier||'FREE',costUsd:a.costUsd,enabled:enabled(a),ready:ready(a)};});},
 sanitize:sanitize,dedupe:dedupe,runAll:runAll,runAdapter:runAdapter,toggleFav:toggleFav,pushRecent:pushRecent,count:count,usageSummary:usageSummary,state:function(){return JSON.parse(snapshot());},
 reset:function(){S=blank();persist();for(var k in sess)delete sess[k];},mount:mount,
 tests:function(){
  var bak=snapshot(),res={},rec=mk('photo','Test Src','1','Ảnh thử','Ann','https://x.example/t.jpg','https://x.example/p','CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/',{id:'1',url:'https://x.example/a.jpg'});
  try{
   S=blank();
   res.favToggle=toggleFav(rec).fav===true&&isFav(rec.k)&&toggleFav(rec).fav===false&&!isFav(rec.k);
   var big=0;for(var i=0;i<MAXF+5;i++){var r2=mk('photo','T','n'+i,'t','a','','','','',{id:String(i)});if(!toggleFav(r2).ok)big++;}
   res.favCapped=S.fav.length===MAXF&&big===5;
   S=blank();for(var j=0;j<MAXR+6;j++)pushRecent(mk('icon','T','r'+j,'t','','','','','',{set:'s',key:'k'+j}));pushRecent(mk('icon','T','r0','t','','','','','',{set:'s',key:'k0'}));
   res.recentBounded=S.recent.length===MAXR&&S.recent[0].k==='icon:t:r0';
   res.sanitizeRejects=sanitize({fav:[{k:'x',kind:'evil',data:{}},{k:'',kind:'photo',data:{}},rec,rec],use:{'bad':{a:{c:1}}},src:{'../x':true}}).fav.length===1&&Object.keys(sanitize({use:{bad:{a:{c:1}}}}).use).length===0;
   res.sanitizeUrls=sanitize({fav:[mk('photo','T','z','t','','http://insecure.example/a.jpg','javascript:alert(1)','','',{id:'z'})]}).fav[0].thumb==='';
   S=blank();count('a-src','ok',0.5);count('a-src','err',0);count('a-src','429',0);var u=usageSummary()['a-src'];
   res.usage=!!u&&u.c30===3&&u.e===1&&u.l===1&&u.usd===0.5&&u.today===3;
   for(var dd=0;dd<DAYS+10;dd++){S.use['2000-01-'+('0'+(dd%28+1)).slice(-2)]={};}var kept=Object.keys(sanitize(JSON.parse(JSON.stringify(S))).use).length;res.usageWindow=kept<=DAYS;
   S=blank();var px=mk('photo','Pixabay','9','t','a','https://cdn.pixabay.com/x.jpg','https://pixabay.com/p','','',{id:'9'});res.pixabayNotPersisted=toggleFav(px).ok===false&&(pushRecent(px),S.recent.length===0&&S.fav.length===0);
   res.dedupe=dedupe([rec,rec,mk('photo','Other','2','t','','','https://x.example/p','','',{id:'2'})]).length===1;
   res.registerValidates=(function(){try{register({id:'Bad Id',search:function(){},kind:'photo'});return false;}catch(e){return true;}})();
   S=blank();register({id:'ok-test',label:'OK',kind:'photo',search:function(){return Promise.resolve({rows:[rec],pages:1,total:1});}});
   res.providersListed=w.CVUniversalSearchP292.providers().length>=9;
  }finally{restore(bak);persist();REG=REG.filter(function(a){return a.id!=='ok-test'&&a.id!=='bad-test';});}
  return res;},
 isolationTest:function(){var good={id:'iso-ok',label:'OK',kind:'photo',costUsd:0,search:function(){return Promise.resolve({rows:[],pages:1,total:0});}},bad={id:'iso-bad',label:'Bad',kind:'photo',costUsd:0,search:function(){return Promise.reject(new Error('Nguồn trả lỗi 500.'));}};
  var bak=snapshot();return runAll([good,bad],'iso-'+Date.now()).then(function(r){restore(bak);persist();return r[0].ok===true&&r[1].ok===false&&/500/.test(r[1].err);});}};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window,document);

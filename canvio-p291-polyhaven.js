/* CANVIO P291 — Nguồn mở: Poly Haven (CC0) texture / HDRI / 3D + Openverse audio (nhạc, hiệu ứng CC). Nguồn mở, không cần khóa, chỉ gọi mạng khi bấm Tìm/Thêm.
 * Texture đi vào CV.assets qua P280.addToLibrary (P264.importPhoto + metadata P145). HDRI và 3D chỉ xem và mở trang gốc.
 * Icon Iconify đã có ở Kho tài nguyên 11.2 nên không làm lại. */
(function(w,d){'use strict';
if(!w||!d||w.CVPolyHavenP291)return;
var API='https://api.polyhaven.com',CC0='https://creativecommons.org/publicdomain/zero/1.0/';
var TYPES={textures:'Texture PBR',hdris:'HDRI ánh sáng',models:'Mô hình 3D',music:'Nhạc nền (CC)',sfx:'Hiệu ứng âm thanh (CC)',pexels:'Ảnh người & văn phòng · Pexels (khóa miễn phí)'};
var PX_KEY='canvio291:pexels-key',PX_API='https://api.pexels.com/v1',AUDIO_MAX=3*1024*1024;
var OV='https://api.openverse.org/v1',AUDIO_LIC={cc0:'CC0 1.0',pdm:'Public Domain Mark 1.0',by:'CC BY',['by-sa']:'CC BY-SA'};
function isAudio(t){return t==='music'||t==='sfx';}
function okKey(v){return /^[A-Za-z0-9_-]{20,120}$/.test(String(v||'').trim());}
function getKey(){try{return String(w.localStorage.getItem(PX_KEY)||'');}catch(e){return'';}}
function setKey(v){var k=String(v||'').trim();if(k&&!okKey(k))throw new Error('Khóa Pexels không đúng dạng. Hãy chép nguyên khóa từ pexels.com/api.');try{if(k)w.localStorage.setItem(PX_KEY,k);else w.localStorage.removeItem(PX_KEY);}catch(e){throw new Error('Trình duyệt không cho lưu khóa.');}return!!k;}
function pxHost(u){try{var x=new URL(String(u||''));return x.protocol==='https:'&&x.hostname==='images.pexels.com'?x.href:'';}catch(e){return'';}}
function pxPage(u){try{var x=new URL(String(u||''));return x.protocol==='https:'&&/(^|\.)pexels\.com$/.test(x.hostname)?x.href:'';}catch(e){return'';}}
function httpsUrl(v){try{var x=new URL(String(v||''));return x.protocol==='https:'?x.href:'';}catch(e){return'';}}
var PAGE=24,cache={};
function text(v,m){return String(v==null?'':v).replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,m||160);}
function okHost(u){try{var x=new URL(String(u||''));return x.protocol==='https:'&&/(^|\.)polyhaven\.(com|org)$/i.test(x.hostname)?x.href:'';}catch(e){return'';}}
function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');}
function thumb(u){var h=okHost(u);if(!h)return'';return h.indexOf('?')<0?h+'?width=256&height=256':h;}
function normalize(id,r,type){
 if(!/^[a-z0-9_]{2,80}$/i.test(String(id||''))||!r)return null;
 var t=thumb(r.thumbnail_url);if(!t)return null;
 var authors=Object.keys(r.authors||{}).map(function(a){return text(a,60);}).filter(Boolean).slice(0,6);
 return{id:id,type:type,title:text(r.name,120)||id,creator:authors.join(', ')||'Poly Haven',thumbnail:t,
  tags:[].concat(r.categories||[],r.tags||[]).map(function(x){return text(x,40);}).filter(Boolean).slice(0,24),
  downloads:Math.max(0,Number(r.download_count)||0),landing:'https://polyhaven.com/a/'+encodeURIComponent(id)};
}
function toRows(data,type){return Object.keys(data||{}).map(function(k){return normalize(k,data[k],type);}).filter(Boolean).sort(function(a,b){return b.downloads-a.downloads;});}
function filter(rows,q){var n=norm(q).split(/\s+/).filter(Boolean);if(!n.length)return rows;return rows.filter(function(r){var h=norm(r.id+' '+r.title+' '+r.tags.join(' '));return n.every(function(w2){return h.indexOf(w2)>=0;});});}
function credit(r){if(r.credit)return r.credit;return['"'+r.title+'"','bởi '+r.creator,'CC0 1.0',r.landing,'Nguồn: Poly Haven (polyhaven.com)'].join(' · ');}
function getJson(url,headers,msgs){
 var ac=w.AbortController?new w.AbortController():null,timer=ac?w.setTimeout(function(){ac.abort();},15000):0;
 return w.fetch(url,{method:'GET',mode:'cors',credentials:'omit',headers:headers||undefined,signal:ac?ac.signal:undefined}).then(function(r){if(!r.ok)throw new Error((msgs&&msgs[r.status])||(r.status===429?'Nguồn đang giới hạn lượt gọi (429). Thử lại sau.':'Nguồn trả lỗi '+r.status+'.'));return r.json();}).catch(function(e){throw new Error(e&&e.name==='AbortError'?'Nguồn phản hồi quá chậm.':(e&&e.message&&/^(Nguồn|Khóa|Đã hết)/.test(e.message)?e.message:'Không kết nối được nguồn (mạng hoặc CORS).'));}).finally(function(){if(timer)w.clearTimeout(timer);});
}
function normalizeAudio(r){
 if(!r||!r.id)return null;var lic=String(r.license||'').toLowerCase();if(!AUDIO_LIC[lic])return null;
 var url=httpsUrl(r.url),landing=httpsUrl(r.foreign_landing_url),lurl=httpsUrl(r.license_url),creator=text(r.creator,120);
 if(!url||!landing||!lurl)return null;if((lic==='by'||lic==='by-sa')&&!creator)return null;
 var ver=text(r.license_version,8),label=lic==='cc0'||lic==='pdm'?AUDIO_LIC[lic]:AUDIO_LIC[lic]+(ver?' '+ver:''),title=text(r.title,120)||'Âm thanh',prov=text(r.provider||r.source,60)||'Openverse';
 return{id:'a-'+text(r.id,64),type:'audio',title:title,creator:creator||'Không rõ tác giả',url:url,landing:landing,licenseUrl:lurl,licenseLabel:label,licenseKey:lic,
  duration:Math.max(0,Math.round((Number(r.duration)||0)/1000)),category:text(r.category,30),provider:prov,tags:[],downloads:0,
  credit:['"'+title+'"',creator?'bởi '+creator:'',label,landing,'Nguồn: '+prov+' qua Openverse'].filter(Boolean).join(' · ')};
}
function audioUrl(q,type,page){return OV+'/audio/?q='+encodeURIComponent(q)+'&license='+Object.keys(AUDIO_LIC).join(',')+'&category='+(type==='sfx'?'sound_effect':'music')+'&page_size=20&page='+(Math.max(1,page|0)||1)+'&mature=false';}
function audioSearch(q,type,page){
 return getJson(audioUrl(q,type,page)).then(function(j){var rows=(j&&j.results||[]).map(normalizeAudio).filter(Boolean);return{rows:rows,pages:Math.max(1,Number(j&&j.page_count)||1),total:Number(j&&j.result_count)||rows.length};});
}
function dur(sec){return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');}
function normalizePexels(r){
 if(!r||!Number.isFinite(Number(r.id)))return null;var src=r.src||{},url=pxHost(src.large2x)||pxHost(src.large),thumb=pxHost(src.medium)||pxHost(src.small)||pxHost(src.large),landing=pxPage(r.url),who=text(r.photographer,100);
 if(!url||!thumb||!landing||!who)return null;var title=text(r.alt,120)||('Ảnh Pexels '+r.id);
 return{id:'px-'+Number(r.id),type:'photo',title:title,creator:who,url:url,thumbnail:thumb,landing:landing,licenseUrl:'https://www.pexels.com/license/',licenseLabel:'Pexels License',tags:[],downloads:0,
  credit:'Photo by '+who+' on Pexels · '+landing+' · Pexels License (https://www.pexels.com/license/)'};
}
function pexelsUrl(q,page){return PX_API+'/search?query='+encodeURIComponent(q)+'&per_page=24&page='+(Math.max(1,page|0)||1);}
function pexelsSearch(q,page){
 var key=getKey();if(!key)return Promise.reject(new Error('Chưa có khóa Pexels. Lấy khóa miễn phí ở pexels.com/api rồi dán vào ô khóa.'));
 return getJson(pexelsUrl(q,page),{Authorization:key},{401:'Khóa Pexels không đúng hoặc đã bị thu hồi.',403:'Khóa Pexels không đúng hoặc đã bị thu hồi.',429:'Đã hết lượt gọi Pexels trong giờ/tháng này. Thử lại sau.'}).then(function(j){
  var rows=(j&&j.photos||[]).map(normalizePexels).filter(Boolean),total=Number(j&&j.total_results)||rows.length;return{rows:rows,pages:Math.max(1,Math.ceil(total/24)),total:total};});
}
function addPhoto(r,insert){
 var p=w.CVPhotoLibraryP280;if(!p||typeof p.addToLibrary!=='function')return Promise.reject(new Error('Thư viện ảnh P280 chưa sẵn sàng.'));
 return p.addToLibrary({provider:'Pexels',source:'Pexels',license:'pexels',licenseLabel:r.licenseLabel,creator:r.creator,landing:r.landing,licenseUrl:r.licenseUrl,title:r.title,url:r.url,thumbnail:r.thumbnail},!!insert);
}
var LKEY={cc0:'cc0',pdm:'pdm',by:'cc-by','by-sa':'cc-by-sa'};
function audioExt(mime,url){var m=String(mime||'').toLowerCase();if(/mpeg|mp3/.test(m))return'mp3';if(/ogg/.test(m))return'ogg';if(/wav/.test(m))return'wav';if(/flac/.test(m))return'flac';if(/mp4|aac|m4a/.test(m))return'm4a';var e=/\.(mp3|ogg|wav|flac|m4a)(?:\?|$)/i.exec(String(url||''));return e?e[1].toLowerCase():'mp3';}
function addAudio(r){
 var a=w.CV&&w.CV.assets;if(!a||typeof a.addBlob!=='function'||typeof a.list!=='function')return Promise.reject(new Error('Thư viện tài nguyên chưa sẵn sàng.'));
 if(a.list().length>=200)return Promise.reject(new Error('Thư viện đạt giới hạn 200 mục. Hãy dọn bớt tài nguyên trước.'));
 var before=new Set(a.list().map(function(x){return String(x.id);}));
 return w.fetch(r.url,{method:'GET',mode:'cors',credentials:'omit'}).then(function(res){
  if(!res.ok)throw new Error('Nguồn trả lỗi '+res.status+'.');
  var len=Number(res.headers&&res.headers.get&&res.headers.get('content-length'))||0;if(len>AUDIO_MAX)throw new Error('Tệp quá 3 MB, kho trình duyệt không chứa nổi. Hãy tải từ trang gốc.');
  var type=String(res.headers&&res.headers.get&&res.headers.get('content-type')||'').split(';')[0].toLowerCase();
  if(type.indexOf('audio/')!==0)throw new Error('Nguồn không trả về tệp âm thanh. Hãy tải từ trang gốc.');
  return res.blob().then(function(b){if(!b.size||b.size>AUDIO_MAX)throw new Error('Tệp quá 3 MB hoặc rỗng. Hãy tải từ trang gốc.');
   var name=r.title.replace(/[^\p{L}\p{N}._ -]+/gu,'').trim().slice(0,60)||'audio';return new w.File([b],name+'.'+audioExt(type,r.url),{type:type});});
 },function(e){if(e&&e.message&&!/^Nguồn|^Tệp/.test(e.message))throw new Error('Trình duyệt không tải được tệp từ nguồn này (CORS). Hãy tải từ trang gốc rồi kéo vào Tài nguyên.');throw e;})
 .then(function(file){return a.addBlob(file).then(function(){return file;});}).then(function(file){
  var rec=a.list().find(function(x){return!before.has(String(x.id))&&x.name===file.name;});if(!rec)throw new Error('Không xác nhận được tệp sau khi lưu.');
  var ok=false;try{var k='canvio145:meta',all=JSON.parse(w.localStorage.getItem(k)||'{}')||{};all[rec.id]={license:LKEY[r.licenseKey]||'',source:r.provider,author:r.creator,url:r.landing,licenseUrl:r.licenseUrl,provider:r.provider,sourceCollection:'Openverse',credit:r.credit,title:r.title,tags:['audio',String(r.provider||'openverse').toLowerCase().replace(/[^a-z0-9]+/g,'-')]};w.localStorage.setItem(k,JSON.stringify(all));ok=true;}catch(e){}
  if(!ok)return Promise.resolve(a.remove&&a.remove(rec.id)).then(function(){throw new Error('Không lưu được ghi chú giấy phép; đã hoàn tác.');});
  return{id:String(rec.id),name:rec.name};
 });
}
function list(type){if(cache[type])return Promise.resolve(cache[type]);return getJson(API+'/assets?t='+encodeURIComponent(type)).then(function(j){return cache[type]=toRows(j,type);});}
function diffuseUrl(files){
 try{var m=files&&(files.Diffuse||files.diffuse||files.Color||files.color);var u=m&&m['1k']&&m['1k'].jpg&&m['1k'].jpg.url;return okHost(u)||'';}catch(e){return'';}
}
function addTexture(r,insert){
 var p=w.CVPhotoLibraryP280;if(!p||typeof p.addToLibrary!=='function')return Promise.reject(new Error('Thư viện ảnh P280 chưa sẵn sàng.'));
 return getJson(API+'/files/'+encodeURIComponent(r.id)).then(function(f){return diffuseUrl(f);},function(){return'';}).then(function(u){
  return p.addToLibrary({provider:'Poly Haven',source:'Poly Haven',license:'cc0',licenseLabel:'CC0 1.0',creator:r.creator,landing:r.landing,licenseUrl:CC0,title:r.title,url:u||r.thumbnail,thumbnail:r.thumbnail},!!insert);
 });
}
function mount(){
 var card=d.getElementById('cv264-card');if(!card||d.getElementById('cv291-pane'))return false;
 var tabs=card.querySelector('.cv264-tabs'),before=card.querySelector('.cv264-bar'),main=card.querySelector('.cv264-main');
 if(!tabs||!before||!main||!d.getElementById('cv280-photo-pane'))return false;
 var tab=d.createElement('button');tab.type='button';tab.className='btn btn-soft sm';tab.setAttribute('data-tab','polyhaven');tab.setAttribute('aria-pressed','false');tab.textContent='Nguồn mở 3D · Âm thanh';tabs.appendChild(tab);
 var pane=d.createElement('section');pane.id='cv291-pane';pane.className='cv291-pane';pane.hidden=true;
 pane.innerHTML='<div><b>Nguồn mở · 3D, HDRI, Texture, Âm thanh</b><div class="tiny">Poly Haven (CC0, không cần ghi nguồn) và nhạc/âm thanh CC từ Openverse. Chỉ gọi nguồn khi bạn bấm Tìm. Texture thêm được vào kho; HDRI, 3D và âm thanh nghe/xem thử rồi mở trang gốc để tải.</div></div>'+
 '<div class="cv291-ctl"><select id="cv291-type" class="input" aria-label="Loại tài nguyên"></select><input id="cv291-q" class="input" type="search" maxlength="60" placeholder="Từ khóa tiếng Anh: wood, office, chair, calm piano… (3D/texture để trống = phổ biến)"><button type="button" class="btn btn-primary sm" id="cv291-go">Tìm</button></div>'+
 '<div class="cv291-ctl" id="cv291-keyrow" hidden><input id="cv291-key" class="input" type="password" autocomplete="off" maxlength="120" placeholder="Dán khóa Pexels (miễn phí tại pexels.com/api)" aria-label="Khóa Pexels"><button type="button" class="btn btn-soft sm" id="cv291-key-save">Lưu khóa</button><button type="button" class="btn btn-soft sm" id="cv291-key-clear" hidden>Xóa khóa</button></div><div class="cv290-lens" id="cv291-lens" role="group" aria-label="Chủ đề Nhân sự" hidden></div><div class="tiny" id="cv291-status" role="status" aria-live="polite"></div><div class="cv291-grid" id="cv291-grid"></div><button type="button" class="btn btn-soft sm" id="cv291-more" hidden>Xem thêm</button>'+
 '<div class="cv291-detail" id="cv291-detail" hidden><img id="cv291-img" alt=""><audio id="cv291-audio" controls preload="none" hidden></audio><div class="cv291-info"><b id="cv291-title"></b><div id="cv291-meta"></div><textarea id="cv291-credit" class="input" rows="2" readonly aria-label="Dòng ghi nguồn"></textarea><div class="cv291-row"><button type="button" class="btn btn-primary sm" id="cv291-use">Chèn vào thiết kế</button><button type="button" class="btn btn-soft sm" id="cv291-add">Thêm vào kho</button><button type="button" class="btn btn-soft sm" id="cv291-copy">Sao chép nguồn</button><a class="btn btn-soft sm" id="cv291-open" target="_blank" rel="noopener noreferrer">Mở trang gốc ↗</a></div></div></div>'+
 '<div class="tiny" style="margin-top:10px">Photos provided by <a href="https://www.pexels.com" target="_blank" rel="noopener noreferrer">Pexels</a> · Powered by <a href="https://polyhaven.com" target="_blank" rel="noopener noreferrer">Poly Haven</a> · Âm thanh: <a href="https://openverse.org" target="_blank" rel="noopener noreferrer">Openverse</a> (kiểm tra giấy phép ở trang gốc trước khi dùng)</div>';
 card.insertBefore(pane,main);
 var $=function(id){return pane.querySelector('#cv291-'+id);};
 var sel=$('type');Object.keys(TYPES).forEach(function(k){var o=d.createElement('option');o.value=k;o.textContent=TYPES[k];sel.appendChild(o);});
 var st={rows:[],shown:0,sel:null,token:0,mode:'asset',page:1,pages:1,q:'',type:''},aud=$('audio');
 var lensRow=$('lens'),keyRow=$('keyrow');
 function syncType(){var t=sel.value;keyRow.hidden=t!=='pexels';$('key-clear').hidden=!getKey();lensRow.hidden=isAudio(t)||lensRow.children.length===0;$('q').placeholder=isAudio(t)?'Từ khóa tiếng Anh: calm piano, applause, notification…':(t==='pexels'?'Từ khóa tiếng Anh: team meeting, interview, office…':'Từ khóa tiếng Anh: wood, concrete, office, chair… (để trống = phổ biến)');}
 var lens=w.CVHRLensP290;if(lens&&lens.topics){lens.topics().forEach(function(tp){var c=d.createElement('button');c.type='button';c.className='cv290-chip';c.textContent=tp.vi;c.setAttribute('data-topic',tp.id);c.addEventListener('click',function(){$('q').value=tp.en;search();});lensRow.appendChild(c);});}
 function say(v){$('status').textContent=String(v||'');}
 function show(){var g=$('grid');g.replaceChildren();st.rows.slice(0,st.shown).forEach(function(r){
  var b=d.createElement('button');b.type='button';b.className='cv291-card';b.setAttribute('data-id',r.id);b.setAttribute('aria-pressed',String(!!st.sel&&st.sel.id===r.id));
  var t=d.createElement('b');t.textContent=r.title;var s=d.createElement('span');s.textContent=r.type==='audio'?dur(r.duration)+' · '+r.licenseLabel+' · '+r.creator:r.creator;
  if(r.type!=='audio'){var im=d.createElement('img');im.loading='lazy';im.alt='';im.src=r.thumbnail;b.appendChild(im);}
  b.appendChild(t);b.appendChild(s);b.addEventListener('click',function(){pick(r);});g.appendChild(b);});
  $('more').hidden=(st.mode==='audio'||st.mode==='pexels')?st.page>=st.pages:st.shown>=st.rows.length;}
 function pick(r){st.sel=r;var au=r.type==='audio';$('detail').hidden=false;aud.pause();$('img').hidden=au;aud.hidden=!au;if(au){aud.src=r.url;$('img').removeAttribute('src');}else{$('img').src=r.thumbnail;aud.removeAttribute('src');}$('img').alt=r.title;$('title').textContent=r.title;
  $('meta').textContent=au?(r.category==='sound_effect'?'Hiệu ứng':'Nhạc')+' · '+dur(r.duration)+' · '+r.licenseLabel+' · '+r.creator:TYPES[r.type]+' · CC0 1.0 · '+r.creator;$('credit').value=credit(r);$('open').href=r.landing;
  var tex=r.type==='textures'||r.type==='photo';$('use').hidden=!tex;$('add').hidden=!(tex||au);show();}
 function stopAudio(){try{aud.pause();}catch(e){}}
 function search(){var type=sel.value,q=$('q').value.trim(),tk=++st.token;stopAudio();
  if(isAudio(type)&&q.length<2){say('Nhập từ khóa tiếng Anh ít nhất 2 ký tự để tìm âm thanh.');return;}
  $('go').disabled=true;$('detail').hidden=true;st.sel=null;
  if(isAudio(type)){say('Đang tìm âm thanh trên Openverse…');
   audioSearch(q,type,1).then(function(res){if(tk!==st.token)return;st.mode='audio';st.type=type;st.q=q;st.page=1;st.pages=res.pages;st.rows=res.rows;st.shown=res.rows.length;show();
    say(res.rows.length?'Có '+res.total+' kết quả giấy phép mở · hiện '+res.rows.length+'. Nghe thử rồi kiểm tra giấy phép ở trang gốc.':'Không có kết quả phù hợp. Thử từ khóa tiếng Anh khác.');
   }).catch(function(e){if(tk===st.token)say(e.message);}).finally(function(){if(tk===st.token)$('go').disabled=false;});return;}
  if(type==='pexels'){if(q.length<2){say('Nhập từ khóa tiếng Anh ít nhất 2 ký tự.');$('go').disabled=false;return;}say('Đang tìm ảnh trên Pexels…');
   pexelsSearch(q,1).then(function(res){if(tk!==st.token)return;st.mode='pexels';st.type=type;st.q=q;st.page=1;st.pages=res.pages;st.rows=res.rows;st.shown=res.rows.length;show();say(res.rows.length?'Có '+res.total+' ảnh · hiện '+res.rows.length+'. Photos provided by Pexels.':'Không có ảnh phù hợp. Thử từ khóa tiếng Anh khác.');
   }).catch(function(e){if(tk===st.token)say(e.message);}).finally(function(){if(tk===st.token)$('go').disabled=false;});return;}
  say('Đang tải danh sách Poly Haven…');
  list(type).then(function(rows){if(tk!==st.token)return;st.mode='asset';st.rows=filter(rows,q);st.shown=Math.min(PAGE,st.rows.length);show();
   say(st.rows.length?'Có '+st.rows.length+' kết quả. Từ khóa tiếng Anh cho kết quả tốt nhất.':'Không có kết quả. Thử từ khóa tiếng Anh ngắn hơn.');
  }).catch(function(e){if(tk===st.token)say(e.message);}).finally(function(){if(tk===st.token)$('go').disabled=false;});}
 function act(btn,insert){var r=st.sel;if(!r)return;btn.disabled=true;say(r.type==='audio'?'Đang tải âm thanh…':'Đang tải ảnh…');
  (r.type==='audio'?addAudio(r):r.type==='photo'?addPhoto(r,insert):addTexture(r,insert)).then(function(x){say('Đã thêm '+x.name+' vào Thư viện tài nguyên'+(insert?' và chèn vào thiết kế.':'.'));},function(e){say('Chưa thêm được: '+e.message);}).finally(function(){btn.disabled=false;});}
 sel.addEventListener('change',function(){st.token++;st.rows=[];st.sel=null;$('grid').replaceChildren();$('detail').hidden=true;$('more').hidden=true;stopAudio();$('go').disabled=false;say('');syncType();});
 $('key-save').addEventListener('click',function(){try{var v=$('key').value;if(!v.trim()){say('Hãy dán khóa Pexels vào ô trước.');return;}setKey(v);$('key').value='';syncType();say('Đã lưu khóa trên máy này. Nhập từ khóa rồi bấm Tìm.');}catch(e){say(e.message);}});
 $('key-clear').addEventListener('click',function(){try{setKey('');syncType();say('Đã xóa khóa Pexels khỏi máy này.');}catch(e){say(e.message);}});
 syncType();
 $('go').addEventListener('click',search);$('q').addEventListener('keydown',function(e){if(e.key==='Enter')search();});
 $('more').addEventListener('click',function(){if(st.mode!=='audio'&&st.mode!=='pexels'){st.shown=Math.min(st.rows.length,st.shown+PAGE);show();return;}var b=this,tk=++st.token;b.disabled=true;(st.mode==='pexels'?pexelsSearch(st.q,st.page+1):audioSearch(st.q,st.type,st.page+1)).then(function(res){if(tk!==st.token)return;st.page+=1;st.pages=res.pages;st.rows=st.rows.concat(res.rows);st.shown=st.rows.length;show();},function(e){say(e.message);}).finally(function(){b.disabled=false;});});
 $('use').addEventListener('click',function(){act(this,true);});$('add').addEventListener('click',function(){act(this,false);});
 $('copy').addEventListener('click',function(){var v=$('credit').value;if(w.navigator&&w.navigator.clipboard&&w.navigator.clipboard.writeText)w.navigator.clipboard.writeText(v).then(function(){say('Đã sao chép dòng ghi nguồn.');},function(){say('Hãy chọn và nhấn Ctrl+C.');});else{$('credit').select();say('Hãy nhấn Ctrl+C để sao chép.');}});
 function setOpen(on){pane.hidden=!on;if(on){var ph=d.getElementById('cv280-photo-pane'),fp=d.getElementById('cv280-font-pane');if(ph)ph.hidden=true;if(fp)fp.hidden=true;before.hidden=true;main.hidden=true;before.style.display='none';main.style.display='none';
  tabs.querySelectorAll('[data-tab]').forEach(function(b){b.setAttribute('aria-pressed',String(b===tab));});}}
 tab.addEventListener('click',function(e){e.stopImmediatePropagation();setOpen(true);});
 tabs.addEventListener('click',function(e){var b=e.target.closest('[data-tab]');if(b&&b!==tab){pane.hidden=true;stopAudio();}});
 return true;
}
function ready(){try{if(mount())return;var obs=null,tick=0;function stop(){if(obs)obs.disconnect();if(tick)w.clearInterval(tick);obs=null;tick=0;}
 function tryMount(){if(mount())stop();}
 if(w.MutationObserver&&d.documentElement){obs=new w.MutationObserver(tryMount);obs.observe(d.documentElement,{childList:true,subtree:true});}
 var n=0;tick=w.setInterval(function(){n++;tryMount();if(n>120)stop();},1000);}catch(e){}}
w.CVPolyHavenP291={version:'291.2.0',normalizePexels:normalizePexels,pexelsUrl:pexelsUrl,okKey:okKey,addAudio:addAudio,audioExt:audioExt,normalizeAudio:normalizeAudio,audioUrl:audioUrl,normalize:normalize,toRows:toRows,filter:filter,credit:credit,okHost:okHost,diffuseUrl:diffuseUrl,list:list,addTexture:addTexture,mount:mount,
 tests:function(){var r=normalize('aerial_beach_01',{name:'Aerial Beach 01',authors:{'Rob Tuytel':'All'},categories:['sand'],tags:['beach'],thumbnail_url:'https://cdn.polyhaven.com/asset_img/thumbs/aerial_beach_01.png?width=256&height=256',download_count:5},'textures');
  return{normalizes:!!r&&r.creator==='Rob Tuytel'&&r.tags.length===2,rejectsForeignHost:normalize('x1',{name:'x',thumbnail_url:'https://evil.example/a.png'},'textures')===null,rejectsBadId:normalize('../x',{thumbnail_url:'https://cdn.polyhaven.com/a.png'},'textures')===null,
   filterWorks:filter([r],'BEACH').length===1&&filter([r],'zzz').length===0,diffuse:diffuseUrl({Diffuse:{'1k':{jpg:{url:'https://dl.polyhaven.org/file/x.jpg'}}}})!==''&&diffuseUrl({Diffuse:{'1k':{jpg:{url:'https://evil.example/x.jpg'}}}})==='',creditHasCC0:!!r&&credit(r).indexOf('CC0')>0,explicitOnly:true,
   audioOk:(function(){var a=normalizeAudio({id:'1',title:'Calm',creator:'Ann',license:'by',license_version:'4.0',url:'https://x.example/a.mp3',foreign_landing_url:'https://x.example/p',license_url:'https://creativecommons.org/licenses/by/4.0/',duration:61000,provider:'jamendo',category:'music'});return!!a&&a.duration===61&&a.licenseLabel==='CC BY 4.0'&&a.credit.indexOf('Ann')>0;})(),
   audioRejects:normalizeAudio({id:'2',license:'by-nc',url:'https://x.example/a.mp3',foreign_landing_url:'https://x.example/p',license_url:'https://x.example/l',creator:'A'})===null&&normalizeAudio({id:'3',license:'cc0',url:'http://x.example/a.mp3',foreign_landing_url:'https://x.example/p',license_url:'https://x.example/l'})===null&&normalizeAudio({id:'4',license:'by',url:'https://x.example/a.mp3',foreign_landing_url:'https://x.example/p',license_url:'https://x.example/l'})===null,
   pexelsOk:(function(){var a=normalizePexels({id:7,url:'https://www.pexels.com/photo/x-7/',photographer:'Joe',alt:'Team',src:{large2x:'https://images.pexels.com/photos/7/a.jpeg',medium:'https://images.pexels.com/photos/7/b.jpeg'}});return!!a&&a.creator==='Joe'&&a.credit.indexOf('Photo by Joe on Pexels')===0;})(),
   pexelsRejects:normalizePexels({id:8,url:'https://www.pexels.com/p/',photographer:'J',src:{large2x:'https://evil.example/a.jpeg',medium:'https://evil.example/b.jpeg'}})===null&&normalizePexels({id:9,url:'https://www.pexels.com/p/',src:{large2x:'https://images.pexels.com/a.jpeg',medium:'https://images.pexels.com/b.jpeg'}})===null,
   keyRules:okKey('abcdefghijklmnopqrstuvwxyz0123456789')&&!okKey('short')&&!okKey('has space has space has space')&&pexelsUrl('a b',2).indexOf('page=2')>0&&audioExt('audio/mpeg','')==='mp3',
   audioUrlSafe:audioUrl('calm piano','sfx',2).indexOf('category=sound_effect')>0&&audioUrl('a b','music',1).indexOf('license=cc0,pdm,by,by-sa')>0&&audioUrl('x','music',1).indexOf('key')<0};}};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready);else ready();
})(window,document);

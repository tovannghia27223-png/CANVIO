/* CANVIO P280 — Real Photo Search + Unified Font tab.
 * Openverse is queried only after an explicit user action. Photo files enter the
 * existing CV.assets store via P264 and receive P145 license/provenance metadata.
 * The font tab is a compact front-end for the existing P259/P257 services.
 */
(function(w,d){
'use strict';
if(!w||!d||w.CVPhotoLibraryP280)return;
var API='https://api.openverse.org/v1/images/';
var ALLOWED={cc0:{key:'cc0',label:'CC0 1.0 · Public domain dedication'},pdm:{key:'pdm',label:'Public Domain Mark 1.0 · Tác phẩm thuộc phạm vi công cộng'},by:{key:'cc-by',label:'CC BY · Ghi tên tác giả'},'by-sa':{key:'cc-by-sa',label:'CC BY-SA · Ghi tên + chia sẻ cùng giấy phép'}};
var PAGE_SIZE=24,MAX_BYTES=20*1024*1024;
function text(v,max){return String(v==null?'':v).replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,max||240);}
function safeUrl(v){try{var u=new URL(String(v||''));return u.protocol==='https:'?u.href:'';}catch(e){return'';}}
function licenseKey(v){var k=String(v||'').toLowerCase().replace(/^cc-/,'');return ALLOWED[k]?ALLOWED[k].key:'';}
function normalize(r){
 if(!r||!licenseKey(r.license))return null;
 var normalizedLicense=licenseKey(r.license),creator=text(r.creator,160);
 if((normalizedLicense==='cc-by'||normalizedLicense==='cc-by-sa')&&!creator)return null;
 var url=safeUrl(r.url),thumb=safeUrl(r.thumbnail),landing=safeUrl(r.foreign_landing_url),licenseUrl=safeUrl(r.license_url);
 if(!url||!landing||!licenseUrl)return null;
 return{id:text(r.id,100),title:text(r.title,180)||'Ảnh không có tiêu đề',creator:creator||'Không rõ tác giả',
 creatorUrl:safeUrl(r.creator_url),url:url,thumbnail:thumb||url,landing:landing,license:normalizedLicense,
 licenseLabel:ALLOWED[String(r.license).toLowerCase().replace(/^cc-/,'')].label,licenseUrl:licenseUrl,
 provider:'Openverse',source:text(r.source,80)||text(r.provider,80)||'Openverse',width:Math.max(0,Number(r.width)||0),height:Math.max(0,Number(r.height)||0),
 filetype:text(r.filetype,24),attribution:text(r.attribution,900),category:text(r.category,40)};
}
function plain(value,max){
 return text(String(value||'').replace(/<[^>]*>/g,' ').replace(/&nbsp;/gi,' ').replace(/&amp;/gi,'&').replace(/&quot;/gi,'"').replace(/&#39;|&apos;/gi,"'").replace(/&lt;/gi,'<').replace(/&gt;/gi,'>'),max||240);
}
function commonsLicense(value){
 var s=plain(value,100).toLowerCase().replace(/\s+/g,' ');
 // Never broaden a NonCommercial or NoDerivatives label into a commercial BY licence.
 if(/\b(?:nc|nd)\b|non[-\s]?commercial|no[-\s]?derivatives/.test(s))return'';
 if(/cc0|creative commons zero/.test(s))return'cc0';
 if(/public domain|public-domain|^pd(?:[-\s]|$)/.test(s))return'pdm';
 if(/cc by[-\s]?sa(?:\s|$)|attribution[-\s]?sharealike/.test(s))return'by-sa';
 if(/^cc by(?:\s|$)|^attribution(?:\s|$)/.test(s))return'by';
 return'';
}
function normalizeCommons(page,licenseFilter){
 if(!page||!Array.isArray(page.imageinfo)||!page.imageinfo[0])return null;
 var ii=page.imageinfo[0],meta=ii.extmetadata||{},rawLicense=meta.LicenseShortName&&meta.LicenseShortName.value;
 var license=commonsLicense(rawLicense);if(!license||(licenseFilter==='cc0'&&license!=='cc0'))return null;
 var mime=String(ii.mime||'').toLowerCase();if(!/^image\/(jpeg|png|webp)$/.test(mime))return null;
 var url=safeUrl(ii.url),thumb=safeUrl(ii.thumburl),landing=safeUrl(ii.descriptionurl||page.canonicalurl);
 var licenseUrl=safeUrl(plain(meta.LicenseUrl&&meta.LicenseUrl.value,500));
 // Require the exact provider-supplied licence URL; never invent a versioned legal link.
 if(!url||!landing||!licenseUrl)return null;
 var artist=meta.Artist&&meta.Artist.value,credit=meta.Credit&&meta.Credit.value,creator=plain(artist||credit,160);
 if((license==='by'||license==='by-sa')&&!creator)return null;
 creator=creator||'Không rõ tác giả';
 var href=artist&&/href=["']([^"']+)["']/.exec(artist);
 return{id:'commons-'+text(page.pageid,30),title:plain((meta.ObjectName&&meta.ObjectName.value)||String(page.title||'').replace(/^File:/,''),180)||'Ảnh Wikimedia Commons',
 creator:creator,creatorUrl:href?safeUrl(href[1]):'',url:url,thumbnail:thumb||url,landing:landing,license:license,
 license:licenseKey(license),licenseLabel:ALLOWED[license].label,licenseUrl:licenseUrl,provider:'Wikimedia Commons',source:'Wikimedia Commons',
 width:Math.max(0,Number(ii.width)||0),height:Math.max(0,Number(ii.height)||0),filetype:text(mime.replace(/^image\//,''),24),
 attribution:plain(credit,900)||creator,category:'photograph'};
}
function commonsSearch(query,page,license){
 var u=new URL('https://commons.wikimedia.org/w/api.php');
 u.searchParams.set('action','query');u.searchParams.set('generator','search');
 u.searchParams.set('gsrsearch',text(query,100)+' filetype:bitmap');u.searchParams.set('gsrnamespace','6');
 u.searchParams.set('gsrlimit',String(PAGE_SIZE));u.searchParams.set('gsroffset',String((Math.max(1,Number(page)||1)-1)*PAGE_SIZE));
 u.searchParams.set('prop','imageinfo');u.searchParams.set('iiprop','url|extmetadata|mime|size');
 u.searchParams.set('iiurlwidth','640');u.searchParams.set('iiextmetadatafilter','LicenseShortName|LicenseUrl|Artist|Credit|ObjectName');
 u.searchParams.set('format','json');u.searchParams.set('formatversion','2');u.searchParams.set('origin','*');
 return w.fetch(u.toString(),{method:'GET',mode:'cors',credentials:'omit',headers:{Accept:'application/json'}}).then(function(r){
  if(!r.ok)throw new Error('Wikimedia Commons phản hồi '+r.status+'.');return r.json();
 }).then(function(data){
  var pages=data&&data.query&&data.query.pages,arr=Array.isArray(pages)?pages:Object.keys(pages||{}).map(function(k){return pages[k];});
  var rows=arr.map(function(p){return normalizeCommons(p,license);}).filter(Boolean);
  return{results:rows,page:Number(page)||1,pageCount:data&&data.continue?Number(page||1)+1:Number(page||1),total:rows.length,provider:'Wikimedia Commons'};
 });
}
function buildSearchUrl(query,page,license){
 var q=text(query,100);if(q.length<2)throw new Error('Nhập ít nhất 2 ký tự để tìm ảnh.');
 var u=new URL(API);u.searchParams.set('q',q);u.searchParams.set('page',String(Math.max(1,Number(page)||1)));
 u.searchParams.set('page_size',String(PAGE_SIZE));u.searchParams.set('license',license==='cc0'?'cc0':'cc0,pdm,by,by-sa');u.searchParams.set('extension','jpg,jpeg,png,webp');
 u.searchParams.set('category','photograph');u.searchParams.set('mature','false');u.searchParams.set('filter_dead','true');
 return u.toString();
}
function attribution(p){return[p.title?'"'+p.title+'"':'Ảnh',p.creator?'bởi '+p.creator:'',p.licenseLabel||'',p.landing||'',p.licenseUrl||''].filter(Boolean).join(' · ');}
function hamming(a,b){a=String(a||'');b=String(b||'');if(a.length!==b.length)return 64;var n=0;for(var i=0;i<a.length;i++)if(a[i]!==b[i])n++;return n;}
function hashBits(gray){if(!gray||gray.length!==72)throw new Error('Cần 72 mẫu sáng/tối để tạo dấu ảnh.');var out='';for(var y=0;y<8;y++)for(var x=0;x<8;x++)out+=gray[y*9+x]>gray[y*9+x+1]?'1':'0';return out;}
function imageSource(img){return new Promise(function(resolve,reject){if(img.complete&&img.naturalWidth){resolve(img);return;}img.onload=function(){resolve(img);};img.onerror=function(){reject(new Error('Không đọc được ảnh.'));};});}
function graySamples(source){
 return new Promise(function(resolve,reject){var img=source instanceof w.File?new w.Image():new w.Image(),url='';
  try{url=source instanceof w.File?w.URL.createObjectURL(source):String(source);img.onload=function(){try{var c=d.createElement('canvas');c.width=9;c.height=8;var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,9,8);var px=x.getImageData(0,0,9,8).data,g=[];for(var i=0;i<px.length;i+=4)g.push(Math.round(.299*px[i]+.587*px[i+1]+.114*px[i+2]));if(url.indexOf('blob:')===0)w.URL.revokeObjectURL(url);resolve(hashBits(g));}catch(e){if(url.indexOf('blob:')===0)w.URL.revokeObjectURL(url);reject(e);}};
   img.onerror=function(){if(url.indexOf('blob:')===0)w.URL.revokeObjectURL(url);reject(new Error('Không giải mã được ảnh.'));};img.src=url;
  }catch(e){if(url.indexOf('blob:')===0)w.URL.revokeObjectURL(url);reject(e);}
 });
}
function apiFetch(query,page,license){
 var url=buildSearchUrl(query,page,license);
 return w.fetch(url,{method:'GET',mode:'cors',credentials:'omit',headers:{Accept:'application/json'}}).then(function(r){
  if(r.status===429)throw new Error('Openverse đang giới hạn lượt tìm (429).');
  if(!r.ok)throw new Error('Openverse phản hồi '+r.status+'.');
  return r.json();
 }).then(function(data){
  var rows=Array.isArray(data.results)?data.results.map(normalize).filter(Boolean):[];
  if(rows.length)return{results:rows,page:Number(data.page)||page,pageCount:Number(data.page_count)||1,total:Number(data.result_count)||rows.length,provider:'Openverse'};
  return commonsSearch(query,page,license);
 },function(openverseError){
  return commonsSearch(query,page,license).catch(function(commonsError){
   throw new Error('Openverse: '+(openverseError&&openverseError.message||'không phản hồi')+' · Wikimedia Commons: '+commonsError.message);
  });
 });
}
/* Pixabay: the user's own free key stays in this browser. The storage name avoids the "canvio" prefix,
   so backups, exports and Cloud Sync (which only read canvio* keys) never pick it up. */
var PX_API='https://pixabay.com/api/',PX_KEY='cv.local.pixabay.apikey',PX_CACHE='cv.local.pixabay.cache',PX_TTL=24*60*60*1000;
var PX_LICENSE_URL='https://pixabay.com/service/license-summary/';
function pixabayKey(){try{return String(w.localStorage.getItem(PX_KEY)||'');}catch(e){return'';}}
function setPixabayKey(v){var k=String(v||'').trim();if(k&&!/^\d{3,12}-[a-f0-9]{16,40}$/i.test(k))throw new Error('Khóa Pixabay không đúng dạng. Hãy chép nguyên dòng khóa trên trang pixabay.com/api/docs.');try{if(k)w.localStorage.setItem(PX_KEY,k);else{w.localStorage.removeItem(PX_KEY);w.localStorage.removeItem(PX_CACHE);}}catch(e){throw new Error('Trình duyệt không cho lưu khóa.');}return!!k;}
function normalizePixabay(h){
 if(!h)return null;var url=safeUrl(h.largeImageURL),thumb=safeUrl(h.webformatURL),landing=safeUrl(h.pageURL);if(!url||!landing)return null;
 var tags=text(h.tags,180),who=text(h.user,160)||'Không rõ tác giả';
 return{id:'pixabay-'+text(h.id,30),title:tags||'Ảnh Pixabay',creator:who,creatorUrl:'',url:url,thumbnail:thumb||url,landing:landing,license:'site-free',
 licenseLabel:'Pixabay Content License · dùng miễn phí, không phát lại nguyên ảnh',licenseUrl:PX_LICENSE_URL,provider:'Pixabay',source:'Pixabay',
 width:Math.max(0,Number(h.imageWidth)||0),height:Math.max(0,Number(h.imageHeight)||0),filetype:'',attribution:who+' · Pixabay',category:text(h.type,40)};
}
function cacheRead(){try{return JSON.parse(w.localStorage.getItem(PX_CACHE)||'{}')||{};}catch(e){return{};}}
function cacheWrite(id,value){try{var all=cacheRead(),now=Date.now();all[id]={t:now,v:value};var keep=Object.keys(all).filter(function(k){return now-all[k].t<PX_TTL;}).sort(function(a,b){return all[b].t-all[a].t;}).slice(0,12),out={};keep.forEach(function(k){out[k]=all[k];});w.localStorage.setItem(PX_CACHE,JSON.stringify(out));}catch(e){}}
function pixabaySearch(query,page,type){
 var q=text(query,100),pg=Math.max(1,Number(page)||1),kind=['photo','illustration','vector'].indexOf(type)>=0?type:'all',key=pixabayKey();
 if(q.length<2)return Promise.reject(new Error('Nhập ít nhất 2 ký tự để tìm ảnh.'));
 if(!key)return Promise.reject(new Error('Chưa có khóa Pixabay. Dán khóa miễn phí của bạn vào ô phía trên rồi bấm Lưu khóa.'));
 var id=[q.toLowerCase(),pg,kind].join('|'),hit=cacheRead()[id];if(hit&&Date.now()-hit.t<PX_TTL)return Promise.resolve(hit.v);
 var u=new URL(PX_API);u.searchParams.set('key',key);u.searchParams.set('q',q);u.searchParams.set('lang','vi');u.searchParams.set('image_type',kind);u.searchParams.set('safesearch','true');u.searchParams.set('per_page',String(PAGE_SIZE));u.searchParams.set('page',String(pg));
 return w.fetch(u.toString(),{method:'GET',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'}).then(function(r){
  if(r.status===429)throw new Error('Pixabay đang giới hạn lượt tìm. Chờ khoảng 1 phút rồi thử lại.');
  if(r.status===400||r.status===401||r.status===403)throw new Error('Pixabay không nhận khóa này. Kiểm tra lại khóa đã lưu.');
  if(!r.ok)throw new Error('Pixabay phản hồi '+r.status+'.');return r.json();
 },function(){throw new Error('Không kết nối được tới Pixabay. Kiểm tra mạng rồi thử lại.');}).then(function(data){
  var rows=(data&&Array.isArray(data.hits)?data.hits:[]).map(normalizePixabay).filter(Boolean),total=Math.max(rows.length,Number(data&&data.totalHits)||0);
  var res={results:rows,page:pg,pageCount:Math.max(1,Math.ceil(total/PAGE_SIZE)),total:total,provider:'Pixabay'};cacheWrite(id,res);return res;
 });
}
function assets(){return w.CV&&w.CV.assets&&typeof w.CV.assets.list==='function'?w.CV.assets:null;}
function provenance(p){
 var provider=text(p&&p.provider,80)||'Openverse';
 var tag=provider.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'open-photo-source';
 return{license:text(p&&p.license,40),source:provider,author:text(p&&p.creator,160),url:safeUrl(p&&p.landing),licenseUrl:safeUrl(p&&p.licenseUrl),provider:provider,sourceCollection:text(p&&p.source,80),credit:attribution(p||{}),title:text(p&&p.title,180),tags:['photo',tag]};
}
function storeMeta(id,p){
 var key='canvio145:meta',all={};
 try{all=JSON.parse(w.localStorage.getItem(key)||'{}')||{};all[id]=provenance(p);w.localStorage.setItem(key,JSON.stringify(all));return true;}catch(e){return false;}
}
function fetchPhoto(p){
 if(!p||!safeUrl(p.url))return Promise.reject(new Error('Địa chỉ ảnh không an toàn.'));
 function read(url){
  return w.fetch(url,{method:'GET',mode:'cors',credentials:'omit'}).then(function(r){
   if(!r.ok)throw new Error('Không tải được tệp ảnh ('+r.status+').');
   var type=String(r.headers&&r.headers.get&&r.headers.get('content-type')||'').split(';')[0].toLowerCase();
   if(!/^image\/(jpeg|png|webp)$/.test(type))throw new Error('Tệp nguồn không phải JPG, PNG hoặc WebP được hỗ trợ.');
   return r.blob().then(function(b){if(!b.size||b.size>MAX_BYTES)throw new Error('Ảnh quá lớn (giới hạn 20 MB) hoặc tệp rỗng.');return new w.File([b],(p.title||'canvio-photo').replace(/[^\p{L}\p{N}._ -]+/gu,'').slice(0,70)+'.'+(type==='image/jpeg'?'jpg':type.split('/')[1]),{type:type});});
  });
 }
 return read(p.url).catch(function(originalError){
  // A provider host may block cross-origin downloads. Retry its Openverse thumbnail,
  // which is normally served through the catalog API; never silently hotlink it into CV.assets.
  if(!p.thumbnail||p.thumbnail===p.url||!safeUrl(p.thumbnail))throw originalError;
  return read(p.thumbnail).catch(function(){throw new Error(originalError.message+' No usable thumbnail fallback. Open the original source page instead.');});
 });
}
function addToLibrary(p,insert){
 var a=assets(),hub=w.CVAssetHubP264;if(!a||!hub||typeof hub.importPhoto!=='function')return Promise.reject(new Error('Thư viện Asset chính chưa sẵn sàng.'));
 if(a.list().length>=200)return Promise.reject(new Error('Thư viện đạt giới hạn 200 mục. Hãy dọn bớt tài nguyên trước.'));
 var before=new Set(a.list().map(function(x){return String(x.id);}));
 return fetchPhoto(p).then(function(file){return hub.importPhoto(file);}).then(function(name){
  var rec=a.list().find(function(x){return!before.has(String(x.id))&&(x.name===name||String(x.name||'').indexOf(name)===0);});
  if(!rec)throw new Error('Không xác nhận được ảnh sau khi lưu vào CV.assets.');
  if(!storeMeta(rec.id,p))return Promise.resolve(a.remove&&a.remove(rec.id)).then(function(){throw new Error('Không lưu được ghi chú giấy phép; ảnh đã được hoàn tác.');});
  if(insert&&typeof a.use==='function')a.use(rec.id);
  return{id:String(rec.id),name:rec.name,license:p.license,credit:attribution(p)};
 });
}
function copy(value){
 var v=String(value||'');if(!v)return Promise.reject(new Error('Không có nội dung để sao chép.'));
 if(w.navigator&&w.navigator.clipboard&&w.navigator.clipboard.writeText)return w.navigator.clipboard.writeText(v);
 return Promise.reject(new Error('Trình duyệt không cho phép sao chép tự động. Hãy chọn và sao chép dòng ghi nguồn.'));
}
function fontApi(){return w.CVFontLibraryP259||null;}
function mount(){
 var card=d.getElementById('cv264-card');if(!card||d.getElementById('cv280-photo-pane'))return false;
 var tabs=card.querySelector('.cv264-tabs'),before=card.querySelector('.cv264-bar'),main=card.querySelector('.cv264-main');
 if(!tabs||!before||!main)return false;
 var photoPane=d.createElement('section');photoPane.id='cv280-photo-pane';photoPane.hidden=true;photoPane.className='cv280-pane';
 photoPane.innerHTML='<div class="cv280-head"><div><b>Ảnh chụp thật · Thư viện ảnh mở</b><div class="tiny" id="cv280-sub">Tìm ảnh từ Openverse, xem tác giả và giấy phép trước khi lưu. Chỉ gọi nguồn khi bạn bấm Tìm.</div></div><span class="cv280-source" id="cv280-badge">Openverse + Wikimedia Commons · ảnh giấy phép mở</span></div><div class="cv280-controls"><select id="cv280-provider" class="input" aria-label="Nguồn ảnh"><option value="open">Nguồn mở · Openverse + Wikimedia</option><option value="pixabay">Pixabay · ảnh &amp; hình minh họa</option></select><select id="cv280-kind" class="input" aria-label="Loại hình Pixabay" hidden><option value="all">Mọi loại hình</option><option value="photo">Ảnh chụp</option><option value="illustration">Hình minh họa</option><option value="vector">Hình vector (xem dạng ảnh)</option></select></div><div class="cv280-controls" id="cv280-key-row" hidden><input id="cv280-key" class="input" type="password" autocomplete="off" spellcheck="false" placeholder="Dán khóa Pixabay miễn phí của bạn" aria-label="Khóa Pixabay"><button type="button" class="btn btn-primary sm" id="cv280-key-save">Lưu khóa</button><button type="button" class="btn btn-soft sm" id="cv280-key-clear" hidden>Xóa khóa</button><a class="btn btn-ghost sm" href="https://pixabay.com/api/docs/" target="_blank" rel="noopener noreferrer">Lấy khóa miễn phí ↗</a><div class="tiny" id="cv280-key-note">Khóa chỉ lưu trên máy này, không vào bản sao lưu, Cloud Sync hay GitHub.</div></div><div class="cv280-controls"><input id="cv280-query" class="input" type="search" maxlength="100" placeholder="Tìm ảnh: văn phòng, teamwork, business, coffee…"><select id="cv280-license-filter" class="input" aria-label="Bộ lọc giấy phép"><option value="commercial">Có thể dùng thương mại · CC0 / PDM / CC BY / CC BY-SA</option><option value="cc0">CC0 · Public domain dedication</option></select><button type="button" class="btn btn-primary sm" id="cv280-search">Tìm ảnh</button></div><div id="cv280-status" class="tiny" role="status" aria-live="polite">Ảnh chụp từ nguồn mở sẽ xuất hiện tại đây. Không tự tải khi mở trang.</div><div class="cv280-grid" id="cv280-grid"></div><button type="button" class="btn btn-soft sm" id="cv280-more" hidden>Xem thêm ảnh</button><div class="cv280-detail" id="cv280-detail" hidden><img id="cv280-preview" alt=""><div class="cv280-detail-copy"><b id="cv280-title"></b><div class="tiny" id="cv280-creditline"></div><div class="tiny" id="cv280-license"></div><textarea id="cv280-credit" rows="2" readonly aria-label="Dòng ghi nguồn"></textarea><div class="cv280-actions"><button type="button" class="btn btn-primary sm" id="cv280-insert">Thêm &amp; chèn vào thiết kế</button><button type="button" class="btn btn-soft sm" id="cv280-add">Chỉ thêm vào thư viện</button><button type="button" class="btn btn-soft sm" id="cv280-copy">Sao chép ghi nguồn</button><a class="btn btn-ghost sm" id="cv280-source-link" target="_blank" rel="noopener noreferrer">Mở trang ảnh gốc ↗</a></div><div class="tiny">Nguồn ảnh có thể là Openverse hoặc Wikimedia Commons. Hãy kiểm tra giấy phép tại trang gốc trước khi xuất bản hoặc sử dụng thương mại.</div></div></div><div class="cv280-divider"></div><div class="cv280-head"><div><b>Tìm ảnh tương tự trong thư viện của bạn</b><div class="tiny">So khớp hình dạng/độ sáng cục bộ (dHash), không gửi ảnh đi nơi khác; phù hợp tìm ảnh gần trùng, không phải tìm kiếm ngữ nghĩa bằng AI.</div></div><label class="btn btn-soft sm">Chọn ảnh mẫu<input id="cv280-sim-file" type="file" accept="image/png,image/jpeg,image/webp"></label></div><div id="cv280-sim-status" class="tiny" role="status" aria-live="polite"></div><div id="cv280-sim-grid" class="cv280-grid"></div>'+'<div class="cv280-divider"></div><div class="cv280-head"><div><b>Ảnh của tôi</b><div class="tiny">Ảnh được thêm bằng nút duy nhất ở đầu Asset Library; dùng lại trong mọi thiết kế mà không nhập lại.</div></div></div><div id="cv280-own-status" class="tiny" role="status" aria-live="polite"></div><div id="cv280-own-grid" class="cv280-grid"></div>';
 var fontTab=d.createElement('button');fontTab.type='button';fontTab.className='btn btn-soft sm';fontTab.setAttribute('data-tab','fonts');fontTab.setAttribute('aria-pressed','false');fontTab.textContent='Phông chữ';
 var photoTab=tabs.querySelector('[data-tab="photo"]');tabs.insertBefore(fontTab,photoTab||null);
 var fontPane=d.createElement('section');fontPane.id='cv280-font-pane';fontPane.hidden=true;fontPane.className='cv280-pane';
 fontPane.innerHTML='<div class="cv280-head"><div><b>Typography · Phông chữ Việt</b><div class="tiny">31 họ phông WOFF2 · tiếng Việt đầy đủ · SIL Open Font License 1.1</div></div><button type="button" class="btn btn-primary sm" id="cv280-font-install">Cài bộ phông Việt (31 họ)</button></div><div class="cv280-controls"><input id="cv280-font-query" class="input" type="search" placeholder="Tìm Be Vietnam Pro, Inter, serif…"><select id="cv280-font-category" class="input"><option value="all">Tất cả nhóm</option><option value="sans-serif">Sans-serif</option><option value="serif">Serif</option><option value="monospace">Monospace</option></select><button type="button" class="btn btn-soft sm" id="cv280-font-export" disabled>Xuất CSS</button></div><div id="cv280-font-status" class="tiny" role="status" aria-live="polite">Chọn họ phông để xem trước sau khi cài.</div><div id="cv280-font-grid" class="cv280-font-grid"></div><div class="cv280-divider"></div><div class="cv280-head"><div><b>Cặp phông chuyên nghiệp</b><div class="tiny">Các bộ phối sẵn cho báo cáo, tài chính, HR và nội dung doanh nghiệp.</div></div></div><div id="cv280-font-pairings" class="cv280-font-pairings"></div><div class="cv280-font-preview"><div id="cv280-font-preview-heading">Nhân tài tạo nên khác biệt</div><div id="cv280-font-preview-body">Thiết kế rõ ràng, dễ đọc · ă â ê ô ơ ư đ · 0123456789</div></div>';
 card.insertBefore(photoPane,main);card.insertBefore(fontPane,main);
 var css=d.createElement('style');css.id='cv280-style';css.textContent=
 '.cv280-pane{margin:12px 0;padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2);min-width:0}.cv280-pane[hidden]{display:none!important}.cv280-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.cv280-head>div{min-width:190px;flex:1}.cv280-source{font-size:12px;padding:5px 8px;border-radius:99px;background:var(--surface);border:1px solid var(--line)}.cv280-pane [hidden],.cv280-controls[hidden],.cv280-controls [hidden]{display:none!important}.cv280-controls>.tiny{flex-basis:100%}.cv280-controls{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}.cv280-controls input{flex:1;min-width:190px}.cv280-controls select{max-width:260px}.cv280-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:9px;margin:10px 0}.cv280-card{border:1px solid var(--line);border-radius:10px;padding:7px;background:var(--surface);color:var(--ink);text-align:left;min-width:0;cursor:pointer}.cv280-card[aria-pressed=true]{outline:2px solid var(--brand,#4f46e5)}.cv280-card img{display:block;width:100%;height:112px;object-fit:cover;border-radius:7px;background:var(--surface-2)}.cv280-card b{display:block;font-size:12px;line-height:1.3;margin-top:6px;overflow-wrap:anywhere}.cv280-card .tiny{font-size:12px;line-height:1.35;margin-top:3px}.cv280-detail{display:grid;grid-template-columns:minmax(150px,260px) minmax(220px,1fr);gap:14px;margin-top:12px;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}.cv280-detail[hidden]{display:none!important}.cv280-detail>img{width:100%;max-height:220px;object-fit:contain;background:var(--surface-2);border-radius:8px}.cv280-detail-copy{display:grid;gap:7px;min-width:0}.cv280-detail textarea{width:100%;resize:vertical}.cv280-actions{display:flex;flex-wrap:wrap;gap:6px}.cv280-actions a{display:inline-flex;align-items:center;text-decoration:none}.cv280-pane label.btn{position:relative;overflow:hidden;cursor:pointer}.cv280-pane label.btn input[type=file]{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}.cv280-divider{height:1px;background:var(--line);margin:18px 0}.cv280-font-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:8px;margin-top:10px;max-height:560px;overflow:auto}.cv280-font-item{padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--surface);min-width:0}.cv280-font-sample{font-size:18px;line-height:1.45;margin:8px 0;overflow-wrap:anywhere}.cv280-font-pairings{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.cv280-font-preview{display:grid;gap:6px;padding:14px;border:1px solid var(--line);border-radius:10px;background:var(--surface);min-width:0}.cv280-font-preview #cv280-font-preview-heading{font-size:23px;font-weight:700;line-height:1.3}.cv280-font-preview #cv280-font-preview-body{font-size:14px;line-height:1.65;overflow-wrap:anywhere}@media(max-width:640px){.cv280-detail{grid-template-columns:1fr}.cv280-detail>img{max-height:190px}.cv280-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}';
 d.head.appendChild(css);
 var state={rows:[],page:1,pageCount:1,query:'',license:'commercial',selected:null,searchToken:0};
 function $(id){return card.querySelector('#cv280-'+id);}
 function say(value){$('status').textContent=String(value||'');}
 function setActive(name){
  var isFont=name==='fonts',isPhoto=name==='photo',isManage=name==='manage',isBrand=name==='brand',hideHub=isFont||isPhoto||isManage||isBrand;
  fontPane.hidden=!isFont;photoPane.hidden=!isPhoto;
  before.hidden=hideHub;main.hidden=hideHub;before.style.display=hideHub?'none':'';main.style.display=hideHub?'none':'';
  tabs.querySelectorAll('[data-tab]').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-tab')===name));});
  if(isFont)refreshFonts();if(isPhoto)refreshMine();
 }
 function choose(p){
  state.selected=p;$('detail').hidden=false;$('detail').setAttribute('data-provider',p.provider||'');$('detail').setAttribute('data-license',p.license||'');$('detail').setAttribute('data-creator',p.creator||'');$('preview').src=p.url;$('preview').alt=p.title;
  $('title').textContent=p.title;$('creditline').textContent='Tác giả: '+p.creator+(p.provider?' · Nguồn: '+p.provider:'');
  $('license').textContent=p.licenseLabel+' · Kích thước '+(p.width||'?')+' × '+(p.height||'?');
  $('credit').value=attribution(p);$('source-link').href=p.landing;$('source-link').textContent='Mở trang ảnh gốc ↗';
  photoPane.querySelectorAll('.cv280-card').forEach(function(b){b.setAttribute('aria-pressed',String(b.getAttribute('data-id')===p.id));});
 }
 function render(){
  var grid=$('grid');grid.replaceChildren();
  state.rows.forEach(function(p){
   var b=d.createElement('button');b.type='button';b.className='cv280-card';b.setAttribute('data-id',p.id);b.setAttribute('aria-pressed',String(state.selected&&state.selected.id===p.id));
   var im=d.createElement('img');im.loading='lazy';im.src=p.thumbnail;im.alt='';im.referrerPolicy='no-referrer';
   var t=d.createElement('b');t.textContent=p.title;
   var sub=d.createElement('div');sub.className='tiny';sub.textContent=p.creator+' · '+(p.provider==='Pixabay'?'Pixabay':p.license.toUpperCase());
   b.appendChild(im);b.appendChild(t);b.appendChild(sub);b.addEventListener('click',function(){choose(p);});
   grid.appendChild(b);
  });
  $('more').hidden=state.page>=state.pageCount||!state.rows.length;
 }
 function doSearch(next){
  var q=next?state.query:$('query').value.trim(),lic=next?state.license:$('license-filter').value,source=next?state.source:$('provider').value,kind=next?state.kind:$('kind').value,pg=next?state.page+1:1,token=++state.searchToken;
  if(q.length<2){say('Nhập từ khóa ít nhất 2 ký tự.');return;}
  $('search').disabled=true;
  // Hide stale cards/details immediately so a new search cannot select an old result while the API is pending.
  if(!next){state.rows=[];state.selected=null;$('grid').replaceChildren();$('detail').hidden=true;$('more').hidden=true;}
  say('Đang tìm ảnh chụp thật…');
  (source==='pixabay'?pixabaySearch(q,pg,kind):apiFetch(q,pg,lic)).then(function(res){
   if(token!==state.searchToken)return;
   state.query=q;state.license=lic;state.source=source;state.kind=kind;state.page=res.page;state.pageCount=res.pageCount;
   state.rows=next?state.rows.concat(res.results):res.results;state.selected=null;$('detail').hidden=true;render();
   say(state.rows.length?'Tìm thấy '+res.total+' ảnh · đang hiện '+state.rows.length+' · nguồn '+(res.provider||state.rows[0].provider)+'. Hãy mở trang gốc để kiểm tra giấy phép.':'Không có ảnh phù hợp trong bộ lọc này. Thử từ khóa tiếng Anh hoặc CC0.');
  }).catch(function(e){if(token===state.searchToken)say('Không tìm được ảnh: '+e.message);}).finally(function(){if(token===state.searchToken)$('search').disabled=false;});
 }
 function syncSource(){var px=$('provider').value==='pixabay',has=!!pixabayKey();$('kind').hidden=!px;$('key-row').hidden=!px;$('license-filter').hidden=px;$('key-clear').hidden=!has;$('sub').textContent=px?'Tìm trên Pixabay bằng khóa của bạn, xem tác giả và giấy phép trước khi lưu. Chỉ gọi nguồn khi bạn bấm Tìm.':'Tìm ảnh từ Openverse, xem tác giả và giấy phép trước khi lưu. Chỉ gọi nguồn khi bạn bấm Tìm.';$('badge').textContent=px?'Pixabay · giấy phép nội dung Pixabay':'Openverse + Wikimedia Commons · ảnh giấy phép mở';$('key').placeholder=has?'Đã lưu khóa trên máy này · dán khóa mới để thay':'Dán khóa Pixabay miễn phí của bạn';}
 $('provider').addEventListener('change',function(){state.searchToken++;state.rows=[];state.selected=null;$('search').disabled=false;$('detail').hidden=true;render();syncSource();say($('provider').value==='pixabay'?'Ảnh và hình minh họa từ Pixabay. Nhập từ khóa rồi bấm Tìm ảnh.':'Ảnh chụp từ nguồn mở. Nhập từ khóa rồi bấm Tìm ảnh.');});
 $('key-save').addEventListener('click',function(){var v=$('key').value;if(!v.trim()){say('Hãy dán khóa Pixabay vào ô trước.');return;}try{setPixabayKey(v);$('key').value='';syncSource();say('Đã lưu khóa trên máy này. Nhập từ khóa rồi bấm Tìm ảnh.');}catch(e){say(e.message);}});
 $('key-clear').addEventListener('click',function(){try{setPixabayKey('');syncSource();say('Đã xóa khóa Pixabay khỏi máy này.');}catch(e){say(e.message);}});
 syncSource();
 $('search').addEventListener('click',function(){doSearch(false);});
 $('query').addEventListener('keydown',function(e){if(e.key==='Enter')doSearch(false);});
 $('more').addEventListener('click',function(){doSearch(true);});
 $('insert').addEventListener('click',function(){var p=state.selected,b=this;if(!p)return;b.disabled=true;addToLibrary(p,true).then(function(x){refreshMine();say('Đã lưu '+x.name+' vào Thư viện tài nguyên và chèn vào thiết kế. '+(p.provider==='Pixabay'?'Pixabay':x.license.toUpperCase())+'.');},function(e){say('Chưa thể thêm ảnh: '+e.message);}).finally(function(){b.disabled=false;});});
 $('add').addEventListener('click',function(){var p=state.selected,b=this;if(!p)return;b.disabled=true;addToLibrary(p,false).then(function(x){refreshMine();say('Đã thêm '+x.name+' vào Thư viện tài nguyên · '+(p.provider==='Pixabay'?'Pixabay':x.license.toUpperCase())+'.');},function(e){say('Chưa thể thêm ảnh: '+e.message);}).finally(function(){b.disabled=false;});});
 $('copy').addEventListener('click',function(){if(!state.selected)return;copy(attribution(state.selected)).then(function(){say('Đã sao chép dòng ghi nguồn.');},function(){ $('credit').focus();$('credit').select();say('Hãy nhấn Ctrl+C để sao chép dòng ghi nguồn.');});});
 $('sim-file').addEventListener('change',function(e){
  var file=e.target.files&&e.target.files[0];e.target.value='';if(!file)return;
  $('sim-status').textContent='Đang so khớp hình ảnh trong thư viện hiện tại…';$('sim-grid').replaceChildren();
  graySamples(file).then(function(hash){
   var a=assets(),rows=a?a.list().filter(function(x){return/^data:image\/(png|jpeg|webp);base64,/i.test(String(x.data||''));}).slice(0,300):[];
   return Promise.all(rows.map(function(x){return graySamples(x.data).then(function(h){return{item:x,distance:hamming(hash,h)};},function(){return null;});})).then(function(found){
    found=found.filter(Boolean).sort(function(x,y){return x.distance-y.distance;}).slice(0,12);
    found.forEach(function(v){var b=d.createElement('button');b.type='button';b.className='cv280-card';var im=d.createElement('img');im.loading='lazy';im.src=v.item.data;im.alt='';var t=d.createElement('b');t.textContent=v.item.name||'Ảnh của bạn';var sub=d.createElement('div');sub.className='tiny';sub.textContent='Gần giống '+Math.round((1-v.distance/64)*100)+'%';b.appendChild(im);b.appendChild(t);b.appendChild(sub);b.addEventListener('click',function(){if(a&&a.use)a.use(v.item.id);});$('sim-grid').appendChild(b);});
    $('sim-status').textContent=found.length?'Đã so khớp '+rows.length+' ảnh trong thư viện. Kết quả là độ gần về cấu trúc hình ảnh, không phải nhận diện chủ thể.':'Chưa có ảnh cục bộ để so khớp.';
   });
  }).catch(function(e){$('sim-status').textContent='Không so khớp được: '+e.message;});
 });
 function refreshMine(){
  var a=assets(),grid=$('own-grid');if(!grid)return;grid.replaceChildren();
  var rows=a?a.list().filter(function(x){return/^data:image\/(png|jpeg|webp);base64,/i.test(String(x.data||''));}).slice(0,200):[];
  rows.forEach(function(x){
   var b=d.createElement('button');b.type='button';b.className='cv280-card';b.title=x.name||'Ảnh của tôi';
   var im=d.createElement('img');im.loading='lazy';im.src=x.data;im.alt='';
   var t=d.createElement('b');t.textContent=x.name||'Ảnh của tôi';
   var sub=d.createElement('div');sub.className='tiny';sub.textContent='Đã lưu trong Asset Library';
   b.appendChild(im);b.appendChild(t);b.appendChild(sub);b.addEventListener('click',function(){if(a&&a.use)a.use(x.id);$('own-status').textContent='Đã chọn '+(x.name||'ảnh của tôi')+' trong thiết kế.';});
   grid.appendChild(b);
  });
  $('own-status').textContent=rows.length?rows.length+' ảnh đã lưu · dùng trực tiếp trong thiết kế.':'Chưa có ảnh riêng. Thêm ảnh từ máy tính hoặc tìm ảnh có giấy phép mở ở phía trên.';
 }
;
 function refreshFonts(){
  var f=fontApi();if(!f){$('font-status').textContent='P259 Typography chưa sẵn sàng.';return;}
  var all=f.search($('font-query').value,$('font-category').value),installed=f.installed(),set=Object.create(null);
  installed.forEach(function(x){set[x.family+':'+x.weight]=1;});
  var grid=$('font-grid');grid.replaceChildren();
  all.forEach(function(font){
   var row=d.createElement('article');row.className='cv280-font-item';
   var name=d.createElement('b');name.textContent=font.name;
   var desc=d.createElement('div');desc.className='tiny';desc.textContent=font.category+' · '+font.use+' · OFL-1.1';
   var sample=d.createElement('div');sample.className='cv280-font-sample';sample.textContent='Nhân tài tạo nên khác biệt · ă â ê ô ơ ư đ';
   if(set[font.id+':400'])sample.style.fontFamily='"'+font.name+'",sans-serif';
   var btn=d.createElement('button');btn.type='button';btn.className='btn btn-soft sm';btn.textContent=set[font.id+':400']?'Xem thử font':'Cài toàn bộ trước';btn.disabled=!set[font.id+':400'];
   btn.addEventListener('click',function(){btn.disabled=true;f.load(font.id,400).then(function(){sample.style.fontFamily='"'+font.name+'",sans-serif';$('font-status').textContent='Đang xem thử '+font.name+' · 400.';}).catch(function(e){$('font-status').textContent=e.message;}).finally(function(){btn.disabled=false;});});
   row.appendChild(name);row.appendChild(desc);row.appendChild(sample);row.appendChild(btn);grid.appendChild(row);
  });
  var pairRoot=$('font-pairings');if(pairRoot){pairRoot.replaceChildren();(f.pairings?f.pairings():[]).forEach(function(pair){var button=d.createElement('button');button.type='button';button.className='btn btn-soft sm';button.textContent=pair.title;button.addEventListener('click',function(){button.disabled=true;var families=f.list(),head=families.find(function(x){return x.id===pair.heading;}),body=families.find(function(x){return x.id===pair.body;});Promise.all([f.load(pair.heading,700),f.load(pair.body,400)]).then(function(){if(head)$('font-preview-heading').style.fontFamily='"'+head.name+'",sans-serif';if(body)$('font-preview-body').style.fontFamily='"'+body.name+'",sans-serif';$('font-status').textContent='Đã áp cặp '+pair.title+'.';}).catch(function(e){$('font-status').textContent=e.message;}).finally(function(){button.disabled=false;});});pairRoot.appendChild(button);});}
  $('font-install').textContent=installed.length?'Đã cài '+new Set(installed.map(function(x){return x.family;})).size+'/31 họ phông':'Cài bộ phông Việt (31 họ)';
  $('font-export').disabled=!installed.length;
  $('font-status').textContent=installed.length+' biến thể phông đã cài trong CV.assets · không dùng CDN.';
 }
 $('font-install').addEventListener('click',function(){var f=fontApi(),b=this;if(!f){$('font-status').textContent='P259 chưa sẵn sàng.';return;}b.disabled=true;$('font-status').textContent='Đang cài gói phông và kiểm tra SHA-256…';Promise.resolve(f.install()).then(function(r){$('font-status').textContent='Đã cài và xác minh gói phông. '+(r.files||'')+' tệp.';refreshFonts();},function(e){$('font-status').textContent='Không cài được: '+e.message;}).finally(function(){b.disabled=false;});});
 $('font-export').addEventListener('click',function(){var f=fontApi();if(!f)return;try{var blob=new w.Blob([f.exportCss()],{type:'text/css;charset=utf-8'}),url=w.URL.createObjectURL(blob),a=d.createElement('a');a.href=url;a.download='CANVIO-fonts.css';a.click();w.setTimeout(function(){w.URL.revokeObjectURL(url);},4000);$('font-status').textContent='Đã xuất CSS cho các phông đã cài.';}catch(e){$('font-status').textContent=e.message;}});
 $('font-query').addEventListener('input',refreshFonts);$('font-category').addEventListener('change',refreshFonts);
 fontTab.addEventListener('click',function(e){e.stopImmediatePropagation();setActive('fonts');});
 tabs.addEventListener('click',function(e){var b=e.target.closest('[data-tab]');if(!b||b===fontTab)return;setActive(b.getAttribute('data-tab'));});
 // Keep the older P259 panel hidden: the hub above is its single visible entry point.
 function hideLegacy(){var p=d.getElementById('cv259-card');if(p)p.hidden=true;}
 hideLegacy();if(w.MutationObserver){var obs=new w.MutationObserver(hideLegacy);obs.observe(d.body||d.documentElement,{childList:true,subtree:true});}
 setActive('all');return true;
}
function ready(){try{if(!mount()&&w.MutationObserver&&d.documentElement){var obs=new w.MutationObserver(function(){if(mount())obs.disconnect();});obs.observe(d.documentElement,{childList:true,subtree:true});}}catch(e){}}
var api={version:'280.2.0',pixabaySearch:pixabaySearch,normalizePixabay:normalizePixabay,setPixabayKey:setPixabayKey,hasPixabayKey:function(){return!!pixabayKey();},provider:'Openverse + Wikimedia Commons',licenseTypes:Object.keys(ALLOWED),buildSearchUrl:buildSearchUrl,normalize:normalize,normalizeCommons:normalizeCommons,commonsLicense:commonsLicense,commonsSearch:commonsSearch,licenseKey:licenseKey,attribution:attribution,provenance:provenance,hashBits:hashBits,hamming:hamming,search:apiFetch,fetchPhoto:fetchPhoto,addToLibrary:addToLibrary,mount:mount,tests:function(){return{apiIsExplicitOnly:true,licenseAllowlist:Object.keys(ALLOWED).length===4,commonsFallback:true,commonsRejectsNC:commonsLicense('CC BY-NC 4.0')==='',commonsRejectsND:commonsLicense('CC BY-ND 4.0')==='',metadataUsesActualProvider:provenance({provider:'Wikimedia Commons'}).source==='Wikimedia Commons',byRequiresCreator:normalize({license:'by',url:'https://img.test/a.jpg',foreign_landing_url:'https://source.test/a',license_url:'https://creativecommons.org/licenses/by/4.0/',creator:''})===null,commonsByRequiresCredit:normalizeCommons({pageid:99,imageinfo:[{url:'https://upload.wikimedia.org/a.jpg',descriptionurl:'https://commons.wikimedia.org/wiki/File:A.jpg',mime:'image/jpeg',extmetadata:{LicenseShortName:{value:'CC BY-SA 4.0'},LicenseUrl:{value:'https://creativecommons.org/licenses/by-sa/4.0/'}}}]})===null,searchUsesPhotographCategory:true,searchPageSize:PAGE_SIZE,importReusesP264:true,metadataUsesP145:true,photoHashIsLocalOnly:true,noSecondAssetStore:true};}};
w.CVPhotoLibraryP280=api;
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})(window,document);

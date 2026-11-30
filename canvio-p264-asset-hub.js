/* CANVIO P264 — one search over the open-licensed library (icons, 3D renders, Vietnamese drawings).
 * Data stays in packs/library and is fetched only after the user searches or browses.
 * Chosen items go into the existing CV.assets owner with P145.1 license metadata.
 */
(function(w,d){
'use strict';
if(!w||!d||w.CVAssetHubP264)return;
var BASE='packs/library/',PAGE=60,index=null,loading=null,shards=Object.create(null),inFlight=0;
var VI=(
'nhân sự=user users people team briefcase;tuyển dụng=hiring recruit user-plus briefcase search;nhân viên=user employee person badge;đội ngũ=team users group people;họp=meeting users presentation calendar;phỏng vấn=interview chat user;đào tạo=training school presentation book graduation;lương=money cash wallet salary;hợp đồng=contract file signature document;chấm công=clock calendar fingerprint;nghỉ phép=vacation calendar beach;phúc lợi=gift heart benefit;đánh giá=star rating chart check;sơ đồ=sitemap hierarchy diagram chart;'+
'kinh doanh=business briefcase chart;doanh nghiệp=building company business;công ty=building company office;văn phòng=office building desk briefcase;khách hàng=customer user users headset;bán hàng=sale shop cart tag;marketing=megaphone target chart speakerphone;quảng cáo=megaphone ad speakerphone;chiến lược=strategy target chess flag;mục tiêu=target goal bullseye flag;tăng trưởng=trending growth chart arrow-up;doanh thu=revenue chart money coin;tài chính=finance bank money coin chart;tiền=money cash coin currency banknote;ngân hàng=bank building-bank;thanh toán=payment credit card wallet;hóa đơn=invoice receipt;ngân sách=budget calculator wallet;đầu tư=investment chart piggy coin;thuế=tax receipt percentage;bảo hiểm=insurance shield umbrella;'+
'biểu đồ=chart graph bar pie;thống kê=statistics chart analytics;báo cáo=report file chart clipboard;lịch=calendar date;thời gian=clock time hourglass;đồng hồ=clock watch alarm;thông báo=bell notification;tin nhắn=message chat;thư=mail envelope letter;điện thoại=phone mobile device-mobile;máy tính=computer laptop desktop;bàn phím=keyboard;chuột máy tính=mouse;máy in=printer;máy ảnh=camera;ảnh=photo image picture;video=video film movie player;âm nhạc=music note headphones;micro=microphone mic;tai nghe=headphones headset;tivi=tv television;'+
'công nghệ=technology cpu chip robot code;trí tuệ nhân tạo=ai robot brain sparkles;lập trình=code terminal programming;dữ liệu=database data server;mạng=network wifi globe;internet=globe world wifi;bảo mật=security shield lock key;mật khẩu=password lock key;đám mây=cloud;cài đặt=settings gear cog;tìm kiếm=search magnifier zoom;tải xuống=download;tải lên=upload;chia sẻ=share;liên kết=link chain;người máy=robot;pin=battery;'+
'giáo dục=education school book graduation;trường học=school building graduation;sinh viên=student graduation user;giáo viên=teacher presentation chalkboard;sách=book books notebook;bút=pen pencil;vở=notebook;bài thi=exam test clipboard check;tốt nghiệp=graduation certificate diploma;khoa học=science flask atom microscope;toán=math calculator ruler;thư viện=library books;'+
'y tế=medical health hospital heart stethoscope;sức khỏe=health heart activity;bác sĩ=doctor stethoscope;bệnh viện=hospital medical;thuốc=pill medicine drug;răng=tooth dental;tim=heart;thể thao=sport ball dumbbell run;bóng đá=soccer football ball;chạy bộ=run running;tập gym=dumbbell gym barbell;yoga=yoga lotus;bơi=swim swimming pool;xe đạp=bicycle bike cycling;'+
'du lịch=travel plane map luggage suitcase;máy bay=plane airplane flight;khách sạn=hotel bed building;bản đồ=map pin location;địa điểm=location map pin marker;biển=beach sea wave ocean;núi=mountain;rừng=forest tree trees;cắm trại=tent camping campfire;ô tô=car vehicle;xe máy=motorcycle motorbike scooter;xe buýt=bus;tàu hỏa=train;tàu thuyền=ship boat sail;giao hàng=delivery truck package;vận chuyển=shipping truck transport;kho hàng=warehouse package box;hộp=box package;'+
'ẩm thực=food restaurant dish chef;món ăn=food dish meal bowl;nhà hàng=restaurant utensils chef;cà phê=coffee cup mug;trà=tea cup teapot;bánh=cake bread cookie;trái cây=fruit apple banana;rau=vegetable salad leaf carrot;thịt=meat;cá=fish;cơm=rice bowl;mì=noodle ramen spaghetti bowl;nước uống=drink glass beverage;bia=beer;rượu=wine;kem=ice cream;pizza=pizza;'+
'thiên nhiên=nature leaf tree flower;cây=tree plant;hoa=flower blossom;lá=leaf;mặt trời=sun;mặt trăng=moon;sao=star;mưa=rain cloud umbrella;tuyết=snow snowflake;lửa=fire flame;nước=water droplet;gió=wind;môi trường=environment recycle leaf globe;tái chế=recycle;năng lượng=energy bolt solar battery;điện=electric bolt plug lightning;'+
'con vật=animal paw;chó=dog;mèo=cat;chim=bird;trâu=water buffalo ox cow;bò=cow ox;lợn=pig;heo=pig;gà=chicken rooster;ngựa=horse;rồng=dragon;hổ=tiger;voi=elephant;khỉ=monkey;'+
'gia đình=family home people;nhà=home house;trẻ em=child baby kid;em bé=baby;phụ nữ=woman female;đàn ông=man male;người=person user people;tình yêu=love heart;cưới=wedding ring heart;sinh nhật=birthday cake balloon gift party;quà=gift present;lễ hội=festival party confetti fireworks;tết=lantern fireworks red-envelope firecracker;giáng sinh=christmas tree santa gift;trung thu=moon lantern mooncake;pháo hoa=fireworks;đèn lồng=lantern;bóng bay=balloon;cúp=trophy cup award;huy chương=medal award badge;'+
'văn hóa=culture temple art museum;chùa=temple pagoda;đền=temple shrine;nhà thờ=church;bảo tàng=museum;nghệ thuật=art palette brush;vẽ=draw brush paint palette;thiết kế=design palette ruler vector;màu=color palette paint;thời trang=fashion shirt dress hanger;quần áo=shirt clothes dress;giày=shoe;mũ=hat cap;kính=glasses;'+
'bất động sản=building home house key;xây dựng=construction crane hammer helmet;công cụ=tool wrench hammer;sửa chữa=repair wrench tool;nông nghiệp=farm tractor plant wheat;nhà máy=factory industry;pháp luật=law gavel scale;truyền thông=media megaphone broadcast news;tin tức=news newspaper;mạng xã hội=social share heart message;thích=like thumb heart;yêu thích=favorite star heart bookmark;'+
'đúng=check success;sai=x close error;cảnh báo=warning alert triangle;thông tin=info;hỏi=question help;thêm=plus add;xóa=trash delete remove;sửa=edit pencil;lưu=save floppy bookmark;mũi tên=arrow;vui=smile happy face;buồn=sad frown face;cười=laugh smile;ý tưởng=idea bulb light;chìa khóa=key;khóa=lock;quả địa cầu=globe world earth;cờ=flag;việt nam=vietnam'
).split(';').map(function(p){var i=p.indexOf('=');return{vi:p.slice(0,i),fold:fold(p.slice(0,i)),en:p.slice(i+1).split(' ')};});
function fold(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/[-_]+/g,' ').trim();}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
// Each concept is a list of alternatives; an item must satisfy every concept.
function concepts(query){
 var raw=String(query||'').toLowerCase().normalize('NFC').trim().split(/\s+/).filter(Boolean),out=[],i=0;
 while(i<raw.length){
  var hit=null,len;
  for(len=Math.min(4,raw.length-i);len>0&&!hit;len--){
   var phrase=raw.slice(i,i+len).join(' '),plain=fold(phrase),accented=plain!==phrase.replace(/[-_]+/g,' ');
   var found=VI.filter(function(e){return accented?e.vi===phrase:e.fold===plain;});
   if(found.length)hit={len:len,word:plain,en:[].concat.apply([],found.map(function(e){return e.en;}))};
  }
  if(hit){out.push([hit.word].concat(hit.en.map(fold)));i+=hit.len;}else{out.push([fold(raw[i])]);i++;}
 }
 return out;
}
function prepare(data){
 if(!data||data.format!=='CANVIO_LIBRARY_INDEX'||data.schemaVersion!==1||!Array.isArray(data.sets))throw new Error('Chỉ mục kho không đúng định dạng.');
 var rows=[];
 data.sets.forEach(function(s){(data.items[s.id]||[]).forEach(function(r){var name=r[5]||r[0].replace(/-/g,' ');rows.push({set:s,key:r[0],label:name,n:fold(r[0]),hay:' '+fold(r[0]+' '+r[1])+' ',shard:r[2],sha:r[3],path:r[4],mime:r[6]||s.mime});});});
 return{sets:data.sets,rows:rows};
}
var ORDER={'vn':0,'3d':1,'line':2,'duo':3,'solid':4};
function search(rows,query,style,setId){
 var c=concepts(query),out=[];
 for(var i=0;i<rows.length;i++){
  var r=rows[i];
  if(setId&&setId!=='all'&&r.set.id!==setId)continue;
  if(style&&style!=='all'&&r.set.style!==style&&!(r.set.style==='duo'&&(style==='line'||style==='solid'))&&!(style==='3d'&&r.key&&r.set.id==='vietnam'&&r.mime==='image/png'))continue;
  var score=0,ok=true;
  for(var k=0;k<c.length;k++){
   var best=0;
   for(var a=0;a<c[k].length;a++){
    var t=c[k][a];if(!t)continue;
    var s=r.n===t?100:(r.n.indexOf(t+' ')===0?70:((' '+r.n+' ').indexOf(' '+t+' ')>=0?55:(r.hay.indexOf(' '+t+' ')>=0?40:(r.hay.indexOf(' '+t)>=0?20:0))));
    if(s&&a>0)s-=Math.min(a,12);
    if(s>best)best=s;
   }
   if(!best){ok=false;break;}score+=best;
  }
  if(ok)out.push([score-r.n.length*.05-(ORDER[r.set.style]||0),r]);
 }
 if(c.length)out.sort(function(a,b){return b[0]-a[0];});
 else{var per=Object.create(null);out.forEach(function(x){var id=x[1].set.id;per[id]=(per[id]||0)+1;x[0]=-per[id]*10-(ORDER[x[1].set.style]||0);});out.sort(function(a,b){return b[0]-a[0];});}
 return out.map(function(x){return x[1];});
}
function get(path){
 return w.fetch(BASE+path,{credentials:'same-origin',redirect:'error'}).then(function(r){if(!r.ok)throw new Error('Không tải được '+path+' ('+r.status+')');return r;});
}
function load(){
 if(index)return Promise.resolve(index);
 if(!loading)loading=get('index.json').then(function(r){return r.json();}).then(function(j){index=prepare(j);return index;}).catch(function(e){loading=null;throw e;});
 return loading;
}
function digest(buf){return w.crypto.subtle.digest('SHA-256',buf).then(function(h){return Array.prototype.map.call(new Uint8Array(h),function(v){return('0'+v.toString(16)).slice(-2);}).join('');});}
function verified(path,sha){return get(path).then(function(r){return r.arrayBuffer();}).then(function(buf){return digest(buf).then(function(h){if(h!==sha)throw new Error('Tệp không khớp mã kiểm tra SHA-256.');return buf;});});}
var BODY=/^(?:<\/?(?:path|circle|rect|line|polyline|polygon|ellipse|g)(?:\s+(?:d|cx|cy|r|rx|ry|x|y|width|height|x1|y1|x2|y2|points|fill|fill-rule|clip-rule|opacity|fill-opacity|stroke|stroke-width|stroke-linecap|stroke-linejoin|transform)="[#A-Za-z0-9 .,()+\-]*")*\s*\/?>)*$/;
function safeBody(s){if(typeof s!=='string'||!BODY.test(s)||/url\s*\(/i.test(s))throw new Error('Hình vector không đạt kiểm tra an toàn.');return s;}
function body(row,variant){
 var set=row.set,v=variant||Object.keys(set.variants)[0],list=set.variants[v],meta=list&&list[row.shard];
 if(!meta)return Promise.reject(new Error('Không có kiểu nét này.'));
 if(!shards[meta.file])shards[meta.file]=verified(meta.file,meta.sha256).then(function(buf){return JSON.parse(new TextDecoder().decode(buf));}).catch(function(e){delete shards[meta.file];throw e;});
 return shards[meta.file].then(function(map){return safeBody(map[row.key]);});
}
function color(v,fallback){return /^#[0-9a-f]{6}$/i.test(v||'')?v:fallback;}
function svg(row,inner,o){
 o=o||{};var set=row.set,vb=String(set.viewBox||'0 0 24 24').split(' ').map(Number),unit=vb[2],size=Math.max(16,Math.min(2048,Math.round(Number(o.size)||512)));
 var c=color(o.color,'#1f2937'),bg=color(o.bgColor,'#eef2ff'),shape=o.background||'none',pad=shape==='none'?0:unit*.28,box=unit+pad*2;
 var paint=set.paint==='stroke'?'fill="none" stroke="currentColor" stroke-width="'+Math.max(.25,Math.min(4,Number(o.stroke)||set.stroke||2))+'" stroke-linecap="round" stroke-linejoin="round"':'fill="currentColor"';
 var back=shape==='circle'?'<circle cx="'+unit/2+'" cy="'+unit/2+'" r="'+box/2+'" fill="'+bg+'"/>':(shape==='rounded'||shape==='square')?'<rect x="'+(-pad)+'" y="'+(-pad)+'" width="'+box+'" height="'+box+'" rx="'+(shape==='square'?0:box*.22)+'" fill="'+bg+'"/>':'';
 var art='<g '+paint+'>'+String(inner).replace(/currentColor/g,c)+'</g>';
 if(o.shadow)art='<g opacity="0.18" color="#000000" transform="translate('+unit*.05+' '+unit*.07+')"><g '+paint.replace(/currentColor/g,'#000000')+'>'+String(inner).replace(/currentColor/g,'#000000')+'</g></g>'+art;
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="'+(-pad)+' '+(-pad)+' '+box+' '+box+'" color="'+c+'" role="img" aria-label="'+esc(row.label)+'">'+back+art.replace(/currentColor/g,c)+'</svg>';
}
function imageUrl(row){return BASE+(row.path?row.path:row.set.dir+row.key+row.set.ext);}
// Vector sets and Vietnamese line drawings become a styled SVG; raster art keeps its original bytes.
function file(row,o){
 var safe=String(row.set.id+'-'+row.key).replace(/[^a-z0-9-]+/gi,'-');
 if(row.set.paint!=='image')return body(row,o&&o.variant).then(function(b){return new w.File([svg(row,b,o)],'canvio-'+safe+'.svg',{type:'image/svg+xml'});});
 var path=imageUrl(row).slice(BASE.length);
 return verified(path,row.sha).then(function(buf){var ext=row.mime==='image/png'?'.png':row.mime==='image/webp'?'.webp':'.svg';return new w.File([buf],'canvio-'+safe+ext,{type:row.mime});});
}
function add(row,o){
 var assets=w.CV&&w.CV.assets;if(!assets||!assets.addBlob||!assets.list)return Promise.reject(new Error('Thư viện tài nguyên hiện tại chưa sẵn sàng.'));
 if(assets.list().length+inFlight>=200)return Promise.reject(new Error('Thư viện tài nguyên đã đạt giới hạn 200 mục; hãy dọn bớt rồi thêm lại.'));
 inFlight++;
 return file(row,o).then(function(f){
  var before=new Set(assets.list().map(function(a){return String(a.id);}));
  return Promise.resolve(assets.addBlob(f)).then(function(){
   var added=assets.list().find(function(a){return!before.has(String(a.id))&&a.name===f.name;});
   if(!added)throw new Error('Thư viện không xác nhận đã lưu.');
   try{var meta=JSON.parse(w.localStorage.getItem('canvio145:meta')||'{}');meta[added.id]={license:'mit',source:row.set.source,author:row.set.author,packId:'canvio-library-'+row.set.id,tags:[row.set.license,row.key]};w.localStorage.setItem('canvio145:meta',JSON.stringify(meta));}
   catch(e){return Promise.resolve(assets.remove(added.id)).then(function(){throw new Error('Không lưu được thông tin giấy phép; đã hoàn tác.');});}
   return{id:String(added.id),name:f.name};
  });
 }).finally(function(){inFlight=Math.max(0,inFlight-1);});
}
function save(blob,name){var a=d.createElement('a'),u=w.URL.createObjectURL(blob);a.href=u;a.download=name;d.body.appendChild(a);a.click();a.remove();w.setTimeout(function(){w.URL.revokeObjectURL(u);},4000);}
function png(f,size){
 return new Promise(function(resolve,reject){
  var u=w.URL.createObjectURL(f),img=new w.Image();
  img.onload=function(){var iw=img.naturalWidth||size,ih=img.naturalHeight||size,k=size/Math.max(iw,ih),c=d.createElement('canvas');c.width=Math.max(1,Math.round(iw*k));c.height=Math.max(1,Math.round(ih*k));c.getContext('2d').drawImage(img,0,0,c.width,c.height);w.URL.revokeObjectURL(u);c.toBlob(function(b){b?resolve(b):reject(new Error('Không xuất được PNG.'));},'image/png');};
  img.onerror=function(){w.URL.revokeObjectURL(u);reject(new Error('Không đọc được hình để xuất PNG.'));};img.src=u;
 });
}
var VARIANTS={regular:'Thường',thin:'Rất mảnh',light:'Mảnh',bold:'Đậm',fill:'Đặc',duotone:'Hai tông'};
function mount(){
 var page=d.getElementById('page-assets');if(!page||d.getElementById('cv264-card'))return false;
 var card=d.createElement('section');card.id='cv264-card';card.className='cv264';
 card.innerHTML='<div class="cv264-head"><div><b>Kho tổng hợp · icon, hình 3D, hình Việt Nam</b><div class="tiny">Hơn 14.000 hình MIT/ISC · tìm tiếng Việt hoặc Anh · chỉ tải khi bạn tìm</div></div></div>'
 +'<div class="cv264-bar"><input id="cv264-q" class="input" type="search" placeholder="Tìm: nhân sự, cà phê, du lịch, rocket…" aria-label="Tìm trong kho tổng hợp"><select id="cv264-style" class="input" aria-label="Kiểu hình"><option value="all">Mọi kiểu</option><option value="line">Icon nét</option><option value="solid">Icon đặc</option><option value="duo">Nhiều biến thể</option><option value="3d">3D & minh hoạ</option><option value="vn">Việt Nam</option></select><select id="cv264-set" class="input" aria-label="Bộ"><option value="all">Mọi bộ</option></select><button type="button" id="cv264-go" class="btn btn-primary sm">Tìm</button></div>'
 +'<div id="cv264-status" class="tiny" role="status" aria-live="polite"></div><div class="cv264-main"><div><div id="cv264-grid" class="cv264-grid"></div><button type="button" id="cv264-more" class="btn btn-soft sm" hidden>Xem thêm</button></div>'
 +'<aside id="cv264-edit" class="cv264-edit" hidden aria-label="Chỉnh hình đã chọn"><div id="cv264-preview" class="cv264-preview"></div><b id="cv264-name"></b><div id="cv264-lic" class="tiny"></div>'
 +'<label data-v="vector">Màu <input type="color" id="cv264-color" value="#1f2937"></label><label data-v="variant">Kiểu nét <select id="cv264-variant" class="input"></select></label><label data-v="stroke">Độ dày nét <input type="range" id="cv264-stroke" min="0.5" max="3.5" step="0.25" value="2"></label><label data-v="vector">Nền <select id="cv264-bg" class="input"><option value="none">Không nền</option><option value="circle">Tròn</option><option value="rounded">Bo góc</option><option value="square">Vuông</option></select></label><label data-v="vector">Màu nền <input type="color" id="cv264-bgc" value="#eef2ff"></label><label data-v="vector" class="cv264-check"><input type="checkbox" id="cv264-shadow"> Đổ bóng</label><label>Cỡ xuất <select id="cv264-size" class="input"><option>256</option><option selected>512</option><option>1024</option><option>2048</option></select></label>'
 +'<div class="cv264-actions"><button type="button" class="btn btn-primary sm" id="cv264-insert">Thêm & chèn</button><button type="button" class="btn btn-soft sm" id="cv264-add">Thêm vào thư viện</button><button type="button" class="btn btn-soft sm" id="cv264-svg">Tải SVG</button><button type="button" class="btn btn-soft sm" id="cv264-png">Tải PNG</button></div></aside></div>';
 var css=d.createElement('style');css.id='cv264-css';css.textContent='.cv264{margin:0 0 12px;padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);position:relative;z-index:6;isolation:isolate;min-width:0}.cv264-bar{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 8px}.cv264-bar input{flex:1;min-width:200px}.cv264-bar select{max-width:180px}.cv264-main{display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap}.cv264-main>div{flex:1;min-width:240px}.cv264-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin:8px 0}.cv264-item{display:grid;justify-items:center;align-content:start;gap:5px;padding:8px 5px;border:1px solid var(--line);border-radius:10px;background:var(--surface-2);cursor:pointer;color:var(--ink);font:inherit;min-width:0}.cv264-item[aria-pressed=true]{border-color:var(--brand,#4f46e5);box-shadow:0 0 0 2px var(--brand,#4f46e5)}.cv264-art{width:56px;height:56px;display:grid;place-items:center;background:#fff;border-radius:8px}.cv264-art svg,.cv264-art img{width:44px;height:44px;object-fit:contain}.cv264-item span{font-size:10px;line-height:1.3;text-align:center;overflow:hidden;max-height:2.6em;overflow-wrap:anywhere}.cv264-edit{width:250px;max-width:100%;display:grid;gap:8px;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2);position:sticky;top:70px;scroll-margin-top:80px}.cv264-edit[hidden],.cv264-edit [hidden]{display:none}.cv264-preview{height:190px;display:grid;place-items:center;background:repeating-conic-gradient(#eef1f6 0 25%,#fff 0 50%) 0 0/18px 18px;border-radius:10px;overflow:hidden}.cv264-preview img{max-width:170px;max-height:170px}.cv264-edit label{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px}.cv264-edit label>select,.cv264-edit label>input[type=range]{max-width:140px}.cv264-edit label.cv264-check{justify-content:flex-start}.cv264-actions{display:grid;grid-template-columns:1fr 1fr;gap:6px}@media(max-width:640px){.cv264-edit{width:100%;position:static;order:-1}.cv264-grid{grid-template-columns:repeat(auto-fill,minmax(80px,1fr))}}';
 d.head.appendChild(css);
 var jump=page.querySelector('#cv-asset-jump');if(jump)jump.insertAdjacentElement('afterend',card);else page.insertBefore(card,page.firstChild);
 function $(id){return card.querySelector('#cv264-'+id);}
 var results=[],shown=0,selected=null,token=0,previewUrl='',timer=0,editToken=0;
 function say(t){$('status').textContent=t;}
 function opts(){return{size:Number($('size').value),color:$('color').value,variant:selected&&selected.set.variants&&selected.set.variants[$('variant').value]?$('variant').value:undefined,stroke:Number($('stroke').value),background:$('bg').value,bgColor:$('bgc').value,shadow:$('shadow').checked};}
 function cell(r){
  var b=d.createElement('button');b.type='button';b.className='cv264-item';b.setAttribute('aria-pressed','false');b.title=r.label+' · '+r.set.label;
  var art=d.createElement('div');art.className='cv264-art';var name=d.createElement('span');name.textContent=r.label;
  if(r.set.paint==='image'){var img=d.createElement('img');img.loading='lazy';img.alt='';img.src=imageUrl(r);art.appendChild(img);}
  else body(r).then(function(inner){art.innerHTML=svg(r,inner,{size:44,color:'#1f2937'});},function(){art.textContent='!';});
  b.appendChild(art);b.appendChild(name);
  b.addEventListener('click',function(){card.querySelectorAll('.cv264-item').forEach(function(x){x.setAttribute('aria-pressed','false');});b.setAttribute('aria-pressed','true');choose(r);});
  return b;
 }
 function more(){var next=results.slice(shown,shown+PAGE);next.forEach(function(r){$('grid').appendChild(cell(r));});shown+=next.length;$('more').hidden=shown>=results.length;say(results.length?'Đang hiện '+shown+' / '+results.length+' kết quả':'Không thấy kết quả. Thử từ ngắn hơn hoặc từ tiếng Anh, hoặc dùng mục Tạo đồ họa.');}
 function run(){
  var my=++token;say(index?'Đang tìm…':'Đang mở kho (khoảng 1,5 MB)…');
  load().then(function(ix){
   if(my!==token)return;
   var set=$('set');if(set.options.length===1)ix.sets.forEach(function(s){var o=d.createElement('option');o.value=s.id;o.textContent=s.label+' ('+s.count+')';set.appendChild(o);});
   results=search(ix.rows,$('q').value,$('style').value,set.value);shown=0;$('grid').replaceChildren();more();
  },function(e){if(my===token)say('Không mở được kho: '+e.message+' (cần chạy từ trang web CANVIO).');});
 }
 function preview(){
  if(!selected)return;var my=++editToken;
  file(selected,opts()).then(function(f){if(my!==editToken)return;if(previewUrl)w.URL.revokeObjectURL(previewUrl);previewUrl=w.URL.createObjectURL(f);var img=d.createElement('img');img.alt=selected.label;img.src=previewUrl;$('preview').replaceChildren(img);},function(e){say('Không xem trước được: '+e.message);});
 }
 function choose(r){
  selected=r;$('edit').hidden=false;$('name').textContent=r.label;$('lic').textContent=r.set.label+' · '+r.set.license+' · '+r.set.author;
  var vector=r.set.paint!=='image';card.querySelectorAll('[data-v]').forEach(function(el){var k=el.getAttribute('data-v');el.hidden=k==='vector'?!vector:k==='stroke'?r.set.paint!=='stroke':!(vector&&Object.keys(r.set.variants).length>1);});
  if(r.set.paint==='stroke')$('stroke').value=r.set.stroke;
  var v=$('variant');v.replaceChildren();if(vector)Object.keys(r.set.variants).forEach(function(k){var o=d.createElement('option');o.value=k;o.textContent=VARIANTS[k]||k;v.appendChild(o);});
  $('svg').hidden=!(vector||r.mime==='image/svg+xml');preview();
  if(w.matchMedia&&w.matchMedia('(max-width:640px)').matches&&$('edit').scrollIntoView)$('edit').scrollIntoView({block:'start',behavior:'smooth'});
 }
 function act(button,work){button.disabled=true;work().then(function(m){say(m);},function(e){say('Không thực hiện được: '+e.message);}).finally(function(){button.disabled=false;});}
 $('q').addEventListener('input',function(){w.clearTimeout(timer);timer=w.setTimeout(run,260);});
 $('q').addEventListener('keydown',function(e){if(e.key==='Enter'){w.clearTimeout(timer);run();}});
 $('go').addEventListener('click',run);$('style').addEventListener('change',run);$('set').addEventListener('change',run);$('more').addEventListener('click',more);
 ['color','variant','stroke','bg','bgc','shadow'].forEach(function(id){$(id).addEventListener('input',preview);$(id).addEventListener('change',preview);});
 $('add').addEventListener('click',function(){var r=selected;act(this,function(){return add(r,opts()).then(function(){return'Đã thêm '+r.label+' vào Thư viện.';});});});
 $('insert').addEventListener('click',function(){var r=selected;act(this,function(){return add(r,opts()).then(function(x){w.CV.assets.use(x.id);return'Đã thêm và chèn '+r.label+'.';});});});
 $('svg').addEventListener('click',function(){var r=selected;act(this,function(){return file(r,opts()).then(function(f){save(f,f.name);return'Đã tải '+f.name;});});});
 $('png').addEventListener('click',function(){var r=selected,o=opts();act(this,function(){return file(r,o).then(function(f){return png(f,o.size).then(function(b){var n=f.name.replace(/\.\w+$/,'.png');save(b,n);return'Đã tải '+n;});});});});
 return true;
}
function ready(){mount();if(w.MutationObserver&&d.documentElement){var o=new w.MutationObserver(function(){if(mount())o.disconnect();});if(!d.getElementById('cv264-card'))o.observe(d.documentElement,{childList:true,subtree:true});}}
w.CVAssetHubP264={version:'264.1.0',load:load,search:search,concepts:concepts,prepare:prepare,body:body,svg:svg,safeBody:safeBody,file:file,add:add,png:png,mount:mount,fold:fold,dictionarySize:VI.length};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})(window,document);

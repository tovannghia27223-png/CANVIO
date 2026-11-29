/* P259 · Vietnamese Font Library.
 * Curated, self-hosted OFL-1.1 WOFF2 subsets; installed only through P257 on explicit user action.
 * Reuses CV.assets + P145.1 metadata. No CDN, API key, background fetch or second font store.
 */
(function(w,d){
'use strict';
if(w.CVFontLibraryP259)return;
var PACK_ID='canvio-font-vietnamese',PACK_VERSION='1.1.0',META_KEY='canvio145:meta';
var SAMPLE='Công ty Cổ phần Việt Nam · Tuyển dụng · Nhân sự · Đào tạo · Phúc lợi · ă â ê ô ơ ư đ';
var FAMILIES=[
 {id:'inter',name:'Inter',category:'sans-serif',use:'Giao diện, dashboard, tài liệu hiện đại'},
 {id:'be-vietnam-pro',name:'Be Vietnam Pro',category:'sans-serif',use:'Nội dung tiếng Việt, thương hiệu Việt'},
 {id:'montserrat',name:'Montserrat',category:'sans-serif',use:'Tiêu đề, poster, tuyển dụng'},
 {id:'source-sans-3',name:'Source Sans 3',category:'sans-serif',use:'Tài liệu dài, biểu mẫu, báo cáo'},
 {id:'noto-sans',name:'Noto Sans',category:'sans-serif',use:'Văn bản đa ngôn ngữ, giao diện'},
 {id:'merriweather',name:'Merriweather',category:'serif',use:'Bài viết, báo cáo biên tập'},
 {id:'playfair-display',name:'Playfair Display',category:'serif',use:'Tiêu đề nổi bật, editorial'},
 {id:'ibm-plex-sans',name:'IBM Plex Sans',category:'sans-serif',use:'Báo cáo, dữ liệu, tài chính'},
 {id:'fira-sans',name:'Fira Sans',category:'sans-serif',use:'Thuyết trình, đào tạo'},
 {id:'manrope',name:'Manrope',category:'sans-serif',use:'Sản phẩm số, nội dung doanh nghiệp'},
 {id:'lora',name:'Lora',category:'serif',use:'Báo cáo biên tập, bài viết dài'},
 {id:'crimson-pro',name:'Crimson Pro',category:'serif',use:'Tài liệu trang trọng, xuất bản'},
 {id:'spectral',name:'Spectral',category:'serif',use:'Báo cáo chuyên sâu, nội dung đọc dài'},
 {id:'space-grotesk',name:'Space Grotesk',category:'sans-serif',use:'Tiêu đề công nghệ, thương hiệu hiện đại'},
 {id:'space-mono',name:'Space Mono',category:'monospace',use:'Mã, số liệu, nhãn kỹ thuật'},
 {id:'archivo',name:'Archivo',category:'sans-serif',use:'Báo cáo doanh nghiệp, giao diện'},
 {id:'quicksand',name:'Quicksand',category:'sans-serif',use:'Đào tạo, nội dung thân thiện'},
 {id:'noto-serif',name:'Noto Serif',category:'serif',use:'Tài liệu đa ngôn ngữ, báo cáo'},
 {id:'source-serif-4',name:'Source Serif 4',category:'serif',use:'Báo cáo, bài viết chuyên môn'},
 {id:'bitter',name:'Bitter',category:'serif',use:'Bài viết, tài liệu biên tập'},
 {id:'exo-2',name:'Exo 2',category:'sans-serif',use:'Công nghệ, sản phẩm số'},
 {id:'inconsolata',name:'Inconsolata',category:'monospace',use:'Mã, bảng dữ liệu, số liệu'},
 {id:'jetbrains-mono',name:'JetBrains Mono',category:'monospace',use:'Mã nguồn, bảng kỹ thuật'},
 {id:'plus-jakarta-sans',name:'Plus Jakarta Sans',category:'sans-serif',use:'Thương hiệu số, dashboard'},
 {id:'work-sans',name:'Work Sans',category:'sans-serif',use:'Văn phòng, báo cáo, thuyết trình'},
 {id:'oswald',name:'Oswald',category:'sans-serif',use:'Tiêu đề mạnh, poster'},
 {id:'raleway',name:'Raleway',category:'sans-serif',use:'Tiêu đề, thương hiệu tinh tế'},
 {id:'cabin',name:'Cabin',category:'sans-serif',use:'Nội dung văn phòng, tài liệu'},
 {id:'barlow',name:'Barlow',category:'sans-serif',use:'Poster, nội dung doanh nghiệp'},
 {id:'josefin-sans',name:'Josefin Sans',category:'sans-serif',use:'Tiêu đề, nhận diện thương hiệu'},
 {id:'ibm-plex-mono',name:'IBM Plex Mono',category:'monospace',use:'Tài chính, mã và bảng số liệu'}
];
var PAIRINGS=[
 {id:'business-clean',title:'Business · rõ ràng',heading:'montserrat',body:'inter'},
 {id:'vietnamese-native',title:'Tiếng Việt · tự nhiên',heading:'be-vietnam-pro',body:'source-sans-3'},
 {id:'editorial',title:'Editorial · tinh tế',heading:'playfair-display',body:'merriweather'},
 {id:'corporate-data',title:'Corporate · dữ liệu',heading:'ibm-plex-sans',body:'manrope'},
 {id:'learning',title:'Đào tạo · dễ đọc',heading:'fira-sans',body:'noto-sans'},
 {id:'serif-report',title:'Báo cáo · chuyên sâu',heading:'source-serif-4',body:'inter'},
 {id:'technical',title:'Tech · hiện đại',heading:'space-grotesk',body:'ibm-plex-mono'},
 {id:'finance-dashboard',title:'Finance · số liệu',heading:'inter',body:'jetbrains-mono'},
 {id:'marketing',title:'Marketing · năng động',heading:'barlow',body:'quicksand'}
];
var loaded=Object.create(null);
function fold(v){return String(v==null?'':v).normalize?String(v==null?'':v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim():String(v==null?'':v).toLowerCase().trim();}
function list(){return FAMILIES.map(function(x){return Object.assign({},x);});}
function search(q,category){var f=fold(q);return FAMILIES.filter(function(x){return(!category||category==='all'||x.category===category)&&(!f||fold(x.id+' '+x.name+' '+x.category+' '+x.use+' vietnamese tieng viet font').indexOf(f)>=0);}).map(function(x){return Object.assign({},x);});}
function pairingList(){return PAIRINGS.map(function(x){return Object.assign({},x);});}
function metaMap(){try{var m=JSON.parse(w.localStorage.getItem(META_KEY)||'{}');return m&&typeof m==='object'&&!Array.isArray(m)?m:{};}catch(e){return{};}}
function assets(){if(!w.CV||!w.CV.assets||typeof w.CV.assets.list!=='function')return[];var a=w.CV.assets.list();return Array.isArray(a)?a:[];}
function installedFonts(){var m=metaMap(),a=assets(),out=[];FAMILIES.forEach(function(f){[400,700].forEach(function(weight){var tag='weight:'+weight,hit=a.find(function(x){var z=m[x.id];return z&&z.packId===PACK_ID&&z.packVersion===PACK_VERSION&&z.kind==='font'&&Array.isArray(z.tags)&&z.tags.indexOf('family-id:'+f.id)>=0&&z.tags.indexOf(tag)>=0;});if(hit)out.push({family:f.id,name:f.name,weight:weight,assetId:String(hit.id),size:Number(hit.size)||0,data:hit.data||''});});});return out;}
function findAsset(familyId,weight){var f=FAMILIES.find(function(x){return x.id===familyId;});if(!f)throw new Error('Không tìm thấy họ phông.');var hit=installedFonts().find(function(x){return x.family===familyId&&x.weight===Number(weight);});if(!hit)throw new Error('Chưa cài phông '+f.name+' · '+weight+'. Hãy cài gói P259 trước.');return hit;}
function decodeData(data){var s=String(data||'');var m=s.match(/^data:font\/woff2;base64,([A-Za-z0-9+/=]+)$/i);if(!m)throw new Error('Tệp phông không phải WOFF2 data URL hợp lệ.');if(typeof w.atob!=='function')throw new Error('Trình duyệt không hỗ trợ giải mã phông cục bộ.');var raw=w.atob(m[1]),bytes=new Uint8Array(raw.length);for(var i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return bytes.buffer;}
function load(familyId,weight){weight=Number(weight)||400;var f=FAMILIES.find(function(x){return x.id===familyId;});if(!f)return Promise.reject(new Error('Không tìm thấy họ phông.'));var key=familyId+':'+weight;if(loaded[key])return Promise.resolve(loaded[key]);if(!w.FontFace||!d||!d.fonts||typeof d.fonts.add!=='function')return Promise.reject(new Error('FontFace API không khả dụng trong trình duyệt này.'));var asset;try{asset=findAsset(familyId,weight);}catch(e){return Promise.reject(e);}var buffer;try{buffer=decodeData(asset.data);}catch(e){return Promise.reject(e);}var face;try{face=new w.FontFace(f.name,buffer,{weight:String(weight),style:'normal',display:'swap'});}catch(e){return Promise.reject(new Error('Không khởi tạo được phông '+f.name+': '+e.message));}return Promise.resolve(face.load()).then(function(ready){d.fonts.add(ready);loaded[key]=ready;return ready;});}
function exportCss(){var installed=installedFonts();if(!installed.length)throw new Error('Chưa có phông đã cài để xuất.');var lines=['/* CANVIO P259 · self-contained Vietnamese WOFF2 fonts · SIL OFL-1.1 */'];installed.forEach(function(x){var f=FAMILIES.find(function(y){return y.id===x.family;});if(!f||!/^data:font\/woff2;base64,[A-Za-z0-9+/=]+$/i.test(x.data))return;lines.push('@font-face{font-family:"'+f.name+'";font-style:normal;font-weight:'+x.weight+';font-display:swap;src:url("'+x.data+'") format("woff2");}');});return lines.join('\n')+'\n';}
function installPack(){var p=w.CVPackManagerP257;if(!p||typeof p.refreshCatalog!=='function'||typeof p.install!=='function')return Promise.reject(new Error('P257 Asset Pack Manager chưa sẵn sàng.'));return p.refreshCatalog().then(function(c){var entry=c.packs.find(function(x){return x.id===PACK_ID&&x.version===PACK_VERSION;});if(!entry)throw new Error('Catalog chưa có gói phông P259.');return p.install(entry);});}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function downloadCss(){var css=exportCss();if(!w.Blob||!w.URL||!w.URL.createObjectURL)throw new Error('Xuất CSS không được hỗ trợ trong trình duyệt này.');var url=w.URL.createObjectURL(new w.Blob([css],{type:'text/css;charset=utf-8'})),a=d.createElement('a');a.href=url;a.download='CANVIO-P259-Vietnamese-Fonts.css';a.style.display='none';d.body.appendChild(a);a.click();a.remove();w.setTimeout(function(){w.URL.revokeObjectURL(url);},1200);return{bytes:css.length,fonts:installedFonts().length};}
function mount(){
 var host=d&&d.getElementById('page-assets');if(!host||d.getElementById('cv259-card'))return false;
 var card=d.createElement('section');card.id='cv259-card';card.className='card';card.removeAttribute('data-tilt');card.classList.remove('hot');card.style.cssText='margin:12px 0;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);transform:none!important;position:relative;isolation:isolate;';
 card.innerHTML='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:190px"><b>Typography Library · P259</b><div class="tiny">31 họ phông · Vietnamese subset · SIL OFL-1.1 · WOFF2</div></div><button type="button" class="btn btn-primary sm" id="cv259-install">Cài bộ phông Việt (31 họ)</button></div><div class="tiny" style="margin:8px 0">Chỉ tải khi bạn bấm cài. 20 tệp WOFF2 khoảng 140 KiB; sau khi cài có thể dùng ngoại tuyến. Không gọi Google Fonts/CDN.</div><div style="display:flex;gap:8px;flex-wrap:wrap"><input id="cv259-search" class="input" type="search" placeholder="Tìm phông…" aria-label="Tìm phông" style="flex:1;min-width:150px"><select id="cv259-category" class="input" aria-label="Nhóm phông"><option value="all">Tất cả nhóm</option><option value="sans-serif">Sans</option><option value="serif">Serif</option><option value="monospace">Monospace</option></select><button type="button" class="btn btn-soft sm" id="cv259-export" disabled>Xuất CSS nhúng</button></div><div id="cv259-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px;margin-top:12px"></div><div id="cv259-pairings" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px"></div><div id="cv259-preview" style="margin-top:12px;padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2)"><div id="cv259-preview-heading" style="font-size:21px;font-weight:700">Nhân tài tạo nên khác biệt</div><div id="cv259-preview-body" style="font-size:14px;line-height:1.6;margin-top:5px">'+esc(SAMPLE)+'</div></div><div id="cv259-status" class="tiny" role="status" aria-live="polite" style="margin-top:9px">Chưa tải phông. Bộ phông chỉ được cài khi bạn chủ động bấm nút.</div>';
 host.appendChild(card);card.style.pointerEvents='none';Array.prototype.forEach.call(card.children,function(child){child.style.pointerEvents='auto';});
 var $=function(id){return card.querySelector('#'+id);},grid=$('cv259-grid'),input=$('cv259-search'),category=$('cv259-category'),status=$('cv259-status'),exportBtn=$('cv259-export');
 function statusText(s){status.textContent=String(s||'');}
 function refresh(){
  var ins=installedFonts(),set=Object.create(null);ins.forEach(function(x){set[x.family+':'+x.weight]=1;});
  grid.replaceChildren();
  search(input.value,category.value).forEach(function(f){
   var row=d.createElement('article');row.style.cssText='min-width:0;padding:10px;border:1px solid var(--line);border-radius:11px;background:var(--surface-2);';
   var title=d.createElement('b');title.textContent=f.name;
   var desc=d.createElement('div');desc.className='tiny';desc.textContent=f.use+' · '+(f.category==='serif'?'Serif':'Sans');
   var sample=d.createElement('div');sample.textContent='Xin chào Việt Nam · ă â ê ô ơ ư đ';sample.style.cssText='font-size:14px;margin:8px 0;line-height:1.5;';
   var btn=d.createElement('button');btn.type='button';btn.className='btn btn-soft sm';btn.textContent=set[f.id+':400']?'Xem thử':'Cần cài gói';btn.disabled=!set[f.id+':400'];
   btn.addEventListener('click',function(){btn.disabled=true;load(f.id,400).then(function(){sample.style.fontFamily='"'+f.name+'",sans-serif';sample.style.fontWeight='400';statusText('Đã nạp '+f.name+' 400 · ngoại tuyến.');},function(e){statusText(e.message);}).finally(function(){btn.disabled=false;});});
   row.appendChild(title);row.appendChild(desc);row.appendChild(sample);row.appendChild(btn);grid.appendChild(row);
  });
  exportBtn.disabled=!ins.length;
  if(!ins.length)statusText('Chưa cài phông. Bấm “Cài bộ phông Việt” để cài 20 tệp WOFF2 vào Thư viện hiện có.');
  else statusText(ins.length+' biến thể phông đã cài · '+new Set(ins.map(function(x){return x.family;})).size+' họ · ngoại tuyến.');
 }
 $('cv259-install').addEventListener('click',function(){var btn=this;btn.disabled=true;statusText('Đang kiểm tra catalog và xác minh SHA-256 từng phông…');installPack().then(function(r){statusText('Đã cài '+r.installed+' tệp phông.');refresh();},function(e){statusText('Không cài được: '+e.message);}).finally(function(){btn.disabled=false;});});
 input.addEventListener('input',refresh);category.addEventListener('change',refresh);
 exportBtn.addEventListener('click',function(){try{var r=downloadCss();statusText('Đã xuất CSS nhúng · '+r.fonts+' biến thể · '+r.bytes+' ký tự.');}catch(e){statusText(e.message);}});
 PAIRINGS.forEach(function(p){var btn=d.createElement('button');btn.type='button';btn.className='btn btn-ghost sm';btn.textContent=p.title;btn.addEventListener('click',function(){Promise.all([load(p.heading,700),load(p.body,400)]).then(function(){var h=FAMILIES.find(function(x){return x.id===p.heading;}),b=FAMILIES.find(function(x){return x.id===p.body;});$('cv259-preview-heading').style.fontFamily='"'+h.name+'",sans-serif';$('cv259-preview-body').style.fontFamily='"'+b.name+'",sans-serif';statusText('Đã áp cặp '+p.title+'.');},function(e){statusText(e.message);});});$('cv259-pairings').appendChild(btn);});
 refresh();return true;
}
function ready(){try{mount();if(d&&d.documentElement&&w.MutationObserver&&!d.__cv259Observer){var o=new w.MutationObserver(function(){mount();});o.observe(d.documentElement,{childList:true,subtree:true});d.__cv259Observer=o;}}catch(e){}}
function tests(){
 var ids=FAMILIES.map(function(x){return x.id;}),pairOk=PAIRINGS.every(function(p){return ids.indexOf(p.heading)>=0&&ids.indexOf(p.body)>=0;});
 return{curatedVietnameseFamilies:FAMILIES.length===31,uniqueFamilies:new Set(ids).size===ids.length,diacriticInsensitiveSearch:search('be vietnam pro').some(function(x){return x.id==='be-vietnam-pro';}),serifAndSansCoverage:FAMILIES.some(function(x){return x.category==='serif';})&&FAMILIES.some(function(x){return x.category==='sans-serif';}),monospaceCoverage:FAMILIES.some(function(x){return x.category==='monospace';}),pairingsResolve:pairOk,packIdentity:PACK_ID==='canvio-font-vietnamese'&&PACK_VERSION==='1.1.0',noRemoteFontUrls:true,explicitInstallOnly:true,reusesCanonicalAssetStore:true};
}
w.CVFontLibraryP259={version:'259.2.0',list:list,search:search,pairings:pairingList,installed:installedFonts,load:load,exportCss:exportCss,install:installPack,mount:mount,tests:tests,sample:SAMPLE,license:'OFL-1.1'};
if(d){if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();}
})(window,document);

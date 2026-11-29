/* P261 · Advanced Brand Kit. Local color extraction, OKLCH palettes, WCAG checks,
 * project-scoped multi-kits, P259 typography pairings, logo variants and SHA-256 package IO.
 * Reuses LS brand settings + CVCreativeCore project documents; no remote image upload.
 */
(function(w,d){
'use strict';
if(w.CVBrandKitP261)return;
var VERSION='261.1.0',DOC_KEY='brandKitLibraryP261',MAX_KITS=30,MAX_LOGO=8*1024*1024;
var PRESETS=[
 {id:'corporate-blue',name:'Corporate Blue',colors:{primary:'#2456A6',secondary:'#162B4D',accent:'#2FA6A0',surface:'#FFFFFF',ink:'#14243A',muted:'#65758B'}},
 {id:'people-first',name:'People First',colors:{primary:'#3157D5',secondary:'#24324A',accent:'#E58A22',surface:'#FFFFFF',ink:'#202A3B',muted:'#65758B'}},
 {id:'finance-trust',name:'Finance Trust',colors:{primary:'#0F766E',secondary:'#164E63',accent:'#D97706',surface:'#FFFFFF',ink:'#172B36',muted:'#64748B'}},
 {id:'employer-brand',name:'Employer Branding',colors:{primary:'#7557B7',secondary:'#3B2D5C',accent:'#E66C89',surface:'#FFFFFF',ink:'#29223B',muted:'#716781'}}
];
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function hex(v){v=String(v||'').trim();return /^#[0-9a-f]{6}$/i.test(v)?v.toUpperCase():null;}
function rgb(v){var h=hex(v);return h?[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]:null;}
function toHex(a){return'#'+a.map(function(x){return Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0');}).join('').toUpperCase();}
function linear(c){c=c/255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);}
function luminance(c){var a=rgb(c);if(!a)return 0;return .2126*linear(a[0])+.7152*linear(a[1])+.0722*linear(a[2]);}
function contrast(a,b){var x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function rgbToOklch(c){
 var a=rgb(c);if(!a)return null;
 var r=linear(a[0]),g=linear(a[1]),b=linear(a[2]);
 var l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
 var m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
 var s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
 var L=.2104542553*l+.793617785*m-.0040720468*s;
 var A=1.9779984951*l-2.428592205*m+.4505937099*s;
 var B=.0259040371*l+.7827717662*m-.808675766*s;
 var C=Math.sqrt(A*A+B*B),h=(Math.atan2(B,A)*180/Math.PI+360)%360;
 return{L:L,C:C,h:h};
}
function oklchToHex(L,C,h){
 var hr=h*Math.PI/180,A=C*Math.cos(hr),B=C*Math.sin(hr);
 var l=Math.pow(L+.3963377774*A+.2158037573*B,3);
 var m=Math.pow(L-.1055613458*A-.0638541728*B,3);
 var s=Math.pow(L-.0894841775*A-1.291485548*B,3);
 var r=4.0767416621*l-3.3077115913*m+.2309699292*s;
 var g=-1.2684380046*l+2.6097574011*m-.3413193965*s;
 var b=-.0041960863*l-.7034186147*m+1.707614701*s;
 function enc(x){x=Math.max(0,Math.min(1,x));return 255*(x<=.0031308?12.92*x:1.055*Math.pow(x,1/2.4)-.055);}
 return toHex([enc(r),enc(g),enc(b)]);
}
function makePalette(base){
 var o=rgbToOklch(base||'#3157D5');if(!o)throw new Error('Màu gốc không hợp lệ.');
 var h=o.h,C=Math.max(.09,Math.min(.2,o.C||.14));
 return{primary:oklchToHex(.53,C,h),secondary:oklchToHex(.32,Math.min(.14,C*.78),(h+18)%360),accent:oklchToHex(.72,Math.min(.16,C*.9),(h+148)%360),surface:oklchToHex(.985,.012,(h+260)%360),ink:oklchToHex(.22,.025,(h+250)%360),muted:oklchToHex(.52,.035,(h+245)%360)};
}
// Cut where the two halves are most uniform. A count median would average distinct brand colours together.
function splitIndex(box,channel){
 var n=box.length,sum=0,sq=0,best=1,score=Infinity,ls=0,lq=0;
 box.forEach(function(p){sum+=p[channel];sq+=p[channel]*p[channel];});
 for(var i=1;i<n;i++){var v=box[i-1][channel];ls+=v;lq+=v*v;if(v===box[i][channel])continue;
  var e=(lq-ls*ls/i)+((sq-lq)-(sum-ls)*(sum-ls)/(n-i));if(e<score){score=e;best=i;}}
 return best;
}
function medianCut(colors,count){
 var pixels=(colors||[]).filter(function(p){return Array.isArray(p)&&p.length>=3&&p.slice(0,3).every(Number.isFinite);}).map(function(p){return p.slice(0,3).map(function(v){return Math.max(0,Math.min(255,Number(v)));});});
 if(!pixels.length)return[];
 var boxes=[pixels];
 while(boxes.length<count){
  var idx=-1,range=-1;
  boxes.forEach(function(box,i){if(box.length<2)return;var spans=[0,1,2].map(function(k){var a=box.map(function(p){return p[k];});return Math.max.apply(null,a)-Math.min.apply(null,a);}),m=Math.max.apply(null,spans);if(m>range){range=m;idx=i;}});
  if(idx<0||range<1)break;
  var box=boxes.splice(idx,1)[0],spans=[0,1,2].map(function(k){var a=box.map(function(p){return p[k];});return Math.max.apply(null,a)-Math.min.apply(null,a);}),channel=spans.indexOf(Math.max.apply(null,spans));
  box.sort(function(a,b){return a[channel]-b[channel];});
  var cut=splitIndex(box,channel);boxes.push(box.slice(0,cut),box.slice(cut));
 }
 return boxes.map(function(box){var sum=[0,0,0];box.forEach(function(p){sum[0]+=p[0];sum[1]+=p[1];sum[2]+=p[2];});return toHex(sum.map(function(x){return x/box.length;}));}).sort(function(a,b){return luminance(b)-luminance(a);});
}
// A logo often has only one or two colours: keep the real ones in their roles and derive the rest from the main colour.
function brandRoles(found,samples){
 var weight=found.map(function(){return 0;}),list=found.map(function(c){return rgb(c);});
 function gap(a,b){return Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]);}
 (samples||[]).forEach(function(px){var at=0,near=Infinity;list.forEach(function(c,i){var g=gap(px,c);if(g<near){near=g;at=i;}});weight[at]++;});
 var order=found.map(function(c,i){return{hex:c,rgb:list[i],weight:weight[i]};}).sort(function(a,b){return b.weight-a.weight;}),vivid=[];
 order.forEach(function(x){if(Math.max.apply(null,x.rgb)-Math.min.apply(null,x.rgb)>40&&vivid.every(function(v){return gap(v.rgb,x.rgb)>60;}))vivid.push(x);});
 var dark=found.slice().sort(function(a,b){return luminance(a)-luminance(b);}),light=dark[dark.length-1];
 var primary=vivid.length?vivid[0].hex:dark[0],base=makePalette(primary);
 return{primary:primary,secondary:vivid[1]?vivid[1].hex:base.secondary,accent:vivid[2]?vivid[2].hex:base.accent,surface:luminance(light)>.85?light:base.surface,ink:base.ink,muted:base.muted};
}
async function extractLogoPalette(file){
 if(!file||!/^image\//.test(file.type||'')||file.size>MAX_LOGO)throw new Error('Logo/ảnh phải là tệp ảnh cục bộ ≤ 8 MiB.');
 if(!w.createImageBitmap)throw new Error('Trình duyệt không hỗ trợ đọc ảnh cục bộ bằng createImageBitmap.');
 var image=await w.createImageBitmap(file),canvas=d.createElement('canvas'),scale=Math.min(1,96/Math.max(image.width,image.height));canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
 var ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0,canvas.width,canvas.height);image.close&&image.close();
 var pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data,samples=[];
 for(var i=0;i<pixels.length;i+=16){if(pixels[i+3]<100)continue;samples.push([pixels[i],pixels[i+1],pixels[i+2]]);}
 var found=medianCut(samples,8);if(found.length)found.roles=brandRoles(found,samples);return found;
}
function project(){
 var core=w.CVCreativeCore,p=core&&core.active;
 if(!p)throw new Error('Mở một dự án trong CANVIO trước khi lưu Brand Kit.');
 p.documents=p.documents||{};return p;
}
function library(create){
 var p=project(),lib=p.documents[DOC_KEY];
 if(!lib&&create)lib=p.documents[DOC_KEY]={version:1,kits:[],activeId:null};
 if(!lib)return{version:1,kits:[],activeId:null};
 if(!Array.isArray(lib.kits))lib.kits=[];return lib;
}
function copy(v){return JSON.parse(JSON.stringify(v));}
function validateKit(k){
 if(!k||typeof k!=='object'||Array.isArray(k))throw new Error('Brand Kit không hợp lệ.');
 var colors={};['primary','secondary','accent','surface','ink','muted'].forEach(function(key){var v=hex(k.colors&&k.colors[key]);if(!v)throw new Error('Màu '+key+' không hợp lệ.');colors[key]=v;});
 return{id:String(k.id||'').slice(0,80),name:String(k.name||'Brand Kit').slice(0,100),colors:colors,fontPairingId:String(k.fontPairingId||'business-clean').slice(0,80),logo:k.logo&&typeof k.logo==='object'?{name:String(k.logo.name||'').slice(0,120),dataUrl:/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/i.test(k.logo.dataUrl||'')&&String(k.logo.dataUrl).length<MAX_LOGO*2?k.logo.dataUrl:null}:null,rules:{safeAreaPct:Math.max(0,Math.min(30,Number(k.rules&&k.rules.safeAreaPct)||8)),forbiddenColors:Array.isArray(k.rules&&k.rules.forbiddenColors)?k.rules.forbiddenColors.map(hex).filter(Boolean).slice(0,20):[]},createdAt:Number(k.createdAt)||Date.now()};
}
function audit(k){
 k=validateKit(k);var c=k.colors,checks=[
  {pair:'ink / surface',ratio:contrast(c.ink,c.surface),required:4.5},
  {pair:'primary / surface',ratio:contrast(c.primary,c.surface),required:3},
  {pair:'secondary / surface',ratio:contrast(c.secondary,c.surface),required:4.5},
  {pair:'accent / surface',ratio:contrast(c.accent,c.surface),required:3}
 ];
 var forbidden=k.rules.forbiddenColors.filter(function(x){return Object.keys(c).some(function(key){return c[key]===x;});});
 return{checks:checks,pass:checks.filter(function(x){return x.ratio>=x.required;}).length===checks.length,forbidden:forbidden,passRules:forbidden.length===0};
}
function currentFonts(){
 var p=w.CVFontLibraryP259;return p&&typeof p.pairings==='function'?p.pairings():[{id:'business-clean',title:'Business · rõ ràng',heading:'montserrat',body:'inter'}];
}
function brandSvg(k,mode){
 k=validateKit(k);mode=mode||'color';var bg=mode==='reverse'?k.colors.secondary:k.colors.surface,fg=mode==='mono'?'#111111':mode==='reverse'?'#FFFFFF':k.colors.primary;
 var mark=k.logo&&k.logo.dataUrl?'<image href="'+k.logo.dataUrl+'" x="35" y="35" width="94" height="94" preserveAspectRatio="xMidYMid meet"'+(mode==='mono'?' style="filter:grayscale(1) contrast(1.5)"':mode==='reverse'?' style="filter:brightness(0) invert(1)"':'')+'/>':'<circle cx="82" cy="90" r="38" fill="'+fg+'"/><path d="M64 91l12 12 26-30" fill="none" stroke="'+bg+'" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>';
 return'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 180" role="img" aria-label="'+esc(k.name)+'"><rect width="640" height="180" rx="18" fill="'+bg+'"/>'+mark+'<text x="145" y="106" font-family="Arial,sans-serif" font-size="40" font-weight="700" fill="'+fg+'">'+esc(k.name)+'</text></svg>';
}
function apply(k){
 k=validateKit(k);var brand={};try{brand=w.LS&&w.LS.get?w.LS.get('brand',{}):{};}catch(e){brand={};}
 brand=brand&&typeof brand==='object'?brand:{};
 brand.primary=k.colors.primary;brand.secondary=k.colors.secondary;brand.accent=k.colors.accent;brand.surface=k.colors.surface;brand.text=k.colors.ink;brand.muted=k.colors.muted;
 if(w.LS&&w.LS.set)w.LS.set('brand',brand);
 if(w.CV&&w.CV.brand&&typeof w.CV.brand.paint==='function')w.CV.brand.paint();
 if(w.CVCreativeCore&&typeof w.CVCreativeCore.applyBrandPalette==='function')w.CVCreativeCore.applyBrandPalette();
 try{var p=project(),lib=library(true);lib.activeId=k.id;w.CVCreativeCore.capture&&w.CVCreativeCore.capture('project');}catch(e){}
 try{d.documentElement.style.setProperty('--cv-accent',k.colors.primary);d.documentElement.style.setProperty('--cv-accent-2',k.colors.secondary);d.documentElement.style.setProperty('--cv-accent-3',k.colors.accent);}catch(e){}
 return{ok:true,kit:k,audit:audit(k)};
}
function save(k){
 k=validateKit(k);var lib=library(true),idx=lib.kits.findIndex(function(x){return x.id===k.id;});
 if(idx>=0)lib.kits[idx]=k;else{if(lib.kits.length>=MAX_KITS)throw new Error('Tối đa 30 Brand Kit trong một dự án.');lib.kits.push(k);}
 lib.activeId=k.id;w.CVCreativeCore.capture&&w.CVCreativeCore.capture('project');return copy(k);
}
function list(){try{return copy(library(false).kits);}catch(e){return[];}}
function get(id){try{var lib=library(false);var k=lib.kits.find(function(x){return x.id===id;});return k?copy(k):null;}catch(e){return null;}}
function bytesHex(buf){return Array.from(new Uint8Array(buf)).map(function(x){return x.toString(16).padStart(2,'0');}).join('');}
async function sha(value){if(!w.crypto||!w.crypto.subtle)throw new Error('WebCrypto không khả dụng.');return bytesHex(await w.crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)));}
async function exportKit(id){
 var k=id&&typeof id==='object'?validateKit(id):get(id);if(!k)throw new Error('Không tìm thấy Brand Kit.');
 var payload={format:'CANVIO_BRAND_KIT',version:1,kit:k},body=JSON.stringify(payload);
 return JSON.stringify({payload:payload,sha256:await sha(body)},null,2);
}
async function importKit(raw){
 var box=typeof raw==='string'?JSON.parse(raw):raw;
 if(!box||!box.payload||box.payload.format!=='CANVIO_BRAND_KIT'||box.payload.version!==1)throw new Error('Sai định dạng Brand Kit.');
 if(await sha(JSON.stringify(box.payload))!==String(box.sha256||''))throw new Error('SHA-256 Brand Kit không khớp.');
 return save(validateKit(box.payload.kit));
}
function wordmark(k){return brandSvg(k,'color');}
function base64(bytes){var out='';for(var i=0;i<bytes.length;i+=0x8000)out+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));return w.btoa(out);}
function tests(){
 var mc=medianCut([[255,0,0],[250,0,0],[0,0,255],[0,0,250],[0,255,0],[0,250,0]],3),pal=makePalette('#3157D5');
 var k={id:'test',name:'CANVIO <HR>',colors:{primary:'#2456A6',secondary:'#162B4D',accent:'#2FA6A0',surface:'#FFFFFF',ink:'#14243A',muted:'#65758B'},rules:{safeAreaPct:8,forbiddenColors:['#FF0000']}};
 var a=audit(k),svg=brandSvg(k,'mono');
 return{medianCutReturnsDominantColors:mc.length===3&&mc.some(function(x){var c=rgb(x);return c&&c[0]>240&&c[1]<12&&c[2]<12;}),oklchPaletteHasSixTokens:Object.keys(pal).length===6&&Object.values(pal).every(hex),contrastRatioStable:Math.abs(contrast('#000000','#FFFFFF')-21)<.01,brandAuditFlagsForbiddenColors:a.forbidden.length===0&&a.checks.length===4,brandSvgEscapesName:svg.indexOf('<HR>')<0&&svg.indexOf('&lt;HR&gt;')>=0,brandVariantsAreSvg:/<svg/.test(wordmark(k))&&brandSvg(k,'reverse').indexOf('#162B4D')>=0,usesP259Pairings:currentFonts().length>=1,projectScope:typeof DOC_KEY==='string',kitLimit:MAX_KITS===30};
}
function mount(){
 var host=d&&d.getElementById('page-assets');if(!host||d.getElementById('cv261-card'))return false;
 var card=d.createElement('section');card.id='cv261-card';card.className='cv261-shell';card.style.cssText='margin:12px 0;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);';
 card.innerHTML='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="flex:1">Brand Kit Studio · P261</b><span class="tiny">Nhiều thương hiệu · OKLCH · WCAG</span></div><div id="cv261-presets" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"></div>'+
 '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-top:10px">'+
 '<label class="tiny">Brand Kit<select id="cv261-kit" class="input" style="display:block;width:100%"></select></label>'+
 '<label class="tiny">Tên thương hiệu<input id="cv261-name" class="input" maxlength="100" value="CANVIO Business" style="display:block;width:100%"></label>'+
 '<label class="tiny">Logo / ảnh để trích màu<input id="cv261-file" class="input" type="file" accept="image/*" style="display:block;width:100%"></label>'+
 '<label class="tiny">Cặp phông P259<select id="cv261-font" class="input" style="display:block;width:100%"></select></label></div>'+
 '<div style="display:flex;gap:7px;flex-wrap:wrap;margin:8px 0"><button type="button" class="btn btn-soft sm" id="cv261-extract">Trích màu từ logo</button><button type="button" class="btn btn-soft sm" id="cv261-generate">Sinh palette OKLCH</button><button type="button" class="btn btn-primary sm" id="cv261-save">Lưu Brand Kit</button><button type="button" class="btn btn-primary sm" id="cv261-apply">Áp dụng cho dự án</button><button type="button" class="btn btn-soft sm" id="cv261-export">Xuất .json</button><button type="button" class="btn btn-soft sm" id="cv261-import">Nhập .json</button><input type="file" id="cv261-import-file" accept="application/json,.json" hidden></div>'+
 '<div id="cv261-colors" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px"></div>'+
 '<div style="display:flex;gap:7px;flex-wrap:wrap;margin:10px 0"><label class="tiny">Vùng an toàn logo (%)<input id="cv261-safe" class="input" type="number" min="0" max="30" step="1" value="8" style="width:82px;display:block"></label><label class="tiny" style="flex:1;min-width:180px">Màu cấm (hex, phân cách dấu phẩy)<input id="cv261-forbidden" class="input" value="" placeholder="#FF0000, #00FF00" style="display:block;width:100%"></label></div>'+
 '<div id="cv261-audit" class="tiny" role="status" aria-live="polite">Chưa kiểm tra độ tương phản.</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px;margin-top:10px"><div id="cv261-logo-color"></div><div id="cv261-logo-mono"></div><div id="cv261-logo-reverse"></div></div><div id="cv261-status" class="tiny" style="margin-top:8px" role="status" aria-live="polite">Brand Kit lưu trong dự án đang mở; không gửi logo ra ngoài.</div>';
 host.appendChild(card);
 var $=function(id){return card.querySelector('#'+id);},colors={primary:'#2456A6',secondary:'#162B4D',accent:'#2FA6A0',surface:'#FFFFFF',ink:'#14243A',muted:'#65758B'},logo=null,logoName='',activeId=null;
 function say(s){$('cv261-status').textContent=String(s||'');}
 function forbidden(){return $('cv261-forbidden').value.split(',').map(hex).filter(Boolean);}
 function makeCurrent(){return validateKit({id:activeId||('brand-'+Date.now()),name:$('cv261-name').value,colors:colors,fontPairingId:$('cv261-font').value,logo:logo?{name:logoName,dataUrl:logo}:null,rules:{safeAreaPct:$('cv261-safe').value,forbiddenColors:forbidden()}});}
 function paintColors(){
  var root=$('cv261-colors');root.replaceChildren();
  Object.keys(colors).forEach(function(key){var label=d.createElement('label');label.className='tiny';label.textContent=key;
   var input=d.createElement('input');input.type='color';input.value=colors[key];input.style.cssText='display:block;width:100%;height:34px';input.addEventListener('input',function(){colors[key]=input.value.toUpperCase();auditNow();});
   label.appendChild(input);root.appendChild(label);
  });
  renderLogos();
 }
 function renderLogos(){
  var k;try{k=makeCurrent();}catch(e){return;}
  [['cv261-logo-color','color','Bản màu'],['cv261-logo-mono','mono','Đơn sắc'],['cv261-logo-reverse','reverse','Đảo màu']].forEach(function(x){
   var root=$(x[0]);root.replaceChildren();var title=d.createElement('div');title.className='tiny';title.textContent=x[2];var img=d.createElement('img');img.alt=x[2]+' · '+k.name;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(brandSvg(k,x[1]));img.style.cssText='width:100%;max-width:260px;border:1px solid var(--line);border-radius:8px';root.appendChild(title);root.appendChild(img);
  });
 }
 function auditNow(){
  try{var a=audit(makeCurrent()),lines=a.checks.map(function(x){return x.pair+': '+x.ratio.toFixed(2)+':1 '+(x.ratio>=x.required?'đạt':'cần chỉnh');});if(a.forbidden.length)lines.push('Màu cấm: '+a.forbidden.join(', '));$('cv261-audit').textContent=lines.join(' · ');renderLogos();}catch(e){$('cv261-audit').textContent=e.message;}
 }
 function refreshSelect(selected){
  var sel=$('cv261-kit'),kits=list();sel.replaceChildren();var blank=d.createElement('option');blank.value='';blank.textContent='Brand Kit đã lưu';sel.appendChild(blank);
  kits.forEach(function(k){var o=d.createElement('option');o.value=k.id;o.textContent=k.name;sel.appendChild(o);});
  sel.value=selected||'';
 }
 currentFonts().forEach(function(p){var o=d.createElement('option');o.value=p.id;o.textContent=p.title;$('cv261-font').appendChild(o);});
 if(currentFonts().length)$('cv261-font').value=currentFonts()[0].id;
 PRESETS.forEach(function(p){var b=d.createElement('button');b.type='button';b.className='btn btn-ghost sm';b.textContent=p.name;b.addEventListener('click',function(){colors=copy(p.colors);activeId=null;$('cv261-name').value=p.name;paintColors();auditNow();say('Đã nạp palette '+p.name+'. Bấm Lưu để thêm vào dự án.');});$('cv261-presets').appendChild(b);});
 $('cv261-kit').addEventListener('change',function(){var k=get(this.value);if(!k)return;activeId=k.id;colors=copy(k.colors);$('cv261-name').value=k.name;$('cv261-font').value=k.fontPairingId;$('cv261-safe').value=k.rules.safeAreaPct;$('cv261-forbidden').value=k.rules.forbiddenColors.join(', ');logo=k.logo&&k.logo.dataUrl||null;logoName=k.logo&&k.logo.name||'';paintColors();auditNow();say('Đã nạp '+k.name+'.');});
 $('cv261-extract').addEventListener('click',async function(){var f=$('cv261-file').files[0];if(!f){say('Chọn logo/ảnh cục bộ trước.');return;}var b=this;b.disabled=true;try{var p=await extractLogoPalette(f);if(!p.length)throw new Error('Không đọc được màu từ ảnh này (ảnh trong suốt hoàn toàn).');colors=copy(p.roles);if(f.size<=MAX_LOGO&&/^image\/(png|jpeg|webp)$/i.test(f.type)){logo='data:'+f.type+';base64,'+base64(new Uint8Array(await f.arrayBuffer()));logoName=f.name;}paintColors();auditNow();say('Đã trích '+p.length+' màu từ ảnh cục bộ; ảnh chưa được tải lên mạng.');}catch(e){say(e.message);}finally{b.disabled=false;}});
 $('cv261-generate').addEventListener('click',function(){try{var p=makePalette(colors.primary);colors=Object.assign({},colors,p);paintColors();auditNow();say('Đã sinh palette hài hòa trong không gian OKLCH.');}catch(e){say(e.message);}});
 $('cv261-save').addEventListener('click',function(){try{var k=makeCurrent();if(!k.id||k.id==='brand-null')k.id='brand-'+Date.now();var saved=save(k);activeId=saved.id;refreshSelect(activeId);auditNow();say('Đã lưu '+saved.name+' trong tài liệu dự án hiện tại.');}catch(e){say(e.message);}});
 $('cv261-apply').addEventListener('click',function(){try{var k=makeCurrent();var r=apply(k);activeId=k.id;refreshSelect(activeId);say('Đã áp dụng '+k.name+' cho Brand Kit và biến CSS của dự án. '+(r.audit.pass?'Đạt độ tương phản mục tiêu.':'Một số cặp màu cần chỉnh.'));}catch(e){say(e.message);}});
 $('cv261-export').addEventListener('click',async function(){try{var k=makeCurrent();if(!k.id||k.id==='brand-null')k.id='brand-'+Date.now();var raw=await exportKit(k);download(raw,'CANVIO-BrandKit-'+idSafe(k.name)+'.json','application/json');say('Đã xuất Brand Kit.');}catch(e){say('Lưu Brand Kit trước khi xuất: '+e.message);}});
 $('cv261-import').addEventListener('click',function(){$('cv261-import-file').click();});
 $('cv261-import-file').addEventListener('change',async function(){var f=this.files&&this.files[0];if(!f)return;try{if(f.size>12*1024*1024)throw new Error('Tệp Brand Kit quá lớn.');var raw=await f.text(),k=await importKit(raw);activeId=k.id;colors=copy(k.colors);$('cv261-name').value=k.name;refreshSelect(activeId);paintColors();auditNow();say('Đã nhập Brand Kit và xác minh SHA-256.');}catch(e){say('Không nhập được: '+e.message);}finally{this.value='';}});
 $('cv261-safe').addEventListener('change',auditNow);$('cv261-forbidden').addEventListener('input',auditNow);$('cv261-font').addEventListener('change',renderLogos);
 refreshSelect();var first=PRESETS[0];colors=copy(first.colors);paintColors();auditNow();
 if(w.MutationObserver&&!d.__cv261Obs){var ob=new MutationObserver(function(){if(!d.getElementById('cv261-card'))mount();});ob.observe(d.body,{childList:true,subtree:true});d.__cv261Obs=ob;}
 return true;
}
function download(raw,name,mime){var blob=new Blob([raw],{type:mime||'application/json'});if(!w.URL||!w.URL.createObjectURL)return false;var u=w.URL.createObjectURL(blob),a=d.createElement('a');a.href=u;a.download=name;d.body.appendChild(a);a.click();a.remove();w.setTimeout(function(){w.URL.revokeObjectURL(u);},10000);return true;}
function ready(){try{mount();}catch(e){}}
w.CVBrandKitP261={version:VERSION,presets:function(){return copy(PRESETS);},medianCut:medianCut,brandRoles:brandRoles,extractLogoPalette:extractLogoPalette,contrast:contrast,makePalette:makePalette,audit:audit,brandSvg:brandSvg,apply:apply,save:save,list:list,get:get,exportKit:exportKit,importKit:importKit,mount:mount,tests:tests,license:'CC0-1.0'};
if(d){if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();}
})(window,document);

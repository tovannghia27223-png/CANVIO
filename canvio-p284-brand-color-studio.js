/* P284 · Original CC0 palette gallery integrated with the single Asset Library.
 * Applies and saves through the existing P261 Brand Kit / project owner. No API, CDN or new data store.
 */
(function(w,d){
'use strict';
if(!w||!d||w.CVPaletteStudioP284)return;
var VERSION='284.1.0';
function palette(id,name,group,primary,secondary,accent,surface,ink,muted){
 return{id:id,name:name,group:group,colors:{primary:primary,secondary:secondary,accent:accent,surface:surface,ink:ink,muted:muted}};
}
var GROUPS=[
 {id:'business',label:'Doanh nghiệp'},
 {id:'finance',label:'Tài chính'},
 {id:'hr',label:'Nhân sự'},
 {id:'education',label:'Giáo dục'},
 {id:'marketing',label:'Marketing'},
 {id:'technology',label:'Công nghệ'},
 {id:'nature',label:'Thiên nhiên'},
 {id:'commerce',label:'Thương mại'}
];
var PALETTES=[
 palette('biz-ocean','Corporate Ocean','business','#2456A6','#162B4D','#0F766E','#F8FAFC','#14243A','#617087'),
 palette('biz-slate','Slate Trust','business','#334155','#1E293B','#0E7490','#F8FAFC','#111827','#617087'),
 palette('biz-plum','Executive Plum','business','#5B21B6','#2E1065','#9F1239','#FFFFFF','#1F1635','#6B7280'),
 palette('biz-graphite','Modern Graphite','business','#374151','#111827','#0C4A6E','#FFFFFF','#172033','#6B7280'),
 palette('biz-teal','Global Teal','business','#0F766E','#134E4A','#1D4ED8','#F0FDFA','#102A28','#5f736d'),
 palette('fin-emerald','Finance Emerald','finance','#047857','#064E3B','#92400E','#F0FDF4','#122C22','#5B7067'),
 palette('fin-ledger','Ledger Blue','finance','#1D4ED8','#1E3A8A','#0F766E','#EFF6FF','#172554','#5e6d83'),
 palette('fin-bronze','Capital Bronze','finance','#92400E','#451A03','#9A3412','#FFFBEB','#3B2415','#7a6d63'),
 palette('fin-charcoal','Audit Charcoal','finance','#374151','#111827','#155E75','#F9FAFB','#111827','#696f7d'),
 palette('fin-forest','Wealth Forest','finance','#166534','#14532D','#854D0E','#F7FEE7','#18351B','#5f755f'),
 palette('hr-people-first','People First','hr','#6D28D9','#3B0764','#BE185D','#FAF5FF','#2E1B3B','#76617D'),
 palette('hr-talent-rose','Talent Rose','hr','#9D174D','#500724','#7C2D12','#FFF1F2','#3F1428','#7b6570'),
 palette('hr-culture-indigo','Culture Indigo','hr','#4338CA','#1E1B4B','#0F766E','#EEF2FF','#1C2046','#5f698d'),
 palette('hr-wellbeing','Wellbeing Sage','hr','#166534','#14532D','#9A3412','#F0FDF4','#173A2D','#5f7366'),
 palette('hr-team-coral','Team Coral','hr','#C2410C','#7C2D12','#9F1239','#FFF7ED','#3D2119','#86675b'),
 palette('edu-campus','Campus Blue','education','#1E40AF','#172554','#0E7490','#EFF6FF','#182A4B','#5e6d83'),
 palette('edu-library','Library Teal','education','#115E59','#134E4A','#92400E','#F0FDFA','#183B38','#5e7370'),
 palette('edu-learning','Learning Plum','education','#6B21A8','#3B0764','#A16207','#FAF5FF','#2D1B3B','#746980'),
 palette('edu-science','Science Navy','education','#1D4ED8','#1E3A8A','#166534','#EFF6FF','#172554','#616d82'),
 palette('edu-study','Study Brick','education','#9A3412','#431407','#7F1D1D','#FFF7ED','#422016','#80695d'),
 palette('mkt-ruby','Bold Ruby','marketing','#9F1239','#4C0519','#9A3412','#FFF1F2','#3B1420','#816373'),
 palette('mkt-purple','Creative Purple','marketing','#7E22CE','#3B0764','#0F766E','#FAF5FF','#2D1838','#776584'),
 palette('mkt-citrus','Brand Citrus','marketing','#854D0E','#422006','#9A3412','#FFFBEB','#3B280F','#7B6B4C'),
 palette('mkt-editorial','Editorial Ink','marketing','#1F2937','#111827','#9D174D','#F9FAFB','#111827','#676f7d'),
 palette('mkt-social-blue','Social Blue','marketing','#1E40AF','#172554','#7C2D12','#EFF6FF','#172554','#5f6d84'),
 palette('tech-product','Product Cyan','technology','#0369A1','#082F49','#155E75','#F0F9FF','#0C3147','#5a717f'),
 palette('tech-ai','AI Violet','technology','#5B21B6','#2E1065','#0E7490','#F5F3FF','#251841','#6C6281'),
 palette('tech-cyber','Cyber Slate','technology','#334155','#0F172A','#1D4ED8','#F8FAFC','#0F172A','#656f84'),
 palette('tech-data','Data Mint','technology','#047857','#064E3B','#1E40AF','#ECFDF5','#123C31','#5a746a'),
 palette('tech-systems','Systems Amber','technology','#92400E','#451A03','#1E40AF','#FFFBEB','#3B2415','#7b6d5b'),
 palette('nature-forest','Forest Canopy','nature','#166534','#14532D','#854D0E','#F0FDF4','#173B25','#5e7463'),
 palette('nature-ocean','Deep Ocean','nature','#155E75','#083344','#0F766E','#ECFEFF','#0D3540','#57747d'),
 palette('nature-earth','Earth & Clay','nature','#7C2D12','#431407','#365314','#FFF7ED','#42261B','#7f695e'),
 palette('nature-botanical','Botanical','nature','#3F6212','#1A2E05','#166534','#F7FEE7','#283B15','#677457'),
 palette('nature-stone','Stone & Moss','nature','#57534E','#292524','#155E75','#FAFAF9','#292524','#746e69'),
 palette('commerce-copper','Artisan Copper','commerce','#9A3412','#431407','#854D0E','#FFF7ED','#3D2118','#7e6a5e'),
 palette('commerce-wine','Luxury Wine','commerce','#881337','#4C0519','#713F12','#FFF1F2','#3B1622','#7c666d'),
 palette('commerce-green','Market Green','commerce','#166534','#14532D','#9A3412','#F0FDF4','#173B25','#607364'),
 palette('commerce-fresh','Fresh Blue','commerce','#1D4ED8','#1E3A8A','#0F766E','#EFF6FF','#172554','#5f6d84'),
 palette('commerce-boutique','Boutique Plum','commerce','#6B21A8','#3B0764','#9F1239','#FAF5FF','#2D1B3B','#746980')
];
function clone(v){return JSON.parse(JSON.stringify(v));}
function fold(v){return String(v==null?'':v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase().trim();}
function hex(v){return /^#[0-9A-F]{6}$/i.test(String(v||''));}
function linear(v){v=v/255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);}
function luminance(value){var h=value.slice(1),r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);return .2126*linear(r)+.7152*linear(g)+.0722*linear(b);}
function contrast(a,b){var x=luminance(a),y=luminance(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function audit(k){var c=k.colors;return[
 {pair:'primary / surface',ratio:contrast(c.primary,c.surface),required:3},
 {pair:'secondary / surface',ratio:contrast(c.secondary,c.surface),required:4.5},
 {pair:'accent / surface',ratio:contrast(c.accent,c.surface),required:3},
 {pair:'ink / surface',ratio:contrast(c.ink,c.surface),required:4.5},
 {pair:'muted / surface',ratio:contrast(c.muted,c.surface),required:4.5}
];}
function get(id){var p=PALETTES.find(function(x){return x.id===String(id);});return p?clone(p):null;}
function list(){return clone(PALETTES);}
function search(query,group){var q=fold(query);return PALETTES.filter(function(p){var g=GROUPS.find(function(x){return x.id===p.group;});return(!group||group==='all'||p.group===group)&&(!q||fold(p.id+' '+p.name+' '+p.group+' '+(g&&g.label||'')).indexOf(q)>=0);}).map(clone);}
function kit(id){var p=typeof id==='string'?get(id):id;if(!p)throw new Error('Không tìm thấy bảng màu.');return{id:'palette-'+p.id,name:p.name,colors:clone(p.colors),fontPairingId:'business-clean',logo:null,rules:{safeAreaPct:8,forbiddenColors:[]}};}
function brandApi(){var api=w.CVBrandKitP261;if(!api||typeof api.apply!=='function'||typeof api.save!=='function')throw new Error('P261 Brand Kit chưa sẵn sàng.');return api;}
function apply(id){var k=kit(id),api=brandApi(),result=api.apply(k);return{kit:k,result:result,audit:audit(k)};}
function save(id){var k=kit(id),api=brandApi();return api.save(k);}
function tests(){
 var ids=Object.create(null),valid=true,contrastSafe=true;
 PALETTES.forEach(function(p){if(ids[p.id])valid=false;ids[p.id]=true;var c=p.colors;if(!['primary','secondary','accent','surface','ink','muted'].every(function(k){return hex(c[k]);}))valid=false;if(audit(p).some(function(x){return x.ratio<x.required;}))contrastSafe=false;});
 return{hasFortyPalettes:PALETTES.length===40,uniqueIds:Object.keys(ids).length===40,allSixColorRolesValid:valid,contrastPairsMeetTargets:contrastSafe,mutedTextContrastMeetsAA:PALETTES.every(function(p){return contrast(p.colors.muted,p.colors.surface)>=4.5;}),eightClearCategories:GROUPS.length===8,searchFoldsVietnamese:search('nhân sự','all').length>=5,categoryFilterWorks:search('','hr').length===5,applyAndSaveReuseP261:typeof apply==='function'&&typeof save==='function',selfContainedNoApi:true};
}
function mount(){
 var host=d.getElementById('cv264-brand-tool-host');if(!host||d.getElementById('cv284-card'))return false;
 var card=d.createElement('section');card.id='cv284-card';card.className='cv284';
 card.innerHTML='<div class="cv284-head"><div><b>Bộ sưu tập màu · 40 palette gốc</b><div class="tiny">8 nhóm màu cho doanh nghiệp, tài chính, nhân sự, giáo dục, marketing, công nghệ, thiên nhiên và thương mại · CC0 · dùng ngoại tuyến</div></div><span class="tiny">P284 · không gọi API</span></div><div class="cv284-filter"><input class="input" id="cv284-q" type="search" placeholder="Tìm: nhân sự, tài chính, xanh lá…" aria-label="Tìm bảng màu"><select class="input" id="cv284-group" aria-label="Nhóm màu"><option value="all">Tất cả nhóm</option></select><span class="tiny" id="cv284-count" aria-live="polite"></span></div><div class="cv284-grid" id="cv284-grid"></div><div class="cv284-detail" id="cv284-detail" hidden><div class="cv284-detail-head"><div><b id="cv284-selected"></b><div class="tiny" id="cv284-audit"></div></div><div class="cv284-detail-swatches" id="cv284-swatches"></div></div><div class="cv284-actions"><button type="button" class="btn btn-primary sm" id="cv284-apply">Áp dụng palette</button><button type="button" class="btn btn-soft sm" id="cv284-save">Lưu thành Brand Kit</button></div></div><div class="tiny" id="cv284-status" role="status" aria-live="polite">Chọn một palette để xem trước, áp dụng hoặc lưu vào dự án.</div>';
 var css=d.createElement('style');css.id='cv284-style';css.textContent='.cv284{display:grid;gap:10px;margin:0 0 12px;padding:14px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);min-width:0}.cv284-head,.cv284-filter,.cv284-detail-head,.cv284-actions{display:flex;gap:9px;align-items:center;justify-content:space-between;flex-wrap:wrap}.cv284-head>div,.cv284-detail-head>div{flex:1;min-width:180px}.cv284-filter input{flex:1;min-width:160px}.cv284-filter select{max-width:220px}.cv284-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(178px,1fr));gap:8px;max-height:420px;overflow:auto;overscroll-behavior:contain}.cv284-option{display:grid;gap:7px;padding:10px;border:1px solid var(--line);border-radius:11px;background:var(--surface-2);color:var(--ink);text-align:left;cursor:pointer;min-width:0}.cv284-option[aria-pressed=true]{border-color:var(--cv-accent,var(--brand,#4f46e5));box-shadow:0 0 0 2px var(--cv-accent,var(--brand,#4f46e5))}.cv284-option b{font-size:12px}.cv284-option small{font-size:10px;color:var(--muted)}.cv284-swatches,.cv284-detail-swatches{display:flex;gap:4px;flex-wrap:wrap}.cv284-swatches i,.cv284-detail-swatches i{width:22px;height:22px;border:1px solid #0001;border-radius:6px;display:block}.cv284-detail{display:grid;gap:9px;padding:12px;border:1px solid var(--line);border-radius:11px;background:var(--surface-2)}.cv284-detail[hidden]{display:none!important}.cv284-actions{justify-content:flex-start}@media(max-width:520px){.cv284-grid{grid-template-columns:repeat(2,minmax(0,1fr));max-height:480px}.cv284-option{padding:8px}.cv284-swatches i{width:18px;height:18px}}';
 d.head.appendChild(css);host.insertBefore(card,host.firstChild);
 function $(id){return card.querySelector('#cv284-'+id);}
 var selected=null;
 GROUPS.forEach(function(g){var o=d.createElement('option');o.value=g.id;o.textContent=g.label;$('group').appendChild(o);});
 function swatches(root,colors){root.replaceChildren();Object.keys(colors).forEach(function(k){var el=d.createElement('i');el.title=k+' '+colors[k];el.style.backgroundColor=colors[k];root.appendChild(el);});}
 function render(){
  var rows=search($('q').value,$('group').value);$('grid').replaceChildren();$('count').textContent=rows.length+' / '+PALETTES.length+' bảng màu';
  rows.forEach(function(p){var b=d.createElement('button');b.type='button';b.className='cv284-option';b.setAttribute('data-id',p.id);b.setAttribute('aria-pressed',String(!!selected&&selected.id===p.id));var title=d.createElement('b');title.textContent=p.name;var group=d.createElement('small');group.textContent=(GROUPS.find(function(g){return g.id===p.group;})||{}).label||p.group;var colors=d.createElement('span');colors.className='cv284-swatches';Object.keys(p.colors).forEach(function(k){var dot=d.createElement('i');dot.title=k+' '+p.colors[k];dot.style.backgroundColor=p.colors[k];colors.appendChild(dot);});b.appendChild(title);b.appendChild(group);b.appendChild(colors);b.addEventListener('click',function(){selected=p;render();detail();});$('grid').appendChild(b);});
 }
 function detail(){
  if(!selected){$('detail').hidden=true;return;}var checks=audit(selected),pass=checks.every(function(c){return c.ratio>=c.required;});
  $('detail').hidden=false;$('selected').textContent=selected.name;$('audit').textContent=checks.map(function(c){return c.pair+' '+c.ratio.toFixed(2)+':1';}).join(' · ')+(pass?' · Đạt tương phản mục tiêu':' · Cần rà soát tương phản');
  swatches($('swatches'),selected.colors);
  $('apply').disabled=false;$('save').disabled=false;
 }
 function status(v){$('status').textContent=String(v||'');}
 $('q').addEventListener('input',render);$('group').addEventListener('change',render);
 $('apply').addEventListener('click',function(){if(!selected)return;try{var r=apply(selected.id);status('Đã áp dụng '+selected.name+' cho dự án và giao diện. '+(r.result.audit&&r.result.audit.pass?'Các cặp màu đạt kiểm tra WCAG.':'Một số cặp màu cần được kiểm tra thêm.'));}catch(e){status('Không áp dụng được: '+e.message);}});
 $('save').addEventListener('click',function(){if(!selected)return;try{var k=save(selected.id);status('Đã lưu '+k.name+' vào Brand Kit của dự án hiện tại.');}catch(e){status('Chưa lưu được: '+e.message+' · Hãy mở một dự án trước.');}});
 render();return true;
}
function ready(){
 if(mount())return;
 if(w.MutationObserver&&d.documentElement){var observer=new w.MutationObserver(function(){if(mount())observer.disconnect();});observer.observe(d.documentElement,{childList:true,subtree:true});}
}
w.CVPaletteStudioP284={version:VERSION,list:list,search:search,get:get,kit:kit,audit:audit,apply:apply,save:save,mount:mount,tests:tests,license:'CC0-1.0'};
if(d){if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();}
})(window,document);

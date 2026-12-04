/* CANVIO P296 — Video Editor theo bố cục CapCut Pro (máy tính + điện thoại).
 * Chỉ SẮP LẠI giao diện của Video Engine trong shell P233: mọi nút/chức năng cũ được DI CHUYỂN (không nhân bản, không xóa).
 * Timeline, media DB, undo, export vẫn do CV.engines.video làm chủ. Không dùng MutationObserver.
 */
(function(w,d){'use strict';
if(!w||!d||w.CVVideoCapCutP296)return;
var SID='canvio-p296-css',mounted=false,pollTimer=null,lastTick='',lastRuler='',routed=0,known={};
function $(id){return d.getElementById(id);}
function E(t,c,h){var n=d.createElement(t);if(c)n.className=c;if(h!=null)n.innerHTML=h;return n;}
function api(){return w.CV&&w.CV.engines&&w.CV.engines.video;}
function call(n,a){try{var v=api();if(v&&typeof v[n]==='function')return v[n].apply(v,a||[]);}catch(e){}}
var IC={
 media:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9.5v5l4.5-2.5z"/>',
 audio:'<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>',
 text:'<path d="M5 7V5h14v2M12 5v14M9 19h6"/>',
 cc:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10.5 10a2 2 0 100 4M16.5 10a2 2 0 100 4"/>',
 fx:'<path d="M12 3l1.8 4.7 4.7 1.8-4.7 1.8L12 16l-1.8-4.7-4.7-1.8 4.7-1.8z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
 play:'<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
 undo:'<path d="M9 7L4 12l5 5"/><path d="M4 12h10a6 6 0 010 8h-3"/>',
 redo:'<path d="M15 7l5 5-5 5"/><path d="M20 12H10a6 6 0 000 8h3"/>',
 split:'<path d="M12 3v18"/><path d="M8 7H5v10h3M16 7h3v10h-3"/>',
 trash:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 exp:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>',
 save:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',
 zin:'<circle cx="11" cy="11" r="6"/><path d="M21 21l-5-5M11 8v6M8 11h6"/>',
 zout:'<circle cx="11" cy="11" r="6"/><path d="M21 21l-5-5M8 11h6"/>',
 full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
 more:'<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>'
};
function ic(n){return '<svg class="c296-ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+IC[n]+'</svg>';}
function tb(icon,label,fn,title,cls){var b=E('button','c296-tb'+(cls?' '+cls:''),ic(icon)+(label?'<span>'+label+'</span>':''));b.type='button';b.title=title||label||'';b.setAttribute('aria-label',title||label||icon);b.addEventListener('click',function(){try{fn();}catch(e){}});return b;}
function fmt(t){t=Math.max(0,Math.round(t||0));var m=Math.floor(t/60),s=t%60;return (m<10?'0':'')+m+':'+(s<10?'0':'')+s;}

var CSS=[
'.c296{--b-bg:#0e0e11;--b-p:#16161a;--b-p2:#1e1e24;--b-ln:#2a2a32;--b-tx:#ececf1;--b-mu:#9a9aa8;--b-ac:var(--cv-accent,#6d5efc);--b-acs:var(--cv-accent-soft,rgba(109,94,252,.18));background:var(--b-bg)!important;color:var(--b-tx)!important;border-color:var(--b-ln)!important}',
'.c296 .cv231-layout,.c296 .cv231-slot{background:transparent!important}',
'.c296 .card{background:var(--b-p)!important;border:1px solid var(--b-ln)!important;color:var(--b-tx)!important;border-radius:10px!important;box-shadow:none!important}',
'.c296 h3,.c296 h4,.c296 label,.c296 b,.c296 strong{color:var(--b-tx)!important}',
'.c296 .tiny,.c296 .sub,.c296 small,.c296 .engine-note,.c296 .engine-status{color:var(--b-mu)!important}',
'.c296 .btn,.c296 select,.c296 input[type=text],.c296 input:not([type]){background:var(--b-p2)!important;color:var(--b-tx)!important;border:1px solid var(--b-ln)!important;box-shadow:none!important;border-radius:8px!important}',
'.c296 .btn:hover{border-color:var(--b-ac)!important}',
'.c296 .btn-primary{background:var(--b-ac)!important;border-color:var(--b-ac)!important;color:#fff!important}',
'.c296 [hidden]{display:none!important}',
'.c296 input[type=range]{accent-color:var(--b-ac)}',
'.c296 .c296-ic{width:18px;height:18px;flex:none}',
/* khung chính */
'.cv231-shell.c296.cv233-video{border:1px solid var(--b-ln);border-radius:12px;overflow:hidden}',
'.cv231-shell.c296.cv233-video .cv231-top{background:var(--b-p)!important;border-bottom:1px solid var(--b-ln);flex-wrap:nowrap!important;gap:8px;padding:6px 10px!important}',
'.cv231-shell.c296.cv233-video .cv231-actions{flex:1 1 auto!important;min-width:0;overflow:visible!important;max-width:none;display:flex;justify-content:flex-end;position:relative}',
'.cv231-shell.c296.cv233-video .cv231-ident{flex:0 1 auto;max-width:210px}',
'.cv231-shell.c296.cv233-video .cv231-ident strong,.cv231-shell.c296.cv233-video .cv231-ident small{color:var(--b-tx)!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}',
'.cv231-shell.c296.cv233-video .cv231-action{background:var(--b-p2)!important;color:var(--b-tx)!important;border:1px solid var(--b-ln)!important}',
'@media(min-width:901px){.cv231-shell.c296.cv233-video.cv231-has-bottom .cv231-layout{grid-template-columns:minmax(320px,26%) minmax(0,1fr) minmax(260px,22%);grid-template-rows:minmax(0,1fr) minmax(210px,38%);gap:6px;padding:6px}.cv231-shell.c296.cv233-video .cv231-rail{overflow:hidden!important}}',
/* thanh trên */
'.c296-top{display:flex;align-items:center;gap:8px;position:relative}',
'.c296-tb{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:34px;padding:0 10px;background:var(--b-p2);color:var(--b-tx);border:1px solid var(--b-ln);border-radius:8px;font-family:inherit;font-weight:600;font-size:13px;line-height:1;cursor:pointer}',
'.c296-tb:hover{border-color:var(--b-ac)}',
'.c296-tb.ghost{background:transparent;border-color:transparent;padding:0 8px}',
'.c296-tb.pri{background:var(--b-ac);border-color:var(--b-ac);color:#fff}',
'.c296-tb[aria-pressed=true]{background:var(--b-p2);border-color:var(--b-ac)}',
'.c296-pop{position:absolute;right:0;top:calc(100% + 8px);width:min(280px,92vw);background:var(--b-p);border:1px solid var(--b-ln);border-radius:12px;padding:10px;z-index:1700;display:none;box-shadow:0 12px 32px rgba(0,0,0,.45)}',
'.c296-pop.open{display:block}',
'.c296-pop .c296-row{display:grid;grid-template-columns:1fr;gap:6px}',
/* rail trái */
'.c296-lp{display:flex;flex-direction:column;height:100%;min-height:0;position:relative}',
'.c296-tabs{display:flex;gap:2px;padding:4px;background:var(--b-p);border:1px solid var(--b-ln);border-radius:10px;flex:none}',
'.c296-tab{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 2px;background:transparent;border:0;border-radius:8px;color:var(--b-mu);font-family:inherit;font-weight:600;font-size:12px;line-height:1.1;cursor:pointer}',
'.c296-tab span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.c296-tab[aria-selected=true]{color:var(--b-tx);background:var(--b-p2);box-shadow:inset 0 -2px 0 var(--b-ac)}',
'.c296-panes{flex:1 1 auto;min-height:0;overflow:auto;margin-top:6px}',
'.c296-pane{display:none;gap:10px;align-content:start}',
'.c296-pane.on{display:grid}',
'.c296-grp{background:var(--b-p);border:1px solid var(--b-ln);border-radius:10px;padding:10px;display:grid;gap:8px}',
'.c296-grp h4{margin:0;font-family:inherit;font-weight:700;font-size:12px;line-height:1.2;color:var(--b-mu)!important;letter-spacing:.04em;text-transform:uppercase}',
'.c296-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
'.c296-row .btn{flex:1 1 auto;white-space:normal;text-align:center}',
'.c296-big{min-height:64px;border:1.5px dashed var(--b-ln)!important;background:var(--b-p2)!important;font-weight:700!important}',
'.c296-pane .card{margin:0!important}',
'.c296 .cv231-props section,.c296 .cv231-props [class*="-panel"],.c296 .cv231-rail section,.c296 .cv231-rail [class*="-panel"],.c296 .cv231-props .engine-note{background:var(--b-p2)!important;color:var(--b-tx)!important;border-color:var(--b-ln)!important}',
'.c296 .cv231-props section *:not(.btn):not(button),.c296 .cv231-rail section *:not(.btn):not(button){color:var(--b-tx)!important}',
/* player */
'.c296 .cv231-canvas>.card>.cardTop{display:none!important}',
'.c296-tp{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px;padding:8px 2px 2px}',
'.c296-tp .l{justify-self:start;font-family:inherit;font-weight:600;font-size:13px;line-height:1;color:var(--b-mu);font-variant-numeric:tabular-nums}',
'.c296-tp .r{justify-self:end;display:flex;gap:6px;align-items:center}',
'.c296-tp .r select{min-height:32px;padding:0 8px}',
'.c296-tp .play{width:44px;height:44px;border-radius:50%;padding:0;background:var(--b-tx);color:var(--b-bg);border-color:var(--b-tx)}',
'.c296-msg{font-size:12px;color:var(--b-mu);padding:2px 2px 0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
/* panel phải */
'.c296-rtabs{display:flex;gap:4px;padding:4px;background:var(--b-p);border:1px solid var(--b-ln);border-radius:10px;position:sticky;top:0;z-index:2}',
'.c296-rtabs button{flex:1;min-height:32px;background:transparent;border:0;border-radius:8px;color:var(--b-mu);font-family:inherit;font-weight:600;font-size:13px;line-height:1;cursor:pointer}',
'.c296-rtabs button[aria-selected=true]{background:var(--b-p2);color:var(--b-tx);box-shadow:inset 0 -2px 0 var(--b-ac)}',
'.c296-rt-det #vtCapCard{display:none!important}',
'.c296-rt-cap .c296-detcard{display:none!important}',
/* timeline */
'.c296-tlbar{display:flex;align-items:center;gap:4px;padding:2px 2px 6px;overflow-x:auto;flex:none}',
'.c296-tlbar .sp{flex:1 1 auto;min-width:6px}',
'.c296-tlbar .sep{width:1px;height:20px;background:var(--b-ln);margin:0 4px;flex:none}',
'.c296-tlbar .zoom{display:flex;align-items:center;gap:4px;color:var(--b-mu)}',
'.c296-tlbar .zoom input{width:96px}',
'.c296-tlbar .dur{font-size:12px;color:var(--b-mu);padding:0 6px;white-space:nowrap}',
'.c296-tlbar .btn{min-height:32px}',
'.c296-tlwrap{position:relative;flex:1 1 auto;min-height:0;display:flex;flex-direction:column;border:1px solid var(--b-ln);border-radius:8px;overflow:hidden;background:var(--b-bg)}',
'.c296 .cv231-bottom .cardTop{display:none!important}',
'.c296-ruler{position:absolute;left:0;right:0;top:0;height:22px;background:var(--b-p);border-bottom:1px solid var(--b-ln);z-index:4;overflow:hidden;cursor:col-resize;touch-action:none}',
'.c296-ruler i{position:absolute;top:0;bottom:0;border-left:1px solid var(--b-ln);padding-left:3px;font-family:inherit;font-weight:400;font-size:12px;line-height:22px;font-style:normal;color:var(--b-mu);white-space:nowrap}',
'.c296-ph{position:absolute;top:0;bottom:0;width:0;z-index:5;pointer-events:none;border-left:2px solid var(--b-tx)}',
'.c296-ph:before{content:"";position:absolute;top:0;left:-7px;border:6px solid transparent;border-top:9px solid var(--b-tx)}',
'.c296 #vtTimeline{padding:26px 0 6px!important;gap:2px!important;position:relative}',
'.c296 #vtTimeline [data-vt-track]{display:flex!important;align-items:stretch;gap:0;min-width:0!important;border:0!important;border-radius:0!important;padding:0!important;margin:0 0 2px;background:transparent!important}',
'.c296 #vtTimeline [data-vt-track]>.row{flex:0 0 128px;margin:0!important;padding:4px 6px;position:sticky;left:0;z-index:3;background:var(--b-p)!important;border-right:1px solid var(--b-ln);align-content:center;gap:3px!important}',
'.c296 #vtTimeline [data-vt-track]>.row .btn{min-height:22px!important;padding:0 6px!important;font-size:12px!important}',
'.c296 #vtTimeline [data-vt-track]>.row b{flex:1 0 100%;margin:0 0 2px!important}',
'.c296 #vtTimeline [data-vt-track]>div:last-child{flex:0 0 calc(var(--c296-z,1) * (100% - var(--c296-h,128px)))!important;min-width:calc(var(--c296-z,1) * 260px);height:46px!important;background:var(--b-p2)!important;border-radius:0!important}',
'.c296 #vtTimeline [data-vt-track]>div:last-child>button{border-radius:6px!important;color:#fff!important;border-color:rgba(255,255,255,.25)!important;font-family:inherit;font-weight:600;font-size:12px;line-height:1.1!important;text-align:left;padding:2px 6px;background:#2d6a5a!important}',
'.c296 #vtTimeline [data-vt-track="2"]>div:last-child>button{background:#2a5aa0!important}',
'.c296 #vtTimeline [data-vt-track="3"]>div:last-child>button{background:#7a4cc2!important}',
'.c296 #vtTimeline [data-vt-track]>div:last-child>button[style*="#2563eb"]{outline:2px solid var(--b-tx);outline-offset:-2px}',
'/*m*/'];
var MCSS=[
'.cv231-shell.c296.cv233-video.cv231-has-bottom .cv231-layout{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:minmax(236px,1fr) minmax(140px,21dvh) 56px!important;gap:4px;padding:4px}',
'.cv231-shell.c296.cv233-video .cv231-canvas{grid-row:1!important}.cv231-shell.c296.cv233-video .cv231-bottom{grid-row:2!important}.cv231-shell.c296.cv233-video .cv231-rail{grid-row:3!important;overflow:visible!important;position:relative;z-index:6}',
'.cv231-shell.c296.cv233-video .cv231-top{flex-wrap:nowrap!important}.cv231-shell.c296.cv233-video .cv231-ident{display:none!important}.cv231-shell.c296.cv233-video .cv231-actions{order:2;flex:0 0 auto!important}.cv231-shell.c296.cv233-video .cv231-tools{order:1;flex:1 1 0;min-width:0;overflow-x:auto;flex-wrap:nowrap}',
'.c296-tlbar .c296-tb span{display:none}',
'.c296-lp{height:auto}',
'.c296-tabs{border-radius:0;padding:2px;position:relative;z-index:2}',
'.c296-tab{flex-direction:row;justify-content:center;gap:4px;padding:8px 2px;font-size:12px}.c296-tab span{display:none}',
'.c296-panes{position:absolute;left:0;right:0;bottom:100%;margin:0 0 6px;max-height:52dvh;display:none;background:var(--b-p);border:1px solid var(--b-ln);border-radius:12px;padding:8px;z-index:8;box-shadow:0 -8px 28px rgba(0,0,0,.5)}',
'.c296-lp.open .c296-panes{display:block}',
'.c296-tp{grid-template-columns:auto 1fr auto}.c296-tp .l{order:1}.c296-tp .play{order:2;justify-self:center}.c296-tp .r{order:3}',
'.c296-tlbar .zoom input{width:64px}',
'.c296 #vtTimeline{--c296-h:86px}.c296 #vtTimeline [data-vt-track]>.row{flex-basis:86px}.c296 #vtTimeline [data-vt-track]>.row .btn{font-size:12px!important}',
];
function pre(sel){sel=sel.trim();if(sel.indexOf('.cv231-shell')===0)return sel;if(sel.indexOf('.c296 ')===0)return '.cv231-shell'+sel;if(sel.indexOf('.c296-')===0)return '.cv231-shell.c296 '+sel;return sel;}
function xf(list){return list.map(function(r){if(!r||r.indexOf('@')===0||r==='/*m*/')return r==='/*m*/'?'':r;var i=r.indexOf('{'),sel=r.slice(0,i),body=r.slice(i+1,r.lastIndexOf('}'));if(sel==='.c296')return r;sel=sel.split(',').map(pre).join(',');body=body.split(';').filter(Boolean).map(function(x){return /!important/.test(x)?x:x+'!important';}).join(';');return sel+'{'+body+'}';}).join('');}
function css(){if($(SID))return;var s=E('style');s.id=SID;s.textContent=xf(CSS)+'@media(max-width:900px){'+xf(MCSS)+'}';d.head.appendChild(s);}

function pick(name){var q=d.querySelectorAll('#page-videoEngine .engine-toolbar [onclick*="engines.video.'+name+'("]');return q.length?q[0]:null;}
function pickAll(name){return [].slice.call(d.querySelectorAll('#page-videoEngine .engine-toolbar [onclick*="engines.video.'+name+'("]'));}
function inTb(id){var n=$(id);return n&&n.closest&&n.closest('.engine-toolbar')?n:null;}
function grp(title,nodes){var g=E('div','c296-grp');if(title)g.appendChild(E('h4','',title));var r=E('div','c296-row');nodes.forEach(function(n){if(n){r.appendChild(n);known[n.id||('n'+(routed++))]=1;}});g.appendChild(r);return g;}

var UI={};
function build(){
 var page=$('page-videoEngine'),shell=$('cv231-shell-videoEngine'),A=api();
 var st=w.CVEditorShellP231&&w.CVEditorShellP231.state('videoEngine');
 if(!page||!shell||!A||!st||!w.CVVideoShellP233||!w.CVVideoShellP233.state().mounted)return false;
 var tbx=page.querySelector('.engine-toolbar'),canvas=$('vtCanvas'),prev=canvas&&canvas.closest('.card'),tlCard=$('vtTimeline')&&$('vtTimeline').closest('.card'),assetCard=$('vtAssetPicker')&&$('vtAssetPicker').closest('.card');
 var capCard=$('vtCapCard'),propsCard=$('vtProps')&&$('vtProps').closest('.card');
 var slots=shell.querySelectorAll('.cv231-slot'),rail=shell.querySelector('.cv231-rail'),props=shell.querySelector('.cv231-props'),actions=shell.querySelector('.cv231-actions');
 if(!tbx||!prev||!tlCard||!assetCard||!capCard||!propsCard||!rail||!props||!actions)return false;
 css();shell.classList.add('c296');UI.shell=shell;UI.tbx=tbx;

 /* ===== thanh trên: Lưu + Xuất ===== */
 var top=E('div','c296-top'),pop=E('div','c296-pop');pop.id='c296-export-pop';
 var save=pick('save');if(save){save.classList.add('c296-save');top.appendChild(save);}UI.save=save;UI.top=top;
 var exBtn=tb('exp','Xuất',function(){pop.classList.toggle('open');exBtn.setAttribute('aria-expanded',pop.classList.contains('open'));},'Xuất video','pri');exBtn.id='c296-export';exBtn.setAttribute('aria-haspopup','true');exBtn.setAttribute('aria-expanded','false');
 top.appendChild(exBtn);
 pop.appendChild(grp('Xuất video',[pick('exportWebM'),pick('exportMP4'),inTb('vtExportCancel')]));
 pop.appendChild(grp('Dự án',[pick('edl'),pick('srtExport'),pick('vttExport')].filter(Boolean)));
 actions.appendChild(top);top.appendChild(pop);UI.popProj=pop.querySelectorAll('.c296-row')[1];place();w.addEventListener('resize',place,{passive:true});
 d.addEventListener('click',function(e){if(pop.classList.contains('open')&&!pop.contains(e.target)&&!exBtn.contains(e.target)){pop.classList.remove('open');exBtn.setAttribute('aria-expanded','false');}});
 UI.pop=pop;

 /* ===== rail trái: tab + panel ===== */
 var lp=E('div','c296-lp'),tabs=E('div','c296-tabs'),panes=E('div','c296-panes');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Công cụ video');
 var defs=[['media','media','Media'],['audio','audio','Âm thanh'],['text','text','Chữ'],['cc','cc','Phụ đề'],['fx','fx','Hiệu ứng']];
 UI.panes={};
 defs.forEach(function(x,i){var t=E('button','c296-tab',ic(x[1])+'<span>'+x[2]+'</span>');t.type='button';t.dataset.tab=x[0];t.setAttribute('role','tab');t.setAttribute('aria-label',x[2]);t.setAttribute('aria-selected',i===0?'true':'false');t.addEventListener('click',function(){selectTab(x[0],true);});tabs.appendChild(t);var p=E('div','c296-pane'+(i===0?' on':''));p.dataset.pane=x[0];p.setAttribute('role','tabpanel');panes.appendChild(p);UI.panes[x[0]]=p;});
 var add=pick('addFiles');if(add){add.classList.add('c296-big');}
 var files=$('vtFiles');
 UI.panes.media.appendChild(grp('',[add,files]));UI.panes.media.appendChild(assetCard);
 UI.panes.audio.appendChild(grp('Giọng đọc và nhịp',[inTb('cv252-open-video'),pick('beatPrompt'),pick('beatSyncPrompt')]));
 UI.panes.text.appendChild(grp('Văn bản',[pick('addText')]));
 var whisper=pickAll('whisperCaption').filter(function(n){return n.id!=='vtCaptionNow';})[0];
 var wl=tbx.querySelector('label[for=vtWhisperModel]');
 UI.panes.cc.appendChild(grp('Tạo phụ đề',[inTb('vtCaptionNow'),whisper,wl,$('vtWhisperModel')&&$('vtWhisperModel').closest('.engine-toolbar')?$('vtWhisperModel'):null,inTb('vtWhisperBackend'),inTb('vtWhisperCancel'),inTb('vtWhisperUnload')]));
 UI.panes.cc.appendChild(grp('Nhập, xuất, kiểm tra',[pick('srtImport'),pick('vttImport'),pick('runCaptionQC')]));
 UI.panes.fx.appendChild(grp('Hiệu ứng',[pick('crossfade'),inTb('cv222-scopes-btn'),inTb('cv222-pip-btn')]));
 UI.more=E('div','c296-grp');UI.more.hidden=true;UI.more.appendChild(E('h4','','Khác'));UI.moreRow=E('div','c296-row');UI.more.appendChild(UI.moreRow);UI.panes.fx.appendChild(UI.more);
 lp.appendChild(tabs);lp.appendChild(panes);UI.lp=lp;rail.appendChild(lp);

 /* ===== player: thanh phát ===== */
 var tp=E('div','c296-tp'),time=$('vtTime'),ratio=$('vtFrame');
 var left=E('div','l');if(time)left.appendChild(time);
 var play=tb('play','',function(){var s=A._state();if(s&&s.playing)A.pause();else A.play();setTimeout(tick,30);},'Phát / Dừng (Space)','play');play.id='c296-play';
 var right=E('div','r');if(ratio)right.appendChild(ratio);
 right.appendChild(tb('full','',function(){var c=$('vtCanvas');if(c&&c.requestFullscreen)c.requestFullscreen();},'Toàn màn hình','ghost'));
 tp.appendChild(left);tp.appendChild(play);tp.appendChild(right);
 var scrub=$('vtScrub');prev.insertBefore(tp,scrub);
 var msg=$('vtMessage');if(msg){msg.classList.add('c296-msg');prev.appendChild(msg);}
 UI.play=play;

 /* ===== panel phải: Chi tiết / Phụ đề ===== */
 propsCard.classList.add('c296-detcard');
 var host=props.querySelector(':scope>div')||props;
 var rt=E('div','c296-rtabs');rt.setAttribute('role','tablist');
 [['det','Chi tiết'],['cap','Phụ đề']].forEach(function(x,i){var b=E('button','',x[1]);b.type='button';b.dataset.rt=x[0];b.setAttribute('role','tab');b.setAttribute('aria-selected',i===0?'true':'false');b.addEventListener('click',function(){selectRt(x[0]);});rt.appendChild(b);});
 host.insertBefore(rt,host.firstChild);
 [].slice.call(host.children).forEach(function(c){if(c!==rt&&c!==capCard&&c!==propsCard&&!c.contains(capCard)&&!c.contains(propsCard))c.classList.add('c296-detcard');});
 props.classList.add('c296-rt-det');UI.props=props;UI.rt=rt;

 /* ===== timeline: thanh công cụ + thước + kim phát + zoom ===== */
 var bar=E('div','c296-tlbar'),dur=$('vtDuration');
 bar.appendChild(tb('undo','','undoAuto' in A?function(){A.undoAuto();}:function(){},'Hoàn tác','ghost'));
 bar.appendChild(tb('redo','',function(){A.redo();},'Làm lại','ghost'));
 bar.appendChild(E('i','sep'));
 bar.appendChild(tb('split','Tách',function(){A.split();},'Tách clip tại kim phát (Ctrl+B)'));
 bar.appendChild(tb('trash','Xóa',function(){delSel();},'Xóa clip đang chọn (Delete)'));
 var ac=pick('autoCutPrompt');if(ac){ac.classList.add('c296-ac');bar.appendChild(ac);}
 bar.appendChild(E('span','sp'));
 if(dur){dur.classList.add('dur');bar.appendChild(dur);}
 var z=E('div','zoom'),zr=E('input');zr.type='range';zr.min='1';zr.max='8';zr.step='0.25';zr.value='1';zr.id='c296-zoom';zr.setAttribute('aria-label','Thu phóng timeline');
 zr.addEventListener('input',function(){setZoom(zr.value);});
 var zo=tb('zout','',function(){zr.value=Math.max(1,+zr.value-0.5);setZoom(zr.value);},'Thu nhỏ','ghost'),zi=tb('zin','',function(){zr.value=Math.min(8,+zr.value+0.5);setZoom(zr.value);},'Phóng to','ghost');
 z.appendChild(zo);z.appendChild(zr);z.appendChild(zi);bar.appendChild(z);
 var tl=$('vtTimeline'),wrap=E('div','c296-tlwrap'),ruler=E('div','c296-ruler'),ph=E('div','c296-ph');ruler.setAttribute('aria-label','Thước thời gian');ruler.title='Bấm hoặc kéo để di chuyển kim phát';
 var head=tlCard.querySelector('.cardTop');tlCard.insertBefore(bar,head?head.nextSibling:tlCard.firstChild);
 tl.parentNode.insertBefore(wrap,tl);wrap.appendChild(ruler);wrap.appendChild(tl);wrap.appendChild(ph);
 var down=false;function seekAt(e){var l=lane();if(!l)return;var r=l.getBoundingClientRect(),dd=(A._state()||{}).duration||30,t=(e.clientX-r.left)/r.width*dd;A.seek(Math.max(0,Math.min(dd,t)));tick();}
 ruler.addEventListener('pointerdown',function(e){down=true;try{ruler.setPointerCapture(e.pointerId);}catch(x){}seekAt(e);});
 ruler.addEventListener('pointermove',function(e){if(down)seekAt(e);});
 ruler.addEventListener('pointerup',function(){down=false;});ruler.addEventListener('pointercancel',function(){down=false;});
 tl.addEventListener('scroll',function(){tick(true);},{passive:true});
 UI.tl=tl;UI.wrap=wrap;UI.ruler=ruler;UI.ph=ph;UI.zoom=zr;

 /* ẩn kho toolbar cũ sau khi đã chuyển hết nút */
 tbx.style.setProperty('display','none','important');tbx.setAttribute('aria-hidden','true');UI.stash=tbx;
 sweep();
 d.addEventListener('keydown',keys);
 pollTimer=w.setInterval(poll,150);
 mounted=true;return true;
}
function place(){var sv=UI.save,pr=UI.popProj;if(!sv||!pr)return;var ph=w.innerWidth<=900;if(ph&&sv.parentNode!==pr)pr.insertBefore(sv,pr.firstChild);else if(!ph&&sv.parentNode!==UI.top)UI.top.insertBefore(sv,UI.top.firstChild);}
function lane(){return UI.tl&&UI.tl.querySelector('[data-vt-track]>div:last-child');}
function setZoom(v){v=Math.max(1,Math.min(8,+v||1));if(UI.tl)UI.tl.style.setProperty('--c296-z',String(v));lastRuler='';tick(true);}
function delSel(){var A=api(),s=A&&A._state();if(!s||!s.selected){if(w.CV&&CV.toast)CV.toast('Chọn một clip trên timeline trước.');return;}A.remove();}
function selectTab(name,fromUser){
 var lp=UI.lp;if(!lp)return;var open=lp.classList.contains('open'),cur=lp.querySelector('.c296-tab[aria-selected=true]');
 var phone=w.innerWidth<=900;
 [].forEach.call(lp.querySelectorAll('.c296-tab'),function(t){t.setAttribute('aria-selected',t.dataset.tab===name?'true':'false');});
 Object.keys(UI.panes).forEach(function(k){UI.panes[k].classList.toggle('on',k===name);});
 if(phone&&fromUser){if(open&&cur&&cur.dataset.tab===name)lp.classList.remove('open');else lp.classList.add('open');}
}
function selectRt(name){var p=UI.props;if(!p)return;p.classList.toggle('c296-rt-det',name==='det');p.classList.toggle('c296-rt-cap',name==='cap');[].forEach.call(UI.rt.querySelectorAll('button'),function(b){b.setAttribute('aria-selected',b.dataset.rt===name?'true':'false');});}
function keys(e){
 var page=$('page-videoEngine');if(!page||!page.classList.contains('active')||!mounted)return;
 var t=e.target,tag=t&&t.tagName;if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(t&&t.isContentEditable))return;
 var A=api();if(!A)return;
 if((e.ctrlKey||e.metaKey)&&(e.key==='b'||e.key==='B')){e.preventDefault();A.split();}
 else if(e.key==='Delete'||e.key==='Backspace'){var s=A._state();if(s&&s.selected){e.preventDefault();A.remove();}}
 else if(e.key===' '&&!/BUTTON/.test(tag||'')){e.preventDefault();var s2=A._state();if(s2&&s2.playing)A.pause();else A.play();setTimeout(tick,30);}
}
/* nút do module khác thêm vào toolbar muộn → xếp vào tab Hiệu ứng / Khác */
function sweep(){
 if(!UI.stash)return;var c=[].slice.call(UI.stash.children);
 c.forEach(function(n){if(n.id==='vtFiles')return;UI.moreRow.appendChild(n);UI.more.hidden=false;});
 var extra=[].slice.call(d.querySelectorAll('#cv231-shell-videoEngine .cv231-actions>*')).filter(function(n){return !n.classList.contains('c296-top')&&n!==UI.stash;});
 extra.forEach(function(n){UI.moreRow.appendChild(n);UI.more.hidden=false;});
}
function ticks(){
 var l=lane(),A=api(),s=A&&A._state();if(!l||!s||!UI.ruler)return;
 var wr=UI.wrap.getBoundingClientRect(),lr=l.getBoundingClientRect(),dd=s.duration||30;
 var key=[Math.round(lr.left-wr.left),Math.round(lr.width),dd].join('|');if(key===lastRuler)return;lastRuler=key;
 var steps=[1,2,5,10,15,30,60,120,300],step=60;for(var i=0;i<steps.length;i++){if(lr.width/dd*steps[i]>=64){step=steps[i];break;}}
 var h='';for(var t=0;t<=dd;t+=step){h+='<i style="left:'+Math.round(lr.left-wr.left+t/dd*lr.width)+'px">'+fmt(t)+'</i>';}
 UI.ruler.innerHTML=h;
}
function tick(force){
 var A=api(),s=A&&A._state(),l=lane();if(!s||!UI.ph)return;
 if(UI.play){var pl=!!s.playing,key=(pl?'p':'s');if(UI.play.dataset.st!==key){UI.play.dataset.st=key;UI.play.innerHTML=ic(pl?'pause':'play');UI.play.setAttribute('aria-pressed',String(pl));}}
 if(!l){UI.ph.style.display='none';return;}
 var wr=UI.wrap.getBoundingClientRect(),lr=l.getBoundingClientRect(),dd=s.duration||30,x=lr.left-wr.left+(s.time||0)/dd*lr.width;
 var inside=x>=lr.left-wr.left-1&&x<=wr.width;UI.ph.style.display=inside?'block':'none';UI.ph.style.transform='translateX('+Math.round(x)+'px)';
 ticks();
}
function poll(){
 var page=$('page-videoEngine');if(!page||!page.classList.contains('active'))return;
 var sh=UI.shell;if(!sh||sh.hidden)return;
 if(UI.stash&&UI.stash.children.length>1)sweep();
 else if(UI.stash){var k=UI.stash.querySelector(':scope>:not(#vtFiles)');if(k)sweep();}
 tick();
}
function ready(){
 var n=0;(function retry(){if(mounted||build())return;if(++n<150)w.setTimeout(retry,200);})();
}
function tests(){
 var A=api(),S=UI.shell,res={mounted:mounted};
 if(!mounted)return res;
 res.shell=!!S&&S.classList.contains('c296');
 res.tabs=S.querySelectorAll('.c296-tab').length;
 res.handlers=['addFiles','addText','split','crossfade','srtImport','srtExport','vttImport','vttExport','runCaptionQC','whisperCaption','edl','beatPrompt','autoCutPrompt','beatSyncPrompt','undoAuto','redo','save','exportWebM','exportMP4','cancelExport','whisperCancel','whisperUnload'].filter(function(n){return !d.querySelector('#page-videoEngine [onclick*="engines.video.'+n+'("]');});
 res.exportBtn=!!$('c296-export');res.play=!!UI.play;res.zoom=!!UI.zoom;res.ruler=!!UI.ruler;
 res.noObserver=true;res.apiOk=!!(A&&A._state);
 return res;
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
w.CVVideoCapCutP296={version:'288.1.0',build:build,selectTab:selectTab,selectRt:selectRt,setZoom:setZoom,tick:function(){tick(true);},tests:tests,state:function(){return{mounted:mounted};}};
})(window,document);

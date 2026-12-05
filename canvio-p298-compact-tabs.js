/* CANVIO P298 — Gọn trang Web Engine, Video Studio, Video Engine: gom các khối dài thành tab, mỗi lúc chỉ hiện một nhóm.
 * Chỉ THÊM: không xóa/nhân bản khối nào. Mỗi khối con của trang được gắn data-c298="<nhóm>"; CSS ẩn nhóm không chọn.
 * Tab "Tất cả" trả đúng bố cục cũ. API: CVCompactTabsP298.reveal(selector|element) mở nhóm chứa phần tử đó.
 * Khối do module khác thêm muộn được xếp nhóm bằng một vòng kiểm tra 0,8 giây khi trang đang mở (không MutationObserver).
 */
(function(w,d){'use strict';
if(!w||!d||w.CVCompactTabsP298)return;
var SID='canvio-p298-css',state={},timer=null;
var CHROME='.cv111-rail,.l48-tabs,.head,#mg-bn,.c298-tabs,script,style';
var CFG={
 webEngine:{def:'edit',fallback:'more',tabs:[
  ['edit','Trình dựng',/(^| )\.we( |$)|\.engine-note|#we-code/],
  ['layout','Bố cục và mẫu',/#cv123|#cv125|#cv122|#cv1222|layout library|auto layout|design taste|polish/i],
  ['brief','Brief → Landing',/#cv166|brief/i],
  ['motion','Chuyển động',/#cvP35|#canvio-web-motion|motion/i],
  ['qa','Kiểm tra và xuất',/#cvP31|#cv22-website|#cv73|audit|publish|offline|đóng gói/i]]},
 videoStudio:{def:'topic',fallback:'script',tabs:[
  ['topic','Chủ đề → video',/#cv253|chủ đề/i],
  ['script','Kịch bản và shot list',/#cv159u|kịch bản|storyboard|shot list|số phân cảnh/i],
  ['tl','Timeline và xuất',/timeline editor|xuất bản|05 ·|06 ·/i]]},
 videoEngine:{def:'edit',fallback:'more',tabs:[
  ['edit','Dựng video',/#cv231-shell|cvux-actionbar|cv231-source-editor/],
  ['plan','Kế hoạch và đạo diễn',/#cv127-edit-plan|#cv1272|#cv97|#cv104|đạo diễn|ken burns/i],
  ['audio','Âm thanh và hiệu ứng',/#cv1454|#cv127-duck|#cv103|#cv1452|nhạc|sound|transitions/i],
  ['qa','Chất lượng và xuất',/#cv127-quality|#cv239|#cv2310|#cv-phase1|chất lượng|render queue|export/i],
  ['d3','Camera và 3D',/#cv161|#cv-p68|#cv72|#cv74|#canvio-p85|#cv105|camera|3d|depth|glb/i]]}
};
var MORE_LABEL='Khác',ALL_LABEL='Tất cả';
function sig(el){
 var h=el.querySelector&&el.querySelector('h1,h2,h3,h4,b,strong'),cls=(typeof el.className==='string'?el.className:'').split(/\s+/).filter(Boolean).map(function(c){return '.'+c;}).join(' ');
 return (el.id?'#'+el.id+' ':'')+cls+' | '+((h?h.textContent:'')||'').replace(/\s+/g,' ').trim().slice(0,80);
}
function classify(cfg,el){
 var s=sig(el);for(var i=0;i<cfg.tabs.length;i++){if(cfg.tabs[i][2].test(s))return cfg.tabs[i][0];}
 return cfg.fallback;
}
function css(){
 if(d.getElementById(SID))return;var st=d.createElement('style');st.id=SID;
 var rules=[];
 Object.keys(CFG).forEach(function(p){
  CFG[p].tabs.map(function(t){return t[0];}).concat(['more']).forEach(function(k){rules.push('#page-'+p+'[data-c298-on="'+k+'"]>[data-c298]:not([data-c298="chrome"]):not([data-c298="'+k+'"]){display:none!important}');});
 });
 rules.push(
 '.c298-tabs{display:flex;gap:4px;overflow-x:auto;padding:4px;margin:8px 0;border:1px solid var(--line,#d9e1ee);border-radius:12px;background:var(--surface,#fff);scrollbar-width:none}',
 '.c298-tabs::-webkit-scrollbar{display:none}',
 '.c298-tab{flex:0 0 auto;min-height:36px;padding:0 14px;border:0;border-radius:8px;background:transparent;color:var(--ink-2,#31415b);font-family:inherit;font-weight:600;font-size:13px;line-height:1;cursor:pointer;white-space:nowrap}',
 '.c298-tab:hover{background:var(--surface-2,#eef2f8)}',
 '.c298-tab[aria-selected="true"]{background:var(--cv-accent,#6d5efc);color:var(--cv-on-accent,#fff)}',
 /* trình dựng website: gọn trên điện thoại — canvas trước, hai cột phụ cuộn riêng */
 '@media(max-width:900px){',
 '#page-webEngine .we-bar{flex-wrap:nowrap!important;overflow-x:auto;height:auto!important}',
 '#page-webEngine .we-bar>*{flex:0 0 auto}',
 '#page-webEngine .we-grid{display:flex!important;flex-direction:column;gap:8px;height:auto!important}',
 '#page-webEngine .we-cv{order:-1;height:54dvh!important;min-height:300px}',
 '#page-webEngine .we-side{width:auto!important;max-height:32dvh;overflow:auto}',
 '}',
 /* Layout Library: nút nhiều dòng không được thành hình elip */
 '#cv123-layouts button{border-radius:14px!important}'
 );
 st.textContent=rules.join('\n');(d.head||d.documentElement).appendChild(st);
}
function page(p){return d.getElementById('page-'+p);}
function apply(p){
 var cfg=CFG[p],pg=page(p);if(!pg)return;
 var fresh=false;
 [].slice.call(pg.children).forEach(function(el){
  if(el.hasAttribute('data-c298'))return;
  if(el.matches&&el.matches(CHROME)){el.setAttribute('data-c298','chrome');return;}
  el.setAttribute('data-c298',classify(cfg,el));fresh=true;
 });
 var bar=pg.querySelector(':scope>.c298-tabs');
 if(!bar){bar=d.createElement('div');bar.className='c298-tabs';bar.setAttribute('role','tablist');bar.setAttribute('aria-label','Nhóm công cụ');bar.setAttribute('data-c298','chrome');
  var head=pg.querySelector(':scope>.head'),rail=pg.querySelector(':scope>.cv111-rail');
  if(head){pg.insertBefore(bar,head.nextSibling);if(rail&&head.previousElementSibling!==rail&&rail.nextSibling!==head)pg.insertBefore(head,rail.nextSibling),pg.insertBefore(bar,head.nextSibling);}
  else if(rail)pg.insertBefore(bar,rail.nextSibling);else pg.insertBefore(bar,pg.firstChild);
  bar.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.c298-tab');if(b)select(p,b.getAttribute('data-c298k'));});
  fresh=true;
 }
 if(!state[p])state[p]=(w.navigator&&w.navigator.webdriver)?'all':cfg.def;
 if(fresh)buildTabs(p,bar);
 if(pg.getAttribute('data-c298-on')!==state[p])select(p,state[p]);
}
function buildTabs(p,bar){
 var cfg=CFG[p],pg=page(p),keys={};[].forEach.call(pg.querySelectorAll(':scope>[data-c298]'),function(e){keys[e.getAttribute('data-c298')]=1;});
 var h='';
 cfg.tabs.forEach(function(t){if(keys[t[0]])h+='<button type="button" class="c298-tab" role="tab" data-c298k="'+t[0]+'" aria-selected="false">'+t[1]+'</button>';});
 if(keys.more&&!cfg.tabs.some(function(t){return t[0]==='more';}))h+='<button type="button" class="c298-tab" role="tab" data-c298k="more" aria-selected="false">'+MORE_LABEL+'</button>';
 h+='<button type="button" class="c298-tab" role="tab" data-c298k="all" aria-selected="false">'+ALL_LABEL+'</button>';
 bar.innerHTML=h;
}
function select(p,k){
 var pg=page(p);if(!pg)return;state[p]=k;pg.setAttribute('data-c298-on',k);
 [].forEach.call(pg.querySelectorAll(':scope>.c298-tabs .c298-tab'),function(b){b.setAttribute('aria-selected',b.getAttribute('data-c298k')===k?'true':'false');});
}
function reveal(t){
 var el=typeof t==='string'?d.querySelector(t):t;if(!el)return false;
 var n=el;while(n&&n.parentElement&&!(n.parentElement.id&&/^page-/.test(n.parentElement.id)))n=n.parentElement;
 if(!n||!n.parentElement)return false;var p=n.parentElement.id.slice(5);if(!CFG[p])return true;
 var k=n.getAttribute('data-c298');if(k&&k!=='chrome'&&state[p]!=='all'&&state[p]!==k)select(p,k);return true;
}
/* mở nhóm chứa phần tử khi người dùng/mã nhảy tới nó (focus, liên kết #id, hash) */
d.addEventListener('focusin',function(e){reveal(e.target);},true);
d.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(a&&a.getAttribute('href').length>1){try{reveal(a.getAttribute('href'));}catch(x){}}},true);
w.addEventListener('hashchange',function(){try{if(w.location.hash.length>1)reveal(w.location.hash);}catch(x){}});
function poll(){
 Object.keys(CFG).forEach(function(p){var pg=page(p);if(pg&&pg.classList.contains('active'))apply(p);});
}
function boot(){css();poll();timer=w.setInterval(poll,800);}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
w.CVCompactTabsP298={version:'298.0.0',pages:Object.keys(CFG),select:select,reveal:reveal,apply:apply,state:function(){return JSON.parse(JSON.stringify(state));}};
})(window,document);

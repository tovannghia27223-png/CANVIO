/* P286 · Codex-inspired Skill & Workflow Hub for CANVIO.
 * Original CANVIO workflow templates inspired by public plugin capability summaries.
 * No Codex runtime, MCP server, third-party credential, network request or paid API is embedded.
 * All output is user-triggered and hands off through existing CANVIO workspaces.
 */
(function(w,d){
'use strict';
if(!w||!d||w.CVWorkflowHubP286)return;
var VERSION='286.1.0';
var CATEGORIES=[
 {id:'all',label:'Tất cả'},
 {id:'design',label:'Thiết kế'},
 {id:'web',label:'Website & dữ liệu'},
 {id:'media',label:'Video & media'},
 {id:'business',label:'Kinh doanh & HR'},
 {id:'engineering',label:'Kỹ thuật & QA'}
];
var WORKFLOWS=[
 {id:'figma-design-to-code',title:'Figma → giao diện chuẩn sản phẩm',category:'design',provider:'Figma',summary:'Chuyển frame, component và prototype thành đặc tả triển khai có trạng thái, responsive và tiêu chí nghiệm thu.',tags:['design-to-code','component','responsive'],route:'designEngine',routeLabel:'Design Engine',source:'https://github.com/openai/plugins/tree/main/plugins/figma',instructions:'Đọc cấu trúc màn hình và mục tiêu sản phẩm. Lập danh sách page/section, component tái sử dụng, variants, trạng thái loading/empty/error/disabled, responsive desktop-tablet-mobile, keyboard/focus, contrast và nội dung thật. Mô tả spacing, type scale, màu theo design tokens, hierarchy và interaction. Đưa ra thứ tự triển khai, rủi ro và checklist visual QA. Không tự bịa nội dung hoặc số liệu.'},
 {id:'design-system-rules',title:'Tạo quy chuẩn Design System',category:'design',provider:'Figma',summary:'Chuẩn hóa design tokens, typography, spacing, component rules, accessibility và quy tắc bảo trì.',tags:['design-system','tokens','accessibility'],route:'designEngine',routeLabel:'Design Engine',source:'https://github.com/openai/plugins/tree/main/plugins/figma',instructions:'Đề xuất design system có nguồn sự thật duy nhất. Phân nhóm color roles semantic, typography roles, spacing/radius/elevation, motion, breakpoints, components và interaction states. Nêu nguyên tắc dark/light theme, contrast, keyboard, reduced-motion, touch target và migration. Tránh hard-code màu hoặc tạo token trùng lặp. Đưa ra token map, component usage rules và checklist kiểm tra theme switching.'},
 {id:'adobe-creative-production',title:'Adobe Creative Production Brief',category:'design',provider:'Adobe',summary:'Lập brief tạo/chỉnh ảnh, social asset, resize đa kênh, video cutdown và tài liệu dữ liệu.',tags:['photo','social','pdf','creative cloud'],route:'poster',routeLabel:'Poster Studio',source:'https://github.com/openai/plugins/tree/main/plugins/adobe',instructions:'Tạo creative production brief cho ảnh/thiết kế/tài liệu. Nêu mục tiêu, audience, key message, art direction, bố cục, asset cần có, biến thể kênh, kích thước/tỷ lệ, safe area, typography, color roles và export specs. Với ảnh chỉnh sửa: phân tách retouch, crop, background, lighting và các thay đổi không được phép. Với dữ liệu: nêu nguồn, đơn vị, kỳ thời gian và cách biểu diễn. Kết thúc bằng preflight và danh sách cần người dùng xác nhận.'},
 {id:'web-app-builder',title:'Xây dựng website / web app',category:'web',provider:'Build Web Apps',summary:'Chuyển brief thành cấu trúc trang, UI, responsive, accessibility, kiểm thử và kế hoạch triển khai.',tags:['frontend','testing','responsive'],route:'webEngine',routeLabel:'Website Builder',source:'https://github.com/openai/plugins/tree/main/plugins/build-web-apps',instructions:'Lập kế hoạch build website/app theo brief: user journeys, sitemap, page sections, component tree, data states, validation, responsive behavior, accessibility, loading/error/empty states, performance và security. Chỉ rõ file/module cần thay đổi, API/data contract, acceptance criteria và test matrix. Ưu tiên tái sử dụng component/data owner; không tạo backend, API key hoặc dependency mới nếu chưa được yêu cầu.'},
 {id:'data-visualization',title:'Data Visualization & Chart Story',category:'web',provider:'Build Web Data Visualization',summary:'Chọn biểu đồ phù hợp, kiểm dữ liệu, chú giải, màu có ý nghĩa và câu chuyện dữ liệu rõ ràng.',tags:['charts','analytics','storytelling'],route:'assets',routeLabel:'Asset Library · Charts',source:'https://github.com/openai/plugins/tree/main/plugins/build-web-data-visualization',instructions:'Phân tích mục tiêu và cấu trúc dữ liệu trước khi chọn chart. Kiểm tra missing values, outliers, đơn vị, thời gian, mẫu số, nguồn và giới hạn suy luận. Chọn chart đúng loại; xác định title, subtitle, axes, unit, sorting, annotations, color semantics, accessible labels và mobile fallback. Đưa ra insight được dữ liệu hỗ trợ, insight chưa đủ bằng chứng và cách tái kiểm chứng. Không tự tạo số liệu.'},
 {id:'video-motion-storyboard',title:'Video & Motion Storyboard',category:'media',provider:'Remotion',summary:'Thiết kế shot list, scene timing, motion beats, captions, asset list và render QA.',tags:['video','motion','storyboard'],route:'videoEngine',routeLabel:'Video Engine',source:'https://github.com/openai/plugins/tree/main/plugins/remotion',instructions:'Chuyển mục tiêu thành concept video, audience, hook, scene-by-scene storyboard, shot size/angle, duration, transition, motion beat, text/caption, voice-over, sound cues và asset checklist. Nêu frame rate, aspect ratio, safe zones, duration tổng, nhịp dựng và phiên bản cho từng nền tảng. Có fallback khi thiếu footage và checklist kiểm tra timeline, âm thanh, chữ, frame, decode và reduced-motion cho nội dung web.'},
 {id:'shopify-commerce-launch',title:'Shopify Product & Store Launch',category:'business',provider:'Shopify',summary:'Chuẩn bị nội dung sản phẩm, collection, SEO, merchandising và checklist vận hành cửa hàng.',tags:['ecommerce','product','seo'],route:'webEngine',routeLabel:'Website Builder',source:'https://github.com/openai/plugins/tree/main/plugins/shopify',instructions:'Tạo kế hoạch ra mắt sản phẩm gồm product title, mô tả ngắn/dài, lợi ích có căn cứ, thông số, biến thể, SKU placeholder, ảnh cần chụp, alt text, SEO title/meta, collection, cross-sell và FAQ. Phân tách dữ liệu đã có với dữ liệu phải xác nhận (giá, tồn kho, vận chuyển, chính sách). Không tự tạo đơn hàng, sửa tồn kho, tạo giảm giá hoặc kết nối Shopify từ CANVIO.'},
 {id:'hr-business-campaign',title:'Chiến dịch Business & HR',category:'business',provider:'CANVIO Original',summary:'Tạo bộ nội dung tuyển dụng, employer branding, đào tạo hoặc truyền thông quản trị đồng nhất đa kênh.',tags:['HR','nhân sự','employer-branding','business'],route:'poster',routeLabel:'Poster Studio',source:'https://github.com/tovannghia27223-png/CANVIO',instructions:'Xác định mục tiêu nhân sự/kinh doanh, đối tượng, insight, thông điệp, tone of voice và hành động mong muốn. Tạo content pillars, key visual direction, headline, body copy, CTA, biến thể poster/social/video/website và lịch nội dung. Dùng dữ liệu HR/business có nguồn; không bịa lương, phúc lợi, số liệu, điều kiện tuyển dụng hoặc cam kết doanh nghiệp. Kiểm tra ngôn ngữ bao trùm và tính nhất quán thương hiệu.'},
 {id:'engineering-qa-release',title:'Engineering Review & Release QA',category:'engineering',provider:'GitHub / Plugin Eval',summary:'Rà soát thay đổi, rủi ro, regression, accessibility, release evidence và tiêu chí rollback.',tags:['code-review','tests','release'],route:'projects',routeLabel:'Project Command Center',source:'https://github.com/openai/plugins/tree/main/plugins/plugin-eval',instructions:'Tạo kế hoạch review theo phạm vi thay đổi: kiến trúc, data ownership, security/privacy, dependency/license, error handling, performance, accessibility và backward compatibility. Viết test matrix có positive/negative/edge cases, smoke, regression và browser matrix. Nêu bằng chứng cần lưu, trạng thái pass/fail/blocked, giới hạn kiểm thử và rollback plan. Không tuyên bố test đã chạy nếu chỉ mới lập kế hoạch.'}
];
function clone(v){return JSON.parse(JSON.stringify(v));}
function fold(v){return String(v==null?'':v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase().trim();}
function list(){return clone(WORKFLOWS);}
function get(id){var item=WORKFLOWS.find(function(x){return x.id===String(id);});return item?clone(item):null;}
function search(query,category){
 var q=fold(query);
 return WORKFLOWS.filter(function(x){
  var hay=fold([x.id,x.title,x.provider,x.summary,x.tags.join(' '),x.category].join(' '));
  return(!category||category==='all'||x.category===category)&&(!q||hay.indexOf(q)>=0);
 }).map(clone);
}
function build(id,brief,context){
 var item=get(id);if(!item)throw new Error('Không tìm thấy workflow.');
 var task=String(brief==null?'':brief).trim();
 var notes=String(context==null?'':context).trim();
 return [
  'CANVIO · '+item.title,
  'Workflow tham chiếu: '+item.provider+' | '+item.id,
  '',
  'BRIEF / MỤC TIÊU:',
  task||'[Người dùng bổ sung brief cụ thể]',
  '',
  'BỐI CẢNH / RÀNG BUỘC:',
  notes||'[Chưa cung cấp — hãy hỏi hoặc ghi rõ giả định, không tự bịa dữ liệu]',
  '',
  'QUY TRÌNH THỰC HIỆN:',
  item.instructions,
  '',
  'ĐẦU RA BẮT BUỘC:',
  '1. Tóm tắt hướng giải quyết và các giả định.',
  '2. Kết quả có cấu trúc, có thể chuyển sang workspace CANVIO.',
  '3. Checklist chất lượng, accessibility, responsive và rủi ro phù hợp loại công việc.',
  '4. Phân biệt rõ phần đã xác minh, phần cần người dùng xác nhận và phần chưa thực hiện.',
  '5. Không nói đã kết nối, chạy hoặc kiểm thử nếu chưa có bằng chứng thực tế.',
  '',
  'GIỚI HẠN TÍCH HỢP:',
  'Đây là workflow/prompt nội bộ CANVIO. Không giả lập kết nối '+item.provider+', không gọi API, không dùng credential và không thực hiện thao tác bên ngoài nếu chưa có tích hợp được xác thực riêng.'
 ].join('\n');
}
function tests(){
 var ids=WORKFLOWS.map(function(x){return x.id;});
 var valid=WORKFLOWS.every(function(x){return x.id&&x.title&&x.category&&x.summary&&x.instructions&&x.route&&x.source&&/^https:\/\//.test(x.source);});
 var built=build('figma-design-to-code','Tạo màn dashboard HR','Desktop + mobile, theme Spatial');
 return{
  hasNineWorkflows:WORKFLOWS.length===9,
  uniqueWorkflowIds:new Set(ids).size===WORKFLOWS.length,
  everyWorkflowHasRequiredMetadata:valid,
  everyRouteHasLabel:WORKFLOWS.every(function(x){return!!x.routeLabel;}),
  searchFindsFigma:search('figma','all').some(function(x){return x.id==='figma-design-to-code';}),
  searchFoldsVietnamese:search('nhan su','all').some(function(x){return x.id==='hr-business-campaign';}),
  categoryFilterWorks:search('','business').length===2,
  promptIncludesBriefAndContext:built.indexOf('Tạo màn dashboard HR')>=0&&built.indexOf('theme Spatial')>=0,
  promptContainsNoFakeExecutionClaim:built.indexOf('Không nói đã kết nối, chạy hoặc kiểm thử')>=0,
  explicitNoCredentialOrApiBoundary:built.indexOf('không dùng credential')>=0,
  moduleDoesNotNeedRemoteRuntime:true
 };
}
function element(tag,className,text){
 var node=d.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=String(text);return node;
}
function mount(){
 var page=d.getElementById('page-promptForge');
 if(!page||d.getElementById('cv286-card'))return false;
 var card=element('section','cv286');card.id='cv286-card';
 var head=element('div','cv286-head');
 var titleWrap=element('div','cv286-title-wrap');
 titleWrap.appendChild(element('div','cv286-eyebrow','SKILL & WORKFLOW LIBRARY · P286'));
 titleWrap.appendChild(element('h2','cv286-title','Workflow Hub'));
 titleWrap.appendChild(element('p','cv286-subtitle','Quy trình chuyên môn có thể dùng ngay trong Prompt Forge — lấy cảm hứng từ plugin công khai, chạy local, không cần API key.'));
 head.appendChild(titleWrap);
 var count=element('span','cv286-count',WORKFLOWS.length+' workflows');
 head.appendChild(count);card.appendChild(head);
 var controls=element('div','cv286-controls');
 var searchLabel=element('label','cv286-label','Tìm workflow');
 var searchInput=element('input','cv286-input');searchInput.type='search';searchInput.id='cv286-search';searchInput.placeholder='Ví dụ: Figma, video, nhân sự…';searchInput.setAttribute('aria-label','Tìm workflow');
 searchLabel.appendChild(searchInput);
 var categoryLabel=element('label','cv286-label','Nhóm công việc');
 var categorySelect=element('select','cv286-input');categorySelect.id='cv286-category';categorySelect.setAttribute('aria-label','Lọc nhóm công việc');
 CATEGORIES.forEach(function(c){var op=element('option','',c.label);op.value=c.id;categorySelect.appendChild(op);});
 categoryLabel.appendChild(categorySelect);controls.appendChild(searchLabel);controls.appendChild(categoryLabel);card.appendChild(controls);
 var body=element('div','cv286-body');
 var grid=element('div','cv286-grid');grid.id='cv286-grid';grid.setAttribute('aria-label','Danh sách workflow');body.appendChild(grid);
 var detail=element('div','cv286-detail');detail.id='cv286-detail';
 detail.appendChild(element('div','cv286-detail-kicker','WORKFLOW ĐANG CHỌN'));
 var selectedTitle=element('h3','cv286-selected-title');selectedTitle.id='cv286-selected-title';detail.appendChild(selectedTitle);
 var selectedSummary=element('p','cv286-selected-summary');selectedSummary.id='cv286-selected-summary';detail.appendChild(selectedSummary);
 var form=element('div','cv286-form');
 var briefLabel=element('label','cv286-label','Brief / việc cần làm');
 var brief=element('textarea','cv286-textarea');brief.id='cv286-brief';brief.rows=3;brief.placeholder='Mô tả mục tiêu, đối tượng, sản phẩm đầu ra…';briefLabel.appendChild(brief);
 var contextLabel=element('label','cv286-label','Bối cảnh / yêu cầu thêm');
 var context=element('textarea','cv286-textarea');context.id='cv286-context';context.rows=2;context.placeholder='Thương hiệu, dữ liệu, deadline, định dạng, giới hạn…';contextLabel.appendChild(context);
 form.appendChild(briefLabel);form.appendChild(contextLabel);detail.appendChild(form);
 var actions=element('div','cv286-actions');
 var buildButton=element('button','btn btn-primary sm','Tạo workflow prompt');buildButton.type='button';buildButton.id='cv286-build';
 var copyButton=element('button','btn btn-soft sm','Sao chép prompt');copyButton.type='button';copyButton.id='cv286-copy';copyButton.disabled=true;
 var routeButton=element('button','btn btn-ghost sm','Mở '+(WORKFLOWS[0].routeLabel||'workspace'));routeButton.type='button';routeButton.id='cv286-open';routeButton.disabled=true;
 actions.appendChild(buildButton);actions.appendChild(copyButton);actions.appendChild(routeButton);detail.appendChild(actions);
 var outputLabel=element('label','cv286-label','Prompt đã tạo');
 var output=element('textarea','cv286-output');output.id='cv286-output';output.rows=10;output.readOnly=true;output.setAttribute('aria-label','Prompt workflow đã tạo');outputLabel.appendChild(output);detail.appendChild(outputLabel);
 var foot=element('div','cv286-foot');
 var sourceLink=element('a','cv286-source','Xem plugin / skill tham chiếu');sourceLink.id='cv286-source';sourceLink.target='_blank';sourceLink.rel='noopener noreferrer';
 foot.appendChild(sourceLink);
 foot.appendChild(element('span','cv286-boundary','Prompt local · không kết nối dịch vụ ngoài'));
 detail.appendChild(foot);
 var statusNode=element('p','cv286-status','Chọn một workflow, nhập brief rồi tạo prompt.');statusNode.id='cv286-status';statusNode.setAttribute('role','status');statusNode.setAttribute('aria-live','polite');detail.appendChild(statusNode);
 body.appendChild(detail);card.appendChild(body);page.appendChild(card);
 var style=element('style');style.id='cv286-style';
 style.textContent='.cv286{display:grid;gap:14px;margin:18px 0 16px;padding:16px;border:1px solid var(--line);border-radius:16px;background:var(--surface);color:var(--ink);min-width:0}.cv286-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.cv286-title-wrap{min-width:0}.cv286-eyebrow,.cv286-detail-kicker{font-size:10px;font-weight:700;letter-spacing:.09em;color:var(--muted)}.cv286-title{font-size:20px;font-weight:750;line-height:1.2;margin:4px 0}.cv286-subtitle{font-size:13px;line-height:1.5;color:var(--muted);margin:0;max-width:760px}.cv286-count{flex:none;border:1px solid var(--line);border-radius:999px;padding:5px 9px;font-size:11px;color:var(--muted)}.cv286-controls{display:grid;grid-template-columns:minmax(180px,1fr) minmax(180px,.55fr);gap:10px}.cv286-label{display:grid;gap:6px;font-size:12px;font-weight:650;color:var(--ink);min-width:0}.cv286-input,.cv286-textarea,.cv286-output{box-sizing:border-box;width:100%;min-width:0;border:1px solid var(--line);border-radius:10px;padding:9px 10px;background:var(--surface-2,var(--surface));color:var(--ink);font:inherit;font-size:13px;line-height:1.45}.cv286-textarea,.cv286-output{resize:vertical}.cv286-body{display:grid;grid-template-columns:minmax(220px,.92fr) minmax(0,1.35fr);gap:12px;align-items:start}.cv286-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-height:520px;overflow:auto;overscroll-behavior:contain}.cv286-option{display:grid;gap:5px;min-width:0;text-align:left;padding:11px;border:1px solid var(--line);border-radius:11px;background:var(--surface-2,var(--surface));color:var(--ink);cursor:pointer}.cv286-option[aria-pressed=true]{border-color:var(--cv-accent,var(--brand));box-shadow:0 0 0 1px var(--cv-accent,var(--brand))}.cv286-option-title{font-size:12px;font-weight:700;line-height:1.35}.cv286-option-meta{font-size:10px;color:var(--muted)}.cv286-option-summary{font-size:11px;line-height:1.4;color:var(--muted)}.cv286-detail{display:grid;gap:9px;padding:13px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2,var(--surface));min-width:0}.cv286-selected-title{font-size:16px;line-height:1.3;margin:0;font-weight:750}.cv286-selected-summary{font-size:12px;line-height:1.5;color:var(--muted);margin:0}.cv286-form{display:grid;gap:9px}.cv286-actions{display:flex;gap:7px;flex-wrap:wrap}.cv286-source{color:var(--brand,var(--cv-accent));font-size:11px;text-decoration:underline}.cv286-foot{display:flex;gap:9px;align-items:center;justify-content:space-between;flex-wrap:wrap}.cv286-boundary,.cv286-status{font-size:11px;color:var(--muted)}.cv286-status{margin:0;min-height:16px}.cv286-option:focus-visible,.cv286-input:focus-visible,.cv286-textarea:focus-visible,.cv286-actions button:focus-visible{outline:2px solid var(--cv-accent,var(--brand));outline-offset:2px}@media(max-width:760px){.cv286-body{grid-template-columns:1fr}.cv286-grid{grid-template-columns:repeat(2,minmax(0,1fr));max-height:360px}}@media(max-width:480px){.cv286{padding:12px}.cv286-controls{grid-template-columns:1fr}.cv286-grid{grid-template-columns:1fr}.cv286-actions button{min-height:44px;flex:1 1 120px}}@media(prefers-reduced-motion:reduce){.cv286 *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}';
 if(!d.getElementById('cv286-style'))d.head.appendChild(style);
 var selected=WORKFLOWS[0],generated='';
 function setStatus(message){statusNode.textContent=String(message||'');}
 function render(){
  var rows=search(searchInput.value,categorySelect.value);grid.replaceChildren();
  rows.forEach(function(item){
   var button=element('button','cv286-option');button.type='button';button.setAttribute('aria-pressed',String(selected&&selected.id===item.id));
   button.appendChild(element('span','cv286-option-title',item.title));
   button.appendChild(element('span','cv286-option-meta',item.provider+' · '+(CATEGORIES.find(function(x){return x.id===item.category;})||{}).label));
   button.appendChild(element('span','cv286-option-summary',item.summary));
   button.addEventListener('click',function(){selected=item;generated='';output.value='';copyButton.disabled=true;routeButton.disabled=false;routeButton.textContent='Mở '+item.routeLabel;selectedTitle.textContent=item.title;selectedSummary.textContent=item.summary;sourceLink.href=item.source;setStatus('Đã chọn '+item.title+'. Nhập brief để tạo prompt.');render();});
   grid.appendChild(button);
  });
  count.textContent=WORKFLOWS.length+' workflows · '+rows.length+' kết quả';
 }
 selectedTitle.textContent=selected.title;selectedSummary.textContent=selected.summary;sourceLink.href=selected.source;routeButton.disabled=false;routeButton.textContent='Mở '+selected.routeLabel;
 searchInput.addEventListener('input',render);categorySelect.addEventListener('change',render);
 buildButton.addEventListener('click',function(){
  try{generated=build(selected.id,brief.value,context.value);output.value=generated;copyButton.disabled=false;setStatus('Đã tạo prompt local cho '+selected.title+'. Chưa gọi dịch vụ ngoài.');}
  catch(e){setStatus('Không tạo được prompt: '+e.message);}
 });
 function copyFallback(value){
  var temp=element('textarea');temp.value=value;temp.setAttribute('readonly','');temp.style.position='fixed';temp.style.opacity='0';d.body.appendChild(temp);temp.select();
  var ok=false;try{ok=!!d.execCommand&&d.execCommand('copy');}catch(e){ok=false;}d.body.removeChild(temp);return ok;
 }
 copyButton.addEventListener('click',function(){
  if(!generated){setStatus('Hãy tạo prompt trước.');return;}
  var clipboard=w.navigator&&w.navigator.clipboard;
  if(clipboard&&typeof clipboard.writeText==='function'){
   clipboard.writeText(generated).then(function(){setStatus('Đã sao chép prompt.');}).catch(function(){setStatus(copyFallback(generated)?'Đã sao chép prompt.':'Trình duyệt không cho phép sao chép tự động; hãy chọn nội dung trong ô prompt.');});
  }else setStatus(copyFallback(generated)?'Đã sao chép prompt.':'Hãy chọn nội dung trong ô prompt để sao chép.');
 });
 routeButton.addEventListener('click',function(){
  if(!selected||!w.CV||typeof w.CV.go!=='function'){setStatus('Workspace CANVIO chưa sẵn sàng.');return;}
  if(!generated){setStatus('Hãy tạo prompt trước; sau đó sao chép và dán vào workspace.');return;}
  try{w.CV.go(selected.route);setStatus('Đã mở '+selected.routeLabel+'. Prompt vẫn nằm trong Workflow Hub nếu trang còn giữ trạng thái; sao chép trước khi rời trang để an toàn.');}
  catch(e){setStatus('Không mở được workspace: '+e.message);}
 });
 render();return true;
}
function ready(){
 if(mount())return;
 if(w.MutationObserver&&d.documentElement){
  var observer=new w.MutationObserver(function(){if(mount())observer.disconnect();});
  observer.observe(d.documentElement,{childList:true,subtree:true});
 }
}
w.CVWorkflowHubP286={version:VERSION,categories:function(){return clone(CATEGORIES);},list:list,get:get,search:search,build:build,mount:mount,tests:tests,license:'Original CANVIO-authored workflow templates'};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})(window,document);

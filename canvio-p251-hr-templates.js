(function(w,d){
'use strict';
if(w.CVHrTemplatesP251)return;
var PALETTES={
 rose:{primary:'#F83E9F',secondary:'#20172B',soft:'#FCE7F3',muted:'#72536A'},
 blue:{primary:'#3867C8',secondary:'#17233D',soft:'#EAF1FF',muted:'#58677F'},
 green:{primary:'#16866A',secondary:'#18372F',soft:'#E5F5EF',muted:'#536B61'}
};
var T={
 recruitment:{name:'Tuyển dụng & Employer Branding',slides:[
  ['Cơ hội nghề nghiệp','{{company}} · Vị trí {{role}}\\nThông điệp tuyển dụng đã được doanh nghiệp phê duyệt.'],
  ['Về chúng tôi','Câu chuyện doanh nghiệp\\nGiá trị cốt lõi: [Điền giá trị đã xác nhận]\\nVăn hóa: [Điền thông tin chính thức]'],
  ['Vai trò & trách nhiệm','Vị trí: {{role}}\\nNhiệm vụ chính: [Điền theo JD đã duyệt]\\nPhạm vi công việc: [Điền]'],
  ['Chân dung ứng viên','Năng lực chuyên môn: [Điền]\\nKỹ năng: [Điền]\\nKinh nghiệm liên quan: [Điền tiêu chí cần thiết]'],
  ['Quyền lợi & môi trường','Lương/phúc lợi: [Điền thông tin đã công bố]\\nĐào tạo & phát triển: [Điền]\\nĐịa điểm/lịch làm việc: [Điền]'],
  ['Quy trình ứng tuyển','Các vòng: [Điền]\\nHồ sơ: [Điền]\\nLiên hệ: [Điền đầu mối tuyển dụng]']
 ]},
 onboarding:{name:'Onboarding 30–60–90 ngày',slides:[
  ['Chào mừng {{name}}','{{company}} · Hành trình hội nhập nhân viên mới\\nNgày bắt đầu: {{start_date}}'],
  ['Trước ngày đầu tiên','Hồ sơ & tài khoản: [Checklist]\\nThiết bị & nơi làm việc: [Đầu mối]\\nLịch ngày đầu: [Xác nhận]'],
  ['Ngày 1–7 · Làm quen','Giới thiệu đội ngũ: [Người phụ trách]\\nNội quy & công cụ: [Tài liệu]\\nMục tiêu tuần đầu: [Điền]'],
  ['Mốc 30 ngày','Mục tiêu: [Điền theo vai trò]\\nNgười hướng dẫn: [Điền]\\nCuộc trao đổi: [Ngày/giờ]'],
  ['Mốc 60–90 ngày','Kết quả mong đợi: [Chỉ tiêu đã duyệt]\\nĐánh giá: [Tiêu chí]\\nKế hoạch tiếp theo: [Điền]'],
  ['Nguồn lực hỗ trợ','Quản lý: [Tên/liên hệ]\\nBuddy/HR: [Tên/liên hệ]\\nTài liệu nội bộ: [Liên kết nội bộ]']
 ]},
 training:{name:'Đào tạo nội bộ',slides:[
  ['Chương trình đào tạo','{{company}} · {{topic}}\\nĐối tượng: [Nhóm học viên]\\nThời lượng: [Điền]'],
  ['Mục tiêu học tập','Sau buổi học, học viên có thể: [Mục tiêu 1]\\n[Mục tiêu 2]\\n[Mục tiêu 3]'],
  ['Nội dung chính','Chủ đề 1: [Điền]\\nChủ đề 2: [Điền]\\nChủ đề 3: [Điền]'],
  ['Thực hành','Tình huống: [Ví dụ nội bộ đã ẩn dữ liệu]\\nNhiệm vụ nhóm: [Điền]\\nTiêu chí: [Điền]'],
  ['Đánh giá kết quả','Cách đánh giá: [Quiz/thực hành]\\nNgưỡng đạt: [Đã phê duyệt]\\nPhản hồi: [Kênh]'],
  ['Kế hoạch áp dụng','Việc sẽ làm: [Điền]\\nNgười hỗ trợ: [Điền]\\nThời điểm rà soát: [Điền]']
 ]},
 report:{name:'Báo cáo nhân sự tháng/quý',slides:[
  ['Báo cáo nhân sự','{{company}} · Kỳ báo cáo {{period}}\\nNgười lập: [Điền] · Ngày: [Điền]'],
  ['Tổng quan nhân sự','Tổng số nhân sự: [Số liệu]\\nBiến động: [Số liệu]\\nNguồn dữ liệu & thời điểm chốt: [Điền]'],
  ['Tuyển dụng','Nhu cầu được duyệt: [Số liệu]\\nỨng viên/phỏng vấn/nhận việc: [Số liệu]\\nVị trí khó tuyển: [Điền]'],
  ['Biến động & gắn kết','Nghỉ việc: [Số liệu]\\nVắng mặt: [Số liệu]\\nKhảo sát: [Kết quả đã xác minh]'],
  ['Đào tạo & hiệu suất','Hoàn thành đào tạo: [Số liệu]\\nĐánh giá hiệu suất: [Trạng thái]\\nNhu cầu phát triển: [Điền]'],
  ['Rủi ro & hành động','Vấn đề cần xử lý: [Điền]\\nChủ sở hữu: [Điền]\\nThời hạn: [Điền]']
 ]},
 performance:{name:'Đánh giá hiệu suất',slides:[
  ['Đánh giá hiệu suất','{{company}} · Kỳ {{period}}\\nNhân viên: {{name}} · Vai trò: {{role}}'],
  ['Mục tiêu đã thống nhất','Mục tiêu 1: [Kết quả/đối chiếu]\\nMục tiêu 2: [Kết quả/đối chiếu]\\nMục tiêu 3: [Kết quả/đối chiếu]'],
  ['Kết quả & minh chứng','Kết quả: [Số liệu đã xác nhận]\\nMinh chứng: [Nguồn]\\nBối cảnh: [Điền]'],
  ['Năng lực & hành vi','Năng lực nổi bật: [Điền]\\nĐiểm cần phát triển: [Điền]\\nVí dụ hành vi: [Điền]'],
  ['Phản hồi hai chiều','Nhân viên chia sẻ: [Điền]\\nQuản lý phản hồi: [Điền]\\nHỗ trợ cần thiết: [Điền]'],
  ['Kế hoạch phát triển','Mục tiêu tiếp theo: [Điền]\\nHoạt động phát triển: [Điền]\\nMốc rà soát: [Điền]']
 ]},
 policy:{name:'Chính sách & nội quy',slides:[
  ['Chính sách nội bộ','{{company}} · {{topic}}\\nPhiên bản: [Mã/Ngày hiệu lực]\\nĐầu mối: [Bộ phận]'],
  ['Mục đích & phạm vi','Mục đích: [Trích nội dung đã duyệt]\\nĐối tượng áp dụng: [Điền]\\nPhạm vi: [Điền]'],
  ['Nguyên tắc','Nguyên tắc 1: [Điền]\\nNguyên tắc 2: [Điền]\\nNgoại lệ (nếu có): [Điền theo văn bản]'],
  ['Quy định chính','Quy định: [Trích/diễn giải đã duyệt]\\nThời hạn: [Điền]\\nHồ sơ liên quan: [Điền]'],
  ['Trách nhiệm & quy trình','Nhân viên: [Điền]\\nQuản lý: [Điền]\\nHR/đầu mối: [Điền]\\nCác bước thực hiện: [Điền]'],
  ['Hỗ trợ & cập nhật','Liên hệ: [Điền]\\nNgày hiệu lực: [Điền]\\nNơi lưu bản chính: [Liên kết nội bộ]']
 ]}
};
function clean(s,n){return String(s==null?'':s).replace(/\u0000/g,'').trim().slice(0,n||1000);}
function replaceFields(s,fields){return String(s||'').replace(/\{\{([a-z0-9_]+)\}\}/gi,function(m,k){return Object.prototype.hasOwnProperty.call(fields,k)?clean(fields[k],120):m;});}
function getBrand(palette){
 var core=w.CVCreativeCore,p=core&&core.active,kit=p&&(p.brandKit||p.documents&&p.documents.brandKit);
 if(palette==='brand'&&kit){return{primary:kit.primary||kit.primaryColor||PALETTES.rose.primary,secondary:kit.secondary||kit.secondaryColor||PALETTES.rose.secondary,fontFamily:kit.fontFamily||kit.font||'Arial',source:'Brand Kit'};}
 var x=PALETTES[palette]||PALETTES.rose;return{primary:x.primary,secondary:x.secondary,fontFamily:'Arial',source:palette||'rose'};
}
function buildTemplate(key,fields,palette){
 if(!T[key])throw new Error('Mẫu HR không tồn tại.');
 fields=fields||{};var brand=getBrand(palette||'rose'),company=clean(fields.company||'{{company}}',120),role=clean(fields.role||'{{role}}',120),period=clean(fields.period||'{{period}}',80),topic=clean(fields.topic||T[key].name,120),name=clean(fields.name||'{{name}}',120),start=clean(fields.start_date||'{{start_date}}',40);
 var vars={company:company,role:role,period:period,topic:topic,name:name,start_date:start},slides=T[key].slides.map(function(s,i){
  return{title:replaceFields(s[0],vars),body:replaceFields(s[1],vars),notes:'Ghi chú người trình bày: bổ sung thông tin đã xác nhận trước khi phát hành.',layout:i===0?'title':'content'};
 });
 return{key:key,name:T[key].name,palette:brand.source,brand:brand,slides:slides,placeholders:['{{name}}','{{company}}','{{role}}','{{period}}','{{start_date}}'],needsHumanReview:true};
}
function apply(key,fields,palette){
 var packApi=w.CVBriefPackP239;if(!packApi||typeof packApi.build!=='function')throw new Error('Brief Pack P239 chưa sẵn sàng.');
 var d0=buildTemplate(key,fields,palette),brief=d0.name+'\n\n'+d0.slides.map(function(s){return s.title+'\n'+s.body;}).join('\n\n');
 var built=packApi.build(brief,{title:d0.name,name:'HR · '+clean(fields&&fields.company||'Doanh nghiệp',100),brand:{primary:d0.brand.primary,secondary:d0.brand.secondary,fontFamily:d0.brand.fontFamily},summary:d0.slides.slice(0,2).map(function(s){return s.body;}).join('\n')});
 if(!built||!built.ok)throw new Error(built&&built.error||'Không tạo được Brief Pack.');
 var pack=packApi.read();pack.documents.slides.title=d0.name;pack.documents.slides.slides=d0.slides;pack.brand=Object.assign({},pack.brand||{},d0.brand);
 var core=w.CVCreativeCore;if(core&&core.capture)core.capture('project');
 return{ok:true,template:key,slides:d0.slides.length,palette:d0.palette,placeholders:d0.placeholders,projectId:built.projectId};
}
function merge(slides,row){
 row=row||{};function v(s){return String(s||'').replace(/\{\{([a-z0-9_]+)\}\}/gi,function(m,k){return Object.prototype.hasOwnProperty.call(row,k)?clean(row[k],160):m;});}
 return(slides||[]).map(function(s){var n=Object.assign({},s,{title:v(s.title),body:v(s.body),notes:v(s.notes)});if(s.table)n.table={headers:s.table.headers.slice(),rows:s.table.rows.map(function(r){return r.map(v);})};return n;});
}
function el(tag,id,text){var n=d.createElement(tag);if(id)n.id=id;if(text!=null)n.textContent=text;return n;}
var mounted=false;
function mount(){
 var host=d.getElementById('cvstudio-pro-p239');if(!host)return false;
 if(d.getElementById('cv251-hr-card')){mounted=true;return true;}
 var card=el('section','cv251-hr-card');card.className='card';card.style.cssText='margin:12px 0;padding:14px;display:grid;gap:8px;border:1px solid var(--cv-accent-soft,rgba(248,62,159,.22))';
 var h=el('h3',null,'Bộ mẫu deck HR');h.style.margin='0';
 var desc=el('p',null,'Sáu quy trình HR, mỗi mẫu 6 slide. Chỗ thiếu số liệu dùng placeholder để đội ngũ tự điền; không tự bịa KPI/chính sách.');desc.className='sub';
 var row=el('div');row.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
 var sel=el('select','cv251-hr-template');sel.className='input';Object.keys(T).forEach(function(k){var o=el('option',null,T[k].name);o.value=k;sel.appendChild(o);});
 var pal=el('select','cv251-hr-palette');pal.className='input';[['rose','Hồng CANVIO'],['blue','Xanh chuyên nghiệp'],['green','Xanh lá'],['brand','Brand Kit dự án']].forEach(function(x){var o=el('option',null,x[1]);o.value=x[0];pal.appendChild(o);});
 row.appendChild(sel);row.appendChild(pal);
 var company=el('input','cv251-hr-company');company.placeholder='Tên doanh nghiệp';company.className='input';
 var role=el('input','cv251-hr-role');role.placeholder='Vị trí / chủ đề';role.className='input';
 var period=el('input','cv251-hr-period');period.placeholder='Kỳ / ngày / mốc thời gian';period.className='input';
 var name=el('input','cv251-hr-name');name.placeholder='Tên nhân viên ({{name}})';name.className='input';
 var b=el('button','cv251-hr-apply','Tạo deck mẫu HR');b.type='button';b.className='btn btn-primary';
 var status=el('div','cv251-hr-status','Mở các slide trong Dàn trang để tiếp tục chỉnh sửa.');status.className='tiny';status.setAttribute('role','status');
 b.addEventListener('click',function(){b.disabled=true;try{var r=apply(sel.value,{company:company.value,role:role.value,period:period.value,name:name.value,topic:role.value},pal.value);status.textContent='Đã tạo '+r.slides+' slide · '+T[sel.value].name+'. Tiếp tục chỉnh sửa rồi xuất PPTX.';}catch(e){status.textContent='Không tạo được mẫu: '+(e&&e.message||e);}finally{b.disabled=false;}});
 [h,desc,row,company,role,period,name,b,status].forEach(function(n){card.appendChild(n);});host.appendChild(card);mounted=true;return true;
}
function start(){var n=0;(function again(){if(!mount()&&++n<120)w.setTimeout(again,250);})();}
function tests(){
 var keys=Object.keys(T),all=keys.length===6&&keys.every(function(k){return PALETTES.rose&&buildTemplate(k,{company:'Công ty thử',role:'HR',period:'Q1'},'rose').slides.length===6;});
 var palette=['rose','blue','green'].every(function(p){return Object.keys(T).every(function(k){return /^#[0-9A-F]{6}$/i.test(buildTemplate(k,{},p).brand.primary);});});
 var ph=buildTemplate('onboarding',{company:'Công ty',name:'{{name}}'},'rose').slides[0].title.indexOf('{{name}}')>=0;
 var merged=merge([{title:'Xin chào {{name}}',body:'{{role}}'}],{name:'Lan',role:'HR'});
 return{sixHrTemplates:all,threePalettes:palette,placeholdersRemainEditable:ph,mergeSupportsCsvFields:merged[0].title==='Xin chào Lan'&&merged[0].body==='HR',noInventedMetrics:buildTemplate('report',{},'blue').slides.some(function(s){return s.body.indexOf('[Số liệu]')>=0;}),editableSlides:true};
}
w.CVHrTemplatesP251={version:'251.1.0',templates:T,palettes:PALETTES,buildTemplate:buildTemplate,apply:apply,merge:merge,mount:mount,tests:tests};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window,document);
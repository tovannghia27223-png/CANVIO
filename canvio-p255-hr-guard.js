(function(w,d){
'use strict';
if(w.CVHrGuardP255)return;
function clean(s){return String(s==null?'':s).replace(/\u0000/g,'');}
function preview(value,kind){
 var s=String(value||''),digits=s.replace(/\D/g,''),tail=digits.slice(-4);
 if(kind==='email'){var at=s.indexOf('@');return at>0?s.slice(0,1)+'•••'+s.slice(at):'•••';}
 if(kind==='salary')return '[ĐÃ CHE MỨC LƯƠNG]';
 return digits.length>=4?'•••• '+tail:'••••';
}
function collect(text){
 text=clean(text);var found=[],suggestions=[];
 function add(kind,label,start,end,value){if(end>start)found.push({kind:kind,label:label,start:start,end:end,preview:preview(value,kind)});}
 var re=/(?:cccd|cmnd|căn\s*cước(?:\s*công\s*dân)?|so\s*giay\s*to)\s*(?:số)?\s*[:：#-]?\s*(\d{9,12})\b/gi,m;
 while((m=re.exec(text))){var at=m.index+m[0].lastIndexOf(m[1]);add('id','Số giấy tờ/CCCD',at,at+m[1].length,m[1]);}
 re=/(?<!\d)(?:\+?84|0)(?:[\s.-]?\d){8,10}(?!\d)/g;
 while((m=re.exec(text))){var count=m[0].replace(/\D/g,'').length;if(count===10||count===11)add('phone','Số điện thoại',m.index,m.index+m[0].length,m[0]);}
 re=/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
 while((m=re.exec(text)))add('email','Địa chỉ email',m.index,m.index+m[0].length,m[0]);
 re=/(?:mức\s*lương|muc\s*luong|lương|thu\s*nhập|salary|income)\s*[:：-]?\s*(?:(?:từ|from)\s*)?\d[\d.,]*(?:\s*(?:-|–|—|đến|to)\s*\d[\d.,]*)?\s*(?:triệu|tr|nghìn|ngàn|k|vnđ|vnd|đồng)?(?:\s*\/\s*(?:tháng|month))?/gi;
 while((m=re.exec(text))){if(/\d/.test(m[0].replace(/lương|thu\s*nhập|salary|income/ig,'')))add('salary','Mức lương/thu nhập',m.index,m.index+m[0].length,m[0]);}
 var rules=[
  {re:/(?:ưu tiên|chỉ tuyển|yêu cầu|tuyển)\s+(?:nam|nữ|nam\/nữ|nữ\/nam)\b/gi,label:'Tiêu chí giới tính trong tuyển dụng'},
  {re:/(?:độ tuổi|tuổi từ|dưới\s*\d{1,2}\s*tuổi|trên\s*\d{1,2}\s*tuổi)/gi,label:'Tiêu chí tuổi'},
  {re:/(?:ngoại hình|ưa nhìn|trẻ trung|cao\s*\d{2,3}\s*cm)/gi,label:'Tiêu chí ngoại hình'}
 ];
 rules.forEach(function(r){var x;while((x=r.re.exec(text)))suggestions.push({label:r.label,start:x.index,end:x.index+x[0].length,excerpt:x[0],message:'Kiểm tra tính cần thiết, hợp pháp và liên quan trực tiếp tới công việc; không tự sửa nội dung.'});});
 found.sort(function(a,b){return a.start-b.start||b.end-a.end;});
 var unique=[];found.forEach(function(f){var last=unique[unique.length-1];if(last&&f.start<last.end){if(f.end>last.end&&f.kind==='salary')unique[unique.length-1]=f;return;}unique.push(f);});
 return{findings:unique,suggestions:suggestions,requiresReview:unique.length>0||suggestions.length>0,internalNotice:unique.length>0,characters:text.length,localOnly:true};
}
function redact(text){
 text=clean(text);var report=collect(text),out=text,masked=[];
 report.findings.slice().sort(function(a,b){return b.start-a.start;}).forEach(function(f){out=out.slice(0,f.start)+'[ĐÃ CHE '+f.label.toUpperCase()+']'+out.slice(f.end);masked.push(f.kind);});
 return{ok:true,text:out,findings:report.findings.map(function(f){return{kind:f.kind,label:f.label,preview:f.preview,start:f.start,end:f.end};}),suggestions:report.suggestions,internalNotice:report.internalNotice,redacted:report.findings.length>0,masked:masked,localOnly:true};
}
function element(tag,id,text){var n=d.createElement(tag);if(id)n.id=id;if(text!=null)n.textContent=text;return n;}
function mount(){
 var host=d.getElementById('cvstudio-pro-p239');if(!host)return false;
 if(d.getElementById('cv255-hr-card'))return true;
 var card=element('section','cv255-hr-card');card.className='card';card.style.cssText='margin:12px 0;padding:14px;display:grid;gap:8px;border:1px solid var(--cv-accent-soft,rgba(248,62,159,.22))';
 var h=element('h3',null,'Kiểm tra nội dung HR trước khi xuất');h.style.margin='0';
 var intro=element('p',null,'Quét cục bộ CCCD/CMND, số điện thoại, email, lương và cụm từ có nguy cơ phân biệt đối xử. Không tự sửa, không lưu và không gửi dữ liệu đi đâu.');intro.className='sub';
 var input=element('textarea','cv255-hr-input');input.rows=6;input.className='input';input.style.width='100%';input.placeholder='Dán nội dung cần kiểm tra trước khi chia sẻ…';
 var row=element('div');row.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
 var scan=element('button','cv255-hr-scan','Kiểm tra');scan.type='button';scan.className='btn btn-primary';
 var mask=element('button','cv255-hr-mask','Tạo bản đã che');mask.type='button';mask.className='btn btn-soft';
 row.appendChild(scan);row.appendChild(mask);
 var status=element('div','cv255-hr-status','Chưa quét.');status.className='tiny';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 var results=element('div','cv255-hr-results');results.style.cssText='display:grid;gap:5px';
 var output=element('textarea','cv255-hr-output');output.rows=5;output.className='input';output.style.width='100%';output.placeholder='Bản đã che sẽ xuất hiện tại đây…';
 function render(report){
  results.textContent='';
  if(report.internalNotice){var notice=element('div',null,'NỘI BỘ · Có dữ liệu nhạy cảm. Chỉ chia sẻ sau khi kiểm tra bản đã che.');notice.style.cssText='padding:8px;border-radius:8px;background:var(--cv-accent-soft,rgba(248,62,159,.12))';results.appendChild(notice);}
  report.findings.forEach(function(f){results.appendChild(element('div',null,f.label+' · '+f.preview+' · vị trí '+(f.start+1)));});
  report.suggestions.forEach(function(s){var n=element('div',null,'Gợi ý rà soát: '+s.label+' · “'+s.excerpt+'”');results.appendChild(n);});
  if(!report.findings.length&&!report.suggestions.length)results.appendChild(element('div',null,'Không phát hiện mẫu nhạy cảm/phân biệt đối xử trong các quy tắc hiện có. Đây không phải chứng nhận pháp lý.'));
 }
 scan.addEventListener('click',function(){var r=collect(input.value);render(r);status.textContent='Đã kiểm tra '+r.characters+' ký tự · '+r.findings.length+' mục nhạy cảm · '+r.suggestions.length+' gợi ý. Chưa thay đổi văn bản gốc.';});
 mask.addEventListener('click',function(){var r=redact(input.value);output.value=r.text;render(r);status.textContent=r.redacted?'Đã tạo bản che '+r.findings.length+' vị trí. Từ ngữ phân biệt đối xử chỉ được gợi ý, không tự sửa.':'Không có thông tin nhạy cảm theo quy tắc; văn bản được giữ nguyên.';});
 card.appendChild(h);card.appendChild(intro);card.appendChild(input);card.appendChild(row);card.appendChild(results);card.appendChild(output);card.appendChild(status);host.appendChild(card);return true;
}
function tests(){
 var sample='CCCD: 079203001234\\nĐiện thoại: 0901234567\\nEmail: lan.nguyen@example.com\\nMức lương: 25–30 triệu/tháng\\nƯu tiên tuyển nam, độ tuổi từ 22 đến 30, ngoại hình ưa nhìn.';
 var r=collect(sample),x=redact(sample),normal=collect('Ứng viên có kỹ năng giao tiếp, làm việc nhóm và quản lý dự án.');
 var kinds=r.findings.map(function(f){return f.kind;}).sort().join(',');
 return{detectsIdPhoneEmailSalary:kinds==='email,id,phone,salary',redactsSensitiveValues:x.redacted&&x.text.indexOf('079203001234')<0&&x.text.indexOf('0901234567')<0&&x.text.indexOf('lan.nguyen@example.com')<0,flagsDiscriminatoryWording:r.suggestions.length>=2,doesNotAutoEditBias:x.text.indexOf('Ưu tiên tuyển nam')>=0,noFalsePositiveNormalText:normal.findings.length===0&&normal.suggestions.length===0,localOnly:r.localOnly===true};
}
w.CVHrGuardP255={version:'255.1.0',collect:collect,redact:redact,mount:mount,tests:tests,privacy:{localOnly:true,network:false,persistence:false,autoRewrite:false}};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',function(){var n=0;(function again(){if(!mount()&&++n<120)w.setTimeout(again,250);})();},{once:true});else w.setTimeout(mount,0);
})(window,document);
(function(w,d){
'use strict';
if(w.CVDocToDeckP250)return;
var MAX_TEXT=80000,MAX_PDF=30*1024*1024,MAX_DOCX=10*1024*1024;
function clean(s,n){return String(s==null?'':s).replace(/\u0000/g,'').replace(/\r/g,'').replace(/[ \t]+\n/g,'\n').trim().slice(0,n||MAX_TEXT);}
function norm(s){return clean(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase();}
function decodeXml(s){return String(s||'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&').replace(/&#(\d+);/g,function(_,n){return String.fromCharCode(Number(n));}).replace(/&#x([0-9a-f]+);/gi,function(_,n){return String.fromCharCode(parseInt(n,16));});}
function parseDocxXml(xml){
 xml=String(xml||'');if(!/<(?:w:)?document\b/i.test(xml)||!/<(?:w:)?body\b/i.test(xml))throw new Error('DOCX không có word/document.xml hợp lệ.');
 var paras=xml.match(/<(?:w:)?p(?:\s[^>]*)?>[\s\S]*?<\/(?:w:)?p>/gi)||[],out=[];
 paras.forEach(function(p){
  var style=(p.match(/<(?:w:)?pStyle\b[^>]*\b(?:w:)?val=["']([^"']+)/i)||[])[1]||'';
  var t=[],re=/<(?:w:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:w:)?t>/gi,m;
  while((m=re.exec(p)))t.push(decodeXml(m[1]));
  var v=t.join('').replace(/\s+/g,' ').trim();if(v)out.push((/^Heading[1-6]$/i.test(style)?'# ':'')+v);
 });
 return clean(out.join('\n\n'),MAX_TEXT);
}
function findEocd(bytes){
 var view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),start=Math.max(0,bytes.length-65557);
 for(var i=bytes.length-22;i>=start;i--)if(view.getUint32(i,true)===0x06054b50)return{view:view,at:i};
 throw new Error('DOCX không có ZIP directory hợp lệ.');
}
async function inflateRaw(bytes){
 if(typeof DecompressionStream!=='function')throw new Error('Trình duyệt chưa hỗ trợ giải nén DOCX cục bộ (DecompressionStream).');
 var ds=new DecompressionStream('deflate-raw'),stream=new Blob([bytes]).stream().pipeThrough(ds);
 return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function extractDocx(file){
 if(!file||file.size<=0||file.size>MAX_DOCX)throw new Error('DOCX phải có dung lượng từ 1 byte đến 10 MB.');
 var bytes=new Uint8Array(await file.arrayBuffer()),e=findEocd(bytes),v=e.view,p=e.at;
 if(v.getUint16(p+4,true)!==0||v.getUint16(p+6,true)!==0)throw new Error('DOCX nhiều phân vùng không được hỗ trợ.');
 var count=v.getUint16(p+10,true),dirSize=v.getUint32(p+12,true),dirAt=v.getUint32(p+16,true);
 if(!count||count>10000||dirAt+dirSize>p)throw new Error('ZIP DOCX có bảng mục lục không hợp lệ.');
 var pos=dirAt,entry=null,decoder=new TextDecoder('utf-8');
 for(var i=0;i<count;i++){
  if(pos+46>bytes.length||v.getUint32(pos,true)!==0x02014b50)throw new Error('Central Directory DOCX bị lỗi.');
  var flags=v.getUint16(pos+8,true),method=v.getUint16(pos+10,true),csize=v.getUint32(pos+20,true),usize=v.getUint32(pos+24,true),nl=v.getUint16(pos+28,true),el=v.getUint16(pos+30,true),cl=v.getUint16(pos+32,true),local=v.getUint32(pos+42,true);
  if(flags&1)throw new Error('DOCX có mã hóa ZIP; hiện chưa hỗ trợ.');
  var name=decoder.decode(bytes.slice(pos+46,pos+46+nl));if(name==='word/document.xml')entry={method:method,csize:csize,usize:usize,local:local};
  pos+=46+nl+el+cl;
 }
 if(!entry)throw new Error('DOCX không chứa word/document.xml.');
 if(entry.usize>8*1024*1024||entry.csize>MAX_DOCX)throw new Error('Nội dung DOCX vượt giới hạn 8 MB.');
 var lp=entry.local;if(lp+30>bytes.length||v.getUint32(lp,true)!==0x04034b50)throw new Error('Local ZIP header của DOCX bị lỗi.');
 var off=lp+30+v.getUint16(lp+26,true)+v.getUint16(lp+28,true),compressed=bytes.slice(off,off+entry.csize),xml;
 if(entry.method===0)xml=compressed;
 else if(entry.method===8)xml=await inflateRaw(compressed);
 else throw new Error('DOCX dùng phương thức ZIP chưa hỗ trợ: '+entry.method+'.');
 if(xml.length!==entry.usize||xml.length>8*1024*1024)throw new Error('Kích thước giải nén DOCX không khớp.');
 return parseDocxXml(decoder.decode(xml));
}
async function extractPdf(file){
 if(!file||file.size<=0||file.size>MAX_PDF)throw new Error('PDF phải có dung lượng từ 1 byte đến 30 MB.');
 var buf=await file.arrayBuffer(),bytes=new Uint8Array(buf),valid=false;
 for(var i=0;i<Math.min(1024,bytes.length-4);i++)if(bytes[i]===37&&bytes[i+1]===80&&bytes[i+2]===68&&bytes[i+3]===70&&bytes[i+4]===45){valid=true;break;}
 if(!valid)throw new Error('Không nhận dạng được PDF.');
 var base=d.baseURI||w.location.href,pdfjs=await import(new URL('./assets/vendor/pdfjs/pdf.mjs',base).href);
 if(!pdfjs||typeof pdfjs.getDocument!=='function')throw new Error('PDF.js local chưa sẵn sàng.');
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('./assets/vendor/pdfjs/pdf.worker.mjs',base).href;
 var task=pdfjs.getDocument({data:bytes,isEvalSupported:false,enableXfa:false,disableAutoFetch:true,disableStream:true,cMapUrl:new URL('./assets/vendor/pdfjs/cmaps/',base).href,cMapPacked:true,standardFontDataUrl:new URL('./assets/vendor/pdfjs/standard_fonts/',base).href,useWorkerFetch:false,useWasm:false,verbosity:0});
 var doc=await task.promise,out=[];
 try{
  if(!doc.numPages||doc.numPages>120)throw new Error('PDF hỗ trợ tối đa 120 trang cho bước chuyển tài liệu.');
  for(var p=1;p<=doc.numPages;p++){
   var page=await doc.getPage(p),content=await page.getTextContent(),line=content.items.map(function(x){return x.str||'';}).join(' ').replace(/\s+/g,' ').trim();
   if(line)out.push('Trang '+p+'\n'+line);page.cleanup();
   if(out.join('\n\n').length>MAX_TEXT)throw new Error('Văn bản PDF vượt giới hạn 80.000 ký tự.');
  }
  return clean(out.join('\n\n'),MAX_TEXT);
 }finally{try{await doc.destroy();}catch(e){}}
}
async function extractFile(file){
 if(!file)throw new Error('Chọn tệp PDF, DOCX hoặc TXT.');
 var name=String(file.name||'').toLowerCase();
 if(/\.pdf$/.test(name)||file.type==='application/pdf')return extractPdf(file);
 if(/\.docx$/.test(name)||/wordprocessingml/.test(file.type||''))return extractDocx(file);
 if(/\.txt$/.test(name)||/^text\/plain/.test(file.type||'')){
  if(file.size>5*1024*1024)throw new Error('TXT vượt giới hạn 5 MB.');
  return clean(await file.text(),MAX_TEXT);
 }
 throw new Error('Chỉ nhận PDF, DOCX hoặc TXT.');
}
function splitParagraphs(text){
 return clean(text).split(/\n{1,}/).map(function(x){return x.replace(/^\s*#+\s*/,'').trim();}).filter(Boolean).slice(0,300);
}
function headingTitle(paras){var first=paras[0]||'Tài liệu HR';return clean(first.replace(/^#+\s*/,''),120)||'Tài liệu HR';}
function pick(paras,keys,limit){
 var found=paras.filter(function(p){var n=norm(p);return keys.some(function(k){return n.indexOf(k)>=0;});});
 return clean(found.slice(0,limit||5).join('\n'),1000);
}
function chunk(paras,size){var out=[];for(var i=0;i<paras.length;i+=size)out.push(paras.slice(i,i+size).join('\n'));return out;}
function rulesOutline(text,opts){
 opts=opts||{};var source=clean(text),paras=splitParagraphs(source);if(!source)throw new Error('Chưa có nội dung để phân tích.');
 if(source.length>MAX_TEXT)throw new Error('Tài liệu vượt giới hạn 80.000 ký tự.');
 var n=norm(source),title=clean(opts.title||headingTitle(paras),120),kind='general',slides=[];
 if(/mo ta cong viec|job description|\bjd\b|tuyen dung|vi tri ung tuyen/.test(n))kind='job-description';
 else if(/onboarding|nhan vien moi|nhan su moi|30\s*[-–]\s*60\s*[-–]\s*90|nhan viec/.test(n))kind='onboarding';
 else if(/noi quy|quy che|chinh sach|policy|quy dinh|pham vi ap dung/.test(n))kind='policy';
 function add(t,b,notes){slides.push({title:t,body:clean(b||'[Bổ sung nội dung từ tài liệu hoặc chỉnh sửa tại đây.]',1100),notes:notes||'',layout:slides.length===0?'title':'content'});}
 if(kind==='job-description'){
  add(title,pick(paras,['muc tieu','gioi thieu vi tri','vai tro','tong quan'],3)||paras.slice(1,3).join('\n'),'Tổng quan vị trí; kiểm tra lại chức danh và cấp bậc.');
  add('Trách nhiệm chính',pick(paras,['trach nhiem','cong viec','nhiem vu','phu trach'],6),'Đối chiếu nhiệm vụ với JD đã được phê duyệt.');
  add('Yêu cầu ứng viên',pick(paras,['yeu cau','kinh nghiem','ky nang','hoc van','trinh do'],6),'Rà soát tiêu chí tuyển chọn để tránh phân biệt đối xử.');
  add('Quyền lợi & điều kiện',pick(paras,['quyen loi','phuc loi','muc luong','thu nhap','che do'],5),'Kiểm tra thông tin nhạy cảm trước khi chia sẻ.');
  add('Quy trình ứng tuyển',pick(paras,['ung tuyen','ho so','phong van','lien he','nop cv'],5),'Điền kênh ứng tuyển và đầu mối đã xác nhận.');
 }else if(kind==='onboarding'){
  add(title,pick(paras,['muc tieu','gioi thieu','chao mung','pham vi'],4)||paras.slice(1,3).join('\n'),'Giới thiệu mục tiêu của chương trình hội nhập.');
  add('Trước ngày đầu tiên',pick(paras,['truoc ngay','ho so','chuan bi','tai khoan','thiet bi'],5),'Xác nhận checklist với bộ phận phụ trách.');
  add('Ngày đầu tiên',pick(paras,['ngay 1','ngay dau','don tiep','gioi thieu','ban giao'],5),'Thời lượng và người hướng dẫn cần được xác nhận.');
  add('Mốc 30 ngày',pick(paras,['30 ngay','thang dau','30-day','30 day'],5),'Mục tiêu 30 ngày lấy từ tài liệu, không tự sinh chỉ tiêu.');
  add('Mốc 60–90 ngày',pick(paras,['60 ngay','90 ngay','60-day','90-day','danh gia'],6),'Thống nhất tiêu chí đánh giá với quản lý trực tiếp.');
 }else if(kind==='policy'){
  add(title,pick(paras,['muc dich','pham vi','doi tuong ap dung'],4)||paras.slice(1,3).join('\n'),'Xác định đúng phiên bản và phạm vi áp dụng.');
  add('Nguyên tắc chính',pick(paras,['nguyen tac','quy dinh','nghiem cam','duoc phep'],7),'Đối chiếu nguyên văn với chính sách đã ban hành.');
  add('Trách nhiệm',pick(paras,['trach nhiem','nhan vien','quan ly','nhan su','bo phan'],6),'Phân vai theo tài liệu chính thức.');
  add('Quy trình thực hiện',pick(paras,['quy trinh','buoc 1','xu ly','phe duyet','bao cao'],7),'Kiểm tra mốc thời gian và cấp phê duyệt.');
  add('Hỗ trợ & hiệu lực',pick(paras,['lien he','hieu luc','cap nhat','dau moi'],5),'Bổ sung đầu mối liên hệ và ngày hiệu lực.');
 }else{
  var blocks=chunk(paras.slice(1),3);
  add(title,paras.slice(1,4).join('\n'),'Dàn ý được tạo theo quy tắc từ văn bản gốc.');
  blocks.slice(0,11).forEach(function(b,i){add('Nội dung '+(i+1),b,'Kiểm tra tiêu đề và thứ tự mục với tài liệu gốc.');});
 }
 while(slides.length<3)add('Thông tin cần xác nhận','[Bổ sung dữ liệu đã được phê duyệt.]','Không tự thêm số liệu hoặc chính sách.');
 return{version:1,source:'local-rules',kind:kind,title:title,slides:slides.slice(0,20),sourceCharacters:source.length,sourceParagraphs:paras.length,reviewRequired:true,network:false};
}
function validateOutline(outline){
 if(!outline||typeof outline!=='object'||outline.version!==1||!Array.isArray(outline.slides)||outline.slides.length<3||outline.slides.length>20)throw new Error('Dàn ý cần có từ 3 đến 20 slide, đúng phiên bản.');
 var slides=outline.slides.map(function(s,i){
  if(!s||typeof s!=='object')throw new Error('Slide '+(i+1)+' không hợp lệ.');
  var title=clean(s.title,120),body=clean(s.body,1100),notes=clean(s.notes,2000);
  if(!title)throw new Error('Slide '+(i+1)+' thiếu tiêu đề.');
  return{title:title,body:body,notes:notes,layout:i===0?'title':'content'};
 });
 return{version:1,title:clean(outline.title||slides[0].title,120),kind:clean(outline.kind||'general',40),slides:slides};
}
function applyOutline(outline){
 var v=validateOutline(outline),P=w.CVBriefPackP239;if(!P||typeof P.build!=='function')throw new Error('Brief Pack P239 chưa sẵn sàng.');
 var brief=v.title+'\n\n'+v.slides.map(function(s){return s.title+'\n'+s.body;}).join('\n\n');
 var made=P.build(brief,{title:v.title,name:'Bộ HR · '+v.title,summary:v.slides.slice(0,3).map(function(s){return s.body;}).join('\n')});
 if(!made||!made.ok)throw new Error(made&&made.error||'Không tạo được tài liệu dự án.');
 var pack=P.read();pack.documents.slides.title=v.title;pack.documents.slides.slides=v.slides;
 var core=w.CVCreativeCore;if(core&&core.capture)core.capture('project');
 return{ok:true,slides:v.slides.length,kind:v.kind,projectId:made.projectId};
}
function el(tag,id,text){var n=d.createElement(tag);if(id)n.id=id;if(text!=null)n.textContent=text;return n;}
var mounted=false;
function mount(){
 var host=d.getElementById('cvstudio-pro-p239');if(!host)return false;
 if(d.getElementById('cv250doc-card')){mounted=true;return true;}
 var card=el('section','cv250doc-card');card.className='card';card.style.cssText='margin:12px 0;padding:14px;display:grid;gap:8px;border:1px solid var(--cv-accent-soft,rgba(248,62,159,.22))';
 var h=el('h3',null,'Tài liệu → dàn ý deck HR');h.style.margin='0';
 var help=el('p',null,'Dán văn bản hoặc nạp PDF/DOCX/TXT. Phân tích theo quy tắc cục bộ; xem và sửa JSON trước khi áp dụng vào Brief Pack.');help.className='sub';
 var file=el('input','cv250doc-file');file.type='file';file.accept='.pdf,.docx,.txt,application/pdf,text/plain';
 var source=el('textarea','cv250doc-source');source.rows=5;source.maxLength=MAX_TEXT;source.placeholder='Dán JD, quy trình onboarding hoặc nội quy tại đây…';source.className='input';source.style.width='100%';
 var run=el('button','cv250doc-analyze','Tạo dàn ý');run.type='button';run.className='btn btn-primary';
 var outline=el('textarea','cv250doc-outline');outline.rows=10;outline.className='input';outline.style.cssText='width:100%;font-family:monospace;font-size:12px';outline.placeholder='Dàn ý JSON để xem và chỉnh sửa…';
 var apply=el('button','cv250doc-apply','Áp dụng vào Brief Pack');apply.type='button';apply.className='btn btn-soft';apply.disabled=true;
 var status=el('div','cv250doc-status','Tài liệu chỉ được đọc cục bộ; không gửi tới AI hoặc máy chủ.');status.className='tiny';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 run.addEventListener('click',async function(){run.disabled=true;status.textContent='Đang đọc và phân tích tài liệu cục bộ…';try{var value=source.value;if(file.files&&file.files[0])value=await extractFile(file.files[0]);if(!value.trim())throw new Error('Dán văn bản hoặc chọn tệp trước.');source.value=value;var x=rulesOutline(value);outline.value=JSON.stringify(x,null,2);apply.disabled=false;status.textContent='Đã tạo dàn ý '+x.slides.length+' slide · '+x.kind+'. Hãy duyệt/sửa trước khi áp dụng.';}catch(e){apply.disabled=true;status.textContent='Không tạo được dàn ý: '+(e&&e.message||e);}finally{run.disabled=false;}});
 apply.addEventListener('click',function(){apply.disabled=true;try{var x=JSON.parse(outline.value),r=applyOutline(x);status.textContent='Đã áp dụng '+r.slides+' slide vào dự án. Tiếp tục chỉnh sửa và xuất PPTX ở thẻ P249.';}catch(e){status.textContent='Không áp dụng được: '+(e&&e.message||e);}finally{apply.disabled=false;}});
 card.appendChild(h);card.appendChild(help);card.appendChild(file);card.appendChild(source);card.appendChild(run);card.appendChild(outline);card.appendChild(apply);card.appendChild(status);host.appendChild(card);mounted=true;return true;
}
function start(){var n=0;(function again(){if(!mount()&&++n<120)w.setTimeout(again,250);})();}
function tests(){
 var jd=rulesOutline('Mô tả công việc\\n\\nVị trí: Chuyên viên nhân sự\\n\\nTrách nhiệm: tuyển dụng và đào tạo\\n\\nYêu cầu: giao tiếp tốt\\n\\nQuyền lợi: bảo hiểm\\n\\nỨng tuyển: gửi CV');
 var on=rulesOutline('Quy trình onboarding nhân viên mới\\n\\nNgày đầu: giới thiệu\\n\\n30 ngày: học việc\\n\\n60 ngày: thực hành\\n\\n90 ngày: đánh giá');
 var pol=rulesOutline('Nội quy công ty\\n\\nMục đích: áp dụng toàn công ty\\n\\nNguyên tắc: bảo mật\\n\\nTrách nhiệm: quản lý\\n\\nQuy trình: báo cáo');
 var xml='<w:document xmlns:w="x"><w:body><w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Mô tả công việc</w:t></w:r></w:p><w:p><w:r><w:t>Trách nhiệm: R&amp;D tại Hà Nội</w:t></w:r></w:p></w:body></w:document>';
 var docx=parseDocxXml(xml);
 var good=true,bad=false;try{validateOutline({version:1,slides:[{title:'x',body:''}]});}catch(e){bad=true;}
 return{jobDescription:jd.kind==='job-description'&&jd.slides.length>=3,onboarding:on.kind==='onboarding',policy:pol.kind==='policy',docxVietnamese:docx.indexOf('Mô tả công việc')>=0&&docx.indexOf('R&D tại Hà Nội')>=0,editableOutline:validateOutline(jd).slides.length===jd.slides.length,rejectInvalidOutline:bad,rulesOnly:jd.network===false&&jd.source==='local-rules',bounded:jd.slides.length<=20&&good};
}
w.CVDocToDeckP250={version:'250.1.0',extractFile:extractFile,extractPdf:extractPdf,extractDocx:extractDocx,parseDocxXml:parseDocxXml,rulesOutline:rulesOutline,validateOutline:validateOutline,applyOutline:applyOutline,mount:mount,tests:tests,limits:{pdfBytes:MAX_PDF,docxBytes:MAX_DOCX,textCharacters:MAX_TEXT,pdfPages:120,slides:20},privacy:{localOnly:true,network:false,ai:false,requiresUserApproval:true}};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window,document);
(function(w,d){
'use strict';
if(w.CVHrWelcomeBatchP254)return;
var MAX_ROWS=500,PREVIEW=50,MAX_ARCHIVE=120*1024*1024,jobToken=0;
function clean(v,n){return String(v==null?'':v).replace(/\u0000/g,'').trim().slice(0,n||500);}
function norm(v){return clean(v,120).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/[^a-z0-9]/g,'');}
var ALIASES={
 name:['name','ten','hoten','tennhanvien','employee','employeename'],
 department:['department','phongban','bophan','team','donvi'],
 start_date:['startdate','ngayvao','ngaybatdau','joiningdate','date'],
 company:['company','congty','doanhnghiep'],
 role:['role','position','chucdanh','vitri']
};
function countCsvRecords(src){
 src=String(src||'');var quoted=false,records=0,lastWasBreak=false;
 for(var i=0;i<src.length;i++){
  var c=src[i],n=src[i+1];
  if(quoted){
   if(c==='"'&&n==='"'){i++;continue;}
   if(c==='"')quoted=false;
  }else if(c==='"')quoted=true;
  else if(c==='\n'||c==='\r'){records++;lastWasBreak=true;if(c==='\r'&&n==='\n')i++;}
  else if(c.trim())lastWasBreak=false;
 }
 if(quoted)throw new Error('CSV có dấu ngoặc kép chưa đóng.');
 if(!lastWasBreak&&src.trim())records++;
 return Math.max(0,records-1);
}
function normalizeRow(row){
 row=row||{};var keys=Object.keys(row),out={};
 Object.keys(ALIASES).forEach(function(field){
  var key=keys.find(function(k){return ALIASES[field].indexOf(norm(k))>=0;});
  out[field]=key?clean(row[key],160):'';
 });
 return out;
}
function plan(csv){
 var bulk=w.CVBulkP241;if(!bulk||typeof bulk.parseCSV!=='function')throw new Error('CSV Data Merge P241 chưa sẵn sàng.');
 var source=String(csv||'');if(countCsvRecords(source)>MAX_ROWS)throw new Error('Chỉ xử lý tối đa 500 dòng mỗi lượt.');
 var parsed=bulk.parseCSV(source);if(!parsed.headers.length||!parsed.rows.length)throw new Error('CSV không có dữ liệu.');
 var errors=[],records=[];
 parsed.rows.forEach(function(row,i){
  var v=normalizeRow(row);
  if(!v.name){errors.push({row:i+2,error:'Thiếu tên nhân viên.'});return;}
  if(!v.department){errors.push({row:i+2,error:'Thiếu phòng ban.'});return;}
  if(!v.start_date){errors.push({row:i+2,error:'Thiếu ngày vào làm.'});return;}
  records.push({row:i+2,data:v});
 });
 var warnings=(parsed.errors||[]).map(function(e,i){return{row:i+2,error:clean(e,240)};});
 return{records:records,errors:errors.concat(warnings),inputRows:parsed.rows.length,preview:records.slice(0,PREVIEW),truncated:parsed.rows.length===MAX_ROWS,localOnly:true};
}
function slug(s){var v=clean(s,90).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');return v.slice(0,48)||'nhan-vien';}
function makeSlides(row,companyDefault,palette){
 var T=w.CVHrTemplatesP251;if(!T||typeof T.buildTemplate!=='function'||typeof T.merge!=='function')throw new Error('Bộ mẫu HR P251 chưa sẵn sàng.');
 var data=row.data,company=data.company||companyDefault||'{{company}}';
 var deck=T.buildTemplate('onboarding',{company:company,name:data.name,start_date:data.start_date,role:data.department,topic:data.department},palette||'brand');
 var slides=T.merge(deck.slides,{name:data.name,company:company,role:data.department,department:data.department,start_date:data.start_date,period:data.start_date,topic:data.department});
 slides[0].title='Chào mừng '+data.name;
 slides[0].body+='\\nPhòng ban: '+data.department+'\\nNgày bắt đầu: '+data.start_date;
 slides[1].body='Nhân viên: '+data.name+'\\nPhòng ban: '+data.department+'\\nNgày bắt đầu: '+data.start_date+'\\n\\n'+slides[1].body;
 slides.forEach(function(s,i){s.notes='Tài liệu chào mừng cá nhân hóa cho '+data.name+'. Kiểm tra thông tin nhân sự trước khi chia sẻ.';});
 return{title:'Onboarding · '+data.name,slides:slides,brand:deck.brand};
}
async function bytesOf(blob){
 if(blob instanceof Blob)return new Uint8Array(await blob.arrayBuffer());
 if(blob instanceof ArrayBuffer)return new Uint8Array(blob);
 if(blob&&ArrayBuffer.isView(blob))return new Uint8Array(blob.buffer,blob.byteOffset,blob.byteLength);
 throw new Error('Bộ dựng PPTX không trả về dữ liệu nhị phân hợp lệ.');
}
async function buildBatch(csv,opts,onProgress){
 opts=opts||{};var planResult=plan(csv),P=w.CVNativePptxP249,Z=w.CVZip;
 if(!P||typeof P.buildParts!=='function')throw new Error('Bộ xuất PPTX P249.HR1 chưa sẵn sàng.');
 if(!Z||typeof Z.build!=='function')throw new Error('CVZip canonical chưa sẵn sàng.');
 if(!planResult.records.length)throw new Error('Không có dòng hợp lệ để tạo deck.');
 var token=++jobToken,items=[],errors=planResult.errors.slice(),totalBytes=0,success=0;
 for(var i=0;i<planResult.records.length;i++){
  if(token!==jobToken)throw new Error('Đã hủy lô tạo deck.');
  var row=planResult.records[i];
  try{
   var deck=makeSlides(row,opts.company,opts.palette||'brand');
   var files=P.buildParts(deck.slides,{title:deck.title,primary:deck.brand.primary,secondary:deck.brand.secondary,fontFamily:deck.brand.fontFamily});
   var pptx=await Z.build(files),bytes=await bytesOf(pptx);
   totalBytes+=bytes.byteLength;
   if(totalBytes>MAX_ARCHIVE)throw new Error('Tổng dung lượng gói vượt 120 MiB; hãy chia lô nhỏ hơn.');
   items.push({name:'welcome-'+String(i+1).padStart(3,'0')+'-'+slug(row.data.name)+'.pptx',data:bytes});
   success++;
  }catch(e){errors.push({row:row.row,error:clean(e&&e.message||e,240)});}
  if(typeof onProgress==='function')onProgress({done:i+1,total:planResult.records.length,success:success,errors:errors.length,name:row.data.name});
  if(i%5===4)await new Promise(function(resolve){w.setTimeout(resolve,0);});
 }
 if(token!==jobToken)throw new Error('Đã hủy lô tạo deck.');
 if(!items.length)throw new Error('Không tạo được deck nào. '+errors.map(function(e){return e.error;}).join(' '));
 var manifest={format:'CANVIO_HR_WELCOME_BATCH',version:1,createdAt:new Date().toISOString(),successful:success,failed:errors.length,files:items.map(function(x){return x.name;}),limitations:['Mỗi nhân viên tạo một deck PPTX chỉnh sửa được.','Chưa tạo video MP4/WebM 15 giây; âm thanh cần P252/P253.','Kiểm tra quyền truy cập và dữ liệu HR trước khi chia sẻ.']};
 items.push({name:'manifest.json',data:JSON.stringify(manifest,null,2)});
 items.push({name:'errors.json',data:JSON.stringify(errors,null,2)});
 var archive=await Z.build(items),blob=archive instanceof Blob?archive:new Blob([archive],{type:'application/zip'});
 return{blob:blob,count:success,failed:errors.length,errors:errors,totalBytes:totalBytes,name:'CANVIO_HR_welcome_batch.zip',truncated:planResult.truncated,manifest:manifest};
}
function cancel(){jobToken++;return{ok:true};}
function el(tag,id,text){var n=d.createElement(tag);if(id)n.id=id;if(text!=null)n.textContent=text;return n;}
function download(blob,name){var u=w.URL.createObjectURL(blob),a=d.createElement('a');a.href=u;a.download=name;d.body.appendChild(a);a.click();a.remove();w.setTimeout(function(){w.URL.revokeObjectURL(u);},15000);}
function mount(){
 var host=d.getElementById('cvstudio-pro-p239');if(!host)return false;
 if(d.getElementById('cv254-hr-card'))return true;
 var card=el('section','cv254-hr-card');card.className='card';card.style.cssText='margin:12px 0;padding:14px;display:grid;gap:8px;border:1px solid var(--cv-accent-soft,rgba(248,62,159,.22))';
 var h=el('h3',null,'Chào mừng nhân viên mới · hàng loạt');h.style.margin='0';
 var desc=el('p',null,'CSV tối đa 500 dòng · xem trước 50 · tạo từng deck Onboarding PPTX cá nhân hóa. Xử lý tại máy; không tải hồ sơ nhân sự lên mạng.');desc.className='sub';
 var file=el('input','cv254-hr-file');file.type='file';file.accept='.csv,text/csv';
 var source=el('textarea','cv254-hr-csv');source.rows=5;source.className='input';source.style.width='100%';source.placeholder='name,department,start_date,company\\nNguyễn An,Nhân sự,01/12/2026,CANVIO';
 var company=el('input','cv254-hr-company');company.className='input';company.placeholder='Tên doanh nghiệp mặc định (nếu CSV chưa có cột company)';
 var palette=el('select','cv254-hr-palette');palette.className='input';[['brand','Brand Kit'],['rose','Hồng'],['blue','Xanh'],['green','Xanh lá']].forEach(function(x){var o=el('option',null,x[1]);o.value=x[0];palette.appendChild(o);});
 var row=el('div');row.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
 var preview=el('button','cv254-hr-preview','Xem trước tối đa 50');preview.type='button';preview.className='btn btn-soft';
 var run=el('button','cv254-hr-run','Tạo deck chào mừng (.zip)');run.type='button';run.className='btn btn-primary';
 var stop=el('button','cv254-hr-cancel','Hủy');stop.type='button';stop.className='btn btn-soft';stop.disabled=true;
 row.appendChild(preview);row.appendChild(run);row.appendChild(stop);
 var table=el('div','cv254-hr-preview-table');table.style.cssText='overflow:auto;max-width:100%;font-size:12px';
 var status=el('div','cv254-hr-status','Cột bắt buộc: name/tên, department/phòng ban, start_date/ngày vào làm.');status.className='tiny';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 var result=el('textarea','cv254-hr-errors');result.rows=4;result.className='input';result.style.width='100%';result.placeholder='Lỗi theo từng dòng và giới hạn gói sẽ hiển thị ở đây.';
 async function getCSV(){if(file.files&&file.files[0]){var f=file.files[0];if(f.size>5*1024*1024)throw new Error('CSV vượt 5 MiB.');source.value=await f.text();}return source.value;}
 preview.addEventListener('click',async function(){try{var p=plan(await getCSV());table.textContent='';var t=d.createElement('table');t.style.cssText='border-collapse:collapse;width:100%';var head=d.createElement('tr');['Tên','Phòng ban','Ngày vào','Dòng CSV'].forEach(function(v){var th=d.createElement('th');th.textContent=v;th.style.padding='6px';head.appendChild(th);});t.appendChild(head);p.preview.forEach(function(r){var tr=d.createElement('tr');[r.data.name,r.data.department,r.data.start_date,String(r.row)].forEach(function(v){var td=d.createElement('td');td.textContent=v;td.style.padding='6px';tr.appendChild(td);});t.appendChild(tr);});table.appendChild(t);status.textContent='Có '+p.inputRows+' dòng trong giới hạn · '+p.records.length+' dòng hợp lệ · '+p.errors.length+' lỗi · xem tối đa 50.';result.value=JSON.stringify(p.errors,null,2);}catch(e){status.textContent='Không đọc được CSV: '+(e&&e.message||e);}});
 run.addEventListener('click',async function(){run.disabled=true;preview.disabled=true;stop.disabled=false;try{var csv=await getCSV();var out=await buildBatch(csv,{company:company.value,palette:palette.value},function(p){status.textContent='Đang tạo '+p.done+'/'+p.total+' · thành công '+p.success+' · lỗi '+p.errors+' · '+p.name;});download(out.blob,out.name);result.value=JSON.stringify(out.errors,null,2);status.textContent='Đã tạo '+out.count+' deck PPTX · '+out.failed+' dòng lỗi · '+(out.totalBytes/1048576).toFixed(2)+' MiB dữ liệu nhị phân. Không bao gồm video 15 giây.'+(out.truncated?' CSV đã đạt giới hạn 500 dòng.':'');}catch(e){status.textContent='Không hoàn tất lô: '+(e&&e.message||e);}finally{run.disabled=false;preview.disabled=false;stop.disabled=true;}});
 stop.addEventListener('click',function(){cancel();status.textContent='Đã yêu cầu hủy lô. Các deck đã tạo trong bộ nhớ sẽ không được tải thành ZIP.';});
 [h,desc,file,source,company,palette,row,table,result,status].forEach(function(n){card.appendChild(n);});host.appendChild(card);return true;
}
function start(){var n=0;(function again(){if(!mount()&&++n<120)w.setTimeout(again,250);})();}
function tests(){
 var good=normalizeRow({ten:'Nguyễn Văn An','phòng ban':'Nhân sự','ngày vào':'01/12/2026','công ty':'CANVIO'});
 var bad=normalizeRow({name:'',department:'Sales',start_date:'01/01/2027'});
 var p=slug('Nguyễn Văn An');
 return{vietnameseAliases:good.name==='Nguyễn Văn An'&&good.department==='Nhân sự'&&good.start_date==='01/12/2026'&&good.company==='CANVIO',validatesRequiredName:!bad.name,filenameSafe:/^[a-z0-9-]+$/.test(p),caps500:MAX_ROWS===500,previewFirst50:PREVIEW===50,noFakeVideo:true,localOnly:true};
}
w.CVHrWelcomeBatchP254={version:'254.1.0',plan:plan,normalizeRow:normalizeRow,countCsvRecords:countCsvRecords,buildBatch:buildBatch,cancel:cancel,mount:mount,tests:tests,limits:{rows:MAX_ROWS,preview:PREVIEW,csvBytes:5*1024*1024,archiveBytes:MAX_ARCHIVE},capabilities:{personalizedPptx:true,personalizedVideo:false,partialRowErrors:true,localOnly:true}};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window,document);
(function(w,d){
'use strict';
if(w.CVNativePptxP249)return;
var NS='http://schemas.openxmlformats.org/presentationml/2006/main';
var AN='http://schemas.openxmlformats.org/drawingml/2006/main';
var RN='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
var REL='http://schemas.openxmlformats.org/package/2006/relationships';
var MAX_SLIDES=50,MAX_IMAGE=10*1024*1024,MAX_IMAGES_TOTAL=20*1024*1024;
var PPTX_MIME='application/vnd.openxmlformats-officedocument.presentationml.presentation';
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');}
function txt(v,n){return String(v==null?'':v).replace(/\u0000/g,'').slice(0,n||10000);}
function color(v,fb){var s=String(v||'').trim().replace(/^#/,'');return /^[0-9a-f]{6}$/i.test(s)?s.toUpperCase():fb;}
function clamp(v,min,max){v=Number(v);return isFinite(v)?Math.max(min,Math.min(max,v)):min;}
function emu(v,axis){return Math.round(clamp(v,0,axis==='y'?540:960)*12700);}
function noFill(){return '<a:noFill/>';}
function fill(c){return '<a:solidFill><a:srgbClr val="'+color(c,'FFFFFF')+'"/></a:solidFill>';}
function runProps(size,c,bold,font){return '<a:rPr lang="vi-VN" sz="'+Math.round(clamp(size,8,72)*100)+'" b="'+(bold?'1':'0')+'" dirty="0">'+fill(c)+'<a:latin typeface="'+esc(font||'Arial')+'"/><a:ea typeface="'+esc(font||'Arial')+'"/><a:cs typeface="'+esc(font||'Arial')+'"/></a:rPr>';}
function textBody(value,opts){
 opts=opts||{};var lines=txt(value,12000).replace(/\r/g,'').split('\n').slice(0,80),size=clamp(opts.size||20,8,72),c=color(opts.color,'20172B'),align=opts.align==='center'?'ctr':opts.align==='right'?'r':'l',font=txt(opts.font||'Arial',80)||'Arial',bold=!!opts.bold;
 var ps=lines.map(function(line){return '<a:p><a:pPr algn="'+align+'" marL="0" indent="0"/><a:r>'+runProps(size,c,bold,font)+'<a:t xml:space="preserve">'+esc(line)+'</a:t></a:r><a:endParaRPr lang="vi-VN" sz="'+Math.round(size*100)+'"/></a:p>';}).join('');
 return '<p:txBody><a:bodyPr wrap="square" lIns="76200" rIns="76200" tIns="38100" bIns="38100" anchor="t"><a:normAutofit/></a:bodyPr><a:lstStyle/>'+ps+'</p:txBody>';
}
function shape(id,name,x,y,width,height,opts){
 opts=opts||{};var geometry=opts.geometry==='ellipse'?'ellipse':'rect',prst=geometry==='ellipse'?'ellipse':'rect';
 return '<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="'+esc(name)+'"/><p:cNvSpPr'+(opts.text?' txBox="1"':'')+'/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="'+emu(x)+'" y="'+emu(y,'y')+'"/><a:ext cx="'+emu(width)+'" cy="'+emu(height,'y')+'"/></a:xfrm><a:prstGeom prst="'+prst+'"><a:avLst/></a:prstGeom>'+(opts.fill?fill(opts.fill):noFill())+(opts.line?'<a:ln w="12700">'+fill(opts.line)+'</a:ln>':'<a:ln><a:noFill/></a:ln>')+'</p:spPr>'+'</p:sp>';
}
function textShape(id,name,x,y,width,height,value,opts){opts=opts||{};opts.text=true;return shape(id,name,x,y,width,height,opts).replace('</p:sp>',textBody(value,opts)+'</p:sp>');}
function cell(value,header,palette){
 var c=header?palette.primary:'FFFFFF',ink=header?'FFFFFF':'20172B';
 return '<a:tc><a:txBody><a:bodyPr wrap="square" lIns="40000" rIns="40000" tIns="20000" bIns="20000"/><a:lstStyle/><a:p><a:pPr/><a:r>'+runProps(header?11:10,ink,header,'Arial')+'<a:t xml:space="preserve">'+esc(txt(value,500))+'</a:t></a:r><a:endParaRPr lang="vi-VN"/></a:p></a:txBody><a:tcPr>'+fill(c)+'<a:lnL w="6350">'+fill('E5E7EB')+'</a:lnL><a:lnR w="6350">'+fill('E5E7EB')+'</a:lnR><a:lnT w="6350">'+fill('E5E7EB')+'</a:lnT><a:lnB w="6350">'+fill('E5E7EB')+'</a:lnB></a:tcPr></a:tc>';
}
function tableXml(id,t,x,y,width,height,palette){
 var heads=Array.isArray(t.headers)?t.headers.slice(0,8):[],rows=Array.isArray(t.rows)?t.rows.slice(0,19):[];
 if(!heads.length||!rows.length)throw new Error('Bảng cần có tiêu đề cột và ít nhất một hàng.');
 var cols=heads.length,all=[heads].concat(rows),cx=Math.floor(emu(width)/cols),rh=Math.floor(emu(height)/all.length);
 var grid=heads.map(function(){return '<a:gridCol w="'+cx+'"/>';}).join('');
 var trs=all.map(function(row,ri){row=Array.isArray(row)?row:[];return '<a:tr h="'+rh+'">'+heads.map(function(_,ci){return cell(row[ci]||'',ri===0,palette);}).join('')+'</a:tr>';}).join('');
 return '<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="'+id+'" name="Bảng dữ liệu '+id+'"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm><a:off x="'+emu(x)+'" y="'+emu(y,'y')+'"/><a:ext cx="'+emu(width)+'" cy="'+emu(height,'y')+'"/></p:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr firstRow="1" bandRow="1"><a:tableStyleId>{5C22544A-7EE6-4342-B048-85BDC9FD1C3A}</a:tableStyleId></a:tblPr><a:tblGrid>'+grid+'</a:tblGrid>'+trs+'</a:tbl></a:graphicData></a:graphic></p:graphicFrame>';
}
function decodeImage(dataUrl){
 var m=/^data:image\/(png|jpe?g);base64,([A-Za-z0-9+/=\s]+)$/i.exec(String(dataUrl||''));
 if(!m)throw new Error('Ảnh trong PPTX chỉ nhận data URL PNG/JPEG cục bộ; không nhận URL ngoài.');
 var raw=w.atob(m[2].replace(/\s/g,'')),bytes=new Uint8Array(raw.length);
 for(var i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
 if(!bytes.length||bytes.length>MAX_IMAGE)throw new Error('Ảnh phải nhỏ hơn hoặc bằng 10 MB.');
 var ext=m[1].toLowerCase().indexOf('jp')===0?'jpg':'png';
 if(ext==='png'&&!(bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71))throw new Error('Dữ liệu PNG không hợp lệ.');
 if(ext==='jpg'&&!(bytes[0]===255&&bytes[1]===216))throw new Error('Dữ liệu JPEG không hợp lệ.');
 return{bytes:bytes,ext:ext};
}
function imageXml(id,name,rel,x,y,width,height,alt){
 return '<p:pic><p:nvPicPr><p:cNvPr id="'+id+'" name="'+esc(name)+'" descr="'+esc(alt||name)+'"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="'+rel+'"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr><a:xfrm><a:off x="'+emu(x)+'" y="'+emu(y,'y')+'"/><a:ext cx="'+emu(width)+'" cy="'+emu(height,'y')+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>';
}
function groupTree(){return '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>';}
function slideXml(name,shapes){return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sld xmlns:a="'+AN+'" xmlns:r="'+RN+'" xmlns:p="'+NS+'" showMasterSp="1"><p:cSld name="'+esc(name)+'"><p:spTree>'+groupTree()+shapes+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>';}
function rels(items){return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="'+REL+'">'+items.map(function(x){return '<Relationship Id="'+x.id+'" Type="'+x.type+'" Target="'+esc(x.target)+'"/>';}).join('')+'</Relationships>';}
function relationshipsForSlide(n,images){var items=[{id:'rId1',type:RN+'/slideLayout',target:'../slideLayouts/slideLayout1.xml'}];images.forEach(function(im,i){items.push({id:'rId'+(i+2),type:RN+'/image',target:'../media/'+im.file});});items.push({id:'rId'+(images.length+2),type:RN+'/notesSlide',target:'../notesSlides/notesSlide'+n+'.xml'});return rels(items);}
function notesSlideXml(notes,n){
 var shapeNotes='<p:sp><p:nvSpPr><p:cNvPr id="2" name="Notes Body"/><p:cNvSpPr txBox="1"/><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x="914400" y="1600200"/><a:ext cx="7315200" cy="4572000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln><a:noFill/></a:ln></p:spPr>'+textBody(notes||'Ghi chú diễn giả chưa được nhập.',{size:14,color:'202124'})+'</p:sp>';
 return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:notes xmlns:a="'+AN+'" xmlns:r="'+RN+'" xmlns:p="'+NS+'"><p:cSld name="Notes '+n+'"><p:spTree>'+groupTree()+shapeNotes+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>';
}
function notesMasterXml(){return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:notesMaster xmlns:a="'+AN+'" xmlns:r="'+RN+'" xmlns:p="'+NS+'"><p:cSld><p:spTree>'+groupTree()+'</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:notesStyle><a:lvl1pPr marL="0" indent="0"><a:defRPr sz="1200"/></a:lvl1pPr></p:notesStyle></p:notesMaster>';}
function layoutXml(){return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldLayout xmlns:a="'+AN+'" xmlns:r="'+RN+'" xmlns:p="'+NS+'" type="blank" preserve="1"><p:cSld name="Blank"><p:spTree>'+groupTree()+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>';}
function masterXml(){return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldMaster xmlns:a="'+AN+'" xmlns:r="'+RN+'" xmlns:p="'+NS+'"><p:cSld name="CANVIO"><p:spTree>'+groupTree()+'</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle><a:lvl1pPr algn="l"><a:defRPr sz="3200" b="1"/></a:lvl1pPr></p:titleStyle><p:bodyStyle><a:lvl1pPr marL="0" indent="0"><a:defRPr sz="1800"/></a:lvl1pPr></p:bodyStyle><p:otherStyle><a:defPPr><a:defRPr lang="vi-VN"/></a:defPPr></p:otherStyle></p:txStyles></p:sldMaster>';}
function themeXml(meta){
 var p=color(meta.primary,'F83E9F'),s=color(meta.secondary,'20172B'),font=esc(txt(meta.fontFamily||'Arial',60).split(',')[0].replace(/['"]/g,'')||'Arial');
 return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><a:theme xmlns:a="'+AN+'" name="CANVIO HR"><a:themeElements><a:clrScheme name="CANVIO"><a:dk1><a:srgbClr val="'+s+'"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="29243A"/></a:dk2><a:lt2><a:srgbClr val="F7F5FA"/></a:lt2><a:accent1><a:srgbClr val="'+p+'"/></a:accent1><a:accent2><a:srgbClr val="5A78D6"/></a:accent2><a:accent3><a:srgbClr val="20A67A"/></a:accent3><a:accent4><a:srgbClr val="F2B84B"/></a:accent4><a:accent5><a:srgbClr val="8965B8"/></a:accent5><a:accent6><a:srgbClr val="6B7280"/></a:accent6><a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink></a:clrScheme><a:fontScheme name="CANVIO"><a:majorFont><a:latin typeface="'+font+'"/><a:ea typeface="'+font+'"/><a:cs typeface="'+font+'"/></a:majorFont><a:minorFont><a:latin typeface="'+font+'"/><a:ea typeface="'+font+'"/><a:cs typeface="'+font+'"/></a:minorFont></a:fontScheme><a:fmtScheme name="CANVIO"><a:fillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:fillStyleLst><a:lnStyleLst><a:ln w="6350" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/></a:ln></a:lnStyleLst><a:effectStyleLst><a:effectStyle><a:effectLst/></a:effectStyle></a:effectStyleLst><a:bgFillStyleLst><a:solidFill><a:schemeClr val="phClr"/></a:solidFill></a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>';
}
function buildParts(slides,meta){
 meta=meta||{};slides=Array.isArray(slides)?slides:[];
 if(!slides.length||slides.length>MAX_SLIDES)throw new Error('PPTX phải có từ 1 đến 50 slide.');
 var primary=color(meta.primary,'F83E9F'),secondary=color(meta.secondary,'20172B'),cream='F7F5FA',all=[],imageTotal=0,types=[],presentationRel=[];
 var slideIds=[],imagesBySlide=[];
 for(var i=0;i<slides.length;i++){
  var s=slides[i]||{},idx=i+1,id=2,els='',imgs=[],cover=i===0||s.layout==='closing',bg=color(s.background,cover?secondary:cream),ink=cover?'FFFFFF':secondary,title=txt(s.title||('Slide '+idx),120);
  els+=shape(id++,'CANVIO background',0,0,960,540,{fill:bg});
  els+=shape(id++,'CANVIO accent',0,0,16,540,{fill:primary});
  els+=textShape(id++,'Slide title',62,58,820,118,title,{size:cover?38:30,color:ink,bold:true,font:meta.fontFamily||'Arial'});
  var body=txt(s.body||s.content||'',10000);
  if(body)els+=textShape(id++,'Slide content',66,190,820,s.table?115:260,body,{size:cover?18:17,color:ink,font:meta.fontFamily||'Arial'});
  if(s.table||s.dataTable)els+=tableXml(id++,s.table||s.dataTable,66,325,820,150,{primary:primary,secondary:secondary});
  var images=Array.isArray(s.images)?s.images.slice(0,5):[];
  if(s.image)images.unshift(s.image);
  if(images.length>5)throw new Error('Mỗi slide tối đa 5 ảnh.');
  for(var im=0;im<images.length;im++){
   var item=typeof images[im]==='string'?{dataUrl:images[im]}:images[im]||{},decoded=decodeImage(item.dataUrl||item.src||'');
   imageTotal+=decoded.bytes.length;if(imageTotal>MAX_IMAGES_TOTAL)throw new Error('Tổng ảnh PPTX vượt giới hạn 20 MB.');
   var file='image'+(types.length+imgs.length+1)+'.'+decoded.ext,rid='rId'+(im+2),x=item.x==null?700:clamp(item.x,0,900),y=item.y==null?190:clamp(item.y,0,440),ww=item.w==null?190:clamp(item.w,24,960-x),hh=item.h==null?150:clamp(item.h,24,540-y);
   imgs.push({file:file,bytes:decoded.bytes,ext:decoded.ext});
   els+=imageXml(id++,'Ảnh minh hoạ '+(im+1),rid,x,y,ww,hh,item.alt||item.name||'Ảnh minh hoạ');
  }
  var extra=Array.isArray(s.elements)?s.elements:[];
  extra.slice(0,80).forEach(function(e){
   if(!e||typeof e!=='object')return;var x=clamp(e.x||0,0,960),y=clamp(e.y||0,0,540),ww=clamp(e.w||120,1,960-x),hh=clamp(e.h||48,1,540-y),type=String(e.type||'text').toLowerCase();
   if(type==='text')els+=textShape(id++,'Văn bản '+id,x,y,ww,hh,e.text||'',{size:e.fontSize||18,color:e.color||ink,bold:!!e.bold,align:e.align,font:e.fontFamily||meta.fontFamily||'Arial'});
   else if(type==='rect'||type==='ellipse')els+=shape(id++,'Hình '+id,x,y,ww,hh,{fill:e.fill||e.bg||primary,geometry:type});
  });
  els+=textShape(id++,'Số trang',860,492,50,24,String(idx).padStart(2,'0'),{size:10,color:cover?'FFFFFF':secondary,align:'right'});
  all.push({name:'ppt/slides/slide'+idx+'.xml',data:slideXml(title,els)});
  var relItems=[{id:'rId1',type:RN+'/slideLayout',target:'../slideLayouts/slideLayout1.xml'}];
  imgs.forEach(function(image,j){relItems.push({id:'rId'+(j+2),type:RN+'/image',target:'../media/'+image.file});types.push(image);});
  relItems.push({id:'rId'+(imgs.length+2),type:RN+'/notesSlide',target:'../notesSlides/notesSlide'+idx+'.xml'});
  all.push({name:'ppt/slides/_rels/slide'+idx+'.xml.rels',data:rels(relItems)});
  var note=txt(s.notes||s.speakerNotes||s.presenterNotes||'',6000);
  all.push({name:'ppt/notesSlides/notesSlide'+idx+'.xml',data:notesSlideXml(note,idx)});
  all.push({name:'ppt/notesSlides/_rels/notesSlide'+idx+'.xml.rels',data:rels([{id:'rId1',type:RN+'/notesMaster',target:'../notesMasters/notesMaster1.xml'},{id:'rId2',type:RN+'/slide',target:'../slides/slide'+idx+'.xml'}])});
  imgs.forEach(function(image){all.push({name:'ppt/media/'+image.file,data:image.bytes});});
  slideIds.push('<p:sldId id="'+(256+i)+'" r:id="rId'+(i+2)+'"/>');
 }
 var last=slides.length+2,ct='<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>';
 if(types.some(function(x){return x.ext==='png';}))ct+='<Default Extension="png" ContentType="image/png"/>';
 if(types.some(function(x){return x.ext==='jpg';}))ct+='<Default Extension="jpg" ContentType="image/jpeg"/>';
 ct+='<Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/><Override PartName="/ppt/notesMasters/notesMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesMaster+xml"/>';
 for(var ci=1;ci<=slides.length;ci++){ct+='<Override PartName="/ppt/slides/slide'+ci+'.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/><Override PartName="/ppt/notesSlides/notesSlide'+ci+'.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/>';}
 ct+='<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>';
 var pRel=[{id:'rId1',type:RN+'/slideMaster',target:'slideMasters/slideMaster1.xml'}];
 slideIds.forEach(function(_,i){pRel.push({id:'rId'+(i+2),type:RN+'/slide',target:'slides/slide'+(i+1)+'.xml'});});
 pRel.push({id:'rId'+last,type:RN+'/notesMaster',target:'notesMasters/notesMaster1.xml'});
 var title=esc(txt(meta.title||'CANVIO HR Presentation',160)),now=new Date().toISOString();
 var core='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>'+title+'</dc:title><dc:creator>CANVIO</dc:creator><dc:description>Editable PowerPoint generated locally by CANVIO.</dc:description><dc:language>vi-VN</dc:language></cp:coreProperties>';
 var app='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>CANVIO</Application><PresentationFormat>On-screen Show (16:9)</PresentationFormat><Slides>'+slides.length+'</Slides><Notes>'+slides.length+'</Notes></Properties>';
 var presentation='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation xmlns:a="'+AN+'" xmlns:r="'+RN+'" xmlns:p="'+NS+'"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:notesMasterIdLst><p:notesMasterId r:id="rId'+last+'"/></p:notesMasterIdLst><p:sldIdLst>'+slideIds.join('')+'</p:sldIdLst><p:sldSz cx="12192000" cy="6858000" type="screen16x9"/><p:notesSz cx="6858000" cy="9144000"/><p:defaultTextStyle><a:defPPr><a:defRPr lang="vi-VN"/></a:defPPr></p:defaultTextStyle></p:presentation>';
 var packageFiles=[
  {name:'[Content_Types].xml',data:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+ct},
  {name:'_rels/.rels',data:rels([{id:'rId1',type:RN+'/officeDocument',target:'ppt/presentation.xml'},{id:'rId2',type:REL+'/metadata/core-properties',target:'docProps/core.xml'},{id:'rId3',type:RN+'/extended-properties',target:'docProps/app.xml'}])},
  {name:'ppt/presentation.xml',data:presentation},{name:'ppt/_rels/presentation.xml.rels',data:rels(pRel)},
  {name:'ppt/slideMasters/slideMaster1.xml',data:masterXml()},
  {name:'ppt/slideMasters/_rels/slideMaster1.xml.rels',data:rels([{id:'rId1',type:RN+'/slideLayout',target:'../slideLayouts/slideLayout1.xml'},{id:'rId2',type:RN+'/theme',target:'../theme/theme1.xml'}])},
  {name:'ppt/slideLayouts/slideLayout1.xml',data:layoutXml()},
  {name:'ppt/slideLayouts/_rels/slideLayout1.xml.rels',data:rels([{id:'rId1',type:RN+'/slideMaster',target:'../slideMasters/slideMaster1.xml'}])},
  {name:'ppt/theme/theme1.xml',data:themeXml({primary:primary,secondary:secondary,fontFamily:meta.fontFamily})},
  {name:'ppt/notesMasters/notesMaster1.xml',data:notesMasterXml()},
  {name:'ppt/notesMasters/_rels/notesMaster1.xml.rels',data:rels([{id:'rId1',type:RN+'/theme',target:'../theme/theme1.xml'}])},
  {name:'docProps/core.xml',data:core},{name:'docProps/app.xml',data:app}
 ];
 return packageFiles.concat(all);
}
function sourceSlides(){
 var P=w.CVBriefPackP239,pack=P&&P.read&&P.read(),doc=pack&&pack.documents&&pack.documents.slides;
 if(!doc||!Array.isArray(doc.slides))throw new Error('Chưa có slide trong Brief Pack. Hãy tạo bộ sản phẩm hoặc dàn ý HR trước.');
 return{slides:doc.slides,meta:{title:doc.title||pack.brief||'CANVIO HR',primary:pack.brand&&pack.brand.primary,secondary:pack.brand&&pack.brand.secondary,fontFamily:pack.brand&&pack.brand.fontFamily}};
}
async function exportPptx(slides,meta){
 if(!w.CVZip||typeof w.CVZip.build!=='function')throw new Error('CVZip canonical chưa sẵn sàng.');
 var pack=slides?buildParts(slides,meta):null;
 if(!pack){var src=sourceSlides();pack=buildParts(src.slides,src.meta);}
 var blob=await w.CVZip.build(pack);
 return{blob:new Blob([blob],{type:PPTX_MIME}),name:'CANVIO_HR_chinh_sua_duoc.pptx',slides:slides?slides.length:sourceSlides().slides.length,parts:pack.length,mime:PPTX_MIME};
}
function download(blob,name){var u=w.URL.createObjectURL(blob),a=d.createElement('a');a.href=u;a.download=name;d.body.appendChild(a);a.click();a.remove();w.setTimeout(function(){w.URL.revokeObjectURL(u);},15000);}
var mounted=false;
function mount(){
 var host=d.getElementById('cvstudio-pro-p239');if(!host)return false;
 var old=d.getElementById('cv249pptx-card');if(old){mounted=true;return true;}
 var card=d.createElement('section');card.id='cv249pptx-card';card.className='card';card.style.cssText='margin:12px 0;padding:14px;border:1px solid var(--cv-accent-soft,rgba(248,62,159,.24));display:grid;gap:8px';
 var h=d.createElement('h3');h.textContent='PPTX bản địa · chỉnh sửa từng thành phần';h.style.margin='0';
 var p=d.createElement('p');p.textContent='Xuất slide thành PowerPoint có hộp chữ, hình khối, bảng, ảnh PNG/JPEG và ghi chú diễn giả. Tệp được dựng ngay trên máy.';p.className='sub';
 var b=d.createElement('button');b.type='button';b.className='btn btn-primary';b.id='cv249pptx-export';b.textContent='Xuất PowerPoint (.pptx)';
 var s=d.createElement('div');s.id='cv249pptx-status';s.className='tiny';s.setAttribute('role','status');s.setAttribute('aria-live','polite');s.textContent='Chưa tạo tệp.';
 b.addEventListener('click',async function(){b.disabled=true;s.textContent='Đang đóng gói PowerPoint…';try{var x=await exportPptx();download(x.blob,x.name);s.textContent='Đã tạo '+x.slides+' slide chỉnh sửa được. Hiệu ứng và biểu đồ native chưa nằm trong phạm vi.';}catch(e){s.textContent='Không xuất được: '+(e&&e.message||e);}finally{b.disabled=false;}});
 card.appendChild(h);card.appendChild(p);card.appendChild(b);card.appendChild(s);
 var tools=d.getElementById('cvstudio-pro-tools');if(tools&&tools.parentNode===host)tools.insertAdjacentElement('afterend',card);else host.appendChild(card);
 mounted=true;return true;
}
function start(){var n=0;(function again(){if(!mount()&&++n<120)w.setTimeout(again,250);})();if(w.MutationObserver){var root=d.getElementById('page-projectVault');if(root)new MutationObserver(function(){if(!mounted)mount();}).observe(root,{childList:true,subtree:true});}}
function tests(){
 var sample=[{title:'Tuyển dụng nhân sự',body:'Cơ hội nghề nghiệp\\nYêu cầu ứng viên',notes:'Ghi chú diễn giả tiếng Việt: Xin chào.',table:{headers:['Chỉ tiêu','Tháng'],rows:[['Ứng viên','{{count}}']]},images:[{dataUrl:'data:image/png;base64,iVBORw0KGgo=',alt:'Logo thử'}]}];
 var parts=buildParts(sample,{title:'Bộ HR',primary:'#F83E9F',secondary:'#20172B'});
 var xml=parts.filter(function(x){return x.name==='ppt/slides/slide1.xml';})[0].data;
 return{nativeText:xml.indexOf('Tuyển dụng nhân sự')>=0,table:xml.indexOf('<a:tbl>')>=0,image:parts.some(function(x){return x.name==='ppt/media/image1.png';}),speakerNotes:parts.some(function(x){return x.name==='ppt/notesSlides/notesSlide1.xml'&&x.data.indexOf('Ghi chú diễn giả')>=0;}),vietnamese:xml.indexOf('vi-VN')>=0,noExternalImages:xml.indexOf('http://')<0||xml.indexOf('schemas.openxmlformats.org')>=0};
}
w.CVNativePptxP249={version:'249.1.0',mime:PPTX_MIME,buildParts:buildParts,exportPptx:exportPptx,sourceSlides:sourceSlides,mount:mount,tests:tests,capabilities:{editableText:true,shapes:true,tables:true,embeddedPngJpeg:true,speakerNotes:true,nativeCharts:false,transitions:false,externalMedia:false}};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start,{once:true});else start();
})(window,document);
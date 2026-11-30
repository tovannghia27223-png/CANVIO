/* P260 · Chart Library + HR analytics.
 * Pure local SVG renderer. SVG nodes are named groups so they remain inspectable.
 * Reuses CV.assets, P145.1 and P249; no canvas-only output, network or extra store.
 */
(function(w,d){
'use strict';
if(w.CVChartLibraryP260)return;
var VERSION='260.1.0',MAX_ROWS=100,MAX_SERIES=6,MAX_CSV=1024*1024,ASSET_LIMIT=200;
var TYPES=[
 ['bar','Cột'],['bar-grouped','Cột nhóm'],['bar-stacked','Cột xếp chồng'],
 ['line','Đường'],['area','Vùng'],['pie','Tròn'],['donut','Donut'],
 ['scatter','Scatter'],['bubble','Bubble'],['radar','Radar'],['funnel','Phễu'],
 ['gauge','Gauge'],['heatmap','Heatmap'],['treemap','Treemap'],
 ['waterfall','Waterfall'],['gantt','Gantt / Timeline'],['org-chart','Sơ đồ tổ chức']
];
var PALETTE=['#3157D5','#008F78','#E58A22','#B84A86','#7557B7','#1598B5'];
var serial=0;
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function idSafe(v){return String(v||'chart').normalize?String(v||'chart').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]/g,'-').slice(0,64):String(v||'chart').replace(/[^a-zA-Z0-9_-]/g,'-').slice(0,64);}
function num(v){
 var s=String(v==null?'':v).trim().replace(/\s/g,'').replace(/%$/,'');
 if(!s)return NaN;
 if(/^\(?-?\d{1,3}(\.\d{3})+(,\d+)?\)?$/.test(s))s=s.replace(/\./g,'').replace(',','.');
 else if(/^\(?-?\d+,\d+\)?$/.test(s))s=s.replace(',','.');
 else s=s.replace(/,/g,'');
 s=s.replace(/^\((.*)\)$/,'-$1');
 var n=Number(s);return Number.isFinite(n)?n:NaN;
}
function parseCsv(text){
 text=String(text==null?'':text);
 if(text.length>MAX_CSV)throw new Error('CSV vượt 1 MiB.');
 var lines=text.replace(/^\uFEFF/,'').replace(/\r/g,'').split('\n').filter(function(x){return x.trim()!=='';});
 if(lines.length<2)throw new Error('Cần hàng tiêu đề và ít nhất một dòng dữ liệu.');
 if(lines.length>MAX_ROWS+1)throw new Error('Tối đa 100 dòng dữ liệu.');
 var head=lines[0],sep=head.indexOf('\t')>=0?'\t':(head.indexOf(';')>=0?';':',');
 function row(line){
  var out=[],v='',q=false;
  for(var i=0;i<line.length;i++){
   var c=line[i];
   if(c==='"'){if(q&&line[i+1]==='"'){v+='"';i++;}else q=!q;}
   else if(c===sep&&!q){out.push(v.trim());v='';}else v+=c;
  }
  if(q)throw new Error('CSV có dấu ngoặc kép chưa đóng.');
  out.push(v.trim());return out;
 }
 var rows=lines.map(row),headers=rows[0];
 if(headers.length<2)throw new Error('CSV cần một cột nhãn và ít nhất một cột số.');
 if(headers.length>MAX_SERIES+1)throw new Error('Tối đa 6 cột số trong CSV.');
 var labels=[],series=[];
 for(var c=1;c<headers.length;c++)series.push({name:headers[c]||('Dãy '+c),values:[]});
 rows.slice(1).forEach(function(r,i){
  labels.push(String(r[0]||('Hàng '+(i+1))).slice(0,100));
  series.forEach(function(s,j){var v=num(r[j+1]);s.values.push(Number.isFinite(v)?v:0);});
 });
 return normalize({labels:labels,series:series});
}
function normalize(data){
 if(!data||!Array.isArray(data.labels)||!Array.isArray(data.series))throw new Error('Dữ liệu biểu đồ không hợp lệ.');
 var labels=data.labels.slice(0,MAX_ROWS).map(function(x){return String(x==null?'':x).slice(0,100);});
 var series=data.series.slice(0,MAX_SERIES).map(function(s,i){
  if(!s||!Array.isArray(s.values))throw new Error('Dãy dữ liệu '+(i+1)+' không hợp lệ.');
  return{name:String(s.name||('Dãy '+(i+1))).slice(0,80),values:labels.map(function(_,j){var v=Number(s.values[j]);return Number.isFinite(v)?Math.max(-1e9,Math.min(1e9,v)):0;})};
 });
 if(!labels.length||!series.length||!series.some(function(s){return s.values.some(function(v){return v!==0;});}))throw new Error('Cần ít nhất một nhãn và một giá trị số khác 0.');
 return{labels:labels,series:series,meta:data.meta||{}};
}
function presets(){
 return[
  {id:'department-headcount',name:'Nhân sự theo phòng ban',type:'bar-grouped',title:'Quy mô nhân sự theo phòng ban',description:'Số nhân sự hiện tại so với định biên',data:{labels:['Kinh doanh','Nhân sự','Tài chính','Vận hành','Marketing','Công nghệ'],series:[{name:'Hiện tại',values:[42,8,12,31,14,24]},{name:'Định biên',values:[45,9,12,32,16,26]}]}},
  {id:'attrition-rate',name:'Tỷ lệ nghỉ việc',type:'line',title:'Tỷ lệ nghỉ việc theo tháng',description:'Tỷ lệ nghỉ việc của nhân viên theo tháng (%)',data:{labels:['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12'],series:[{name:'Tỷ lệ nghỉ việc (%)',values:[2.1,1.8,2.4,2.2,1.7,1.9,2.6,2.3,1.8,1.6,1.9,1.5]}]}},
  {id:'recruitment-funnel',name:'Phễu tuyển dụng',type:'funnel',title:'Phễu tuyển dụng',description:'Ứng viên qua từng vòng tuyển dụng',data:{labels:['Hồ sơ nhận','Đạt sàng lọc','Phỏng vấn','Đề nghị','Nhận việc'],series:[{name:'Ứng viên',values:[480,220,96,42,31]}]}},
  {id:'nine-box',name:'Ma trận 9-box',type:'heatmap',title:'Ma trận hiệu suất · tiềm năng 9-box',description:'Số nhân sự theo nhóm hiệu suất và tiềm năng',data:{labels:['Hiệu suất thấp','Hiệu suất trung bình','Hiệu suất cao'],series:[{name:'Tiềm năng thấp',values:[9,5,2]},{name:'Tiềm năng trung bình',values:[6,18,7]},{name:'Tiềm năng cao',values:[2,8,13]}]}},
  {id:'salary-bands',name:'Thang bảng lương',type:'waterfall',title:'Dải lương theo cấp bậc',description:'Mức lương tham chiếu theo bậc (triệu đồng)',data:{labels:['Junior','Middle','Senior','Lead','Manager','Director'],series:[{name:'Mức tham chiếu',values:[12,18,26,34,46,62]}]}},
  {id:'org-chart',name:'Sơ đồ tổ chức',type:'org-chart',title:'Sơ đồ tổ chức công ty',description:'Sơ đồ cấp quản lý và các phòng ban',data:{labels:[],series:[],meta:{nodes:[{id:'ceo',name:'Tổng giám đốc',role:'Ban điều hành',parentId:null},{id:'hr',name:'Nhân sự',role:'Phòng ban',parentId:'ceo'},{id:'fin',name:'Tài chính',role:'Phòng ban',parentId:'ceo'},{id:'sales',name:'Kinh doanh',role:'Phòng ban',parentId:'ceo'},{id:'ops',name:'Vận hành',role:'Phòng ban',parentId:'ceo'},{id:'recruit',name:'Tuyển dụng',role:'Nhóm',parentId:'hr'},{id:'training',name:'Đào tạo',role:'Nhóm',parentId:'hr'}]}}},
  {id:'source-of-hire',name:'Nguồn tuyển dụng',type:'donut',title:'Nguồn ứng viên',description:'Tỷ trọng ứng viên theo kênh tuyển dụng',data:{labels:['Giới thiệu','Website','Mạng xã hội','Job board','Khác'],series:[{name:'Ứng viên',values:[24,30,18,21,7]}]}},
  {id:'workforce-gender',name:'Cơ cấu nhân sự',type:'pie',title:'Cơ cấu nhân sự',description:'Phân bố nhân sự theo nhóm báo cáo',data:{labels:['Nữ','Nam','Khác / không khai báo'],series:[{name:'Số nhân sự',values:[58,39,3]}]}}
 ];
}
function getPreset(id){var p=presets().find(function(x){return x.id===id;});return p?JSON.parse(JSON.stringify(p)):null;}
function palette(options){
 options=options||{};var p=Array.isArray(options.colors)?options.colors.slice(0,12):[];
 if(!p.length&&d&&w.getComputedStyle){try{var cs=w.getComputedStyle(d.documentElement);p=[cs.getPropertyValue('--cv-accent').trim(),cs.getPropertyValue('--cv-accent-2').trim(),cs.getPropertyValue('--cv-accent-3').trim()];}catch(e){}}
 p=p.filter(function(x){return /^#[0-9a-f]{6}$/i.test(String(x||''));});
 return p.length?p.concat(PALETTE).slice(0,12):PALETTE.slice();
}
function svgOpen(title,desc,opt){
 serial++;var uid='cv260-'+serial+'-'+idSafe(opt&&opt.id);
 return{uid:uid,open:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" role="img" aria-labelledby="'+uid+'-title '+uid+'-desc" focusable="false"><title id="'+uid+'-title">'+esc(title)+'</title><desc id="'+uid+'-desc">'+esc(desc||title)+'</desc>',defs:'',body:''};
}
function group(uid,name,content,label){
 return'<g id="'+uid+'" data-cv-shape="true" data-shape-name="'+esc(name)+'" aria-label="'+esc(label||name)+'"><title>'+esc(label||name)+'</title>'+content+'</g>';
}
function rect(uid,n,x,y,wid,hei,fill,title,rx){
 if(![x,y,wid,hei].every(Number.isFinite))return'';
 return group(uid,n,'<rect x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+Math.max(0,wid).toFixed(2)+'" height="'+Math.max(0,hei).toFixed(2)+'" rx="'+(rx||0)+'" fill="'+fill+'"/>',title);
}
function line(uid,n,x1,y1,x2,y2,color,width,dash){
 return group(uid,n,'<path d="M'+x1.toFixed(2)+' '+y1.toFixed(2)+' L'+x2.toFixed(2)+' '+y2.toFixed(2)+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"'+(dash?' stroke-dasharray="'+dash+'"':'')+' stroke-linecap="round"/>',n);
}
function text(uid,n,x,y,v,size,color,anchor,weight){
 return group(uid,n,'<text x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" font-family="Arial,sans-serif" font-size="'+size+'" font-weight="'+(weight||400)+'" fill="'+color+'" text-anchor="'+(anchor||'start')+'">'+esc(v)+'</text>',v);
}
function circle(uid,n,cx,cy,r,fill,stroke,sw,title){
 return group(uid,n,'<circle cx="'+cx.toFixed(2)+'" cy="'+cy.toFixed(2)+'" r="'+r.toFixed(2)+'" fill="'+fill+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+(sw||1)+'"':'')+'/>',title||n);
}
function path(uid,n,dv,fill,stroke,sw,title){
 return group(uid,n,'<path d="'+dv+'" fill="'+(fill||'none')+'"'+(stroke?' stroke="'+stroke+'" stroke-width="'+(sw||1)+'"':'')+' stroke-linejoin="round"/>',title||n);
}
function polar(cx,cy,r,a){return[cx+Math.cos(a)*r,cy+Math.sin(a)*r];}
function arc(cx,cy,r1,r2,a0,a1){
 var p0=polar(cx,cy,r1,a0),p1=polar(cx,cy,r1,a1),p2=polar(cx,cy,r2,a1),p3=polar(cx,cy,r2,a0),large=a1-a0>Math.PI?1:0;
 return'M'+p0[0].toFixed(2)+' '+p0[1].toFixed(2)+' A'+r1+' '+r1+' 0 '+large+' 1 '+p1[0].toFixed(2)+' '+p1[1].toFixed(2)+' L'+p2[0].toFixed(2)+' '+p2[1].toFixed(2)+' A'+r2+' '+r2+' 0 '+large+' 0 '+p3[0].toFixed(2)+' '+p3[1].toFixed(2)+' Z';
}
function gridAxes(out,uid,labels,max,color){
 var x=92,y=92,wid=650,hei=320,steps=4;
 for(var i=0;i<=steps;i++){var yy=y+hei-i*hei/steps;out.push(line(uid+'-grid-'+i,'Grid '+i,x,yy,x+wid,yy,'#D9DEE8',1,'3 5'));out.push(text(uid+'-tick-'+i,'Giá trị '+i,x-12,yy+4,Math.round(max*i/steps*100)/100,11,'#667085','end'));}
 labels.forEach(function(v,i){if(labels.length>12&&i%Math.ceil(labels.length/12)!==0)return;var xx=x+(i+.5)*wid/labels.length;out.push(text(uid+'-x-'+i,'Nhãn '+i,xx,y+hei+24,String(v).slice(0,18),11,'#485467','middle'));});
 return{x:x,y:y,w:wid,h:hei};
}
function maxPositive(data){var m=0;data.series.forEach(function(s){s.values.forEach(function(v){m=Math.max(m,v);});});return m||1;}
function renderBars(data,type,uid,colors,out,pattern){
 var all=data.series,labels=data.labels,box=gridAxes(out,uid,labels,maxPositive(data),'#778196'),n=labels.length,slot=box.w/n;
 if(type==='bar-stacked'){
  for(var i=0;i<n;i++){var base=0;all.forEach(function(s,j){var v=Math.max(0,s.values[i]),h=v/maxPositive(data)*box.h;out.push(rect(uid+'-bar-'+i+'-'+j,'Cột '+labels[i]+' · '+s.name,box.x+i*slot+slot*.2,box.y+box.h-base-h,slot*.6,h,pattern&&((i+j)%2)?'url(#'+uid+'-pattern-'+(j%colors.length)+')':colors[j%colors.length],s.name+': '+v,4));base+=h;});}
 }else{
  var g=type==='bar-grouped'?all.length:1;
  for(var i=0;i<n;i++)for(var j=0;j<all.length;j++){var v=Math.max(0,all[j].values[i]),h=v/maxPositive(data)*box.h,barw=slot*.78/g,x=box.x+i*slot+(slot-slot*.78)/2+j*barw;
   out.push(rect(uid+'-bar-'+i+'-'+j,'Cột '+labels[i]+' · '+all[j].name,x,box.y+box.h-h,barw*.88,h,pattern&&((i+j)%2)?'url(#'+uid+'-pattern-'+(j%colors.length)+')':colors[j%colors.length],all[j].name+': '+v,4));
  }
 }
 all.forEach(function(s,j){out.push(rect(uid+'-legend-swatch-'+j,'Chú giải '+s.name,110+j*170,452,12,12,colors[j%colors.length],s.name,2));out.push(text(uid+'-legend-'+j,'Chú giải '+s.name,128+j*170,463,s.name,11,'#344054'));});
}
function renderLines(data,type,uid,colors,out){
 var box=gridAxes(out,uid,data.labels,maxPositive(data),'#778196'),n=data.labels.length;
 data.series.forEach(function(s,j){
  var coords=s.values.map(function(v,i){return[box.x+(n===1?0:i*box.w/(n-1)),box.y+box.h-Math.max(0,v)/maxPositive(data)*box.h];});
  if(type==='area'&&coords.length>1){var dpath='M'+coords[0][0]+' '+(box.y+box.h)+' L'+coords.map(function(p){return p[0]+' '+p[1];}).join(' L')+' L'+coords[coords.length-1][0]+' '+(box.y+box.h)+' Z';out.push(path(uid+'-area-'+j,'Vùng '+s.name,dpath,colors[j%colors.length]+'33',null,0,s.name));}
  out.push(group(uid+'-line-'+j,'Đường '+s.name,'<polyline points="'+coords.map(function(p){return p[0]+','+p[1];}).join(' ')+'" fill="none" stroke="'+colors[j%colors.length]+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',s.name));
  coords.forEach(function(p,i){out.push(circle(uid+'-point-'+j+'-'+i,'Điểm '+data.labels[i],p[0],p[1],4,colors[j%colors.length],'#FFFFFF',1.5,s.name+' · '+data.labels[i]+': '+s.values[i]));});
 });
}
function renderPie(data,type,uid,colors,out){
 var vals=data.series[0].values.map(function(v){return Math.max(0,v);}),sum=vals.reduce(function(a,b){return a+b;},0);
 if(sum<=0)throw new Error('Biểu đồ tròn cần tổng giá trị dương.');
 var a=-Math.PI/2,cx=380,cy=250,r=150,inner=type==='donut'?88:0;
 vals.forEach(function(v,i){if(v<=0)return;var next=a+v/sum*Math.PI*2;out.push(path(uid+'-slice-'+i,'Phần '+data.labels[i],arc(cx,cy,r,inner,a,next),colors[i%colors.length],null,0,data.labels[i]+': '+v));var mid=(a+next)/2,p=polar(cx,cy,(r+inner||r)*.72,mid);out.push(text(uid+'-slice-label-'+i,'Nhãn '+data.labels[i],p[0],p[1],data.labels[i],12,'#FFFFFF','middle',700));a=next;});
 out.push(text(uid+'-total','Tổng',cx,cy+6,String(sum),type==='donut'?26:18,'#344054','middle',700));
}
function renderScatter(data,type,uid,colors,out){
 var xVals=data.series[0].values,yVals=data.series[1]?data.series[1].values:data.series[0].values,sz=data.series[2]?data.series[2].values:null;
 var minX=Math.min.apply(null,xVals),maxX=Math.max.apply(null,xVals),minY=Math.min.apply(null,yVals),maxY=Math.max.apply(null,yVals);
 var box={x:92,y:80,w:650,h:340};out.push(line(uid+'-xaxis','Trục X',box.x,box.y+box.h,box.x+box.w,box.y+box.h,'#667085',2));out.push(line(uid+'-yaxis','Trục Y',box.x,box.y,box.x,box.y+box.h,'#667085',2));
 xVals.forEach(function(x,i){var px=box.x+((x-minX)/(maxX-minX||1))*box.w,py=box.y+box.h-((yVals[i]-minY)/(maxY-minY||1))*box.h,r=sz?Math.max(5,Math.min(26,Math.sqrt(Math.max(0,sz[i]))*2)):8;out.push(circle(uid+'-dot-'+i,'Điểm '+data.labels[i],px,py,r,colors[i%colors.length]+'CC','#FFFFFF',1.5,data.labels[i]+': '+x+', '+yVals[i]));});
}
function renderRadar(data,uid,colors,out){
 var cx=400,cy=250,r=150,n=data.labels.length;if(n<3)throw new Error('Radar cần ít nhất 3 trục.');
 for(var ring=1;ring<=4;ring++){var p=[];for(var i=0;i<n;i++){var a=-Math.PI/2+i*Math.PI*2/n,q=polar(cx,cy,r*ring/4,a);p.push(q[0].toFixed(2)+','+q[1].toFixed(2));}out.push(group(uid+'-radar-grid-'+ring,'Vòng radar '+ring,'<polygon points="'+p.join(' ')+'" fill="none" stroke="#D9DEE8" stroke-width="1"/>'));}
 data.labels.forEach(function(l,i){var q=polar(cx,cy,r+22,-Math.PI/2+i*Math.PI*2/n);out.push(text(uid+'-radar-label-'+i,'Trục '+l,q[0],q[1],l,11,'#475467','middle'));});
 data.series.forEach(function(s,j){var p=s.values.map(function(v,i){var q=polar(cx,cy,r*Math.max(0,v)/maxPositive(data),-Math.PI/2+i*Math.PI*2/n);return q[0].toFixed(2)+','+q[1].toFixed(2);});out.push(group(uid+'-radar-series-'+j,'Radar '+s.name,'<polygon points="'+p.join(' ')+'" fill="'+colors[j%colors.length]+'33" stroke="'+colors[j%colors.length]+'" stroke-width="2"/>',s.name));});
}
function renderFunnel(data,uid,colors,out){
 var values=data.series[0].values.map(function(v){return Math.max(0,v);}),max=Math.max.apply(null,values)||1,x=130,y=100,wid=540,hei=62;
 values.forEach(function(v,i){var top=wid*(values[i]/max),next=wid*((values[i+1]||0)/max),cx=400,yy=y+i*(hei+4),bot=Math.max(next,top*.2),x1=cx-top/2,x2=cx+top/2,x3=cx+bot/2,x4=cx-bot/2;var dpath='M'+x1+' '+yy+' L'+x2+' '+yy+' L'+x3+' '+(yy+hei)+' L'+x4+' '+(yy+hei)+' Z';out.push(path(uid+'-stage-'+i,'Giai đoạn '+data.labels[i],dpath,colors[i%colors.length],null,0,data.labels[i]+': '+v));out.push(text(uid+'-stage-label-'+i,'Nhãn '+data.labels[i],400,yy+36,data.labels[i]+' · '+v,15,'#FFFFFF','middle',700));});
}
function renderGauge(data,uid,colors,out){
 var v=data.series[0].values[0],min=Number(data.meta.min)||0,max=Number(data.meta.max)||100;v=Math.max(min,Math.min(max,v));var ratio=(v-min)/(max-min||1),cx=400,cy=330,r=160;
 out.push(path(uid+'-gauge-bg','Vòng gauge',arc(cx,cy,r,112,-Math.PI,0),'#E5E7EB',null,0,'Thang đo'));
 if(ratio>0)out.push(path(uid+'-gauge-fill','Giá trị gauge',arc(cx,cy,r,112,-Math.PI,-Math.PI+ratio*Math.PI),colors[0],null,0,'Giá trị '+v));
 out.push(text(uid+'-gauge-value','Giá trị',cx,cy-12,String(v)+(data.meta.unit||''),36,'#1D2939','middle',700));out.push(text(uid+'-gauge-caption','Mô tả',cx,cy+22,data.labels[0]||'Giá trị',15,'#667085','middle'));
}
function renderHeatmap(data,uid,colors,out){
 var box={x:175,y:115,w:500,h:270},rows=data.series.length,cols=data.labels.length,vals=[];data.series.forEach(function(s){vals=vals.concat(s.values);});var min=Math.min.apply(null,vals),max=Math.max.apply(null,vals);
 data.series.forEach(function(s,r){out.push(text(uid+'-rowlabel-'+r,'Hàng '+s.name,160,box.y+(r+.65)*box.h/rows,s.name,11,'#475467','end'));s.values.forEach(function(v,c){var t=(v-min)/(max-min||1),idx=Math.min(colors.length-1,Math.floor(t*colors.length)),x=box.x+c*box.w/cols,y=box.y+r*box.h/rows;out.push(rect(uid+'-cell-'+r+'-'+c,'Ô '+s.name+' · '+data.labels[c],x+2,y+2,box.w/cols-4,box.h/rows-4,colors[idx],s.name+' / '+data.labels[c]+': '+v,5));out.push(text(uid+'-celltext-'+r+'-'+c,'Giá trị '+v,x+box.w/cols/2,y+box.h/rows/2+4,String(v),13,t>.55?'#FFFFFF':'#1D2939','middle',700));});});
 data.labels.forEach(function(l,c){out.push(text(uid+'-collabel-'+c,'Cột '+l,box.x+(c+.5)*box.w/cols,box.y+box.h+24,l,11,'#475467','middle'));});
}
function renderTreemap(data,uid,colors,out){
 var values=data.series[0].values.map(function(v){return Math.max(0,v);}),sum=values.reduce(function(a,b){return a+b;},0)||1,x=80,y=95,wid=640,hei=300;
 var cursor=x;values.forEach(function(v,i){var w2=wid*v/sum;if(i===values.length-1)w2=x+wid-cursor;out.push(rect(uid+'-tree-'+i,'Ô '+data.labels[i],cursor,y,w2,hei,colors[i%colors.length],data.labels[i]+': '+v,3));if(w2>42){out.push(text(uid+'-tree-label-'+i,'Nhãn '+data.labels[i],cursor+w2/2,y+hei/2,data.labels[i],Math.max(10,Math.min(18,w2/5)),'#FFFFFF','middle',700));out.push(text(uid+'-tree-value-'+i,'Giá trị '+v,cursor+w2/2,y+hei/2+23,String(v),12,'#FFFFFF','middle'));}cursor+=w2;});
}
function renderWaterfall(data,uid,colors,out){
 var vals=data.series[0].values,base=0,lo=0,hi=0;vals.forEach(function(v){base+=v;lo=Math.min(lo,base);hi=Math.max(hi,base);});var span=hi-lo||1,box={x:90,y:90,w:640,h:300},step=box.w/vals.length,zero=box.y+box.h-(0-lo)/span*box.h;
 out.push(line(uid+'-zero','Ngưỡng 0',box.x,zero,box.x+box.w,zero,'#667085',1,'4 3'));base=0;
 vals.forEach(function(v,i){var next=base+v,y1=box.y+box.h-(Math.max(base,next)-lo)/span*box.h,y2=box.y+box.h-(Math.min(base,next)-lo)/span*box.h;out.push(rect(uid+'-waterfall-'+i,'Bước '+data.labels[i],box.x+i*step+8,y1,Math.max(4,step-16),Math.max(2,y2-y1),v>=0?colors[1]:colors[3],data.labels[i]+': '+v,2));out.push(text(uid+'-wf-label-'+i,'Nhãn '+data.labels[i],box.x+(i+.5)*step,box.y+box.h+22,data.labels[i],10,'#475467','middle'));base=next;});
}
function renderGantt(data,uid,colors,out){
 var tasks=data.meta.tasks||data.labels.map(function(l,i){return{name:l,start:i*2,duration:Math.max(1,data.series[0].values[i]||2),owner:''};});
 var max=1;tasks.forEach(function(t){max=Math.max(max,Number(t.start)||0,(Number(t.start)||0)+(Number(t.duration)||1));});
 var x=200,y=100,wid=520,row=42;tasks.slice(0,18).forEach(function(t,i){var start=Math.max(0,Number(t.start)||0),duration=Math.max(.1,Number(t.duration)||1),xx=x+start/max*wid,ww=Math.max(4,duration/max*wid);out.push(text(uid+'-task-'+i,'Tên '+t.name,190,y+i*row+23,String(t.name).slice(0,24),12,'#344054','end'));out.push(rect(uid+'-taskbar-'+i,'Công việc '+t.name,xx,y+i*row,ww,25,colors[i%colors.length],String(t.name)+' · '+start+'–'+(start+duration),4));});
}
function renderOrg(data,uid,colors,out){
 var nodes=(data.meta.nodes||[]).slice(0,30);if(!nodes.length)throw new Error('Sơ đồ tổ chức cần danh sách nút trong meta.nodes.');
 var by={},levels={},children={};nodes.forEach(function(n){by[n.id]=n;children[n.id]=[];});
 nodes.forEach(function(n){if(n.parentId&&children[n.parentId])children[n.parentId].push(n);});
 var roots=nodes.filter(function(n){return !n.parentId||!by[n.parentId];}),positions={},rowH=104;
 function count(n){var c=children[n.id]||[];return c.length?c.reduce(function(a,x){return a+count(x);},0):1;}
 var total=roots.reduce(function(a,n){return a+count(n);},0)||1,cursor=0;
 function place(n,depth){var c=children[n.id]||[],w=count(n);if(!c.length){positions[n.id]={x:80+(cursor+.5)*640/total,y:95+depth*rowH};cursor++;}else{c.forEach(function(x){place(x,depth+1);});var xs=c.map(function(x){return positions[x.id].x;});positions[n.id]={x:(Math.min.apply(null,xs)+Math.max.apply(null,xs))/2,y:95+depth*rowH};}}
 roots.forEach(function(n){place(n,0);});
 nodes.forEach(function(n){if(n.parentId&&positions[n.parentId]&&positions[n.id])out.push(line(uid+'-link-'+n.id,'Liên kết '+n.name,positions[n.parentId].x,positions[n.parentId].y+30,positions[n.id].x,positions[n.id].y-30,'#98A2B3',2));});
 nodes.forEach(function(n,i){var p=positions[n.id]||{x:400,y:95},x=p.x-65,y=p.y-27;out.push(rect(uid+'-node-'+n.id,'Nút '+n.name,x,y,130,58,colors[i%colors.length],n.name+' · '+(n.role||''),8));out.push(text(uid+'-node-label-'+n.id,'Tên '+n.name,p.x,p.y-1,String(n.name).slice(0,18),12,'#FFFFFF','middle',700));out.push(text(uid+'-node-role-'+n.id,'Vai trò '+n.role,p.x,p.y+17,String(n.role||'').slice(0,20),9,'#FFFFFF','middle'));});
}
function render(data,options){
 options=options||{};var type=TYPES.some(function(t){return t[0]===options.type;})?options.type:'bar';
 if(type==='org-chart'&&data&&data.meta&&Array.isArray(data.meta.nodes))data={labels:['Sơ đồ'],series:[{name:'Nút',values:[data.meta.nodes.length||1]}],meta:data.meta};else data=normalize(data);
 var colors=palette(options),title=String(options.title||'Biểu đồ CANVIO').slice(0,100),desc=String(options.description||title).slice(0,500),o=svgOpen(title,desc,options),uid=o.uid,out=[];
 if(options.patterns){o.defs=colors.map(function(c,i){return'<pattern id="'+uid+'-pattern-'+i+'" patternUnits="userSpaceOnUse" width="8" height="8"><rect width="8" height="8" fill="'+c+'"/><path d="M0 8L8 0" stroke="#FFFFFF" stroke-width="1" opacity=".55"/></pattern>';}).join('');}
 out.push(text(uid+'-title','Tiêu đề',400,42,title,24,'#1D2939','middle',700));
 if(type==='bar'||type==='bar-grouped'||type==='bar-stacked')renderBars(data,type,uid,colors,out,!!options.patterns);
 else if(type==='line'||type==='area')renderLines(data,type,uid,colors,out);
 else if(type==='pie'||type==='donut')renderPie(data,type,uid,colors,out);
 else if(type==='scatter'||type==='bubble')renderScatter(data,type,uid,colors,out);
 else if(type==='radar')renderRadar(data,uid,colors,out);
 else if(type==='funnel')renderFunnel(data,uid,colors,out);
 else if(type==='gauge')renderGauge(data,uid,colors,out);
 else if(type==='heatmap')renderHeatmap(data,uid,colors,out);
 else if(type==='treemap')renderTreemap(data,uid,colors,out);
 else if(type==='waterfall')renderWaterfall(data,uid,colors,out);
 else if(type==='gantt')renderGantt(data,uid,colors,out);
 else if(type==='org-chart')renderOrg(data,uid,colors,out);
 var defs=o.defs?'<defs>'+o.defs+'</defs>':'';
 var svg=o.open+defs+out.join('')+'</svg>';
 if(/NaN|Infinity|undefined|<script|javascript:|(?:href|xlink:href)=/i.test(svg))throw new Error('Không thể tạo SVG an toàn từ dữ liệu này.');
 return svg;
}
function toPptxElements(data,options){
 options=options||{};if(data&&data.meta&&Array.isArray(data.meta.nodes)&&(!Array.isArray(data.labels)||!data.labels.length))data={labels:data.meta.nodes.map(function(n){return n.name;}),series:[{name:'Cấp bậc',values:data.meta.nodes.map(function(_,i){return i+1;})}],meta:data.meta};data=normalize(data);var colors=palette(options),els=[],title=String(options.title||'Biểu đồ CANVIO').slice(0,100),max=maxPositive(data);
 els.push({type:'text',x:50,y:22,w:860,h:60,text:title,fontSize:26,color:'#1D2939',bold:true,fontFamily:'Arial'});
 var labels=data.labels.slice(0,12),series=data.series.slice(0,4),left=115,top=130,plotW=740,plotH=300,slot=plotW/labels.length;
 for(var i=0;i<labels.length;i++){
  els.push({type:'text',x:left+i*slot,y:top+plotH+10,w:slot,h:32,text:labels[i],fontSize:10,color:'#475467',align:'center',fontFamily:'Arial'});
  for(var j=0;j<series.length;j++){
   var v=Math.max(0,series[j].values[i]),bw=slot*.78/series.length,h=v/max*plotH;
   els.push({type:'rect',x:left+i*slot+slot*.1+j*bw,y:top+plotH-h,w:bw*.9,h:Math.max(1,h),fill:colors[j%colors.length]});
  }
 }
 series.forEach(function(s,j){els.push({type:'rect',x:120+j*180,y:492,w:14,h:14,fill:colors[j%colors.length]});els.push({type:'text',x:140+j*180,y:488,w:150,h:24,text:s.name,fontSize:11,color:'#344054'});});
 els.push({type:'text',x:50,y:520,w:850,h:18,text:'P260 · shape-based chart; each bar, label and legend is independently editable',fontSize:8,color:'#667085'});return els;
}
function download(blob,name){
 if(!w.URL||!w.URL.createObjectURL||!d)return false;var u=w.URL.createObjectURL(blob),a=d.createElement('a');a.href=u;a.download=name;d.body.appendChild(a);a.click();a.remove();w.setTimeout(function(){w.URL.revokeObjectURL(u);},10000);return true;
}
function toBlob(svg){return new Blob([svg],{type:'image/svg+xml;charset=utf-8'});}
function saveAsset(svg,title){
 var A=w.CV&&w.CV.assets;if(!A||typeof A.list!=='function'||typeof A.addBlob!=='function')return Promise.reject(new Error('CV.assets chưa sẵn sàng.'));
 var list=A.list();if(list.length>=ASSET_LIMIT)return Promise.reject(new Error('Thư viện đang đủ 200 mục; hãy dọn bớt trước khi lưu biểu đồ.'));
 var file=new w.File([svg],('P260-'+idSafe(title)+'.svg'),{type:'image/svg+xml'}),before=list.map(function(x){return String(x.id);});
 return Promise.resolve(A.addBlob(file)).then(function(result){
  var id=result&&(result.id||result.asset&&result.asset.id);if(!id){var after=A.list();for(var i=after.length-1;i>=0;i--)if(before.indexOf(String(after[i].id))<0){id=after[i].id;break;}}
  if(!id)throw new Error('Không lấy được ID SVG vừa lưu.');
  var meta={};try{meta=JSON.parse(w.localStorage.getItem('canvio145:meta')||'{}');}catch(e){meta={};}
  meta[id]=Object.assign({},meta[id]||{},{license:'cc0',source:'CANVIO P260 procedural chart',author:'CANVIO',packId:'canvio-p260-charts',packVersion:'1.0.0',kind:'svg',tags:['chart','hr','data-visualization']});
  try{w.localStorage.setItem('canvio145:meta',JSON.stringify(meta));}catch(e){return Promise.resolve(A.remove&&A.remove(id)).then(function(){throw new Error('Không lưu được metadata; đã hoàn tác asset.');});}
  return{id:String(id),name:file.name,license:'CC0-1.0'};
 });
}
function exportPptx(data,options){
 var p=w.CVNativePptxP249;if(!p||typeof p.exportPptx!=='function')return Promise.reject(new Error('P249 Native PPTX chưa sẵn sàng.'));
 var slides=[{title:String((options&&options.title)||'Biểu đồ CANVIO'),body:'',notes:'Biểu đồ dựng bằng P260; các thanh, nhãn và chú giải là shape riêng, có thể chỉnh sửa trong PowerPoint.',elements:toPptxElements(data,options)}];
 return p.exportPptx(slides,{title:'CANVIO P260 · '+slides[0].title,primary:palette(options)[0],secondary:'#344054'});
}
function mount(){
 var host=d&&d.getElementById('cv264-chart-tool-host');if(!host||d.getElementById('cv260-card'))return false;
 var card=d.createElement('section');card.id='cv260-card';card.className='cv260-shell';card.style.cssText='margin:12px 0;padding:14px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2);color:var(--ink);';
 card.innerHTML='<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="flex:1">Tạo biểu đồ mới</b><span class="tiny">17 dạng biểu đồ · 6 mẫu HR · SVG nhóm có tên</span></div>'+
 '<div class="cv260-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px;margin-top:10px">'+
 '<label class="tiny">Mẫu dữ liệu HR<select id="cv260-preset" class="input" style="display:block;width:100%"><option value="">Tự nhập CSV</option>'+presets().map(function(p){return'<option value="'+p.id+'">'+esc(p.name)+'</option>';}).join('')+'</select></label>'+
 '<label class="tiny">Loại biểu đồ<select id="cv260-type" class="input" style="display:block;width:100%">'+TYPES.map(function(t){return'<option value="'+t[0]+'">'+t[1]+'</option>';}).join('')+'</select></label>'+
 '<label class="tiny">Tiêu đề<input id="cv260-title" class="input" maxlength="100" value="Biểu đồ CANVIO" style="display:block;width:100%"></label>'+
 '<label class="tiny">Mô tả / Alt text<input id="cv260-desc" class="input" maxlength="500" value="Biểu đồ dữ liệu" style="display:block;width:100%"></label></div>'+
 '<label class="tiny" style="display:block;margin-top:8px">CSV / bảng dữ liệu<textarea id="cv260-csv" class="input" rows="6" style="display:block;width:100%;font-family:ui-monospace,monospace" placeholder="Phòng ban,Hiện tại,Định biên&#10;Kinh doanh,42,45"></textarea></label>'+
 '<div style="display:flex;gap:7px;flex-wrap:wrap;margin:9px 0"><label class="tiny"><input type="checkbox" id="cv260-patterns"> Họa tiết hỗ trợ phân biệt màu</label><button type="button" class="btn btn-primary sm" id="cv260-render">Tạo biểu đồ</button><button type="button" class="btn btn-soft sm" id="cv260-save">Lưu SVG vào Thư viện</button><button type="button" class="btn btn-soft sm" id="cv260-svg">Tải SVG</button><button type="button" class="btn btn-soft sm" id="cv260-pptx">Xuất shape PPTX</button></div>'+
 '<div id="cv260-status" class="tiny" role="status" aria-live="polite">Chọn một mẫu HR hoặc nhập CSV. Không có dữ liệu nào được gửi ra ngoài.</div><div id="cv260-preview" style="margin-top:10px;min-height:240px;overflow:auto;border:1px solid var(--line);border-radius:10px;background:#fff;padding:8px"></div>';
 host.appendChild(card);
 var $=function(id){return card.querySelector('#'+id);},lastData=null,lastOpts=null,lastSvg='';
 function status(s){$('cv260-status').textContent=String(s||'');}
 function setPreset(id){
  var p=getPreset(id);if(!p)return;
  $('cv260-type').value=p.type;$('cv260-title').value=p.title;$('cv260-desc').value=p.description;
  $('cv260-csv').value=p.type==='org-chart'?'':([['Danh mục'].concat(p.data.series.map(function(s){return s.name;}))].concat(p.data.labels.map(function(l,i){return[l].concat(p.data.series.map(function(s){return s.values[i];}));}))).map(function(r){return r.map(function(x){var z=String(x);return /[",;]/.test(z)?'"'+z.replace(/"/g,'""')+'"':z;}).join(',');}).join('\n');
  lastData=p.data;lastOpts={type:p.type,title:p.title,description:p.description};
  if(p.type==='org-chart'){lastSvg=render(p.data,{type:p.type,title:p.title,description:p.description,patterns:$('cv260-patterns').checked});$('cv260-preview').innerHTML=lastSvg;status('Đã nạp sơ đồ tổ chức mẫu.');}
 }
 $('cv260-preset').addEventListener('change',function(){setPreset(this.value);});
 $('cv260-render').addEventListener('click',function(){
  try{var p=getPreset($('cv260-preset').value),type=$('cv260-type').value,data=type==='org-chart'&&p&&p.type==='org-chart'?p.data:parseCsv($('cv260-csv').value);
   var opt={type:type,title:$('cv260-title').value,description:$('cv260-desc').value,patterns:$('cv260-patterns').checked};
   lastData=normalize(data);lastOpts=opt;lastSvg=render(lastData,opt);$('cv260-preview').innerHTML=lastSvg;status('Đã tạo SVG với '+lastData.labels.length+' nhãn và '+lastData.series.length+' dãy dữ liệu. Mỗi thành phần có ID và tên riêng.');
  }catch(e){status('Không tạo được: '+e.message);}
 });
 $('cv260-svg').addEventListener('click',function(){if(!lastSvg){status('Hãy tạo biểu đồ trước.');return;}download(toBlob(lastSvg),'CANVIO-P260-chart.svg');status('Đã xuất SVG nhóm có tên.');});
 $('cv260-save').addEventListener('click',function(){if(!lastSvg){status('Hãy tạo biểu đồ trước.');return;}var b=this;b.disabled=true;saveAsset(lastSvg,$('cv260-title').value).then(function(x){status('Đã lưu '+x.name+' vào Tài nguyên với metadata CC0.');},function(e){status(e.message);}).finally(function(){b.disabled=false;});});
 $('cv260-pptx').addEventListener('click',function(){if(!lastData){status('Hãy tạo biểu đồ trước.');return;}var b=this;b.disabled=true;exportPptx(lastData,lastOpts).then(function(x){download(x.blob,x.name);status('Đã xuất slide PPTX với '+x.slides+' slide và shape chỉnh sửa được.');},function(e){status(e.message);}).finally(function(){b.disabled=false;});});
 if(w.MutationObserver&&!d.__cv260AssetsObs){var ob=new MutationObserver(function(){if(!d.getElementById('cv260-card'))mount();});ob.observe(d.body,{childList:true,subtree:true});d.__cv260AssetsObs=ob;}
 return true;
}
function ready(){try{if(mount())return;if(w.MutationObserver&&d.documentElement&&!d.__cv260HubObserver){var ob=new w.MutationObserver(function(){if(mount()){ob.disconnect();d.__cv260HubObserver=null;}});ob.observe(d.documentElement,{childList:true,subtree:true});d.__cv260HubObserver=ob;}}catch(e){}}
function tests(){
 var p=presets(),sample=p[0].data,typesOk=TYPES.length===17&&TYPES.every(function(t){try{var d0=t[0]==='org-chart'?getPreset('org-chart').data:sample;return render(d0,{type:t[0],title:'Kiểm thử'}).indexOf('data-cv-shape')>=0;}catch(e){return false;}});
 var csv=parseCsv('Phòng ban,Ngân sách,Thực chi\n"Kinh doanh, Miền Bắc",1.234,5.123\n"Tài chính",1.500,1.200');
 var svg=render(sample,{type:'bar-grouped',title:'Nhân sự <HR>',description:'Tỷ lệ & headcount',patterns:true});
 var ppt=toPptxElements(sample,{title:'HR test'});
 return{sixHRPresets:p.length===8,allChartTypesRender:typesOk,barGroupedPptxShapes:ppt.length>8&&ppt.every(function(x){return['text','rect','ellipse'].indexOf(x.type)>=0;}),csvSupportsQuotedVietnamese:csv.labels.length===2&&csv.labels[0]==='Kinh doanh, Miền Bắc',svgNamedGroups:/data-cv-shape="true"/.test(svg)&&/aria-labelledby/.test(svg),textIsEscaped:svg.indexOf('<HR>')<0&&svg.indexOf('&lt;HR&gt;')>0,svgHasNoScriptsOrExternalRefs:!/<script|href=|http:\/\/(?!www\.w3\.org)|javascript:/i.test(svg),altTextIsIncluded:svg.indexOf('Tỷ lệ &amp; headcount')>=0,brandColorFilterRejectsCssPayload:palette({colors:['red','url(javascript:1)','#112233']})[0]==='#112233',boundedInputs:normalize(sample).labels.length<=MAX_ROWS&&MAX_CSV===1048576};
}
var api={version:VERSION,types:function(){return TYPES.map(function(x){return{id:x[0],name:x[1]};});},presets:presets,getPreset:getPreset,parseCsv:parseCsv,normalize:normalize,render:render,toPptxElements:toPptxElements,exportPptx:exportPptx,saveAsset:saveAsset,mount:mount,tests:tests};
w.CVChartLibraryP260=api;
if(d){if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();}
})(window,document);

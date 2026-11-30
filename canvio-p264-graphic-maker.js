/* CANVIO P264G — original, code-generated backgrounds, shapes, frames and infographics.
 * No downloads and no third-party artwork. Output is an editable SVG added to CV.assets as CC0.
 */
(function(w,d){
'use strict';
if(!w||!d||w.CVGraphicMakerP264)return;
var PALETTES={
 'Chàm & cam':['#1e3a8a','#f97316','#38bdf8','#f8fafc'],'Sen hồng':['#9d174d','#f472b6','#fbbf24','#fff7f9'],'Lá non':['#14532d','#22c55e','#eab308','#f7fdf4'],
 'Biển xanh':['#0c4a6e','#0ea5e9','#2dd4bf','#f0f9ff'],'Tím đêm':['#312e81','#8b5cf6','#ec4899','#f5f3ff'],'Đất nung':['#7c2d12','#ea580c','#65a30d','#fffbeb'],'Đỏ Tết':['#991b1b','#dc2626','#f59e0b','#fff7ed'],'Than & chanh':['#111827','#4b5563','#a3e635','#f9fafb']
};
var SIZES={square:[1080,1080,'Vuông 1080×1080'],wide:[1920,1080,'Ngang 1920×1080'],tall:[1080,1920,'Dọc 1080×1920']};
var FONT="'Be Vietnam Pro',Inter,'Segoe UI',Arial,sans-serif";
function esc(s){return String(s==null?'':s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function rng(seed){var a=(Number(seed)||1)>>>0;return function(){a=(a+0x6D2B79F5)>>>0;var t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function f(n){return Math.round(n*10)/10;}
function lum(h){var v=[1,3,5].map(function(i){var c=parseInt(h.slice(i,i+2),16)/255;return c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4);});return .2126*v[0]+.7152*v[1]+.0722*v[2];}
function on(h){return lum(h)>.3?'#111827':'#ffffff';}
function rect(x,y,wd,h,fill,rx,extra){return'<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(wd)+'" height="'+f(h)+'" rx="'+f(rx||0)+'" fill="'+fill+'"'+(extra||'')+'/>';}
function circle(x,y,r,fill,extra){return'<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+fill+'"'+(extra||'')+'/>';}
function path(dd,fill,extra){return'<path d="'+dd+'" fill="'+fill+'"'+(extra||'')+'/>';}
// Wraps by estimated glyph width so long Vietnamese labels stay inside their box.
function wrap(s,width,size,max){
 var per=Math.max(4,Math.floor(width/(size*.56))),lines=[],cur='';
 String(s||'').split(/\s+/).filter(Boolean).forEach(function(word){
  while(word.length>per){if(cur){lines.push(cur);cur='';}lines.push(word.slice(0,per));word=word.slice(per);}
  if(!cur)cur=word;else if((cur+' '+word).length<=per)cur+=' '+word;else{lines.push(cur);cur=word;}
 });
 if(cur)lines.push(cur);
 if(lines.length>max){lines=lines.slice(0,max);lines[max-1]=lines[max-1].slice(0,Math.max(1,per-1))+'…';}
 return lines;
}
function text(s,x,y,width,size,fill,o){
 o=o||{};var lines=wrap(s,width,size,o.max||2),lh=size*1.25,top=o.middle?y-(lines.length-1)*lh/2:y;
 return lines.map(function(l,i){return'<text x="'+f(x)+'" y="'+f(top+i*lh)+'" font-size="'+f(size)+'" font-weight="'+(o.weight||500)+'" fill="'+fill+'" text-anchor="'+(o.anchor||'middle')+'"'+(o.middle?' dominant-baseline="middle"':'')+'>'+esc(l)+'</text>';}).join('');
}
function parse(raw,min,max){
 var rows=String(raw||'').split('\n').map(function(l){return l.trim();}).filter(Boolean).slice(0,max).map(function(l){var i=l.indexOf('|');return i<0?{a:l,b:''}:{a:l.slice(0,i).trim(),b:l.slice(i+1).trim()};});
 while(rows.length<min)rows.push({a:'Mục '+(rows.length+1),b:''});
 return rows;
}
var T=[];
function add(id,group,label,draw,opt){T.push(Object.assign({id:id,group:group,label:label,draw:draw},opt||{}));}
/* ---------- backgrounds ---------- */
add('bg-blobs','Nền','Mảng màu mềm',function(c){var defs='',s='';for(var i=0;i<6;i++){var col=c.p[i%3],id='cvg'+i;defs+='<radialGradient id="'+id+'"><stop offset="0" stop-color="'+col+'" stop-opacity="0.8"/><stop offset="1" stop-color="'+col+'" stop-opacity="0"/></radialGradient>';s+=circle(c.r()*c.w,c.r()*c.h,c.m*(.35+c.r()*.35),'url(#'+id+')');}return'<defs>'+defs+'</defs>'+rect(0,0,c.w,c.h,c.p[3])+s;});
add('bg-waves','Nền','Sóng lớp',function(c){var s=rect(0,0,c.w,c.h,c.p[3]),cols=[c.p[2],c.p[1],c.p[0]];cols.forEach(function(col,i){var base=c.h*(.55+i*.13),amp=c.h*(.04+c.r()*.07),dd='M0 '+f(base),n=3,seg=c.w/n;for(var k=0;k<n;k++){var up=i%2?1:-1;dd+=' C'+f(seg*k+seg*.35)+' '+f(base+up*amp)+' '+f(seg*k+seg*.65)+' '+f(base-up*amp)+' '+f(seg*(k+1))+' '+f(base);}s+=path(dd+' L'+c.w+' '+c.h+' L0 '+c.h+' Z',col);});return s;});
add('bg-dots','Nền','Chấm bi',function(c){var step=c.m/(10+Math.floor(c.r()*8)),s=rect(0,0,c.w,c.h,c.p[3]),row=0;for(var y=step/2;y<c.h;y+=step,row++)for(var x=step/2+(row%2?step/2:0);x<c.w;x+=step)s+=circle(x,y,step*(.1+.12*(x/c.w)),c.p[(row%7===3)?1:0],' opacity="0.75"');return s;});
add('bg-grid','Nền','Lưới kỹ thuật',function(c){var step=c.m/(12+Math.floor(c.r()*8)),s=rect(0,0,c.w,c.h,c.p[0]),i;for(i=0;i<=c.w;i+=step)s+=rect(i,0,2,c.h,c.p[2],0,' opacity="0.22"');for(i=0;i<=c.h;i+=step)s+=rect(0,i,c.w,2,c.p[2],0,' opacity="0.22"');for(i=0;i<9;i++)s+=rect(Math.floor(c.r()*c.w/step)*step,Math.floor(c.r()*c.h/step)*step,step,step,c.p[1],0,' opacity="0.5"');return s;});
add('bg-stripes','Nền','Sọc chéo',function(c){var step=c.m/(6+Math.floor(c.r()*7)),s=rect(0,0,c.w,c.h,c.p[3]),i=0;for(var x=-c.h;x<c.w;x+=step,i++)s+=path('M'+f(x)+' '+c.h+' L'+f(x+c.h)+' 0 L'+f(x+c.h+step*.5)+' 0 L'+f(x+step*.5)+' '+c.h+' Z',c.p[i%3],' opacity="'+(i%3===0?.9:.55)+'"');return s;});
add('bg-rays','Nền','Tia toả',function(c){var cx=c.w*(.25+c.r()*.5),cy=c.h*(.55+c.r()*.4),R=c.w+c.h,n=18+Math.floor(c.r()*14),s=rect(0,0,c.w,c.h,c.p[1]);for(var i=0;i<n;i++){var a=i/n*6.2832,b=a+3.1416/n;s+=path('M'+f(cx)+' '+f(cy)+' L'+f(cx+R*Math.cos(a))+' '+f(cy+R*Math.sin(a))+' L'+f(cx+R*Math.cos(b))+' '+f(cy+R*Math.sin(b))+' Z',c.p[3],' opacity="0.28"');}return s+circle(cx,cy,c.m*.12,c.p[2]);});
add('bg-triangles','Nền','Tam giác ghép',function(c){var n=6+Math.floor(c.r()*4),sx=c.w/n,rows=Math.ceil(c.h/sx),sy=c.h/rows,s=rect(0,0,c.w,c.h,c.p[0]);for(var j=0;j<rows;j++)for(var i=0;i<n;i++){var x=i*sx,y=j*sy,flip=c.r()>.5;s+=path(flip?'M'+f(x)+' '+f(y)+'h'+f(sx)+'v'+f(sy)+'Z':'M'+f(x)+' '+f(y)+'v'+f(sy)+'h'+f(sx)+'Z',c.p[Math.floor(c.r()*3)],' opacity="'+f(.35+c.r()*.6)+'"');}return s;});
add('bg-confetti','Nền','Pháo giấy',function(c){var s=rect(0,0,c.w,c.h,c.p[3]);for(var i=0;i<160;i++){var x=c.r()*c.w,y=c.r()*c.h,z=c.m*(.008+c.r()*.018),col=c.p[Math.floor(c.r()*3)];s+=c.r()>.55?circle(x,y,z*.6,col):'<g transform="rotate('+f(c.r()*360)+' '+f(x)+' '+f(y)+')">'+rect(x,y,z*2.2,z*.8,col,z*.2)+'</g>';}return s;});
/* ---------- shapes and decorations (transparent background) ---------- */
function blobPath(cx,cy,R,r,n){var pts=[],i;for(i=0;i<n;i++){var a=i/n*6.2832,k=R*(.72+r()*.28);pts.push([cx+k*Math.cos(a),cy+k*Math.sin(a)]);}var dd='';for(i=0;i<n;i++){var p0=pts[(i+n-1)%n],p1=pts[i],p2=pts[(i+1)%n],p3=pts[(i+2)%n];if(!i)dd='M'+f(p1[0])+' '+f(p1[1]);dd+=' C'+f(p1[0]+(p2[0]-p0[0])/6)+' '+f(p1[1]+(p2[1]-p0[1])/6)+' '+f(p2[0]-(p3[0]-p1[0])/6)+' '+f(p2[1]-(p3[1]-p1[1])/6)+' '+f(p2[0])+' '+f(p2[1]);}return dd+' Z';}
function star(cx,cy,R,inner,n){var dd='';for(var i=0;i<n*2;i++){var a=i/(n*2)*6.2832-1.5708,k=i%2?inner:R;dd+=(i?' L':'M')+f(cx+k*Math.cos(a))+' '+f(cy+k*Math.sin(a));}return dd+' Z';}
add('sh-blob','Hình & nhãn','Khối hữu cơ',function(c){var m=c.m;return path(blobPath(c.w/2,c.h/2,m*.42,c.r,7),c.p[1])+path(blobPath(c.w/2,c.h/2,m*.3,c.r,6),c.p[2],' opacity="0.7"')+text(c.title,c.w/2,c.h/2,m*.45,m*.065,on(c.p[1]),{weight:800,max:3,middle:true});},{title:'Nội dung nổi bật'});
add('sh-burst','Hình & nhãn','Nhãn khuyến mãi',function(c){var m=c.m,n=14+Math.floor(c.r()*14);return path(star(c.w/2,c.h/2,m*.44,m*.37,n),c.p[1])+circle(c.w/2,c.h/2,m*.31,'none',' stroke="'+on(c.p[1])+'" stroke-width="'+f(m*.008)+'" stroke-dasharray="'+f(m*.02)+' '+f(m*.012)+'"')+text(c.title,c.w/2,c.h/2,m*.46,m*.1,on(c.p[1]),{weight:900,max:3,middle:true});},{title:'GIẢM 50%'});
add('sh-badge','Hình & nhãn','Huy hiệu tròn',function(c){var m=c.m,x=c.w/2,y=c.h/2;return path('M'+f(x-m*.18)+' '+f(y+m*.2)+' l'+f(-m*.08)+' '+f(m*.26)+' l'+f(m*.11)+' '+f(-m*.06)+' l'+f(m*.07)+' '+f(m*.08)+' l'+f(m*.06)+' '+f(-m*.24)+' Z',c.p[2])+path('M'+f(x+m*.18)+' '+f(y+m*.2)+' l'+f(m*.08)+' '+f(m*.26)+' l'+f(-m*.11)+' '+f(-m*.06)+' l'+f(-m*.07)+' '+f(m*.08)+' l'+f(-m*.06)+' '+f(-m*.24)+' Z',c.p[2])+circle(x,y,m*.34,c.p[0])+circle(x,y,m*.3,'none',' stroke="'+c.p[2]+'" stroke-width="'+f(m*.012)+'"')+text(c.title,x,y,m*.44,m*.075,on(c.p[0]),{weight:800,max:3,middle:true});},{title:'Nhân viên xuất sắc'});
add('sh-ribbon','Hình & nhãn','Ruy băng tiêu đề',function(c){var m=c.m,y=c.h/2,hh=m*.12,l=c.w*.1,r=c.w*.9;function tail(x,dir){return path('M'+f(x)+' '+f(y-hh*.55)+' h'+f(dir*m*.14)+' l'+f(-dir*m*.05)+' '+f(hh*.8)+' l'+f(dir*m*.05)+' '+f(hh*.8)+' h'+f(-dir*m*.14)+' Z',c.p[1]);}return tail(l+m*.04,-1)+tail(r-m*.04,1)+rect(l,y-hh,r-l,hh*2,c.p[0],m*.012)+text(c.title,c.w/2,y,(r-l)*.9,m*.075,on(c.p[0]),{weight:800,max:2,middle:true});},{title:'Chúc mừng sinh nhật'});
add('sh-speech','Hình & nhãn','Bong bóng thoại',function(c){var m=c.m,x=c.w*.1,y=c.h*.5-m*.28,wd=c.w*.8,h=m*.5;return path('M'+f(x+wd*.18)+' '+f(y+h-2)+' l'+f(-m*.04)+' '+f(m*.14)+' l'+f(m*.18)+' '+f(-m*.14)+' Z',c.p[0])+rect(x,y,wd,h,c.p[0],m*.08)+text(c.title,c.w/2,y+h/2,wd*.82,m*.065,on(c.p[0]),{weight:700,max:4,middle:true});},{title:'Bạn đã sẵn sàng chưa?'});
add('sh-frame','Hình & nhãn','Khung viền',function(c){var m=c.m,a=m*.045,s=rect(a,a,c.w-a*2,c.h-a*2,'none',m*.04,' stroke="'+c.p[0]+'" stroke-width="'+f(m*.018)+'"')+rect(a*1.9,a*1.9,c.w-a*3.8,c.h-a*3.8,'none',m*.025,' stroke="'+c.p[1]+'" stroke-width="'+f(m*.005)+'"');[[a,a],[c.w-a,a],[a,c.h-a],[c.w-a,c.h-a]].forEach(function(q){s+=path(star(q[0],q[1],m*.045,m*.018,4+Math.floor(c.r()*5)),c.p[2]);});return s;});
add('sh-divider','Hình & nhãn','Đường chia trang trí',function(c){var m=c.m,y=c.h/2,x0=c.w*.08,x1=c.w*.92,n=8,seg=(x1-x0)/n,dd='M'+f(x0)+' '+f(y);for(var i=0;i<n;i++)dd+=' q'+f(seg/2)+' '+f((i%2?1:-1)*m*(.03+c.r()*.03))+' '+f(seg)+' 0';return path(dd,'none',' stroke="'+c.p[0]+'" stroke-width="'+f(m*.012)+'" stroke-linecap="round"')+circle(x0,y,m*.018,c.p[1])+circle(x1,y,m*.018,c.p[1]);});
/* ---------- infographics ---------- */
function head(c){c.top=c.title?c.m*.2:c.m*.07;return rect(0,0,c.w,c.h,c.p[3])+(c.title?text(c.title,c.w/2,c.m*.1,c.w*.9,c.m*.055,c.p[0],{weight:800,max:2,middle:true}):'');}
function area(c){return{x:c.w*.07,y:c.top,w:c.w*.86,h:c.h-c.top-c.m*.07};}
function tone(c,i){return c.p[i%3];}
add('ig-process','Infographic','Quy trình bước',function(c){var s=head(c),a=area(c),n=c.rows.length,vertical=c.w<c.h*1.3,gap=c.m*.022;c.rows.forEach(function(row,i){var bw=vertical?a.w:(a.w-gap*(n-1))/n,bh=vertical?(a.h-gap*(n-1))/n:Math.min(a.h,c.m*.55),x=vertical?a.x:a.x+i*(bw+gap),y=vertical?a.y+i*(bh+gap):a.y+(a.h-bh)/2,col=tone(c,i),ink=on(col),fs=Math.min(c.m*.032,vertical?bh*.22:bw*.13);s+=rect(x,y,bw,bh,col,c.m*.022);if(vertical){var rr=Math.min(bh*.28,c.m*.05);s+=circle(x+rr*1.7,y+bh/2,rr,'#ffffff')+text(String(i+1),x+rr*1.7,y+bh/2,rr*2,rr,'#111827',{weight:800,middle:true})+text(row.a,x+rr*3.4,y+bh*(row.b?.36:.52),bw-rr*4,fs*1.15,ink,{weight:800,anchor:'start',max:1,middle:true})+(row.b?text(row.b,x+rr*3.4,y+bh*.68,bw-rr*4,fs*.9,ink,{anchor:'start',max:2,middle:true}):'');}else{var r2=Math.min(bw*.2,c.m*.05);s+=circle(x+bw/2,y+r2*1.6,r2,'#ffffff')+text(String(i+1),x+bw/2,y+r2*1.6,r2*2,r2,'#111827',{weight:800,middle:true})+text(row.a,x+bw/2,y+bh*.45,bw*.88,fs*1.15,ink,{weight:800,max:3,middle:true})+(row.b?text(row.b,x+bw/2,y+bh*.74,bw*.86,fs*.9,ink,{max:4,middle:true}):'');}});return s;},{title:'Quy trình tuyển dụng',rows:'Đăng tin|Mô tả rõ vị trí\nLọc hồ sơ|Theo tiêu chí\nPhỏng vấn|Hai vòng\nNhận việc|Hội nhập 30 ngày',min:2,max:6});
add('ig-timeline','Infographic','Dòng thời gian',function(c){var s=head(c),a=area(c),n=c.rows.length,gap=a.h/n,x=a.x+c.m*.04;s+=rect(x-3,a.y+gap/2,6,gap*(n-1),c.p[0],3);c.rows.forEach(function(row,i){var y=a.y+gap*(i+.5),col=tone(c,i+1),h=Math.min(gap*.82,c.m*.17),bx=x+c.m*.06,bw=a.x+a.w-bx,fs=Math.min(c.m*.032,h*.24);s+=circle(x,y,c.m*.018,col,' stroke="#ffffff" stroke-width="5"')+rect(bx,y-h/2,bw,h,'#ffffff',c.m*.016,' stroke="'+col+'" stroke-width="3"')+rect(bx,y-h/2,c.m*.012,h,col,c.m*.006)+text(row.a,bx+c.m*.035,y-(row.b?h*.18:0),bw-c.m*.06,fs*1.15,'#111827',{weight:800,anchor:'start',max:1,middle:true})+(row.b?text(row.b,bx+c.m*.035,y+h*.2,bw-c.m*.06,fs*.9,'#4b5563',{anchor:'start',max:2,middle:true}):'');});return s;},{title:'Lộ trình 12 tháng',rows:'Quý 1|Khảo sát nhu cầu\nQuý 2|Chạy thử nghiệm\nQuý 3|Mở rộng\nQuý 4|Đánh giá kết quả',min:2,max:8});
add('ig-cycle','Infographic','Chu trình tròn',function(c){var s=head(c),a=area(c),n=c.rows.length,cx=c.w/2,cy=a.y+a.h/2,R=Math.min(a.w,a.h)*.36,r=Math.min(R*Math.sin(3.1416/n)*.85,Math.min(a.w,a.h)*.14);s+=circle(cx,cy,R,'none',' stroke="'+c.p[0]+'" stroke-width="'+f(c.m*.008)+'" stroke-dasharray="'+f(c.m*.025)+' '+f(c.m*.015)+'"');c.rows.forEach(function(row,i){var t=i/n*6.2832-1.5708,x=cx+R*Math.cos(t),y=cy+R*Math.sin(t),col=tone(c,i),m=t+3.1416/n;s+=path(star(cx+R*Math.cos(m),cy+R*Math.sin(m),c.m*.018,c.m*.009,3),c.p[0])+circle(x,y,r,col,' stroke="#ffffff" stroke-width="6"')+text(row.a,x,y,r*1.65,Math.min(c.m*.03,r*.26),on(col),{weight:800,max:3,middle:true});});return s+text(c.rows[0].b,cx,cy,R*1.1,c.m*.03,c.p[0],{weight:700,max:4,middle:true});},{title:'Chu trình cải tiến',rows:'Lập kế hoạch|Cải tiến liên tục\nThực hiện\nKiểm tra\nĐiều chỉnh',min:3,max:7});
function stack(c,funnel){var s=head(c),a=area(c),n=c.rows.length,h=a.h/n,left=a.w*.58,cx=a.x+left/2;c.rows.forEach(function(row,i){var k0=funnel?1-i/n*.7:i/n,k1=funnel?1-(i+1)/n*.7:(i+1)/n,y=a.y+i*h,col=tone(c,i),w0=left*k0,w1=left*k1,fs=Math.min(c.m*.032,h*.25);s+=path('M'+f(cx-w0/2)+' '+f(y+3)+' L'+f(cx+w0/2)+' '+f(y+3)+' L'+f(cx+w1/2)+' '+f(y+h-3)+' L'+f(cx-w1/2)+' '+f(y+h-3)+' Z',col)+text(String(i+1),cx,y+h*(funnel?.5:.65),h,fs*1.1,on(col),{weight:800,middle:true})+rect(a.x+left+c.m*.02,y+h*.5-1,c.m*.025,2,col)+text(row.a,a.x+left+c.m*.06,y+h*(row.b?.36:.5),a.w-left-c.m*.07,fs,'#111827',{weight:800,anchor:'start',max:2,middle:true})+(row.b?text(row.b,a.x+left+c.m*.06,y+h*.72,a.w-left-c.m*.07,fs*.85,'#4b5563',{anchor:'start',max:2,middle:true}):'');});return s;}
add('ig-pyramid','Infographic','Kim tự tháp',function(c){return stack(c,false);},{title:'Tháp phát triển',rows:'Tầm nhìn\nChiến lược\nKế hoạch\nVận hành hằng ngày',min:2,max:6});
add('ig-funnel','Infographic','Phễu chuyển đổi',function(c){return stack(c,true);},{title:'Phễu tuyển dụng',rows:'Ứng tuyển|240 hồ sơ\nĐạt sơ loại|90 hồ sơ\nPhỏng vấn|30 người\nNhận việc|8 người',min:2,max:6});
add('ig-compare','Infographic','So sánh hai cột',function(c){var s=head(c),a=area(c),gap=c.m*.03,cw=(a.w-gap)/2,first=c.rows[0],rest=c.rows.slice(1),h=Math.min((a.h-c.m*.11)/Math.max(1,rest.length),c.m*.13);[first.a,first.b||'Phương án B'].forEach(function(name,k){var x=a.x+k*(cw+gap),col=c.p[k];s+=rect(x,a.y,cw,c.m*.09,col,c.m*.018)+text(name,x+cw/2,a.y+c.m*.045,cw*.9,c.m*.035,on(col),{weight:800,max:1,middle:true});rest.forEach(function(row,i){var y=a.y+c.m*.11+i*h;s+=rect(x,y,cw,h-c.m*.012,'#ffffff',c.m*.014,' stroke="'+col+'" stroke-width="2"')+text(k?row.b:row.a,x+cw/2,y+(h-c.m*.012)/2,cw*.9,Math.min(c.m*.028,h*.26),'#111827',{max:3,middle:true});});});return s;},{title:'Làm tại văn phòng hay từ xa',rows:'Văn phòng|Từ xa\nGặp trực tiếp|Linh hoạt giờ giấc\nHọc nhanh|Đỡ đi lại\nChi phí thuê chỗ|Cần công cụ tốt',min:3,max:7});
add('ig-mindmap','Infographic','Sơ đồ tư duy',function(c){var s=head(c),a=area(c),kids=c.rows.slice(1),n=kids.length,cx=c.w/2,cy=a.y+a.h/2,rx=a.w*.37,ry=a.h*.38,bw=Math.min(a.w*.24,c.m*.27),bh=Math.min(a.h*.13,c.m*.12),links='',nodes='';kids.forEach(function(row,i){var t=i/n*6.2832-1.5708,x=cx+rx*Math.cos(t),y=cy+ry*Math.sin(t),col=tone(c,i+1);links+=path('M'+f(cx)+' '+f(cy)+' Q'+f((cx+x)/2)+' '+f(y)+' '+f(x)+' '+f(y),'none',' stroke="'+col+'" stroke-width="'+f(c.m*.008)+'"');nodes+=rect(x-bw/2,y-bh/2,bw,bh,col,bh*.3)+text(row.a,x,y,bw*.9,Math.min(c.m*.028,bh*.26),on(col),{weight:700,max:3,middle:true});});var R=Math.min(a.w,a.h)*.14;return s+links+nodes+circle(cx,cy,R,c.p[0],' stroke="#ffffff" stroke-width="7"')+text(c.rows[0].a,cx,cy,R*1.65,Math.min(c.m*.034,R*.27),on(c.p[0]),{weight:800,max:3,middle:true});},{title:'',rows:'Văn hoá công ty\nTôn trọng\nHọc hỏi\nTrách nhiệm\nHợp tác\nSáng tạo',min:3,max:9});
add('ig-org','Infographic','Sơ đồ tổ chức',function(c){var s=head(c),a=area(c),kids=c.rows.slice(1),per=c.w<c.h?2:4,rowsN=Math.ceil(kids.length/per),bh=Math.min(c.m*.14,a.h/(rowsN+1.6)),bw=Math.min(a.w/per*.88,c.m*.3),cx=c.w/2,lines='',boxes='';function box(row,x,y,col){return rect(x-bw/2,y,bw,bh,col,c.m*.016)+text(row.a,x,y+bh*(row.b?.37:.5),bw*.92,Math.min(c.m*.025,bh*.2),on(col),{weight:800,max:2,middle:true})+(row.b?text(row.b,x,y+bh*.76,bw*.9,Math.min(c.m*.021,bh*.17),on(col),{max:1,middle:true}):'');}kids.forEach(function(row,i){var line=Math.floor(i/per),count=Math.min(per,kids.length-line*per),cw=a.w/per,x=cx+(i%per-(count-1)/2)*cw,y=a.y+bh*1.6+line*bh*1.45,join=y-bh*.22;lines+=path('M'+f(cx)+' '+f(a.y+bh)+' V'+f(a.y+bh*1.3)+(line?' H'+f(a.x)+' V'+f(join):' V'+f(join))+' H'+f(x)+' V'+f(y),'none',' stroke="#94a3b8" stroke-width="3"');boxes+=box(row,x,y,tone(c,line+1));});return s+lines+boxes+box(c.rows[0],cx,a.y,c.p[0]);},{title:'Sơ đồ phòng Nhân sự',rows:'Trưởng phòng|Chị Lan\nTuyển dụng|2 người\nĐào tạo|1 người\nLương thưởng|2 người\nGắn kết|1 người',min:2,max:9});
add('ig-kpi','Infographic','Thẻ số liệu',function(c){var s=head(c),a=area(c),n=c.rows.length,cols=c.w<c.h?(n>3?2:1):Math.min(n,n===4?4:3),rowsN=Math.ceil(n/cols),gap=c.m*.025,bw=(a.w-gap*(cols-1))/cols,bh=Math.min((a.h-gap*(rowsN-1))/rowsN,c.m*.34),top=a.y+(a.h-rowsN*bh-gap*(rowsN-1))/2;c.rows.forEach(function(row,i){var x=a.x+i%cols*(bw+gap),y=top+Math.floor(i/cols)*(bh+gap),col=tone(c,i);s+=rect(x,y,bw,bh,'#ffffff',c.m*.024,' stroke="#e2e8f0" stroke-width="2"')+rect(x+bw*.08,y+bh*.1,bw*.2,c.m*.01,col,c.m*.005)+text(row.a,x+bw/2,y+bh*.45,bw*.9,Math.min(c.m*.1,bh*.34,bw*.82/(Math.max(3,row.a.length)*.68)),c.p[0],{weight:900,max:1,middle:true})+text(row.b,x+bw/2,y+bh*.76,bw*.84,Math.min(c.m*.03,bh*.12),'#475569',{max:2,middle:true});});return s;},{title:'Kết quả quý này',rows:'92%|Mức độ hài lòng\n18|Người mới\n4,6/5|Điểm đào tạo\n-12%|Tỷ lệ nghỉ việc',min:1,max:8});
add('ig-progress','Infographic','Vòng tiến độ',function(c){var s=head(c),a=area(c),n=c.rows.length,cols=c.w<c.h?(n>3?2:1):n,rowsN=Math.ceil(n/cols),cw=a.w/cols,ch=a.h/rowsN,R=Math.min(cw*.34,ch*.32);c.rows.forEach(function(row,i){var x=a.x+(i%cols+.5)*cw,y=a.y+Math.floor(i/cols)*ch+ch*.4,v=Math.max(0,Math.min(100,parseFloat(String(row.b).replace(',','.'))||0)),len=6.2832*R,sw=R*.24;s+=circle(x,y,R,'none',' stroke="#e2e8f0" stroke-width="'+f(sw)+'"')+circle(x,y,R,'none',' stroke="'+tone(c,i)+'" stroke-width="'+f(sw)+'" stroke-linecap="round" stroke-dasharray="'+f(len*v/100)+' '+f(len)+'" transform="rotate(-90 '+f(x)+' '+f(y)+')"'+(v?'':' opacity="0"'))+text(Math.round(v)+'%',x,y,R*1.5,R*.42,c.p[0],{weight:900,middle:true})+text(row.a,x,y+R+sw+c.m*.035,cw*.88,Math.min(c.m*.03,R*.3),'#334155',{weight:700,max:2,middle:true});});return s;},{title:'Tiến độ mục tiêu',rows:'Tuyển dụng|75\nĐào tạo|60\nHội nhập|90',min:1,max:6});
add('ig-matrix','Infographic','Ma trận 2×2',function(c){var s=head(c),a=area(c),rowsd=c.rows.slice(0,4),gap=c.m*.016,bw=(a.w-gap)/2,bh=(a.h-gap)/2;rowsd.forEach(function(row,i){var x=a.x+i%2*(bw+gap),y=a.y+Math.floor(i/2)*(bh+gap),col=c.p[[0,1,2,0][i]];s+=rect(x,y,bw,bh,col,c.m*.024,i===3?' opacity="0.78"':'')+text(row.a,x+bw/2,y+bh*.38,bw*.86,Math.min(c.m*.045,bh*.14),on(col),{weight:800,max:2,middle:true})+text(row.b,x+bw/2,y+bh*.68,bw*.82,Math.min(c.m*.028,bh*.09),on(col),{max:4,middle:true});});return s;},{title:'Phân tích SWOT',rows:'Điểm mạnh|Đội ngũ gắn bó\nĐiểm yếu|Quy trình thủ công\nCơ hội|Thị trường mới\nThách thức|Cạnh tranh nhân lực',min:4,max:4});
function find(id){var t=T.find(function(x){return x.id===id;});if(!t)throw new Error('Không có mẫu này.');return t;}
function render(id,o){
 o=o||{};var t=find(id),size=SIZES[o.size]||SIZES.square,p=(Array.isArray(o.colors)&&o.colors.length===4?o.colors:PALETTES[o.palette]||PALETTES['Chàm & cam']).map(function(x){if(!/^#[0-9a-f]{6}$/i.test(x))throw new Error('Màu không hợp lệ.');return x;});
 var c={w:size[0],h:size[1],m:Math.min(size[0],size[1]),p:p,r:rng(o.seed||1),o:{},title:String(o.title!=null?o.title:t.title||'').slice(0,90),rows:t.rows?parse(o.rows!=null?o.rows:t.rows,t.min,t.max):[]};
 (t.choices||[]).forEach(function(q){var v=String(o.options&&o.options[q.key]!=null?o.options[q.key]:'');c.o[q.key]=Object.prototype.hasOwnProperty.call(q.options,v)?v:preset(q);});
 return{width:c.w,height:c.h,svg:'<svg xmlns="http://www.w3.org/2000/svg" width="'+c.w+'" height="'+c.h+'" viewBox="0 0 '+c.w+' '+c.h+'" font-family="'+FONT.replace(/"/g,'')+'">'+t.draw(c)+'</svg>'};
}
var inFlight=0;
function first(options){var keys=Object.keys(options);return keys.indexOf('random')>=0?'random':(keys.indexOf('0')>=0?'0':keys[0]);}
function preset(q){return q.def&&Object.prototype.hasOwnProperty.call(q.options,q.def)?q.def:first(q.options);}
function register(t){if(!t||!/^[a-z0-9-]+$/.test(t.id)||typeof t.draw!=='function'||T.some(function(x){return x.id===t.id;}))throw new Error('Mẫu không hợp lệ hoặc trùng mã.');T.push(t);}
/* ---------- motion: the finished drawing is split into layers and animated on a canvas ---------- */
var EFFECTS={reveal:'Hiện lần lượt',rise:'Trượt lên',zoom:'Phóng chậm',pan:'Lia ngang'};
function layers(svg,max){
 var doc=new w.DOMParser().parseFromString(svg,'image/svg+xml'),root=doc.documentElement,kids=Array.prototype.slice.call(root.children),defs=kids.filter(function(n){return n.nodeName==='defs';}),items=kids.filter(function(n){return n.nodeName!=='defs';});
 var base=items.length>1&&items[0].nodeName==='rect'?[items.shift()]:[],per=Math.max(1,Math.ceil(items.length/max)),groups=[base];
 for(var i=0;i<items.length;i+=per)groups.push(items.slice(i,i+per));
 return groups.map(function(g){var copy=root.cloneNode(false);defs.concat(g).forEach(function(n){copy.appendChild(n.cloneNode(true));});return new w.XMLSerializer().serializeToString(copy);});
}
function ease(t){t=Math.max(0,Math.min(1,t));return 1-Math.pow(1-t,3);}
// t runs from 0 to 1 over the whole clip.
function paint(ctx,imgs,effect,t,wd,h){
 ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.fillStyle='#ffffff';ctx.fillRect(0,0,wd,h);
 var n=imgs.length-1;
 imgs.forEach(function(img,i){
  var a=1,dy=0,k=1,dx=0;
  if((effect==='reveal'||effect==='rise')&&i){var p=ease((t-(i-1)/n*.6)/.25);a=p;if(effect==='rise')dy=(1-p)*h*.08;}
  if(effect==='zoom'){k=1+.14*t;dx=-(k-1)*wd/2;dy=-(k-1)*h/2;}
  if(effect==='pan'){k=1.14;dx=-(k-1)*wd*t;dy=-(k-1)*h/2;}
  ctx.globalAlpha=a;ctx.drawImage(img,dx,dy,wd*k,h*k);
 });
 ctx.globalAlpha=1;
}
function image(svg){return new Promise(function(resolve,reject){var u=w.URL.createObjectURL(new w.Blob([svg],{type:'image/svg+xml'})),i=new w.Image();i.onload=function(){w.URL.revokeObjectURL(u);resolve(i);};i.onerror=function(){w.URL.revokeObjectURL(u);reject(new Error('Không dựng được lớp hình.'));};i.src=u;});}
function video(id,o,effect,seconds,progress){
 if(!EFFECTS[effect])return Promise.reject(new Error('Hiệu ứng không hợp lệ.'));
 if(!w.MediaRecorder||!w.HTMLCanvasElement||!w.HTMLCanvasElement.prototype.captureStream)return Promise.reject(new Error('Trình duyệt không hỗ trợ xuất video MP4/WebM.'));
 var out;try{out=render(id,o);}catch(e){return Promise.reject(e);}
 var k=Math.min(1,1280/Math.max(out.width,out.height)),wd=Math.round(out.width*k/2)*2,h=Math.round(out.height*k/2)*2,ms=Math.max(1,Math.min(10,Number(seconds)||4))*1000;
 return Promise.all(layers(out.svg,effect==='reveal'||effect==='rise'?10:1).map(image)).then(function(imgs){
  var canvas=d.createElement('canvas');canvas.width=wd;canvas.height=h;var ctx=canvas.getContext('2d');paint(ctx,imgs,effect,0,wd,h);
  var type=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(function(x){return w.MediaRecorder.isTypeSupported(x);});if(!type)throw new Error('Trình duyệt không hỗ trợ MP4 hoặc WebM.');
  var mime=type.split(';')[0],extension=mime==='video/mp4'?'mp4':'webm';
  var stream=canvas.captureStream(30),rec=new w.MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:5e6}),chunks=[];
  return new Promise(function(resolve,reject){
   var timer=0,start=0;
   function stop(){w.clearInterval(timer);stream.getTracks().forEach(function(x){x.stop();});}
   rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data);};
   rec.onerror=function(){stop();reject(new Error('Ghi video thất bại.'));};
   rec.onstop=function(){stop();var blob=new w.Blob(chunks,{type:mime});if(!blob.size)return reject(new Error('Video rỗng; hãy giữ tab đang mở khi ghi.'));resolve(new w.File([blob],'canvio-chuyen-dong-'+id+'.'+extension,{type:mime}));};
   rec.start(200);start=w.performance.now();
   // A timer, not requestAnimationFrame, so a hidden tab still advances the clip.
   timer=w.setInterval(function(){var t=(w.performance.now()-start)/ms;paint(ctx,imgs,effect,Math.min(1,t),wd,h);if(progress)progress(Math.min(1,t));if(t>=1&&rec.state==='recording')rec.stop();},33);
  });
 });
}
function fileOf(id,o){var r=render(id,o);return new w.File([r.svg],'canvio-do-hoa-'+id+'-'+(Number(o&&o.seed)||1)+'.svg',{type:'image/svg+xml'});}
function addAsset(id,o){
 var assets=w.CV&&w.CV.assets;if(!assets||!assets.addBlob||!assets.list)return Promise.reject(new Error('Thư viện tài nguyên hiện tại chưa sẵn sàng.'));
 if(assets.list().length+inFlight>=200)return Promise.reject(new Error('Thư viện tài nguyên đã đạt giới hạn 200 mục; hãy dọn bớt rồi thêm lại.'));
 var file;try{file=fileOf(id,o);}catch(e){return Promise.reject(e);}
 inFlight++;var before=new Set(assets.list().map(function(a){return String(a.id);}));
 return Promise.resolve(assets.addBlob(file)).then(function(){
  var added=assets.list().find(function(a){return!before.has(String(a.id))&&a.name===file.name;});if(!added)throw new Error('Thư viện không xác nhận đã lưu.');
  try{var meta=JSON.parse(w.localStorage.getItem('canvio145:meta')||'{}');meta[added.id]={license:'owned',source:'CANVIO graphic maker (generated locally)',author:'CANVIO',packId:'canvio-graphic-maker',tags:[id]};w.localStorage.setItem('canvio145:meta',JSON.stringify(meta));}
  catch(e){return Promise.resolve(assets.remove(added.id)).then(function(){throw new Error('Không lưu được thông tin giấy phép; đã hoàn tác.');});}
  return{id:String(added.id),name:file.name};
 }).finally(function(){inFlight=Math.max(0,inFlight-1);});
}
function mount(){
 var page=d.getElementById('page-assets');if(!page||d.getElementById('cv264g-card'))return false;
 var hub=d.getElementById('cv264-card');if(!hub)return false;
 var card=d.createElement('section');card.id='cv264g-card';card.className='cv264g';
 card.innerHTML='<div><b>Tạo đồ họa · nền, hình, nhãn, infographic</b><div class="tiny">'+T.length+' mẫu gốc của CANVIO · đổi chữ, màu, khổ và sinh biến thể · chạy ngay trên máy</div></div><div class="cv264g-main"><div class="cv264g-form">'
 +'<label>Mẫu<select id="cv264g-t" class="input"></select></label><label>Bảng màu<select id="cv264g-p" class="input"></select></label><div id="cv264g-colors" class="cv264g-colors" aria-label="Bốn màu của mẫu"></div><label>Khổ<select id="cv264g-s" class="input"></select></label><label data-k="title">Tiêu đề<input id="cv264g-title" class="input" maxlength="90"></label><label data-k="rows">Nội dung (mỗi dòng: tên | mô tả)<textarea id="cv264g-rows" class="input" rows="6"></textarea></label>'
 +'<div id="cv264g-choices" class="cv264g-choices"></div>'
 +'<div class="cv264g-actions"><button type="button" class="btn btn-soft sm" id="cv264g-next">Biến thể khác</button><button type="button" class="btn btn-primary sm" id="cv264g-insert">Thêm & chèn</button><button type="button" class="btn btn-soft sm" id="cv264g-add">Thêm vào thư viện</button><button type="button" class="btn btn-soft sm" id="cv264g-svg">Tải SVG</button><button type="button" class="btn btn-soft sm" id="cv264g-png">Tải PNG</button></div>'
 +'<fieldset class="cv264g-motion"><legend>Chuyển động · video WebM</legend><div class="cv264g-actions"><select id="cv264g-fx" class="input" aria-label="Hiệu ứng"></select><select id="cv264g-sec" class="input" aria-label="Độ dài"><option value="3">3 giây</option><option value="5" selected>5 giây</option><option value="8">8 giây</option></select><button type="button" class="btn btn-soft sm" id="cv264g-video">Tải MP4 / WebM</button><button type="button" class="btn btn-primary sm" id="cv264g-tovideo">Đưa vào Video</button></div></fieldset><div id="cv264g-status" class="tiny" role="status" aria-live="polite"></div></div><div class="cv264g-view"><img id="cv264g-preview" alt="Xem trước đồ họa"></div></div>';
 var css=d.createElement('style');css.id='cv264g-css';css.textContent='.cv264g{margin:0 0 12px;padding:16px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--ink);position:relative;z-index:6;isolation:isolate;min-width:0}.cv264g-main{display:flex;gap:14px;flex-wrap:wrap;margin-top:10px}.cv264g-form{width:320px;max-width:100%;display:grid;gap:8px;align-content:start}.cv264g-form label{display:grid;gap:4px;font-size:12px}.cv264g-form label[hidden]{display:none}.cv264g-form textarea{resize:vertical;min-height:110px}.cv264g-colors{display:flex;gap:8px}.cv264g-actions{display:flex;gap:6px;flex-wrap:wrap}.cv264g-actions select{width:auto;flex:1;min-width:120px}.cv264g-choices{display:grid;gap:8px}.cv264g-choices:empty{display:none}.cv264g-motion{border:1px solid var(--line);border-radius:10px;padding:8px;margin:0;min-width:0}.cv264g-motion legend{font-size:12px;padding:0 5px}.cv264g-view{flex:1;min-width:240px;display:grid;place-items:center;padding:10px;border-radius:12px;background:repeating-conic-gradient(#eef1f6 0 25%,#fff 0 50%) 0 0/18px 18px}.cv264g-view img{max-width:100%;max-height:560px}@media(max-width:640px){.cv264g-view{order:-1;min-width:0;flex-basis:100%}.cv264g-view img{max-height:300px}}';
 d.head.appendChild(css);hub.insertAdjacentElement('afterend',card);
 function $(id){return card.querySelector('#cv264g-'+id);}
 var seed=1,url='',timer=0,colors=[],choices={};
 Object.keys(EFFECTS).forEach(function(k){var o=d.createElement('option');o.value=k;o.textContent=EFFECTS[k];$('fx').appendChild(o);});
 function opt(sel,value,label,group){var o=d.createElement('option');o.value=value;o.textContent=label;(group||sel).appendChild(o);}
 var groups={};function fill(){T.forEach(function(t){if($('t').querySelector('option[value="'+t.id+'"]'))return;if(!groups[t.group]){groups[t.group]=d.createElement('optgroup');groups[t.group].label=t.group;$('t').appendChild(groups[t.group]);}opt($('t'),t.id,t.label,groups[t.group]);});card.querySelector('.tiny').textContent=T.length+' mẫu gốc của CANVIO · đổi chữ, màu, khổ, tạo video · chạy ngay trên máy';}
 fill();refresh=fill;
 Object.keys(PALETTES).forEach(function(k){opt($('p'),k,k);});Object.keys(SIZES).forEach(function(k){opt($('s'),k,SIZES[k][2]);});
 function opts(){return{seed:seed,colors:colors.map(function(i){return i.value;}),size:$('s').value,title:$('title').value,rows:$('rows').value,options:Object.keys(choices).reduce(function(a,k){a[k]=choices[k].value;return a;},{})};}
 function say(t){$('status').textContent=t;}
 function draw(){try{var f2=fileOf($('t').value,opts());if(url)w.URL.revokeObjectURL(url);url=w.URL.createObjectURL(f2);$('preview').src=url;say('');}catch(e){say(e.message);}}
 function swatches(){var host=$('colors');host.replaceChildren();colors=PALETTES[$('p').value].map(function(v,i){var inp=d.createElement('input');inp.type='color';inp.value=v;inp.setAttribute('aria-label',['Màu chính','Màu nhấn','Màu phụ','Màu nền'][i]);inp.title=inp.getAttribute('aria-label');inp.addEventListener('input',draw);host.appendChild(inp);return inp;});}
 function pick(){var t=find($('t').value),host=$('choices');host.replaceChildren();choices={};(t.choices||[]).forEach(function(q){var l=d.createElement('label'),sel=d.createElement('select');l.textContent=q.label;sel.className='input';sel.id='cv264g-o-'+q.key;Object.keys(q.options).sort(function(a,b){return q.key==='month'||q.key==='year'?a-b:0;}).forEach(function(k){opt(sel,k,q.options[k]);});sel.value=preset(q);sel.addEventListener('change',draw);l.appendChild(sel);host.appendChild(l);choices[q.key]=sel;});card.querySelector('[data-k=title]').hidden=t.title==null;card.querySelector('[data-k=rows]').hidden=!t.rows;$('title').value=t.title||'';$('rows').value=t.rows||'';seed=1;draw();}
 function save(blob,name){var a=d.createElement('a'),u=w.URL.createObjectURL(blob);a.href=u;a.download=name;d.body.appendChild(a);a.click();a.remove();w.setTimeout(function(){w.URL.revokeObjectURL(u);},4000);}
 function act(button,work){button.disabled=true;Promise.resolve().then(work).then(say,function(e){say('Không thực hiện được: '+e.message);}).finally(function(){button.disabled=false;});}
 $('t').addEventListener('change',pick);$('p').addEventListener('change',function(){swatches();draw();});$('s').addEventListener('change',draw);
 ['title','rows'].forEach(function(id){$(id).addEventListener('input',function(){w.clearTimeout(timer);timer=w.setTimeout(draw,200);});});
 $('next').addEventListener('click',function(){seed++;var t=find($('t').value);if(t.group==='Infographic'||t.group==='Bố cục dự án'){var k=Object.keys(PALETTES);$('p').value=k[(k.indexOf($('p').value)+1)%k.length];swatches();}draw();say('Biến thể '+seed);});
 $('add').addEventListener('click',function(){var id=$('t').value;act(this,function(){return addAsset(id,opts()).then(function(){return'Đã thêm vào Thư viện.';});});});
 $('insert').addEventListener('click',function(){var id=$('t').value;act(this,function(){return addAsset(id,opts()).then(function(x){w.CV.assets.use(x.id);return'Đã thêm và chèn.';});});});
 $('svg').addEventListener('click',function(){var id=$('t').value;act(this,function(){var file=fileOf(id,opts());save(file,file.name);return'Đã tải '+file.name;});});
 $('png').addEventListener('click',function(){var id=$('t').value;act(this,function(){var o=opts(),file=fileOf(id,o),size=SIZES[o.size];return w.CVAssetHubP264.png(file,Math.max(size[0],size[1])).then(function(b){var n=file.name.replace(/\.svg$/,'.png');save(b,n);return'Đã tải '+n;});});});
 function film(button,done){var id=$('t').value,o=opts(),fx=$('fx').value,sec=$('sec').value;act(button,function(){return video(id,o,fx,sec,function(p){say('Đang ghi video '+Math.round(p*100)+'% · giữ tab này mở');}).then(done);});}
 $('video').addEventListener('click',function(){film(this,function(file){save(file,file.name);return'Đã tải '+file.name;});});
 $('tovideo').addEventListener('click',function(){var V=w.CV&&w.CV.engines&&w.CV.engines.video;if(!V||!V.importFiles){say('Video Engine chưa sẵn sàng.');return;}film(this,function(file){return Promise.resolve(V.importFiles({target:{files:[file],value:''}})).then(function(){w.CV.go('videoEngine');return'Đã đưa vào Video.';});});});
 swatches();pick();return true;
}
var refresh=null;
function ready(){mount();if(w.MutationObserver&&d.documentElement){var o=new w.MutationObserver(function(){if(mount())o.disconnect();});if(!d.getElementById('cv264g-card'))o.observe(d.documentElement,{childList:true,subtree:true});}}
w.CVGraphicMakerP264={version:'264.1.0',templates:function(){return T.map(function(t){return{id:t.id,group:t.group,label:t.label,title:t.title,rows:t.rows,min:t.min,max:t.max,choices:(t.choices||[]).map(function(q){return{key:q.key,values:Object.keys(q.options)};})};});},palettes:function(){return Object.keys(PALETTES);},sizes:Object.keys(SIZES),render:render,register:function(t){register(t);if(refresh)refresh();},kit:{f:f,rect:rect,circle:circle,path:path,text:text,on:on,star:star},effects:Object.keys(EFFECTS),layers:layers,video:video,add:addAsset,mount:mount};
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})(window,document);

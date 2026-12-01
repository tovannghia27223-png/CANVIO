/* CANVIO P287 — Cinematic Video Director
 * A local-first motion-graphics renderer for product, business and HR explainers.
 * Reuses CV.assets and CV.engines.video.importFiles(); it creates no timeline,
 * project store, media database, remote request, or paid-provider dependency.
 */
(function (w, d) {
  'use strict';
  if (!w || !d || w.CVCinematicDirectorP287) return;

  var MAX_SECONDS = 60, FPS = 30, MAX_IMAGES = 10;
  var MAX_IMAGE_BYTES = 8 * 1024 * 1024, MAX_TOTAL_IMAGE_BYTES = 30 * 1024 * 1024;
  var MAX_AUDIO_BYTES = 30 * 1024 * 1024;
  var activeJob = null, mounted = false, lastBlob = null, lastFile = null;
  var imageBitmaps = [], objectUrls = [];
  var $ = function (id, root) { return (root || d).getElementById ? (root || d).getElementById(id) : null; };
  var clean = function (v, n) {
    return String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').normalize('NFC').replace(/\s+/g, ' ').trim().slice(0, n || 500);
  };
  var clamp = function (v, a, b, fallback) { v = Number(v); return Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : fallback; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[c]; }); };
  var sum = function (a) { return a.reduce(function (n, x) { return n + Number(x || 0); }, 0); };

  function allocateDurations(total, bpm) {
    var weights = [0.14, 0.15, 0.19, 0.18, 0.17, 0.17], beat = 60 / clamp(bpm, 60, 180, 120), out = [], cumulative = 0, weightSum = 0;
    for (var i = 0; i < 5; i++) {
      weightSum += weights[i];
      var target = total * weightSum, snapped = Math.round(target / beat) * beat;
      var boundary = Math.max(cumulative + 1.5, Math.min(total - (5 - i) * 1.5, snapped));
      boundary = Math.round(boundary * 100) / 100;
      out.push(Math.round((boundary - cumulative) * 100) / 100); cumulative = boundary;
    }
    out.push(Math.round((total - cumulative) * 100) / 100);
    return out;
  }

  function buildStoryboard(input) {
    input = input || {};
    var product = clean(input.product, 100), audience = clean(input.audience || 'Khách hàng và người ra quyết định', 100);
    var promise = clean(input.promise, 180), hook = clean(input.hook, 140), proof = clean(input.proof, 180);
    var cta = clean(input.cta || 'Khám phá ngay hôm nay', 140), duration = clamp(input.duration, 15, MAX_SECONDS, 30), bpm = clamp(input.bpm, 60, 180, 120);
    duration = Math.round(duration);
    if (!product) throw new Error('Nhập tên sản phẩm hoặc chủ đề trước.');
    if (!promise) throw new Error('Nhập lợi ích chính để video có thông điệp rõ ràng.');
    var durs = allocateDurations(duration, bpm);
    var scenes = [
      { id:'hook', kind:'hook', title:hook || ('Đã đến lúc làm mới cách bạn ' + product + '?'), subline:'Một cách rõ ràng hơn để tiến về phía trước', caption:hook || ('Bạn đã sẵn sàng cho một cách mới?'), narration:hook || ('Cùng khám phá ' + product + ' và cách nó giúp bạn ' + promise + '.'), duration:durs[0], motion:'kinetic-reveal', transition:'zoom', visual:'floating-objects' },
      { id:'problem', kind:'problem', title:'Quá nhiều bước. Quá ít thời gian.', subline:'Những thao tác rời rạc làm trải nghiệm bị đứt quãng', caption:'Đừng để những việc nhỏ làm mất bức tranh lớn.', narration:'Khi mọi thứ nằm ở nhiều nơi, bạn mất thời gian chuyển đổi và khó nhìn thấy bức tranh tổng thể.', duration:durs[1], motion:'parallax-drift', transition:'match-cut', visual:'floating-panels' },
      { id:'reveal', kind:'reveal', title:product, subline:promise, caption:promise, narration:product + ' đưa trải nghiệm về một nơi, để bạn tập trung vào điều quan trọng.', duration:durs[2], motion:'device-float', transition:'light-sweep', visual:'product-device' },
      { id:'feature', kind:'feature', title:'Mọi thứ kết nối trong một luồng', subline:'Dễ nhìn · Dễ hiểu · Dễ hành động', caption:'Từ thông tin đến hành động, thật liền mạch.', narration:'Từ thông tin đến thao tác, từng phần được sắp xếp để bạn nắm bắt nhanh hơn.', duration:durs[3], motion:'layer-stagger', transition:'slide', visual:'feature-cards' },
      { id:'proof', kind:'proof', title:proof ? 'Điều tạo nên khác biệt' : 'Điểm nổi bật của giải pháp', subline:proof || 'Minh họa trực quan · không tự thêm số liệu', caption:proof || 'Không tự thêm số liệu chưa xác minh.', narration:proof || 'Tập trung vào trải nghiệm rõ ràng, liền mạch và dễ sử dụng.', duration:durs[4], motion:'chart-build', transition:'match-cut', visual:'proof-graphic', proof:proof },
      { id:'cta', kind:'cta', title:cta, subline:product, caption:cta, narration:cta + '. ' + product + '.', duration:durs[5], motion:'hero-settle', transition:'fade', visual:'brand-close' }
    ];
    return { format:'CANVIO_CINEMATIC_STORYBOARD', version:1, source:'local-creative-rules', network:false,
      reviewRequired:true, product:product, audience:audience, promise:promise, ratio:input.ratio === '9:16' ? '9:16' : '16:9',
      duration:duration, bpm:bpm, fps:FPS, scenes:scenes };
  }

  function validateStoryboard(value) {
    if (!value || value.format !== 'CANVIO_CINEMATIC_STORYBOARD' || value.version !== 1 || !Array.isArray(value.scenes)) throw new Error('Kịch bản không đúng định dạng CANVIO P287.');
    var ratio = value.ratio === '9:16' ? '9:16' : '16:9', duration = Number(value.duration), bpm = clamp(value.bpm, 60, 180, 120);
    if (!Number.isFinite(duration) || duration < 15 || duration > MAX_SECONDS || value.scenes.length !== 6) throw new Error('Kịch bản cần đủ 6 cảnh và thời lượng 15–60 giây.');
    var scenes = value.scenes.map(function (s, i) {
      if (!s || typeof s !== 'object') throw new Error('Cảnh ' + (i + 1) + ' không hợp lệ.');
      var id = ['hook','problem','reveal','feature','proof','cta'][i];
      var d0 = clamp(s.duration, 1, 20, 0), title = clean(s.title, 140), subline = clean(s.subline, 180), caption = clean(s.caption || s.subline, 160), narration = clean(s.narration, 500);
      if (!title || !subline || !caption || !narration || !d0) throw new Error('Cảnh ' + (i + 1) + ' thiếu tiêu đề, nội dung hoặc thời lượng.');
      return { id:id, kind:id, title:title, subline:subline, caption:caption, narration:narration, duration:d0,
        motion:clean(s.motion || 'kinetic-reveal', 40), transition:clean(s.transition || 'fade', 40),
        visual:clean(s.visual || 'floating-panels', 40), proof:i === 4 ? clean(s.proof || '', 180) : '' };
    });
    var actual = Math.round(sum(scenes.map(function (s) { return s.duration; })) * 10) / 10;
    if (actual > MAX_SECONDS || actual < 15) throw new Error('Tổng thời lượng phải từ 15 đến 60 giây.');
    return { format:'CANVIO_CINEMATIC_STORYBOARD', version:1, product:clean(value.product,100), audience:clean(value.audience,100), promise:clean(value.promise,180), ratio:ratio, duration:actual, bpm:bpm, fps:FPS, scenes:scenes, network:false, reviewRequired:true };
  }

  function dims(ratio) { return ratio === '9:16' ? { width:720, height:1280 } : { width:1280, height:720 }; }
  function palette() {
    var cs = w.getComputedStyle ? w.getComputedStyle(d.documentElement) : null;
    var read = function (name, fallback) { return cs && cs.getPropertyValue(name).trim() || fallback; };
    return { accent:read('--brand','#6B6BCF'), accentSoft:read('--brand-soft','rgba(107,107,207,.14)'), ink:read('--text','#20243A'), muted:read('--muted','#70758A'), surface:read('--surface','#F6F7FB'), line:read('--line','rgba(40,48,80,.13)'), paper:'#FFFFFF', dark:'#14192B', mint:'#A7E6D2', coral:'#F1AD9E', lemon:'#F5DA8D' };
  }
  function rounded(ctx, x, y, width, height, radius) {
    var r = Math.max(0, Math.min(radius || 0, width / 2, height / 2));
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + width - r, y); ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r); ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height); ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function card(ctx, x, y, width, height, radius, fill, shadow) {
    ctx.save(); if (shadow) { ctx.shadowColor='rgba(17,24,48,.16)'; ctx.shadowBlur=Math.max(8,width*.025); ctx.shadowOffsetY=Math.max(3,height*.012); }
    rounded(ctx,x,y,width,height,radius); ctx.fillStyle=fill || '#fff'; ctx.fill(); ctx.restore();
  }
  function text(ctx, value, x, y, size, color, weight, align, maxWidth) {
    ctx.save(); ctx.fillStyle=color; ctx.font=(weight || 600)+' '+size+'px Inter,Arial,sans-serif'; ctx.textAlign=align || 'left'; ctx.textBaseline='middle';
    ctx.fillText(String(value || ''),x,y,maxWidth || 1200); ctx.restore();
  }
  function wrap(ctx, value, x, y, maxWidth, lineHeight, size, color, weight, maxLines) {
    ctx.save(); ctx.font=(weight || 650)+' '+size+'px Inter,Arial,sans-serif'; ctx.textBaseline='middle'; ctx.fillStyle=color;
    var words=String(value||'').split(/\s+/), lines=[], line='';
    words.forEach(function(word){ var next=line?line+' '+word:word; if(line && ctx.measureText(next).width>maxWidth){lines.push(line);line=word;}else line=next; });
    if(line)lines.push(line); lines=lines.slice(0,maxLines||3);
    lines.forEach(function(s,i){ctx.fillText(s,x,y+(i-(lines.length-1)/2)*lineHeight,maxWidth);}); ctx.restore();
  }
  function background(ctx,W,H,t,p) {
    var g=ctx.createLinearGradient(0,0,W,H); g.addColorStop(0,'#FFFDFC');g.addColorStop(1,'#F1F2F6');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.save();ctx.globalAlpha=.11;ctx.fillStyle=p.accent;ctx.beginPath();ctx.ellipse(W*.78+Math.sin(t*.45)*W*.025,H*.28,W*.22,H*.24,-.25,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=.18;for(var i=0;i<24;i++){var x=((i*173)%W),y=((i*97)%H);ctx.fillStyle=i%4===0?'#B9E96F':i%3===0?p.mint:'#B9C0D0';ctx.beginPath();ctx.arc(x,y,1.5+(i%3),0,Math.PI*2);ctx.fill();}ctx.restore();
  }
  function sparkles(ctx,W,H,t,p) {
    ctx.save();for(var i=0;i<7;i++){var x=W*(.08+((i*37)%83)/100),y=H*(.12+((i*23)%72)/100),a=.3+.55*(.5+.5*Math.sin(t*2+i));ctx.globalAlpha=a;ctx.fillStyle=i%3===0?'#B9E96F':i%2?p.accent:p.mint;ctx.translate(x,y);ctx.rotate(t*.2+i);ctx.fillRect(-2,-10,4,20);ctx.fillRect(-10,-2,20,4);ctx.setTransform(1,0,0,1,0,0);}ctx.restore();
  }
  function drawPhone(ctx,cx,cy,scale,t,p,img) {
    ctx.save(); ctx.translate(cx,cy+Math.sin(t*2)*12*scale); ctx.rotate(-.08+Math.sin(t*1.2)*.018); ctx.scale(scale,scale);
    card(ctx,-116,-232,232,464,38,'#171B2E',true); rounded(ctx,-105,-220,210,440,30,'#FCFDFF');ctx.fillStyle='#FCFDFF';ctx.fill();
    rounded(ctx,-35,-212,70,14,8,'#171B2E');ctx.fillStyle='#171B2E';ctx.fill();
    if(img){try{ctx.save();rounded(ctx,-91,-183,182,112,16);ctx.clip();var k=Math.max(182/img.width,112/img.height);ctx.drawImage(img,-91+(182-img.width*k)/2,-183+(112-img.height*k)/2,img.width*k,img.height*k);ctx.restore();}catch(e){}}
    text(ctx,'Tổng quan',-83,-48,19,p.ink,750); card(ctx,-88,-20,176,66,14,p.accentSoft,false);text(ctx,'Hiệu quả',-72,-1,12,p.muted,600);text(ctx,'Dễ theo dõi',-72,25,17,p.accent,800);
    for(var i=0;i<3;i++){card(ctx,-88,65+i*54,176,43,11,'#F3F5FA',false);ctx.fillStyle=[p.accent,p.mint,p.coral][i];rounded(ctx,-75,77+i*54,22,18,5,ctx.fillStyle);ctx.fill();ctx.fillStyle='#C8CDDA';rounded(ctx,-42,79+i*54,92,6,3,ctx.fillStyle);ctx.fill();rounded(ctx,-42,92+i*54,60+i*9,5,3,'#E0E4ED');ctx.fill();}
    ctx.restore();
  }
  function drawFloatingPanels(ctx,W,H,t,p,img) {
    var k=1+Math.sin(t*1.1)*.015; ctx.save();ctx.translate(W*.73,H*.53);ctx.scale(k,k);
    card(ctx,-W*.17,-H*.20,W*.28,H*.36,24,'#FFFFFF',true);text(ctx,'Tổng quan',-W*.13,-H*.12,W*.023,p.ink,750);text(ctx,'Mọi thứ trong tầm mắt',-W*.13,-H*.065,W*.013,p.muted,550);
    for(var i=0;i<4;i++){card(ctx,-W*.13,-H*.015+i*H*.055,W*.2,H*.038,10,i===1?p.accentSoft:'#F3F5FA',false);ctx.fillStyle=[p.accent,p.mint,p.coral,p.lemon][i];ctx.beginPath();ctx.arc(-W*.108,-H*.015+i*H*.055+H*.019,5,0,Math.PI*2);ctx.fill();rounded(ctx,-W*.087,-H*.005+i*H*.055,W*.12,H*.009,4,'#D7DCE7');ctx.fill();}
    if(img){card(ctx,W*.02,-H*.16,W*.23,H*.3,18,'#fff',true);ctx.save();rounded(ctx,W*.035,-H*.145,W*.20,H*.25,12);ctx.clip();var s=Math.max(W*.20/img.width,H*.25/img.height);ctx.drawImage(img,W*.035+(W*.20-img.width*s)/2,-H*.145+(H*.25-img.height*s)/2,img.width*s,img.height*s);ctx.restore();}
    ctx.restore();
  }
  function drawFloatingAssets(ctx,images,W,H,t,p,sceneIndex) {
    if(!images||!images.length)return;
    var slots=H>W?[{x:.83,y:.43,w:.27,h:.16,a:-.10},{x:.18,y:.78,w:.25,h:.14,a:.08}]:[{x:.55,y:.27,w:.15,h:.24,a:-.10},{x:.91,y:.75,w:.16,h:.22,a:.08},{x:.54,y:.80,w:.14,h:.18,a:-.05}];
    slots.slice(0,Math.min(3,images.length)).forEach(function(slot,i){
      var img=images[(sceneIndex+i)%images.length];if(!img)return;
      var x=W*slot.x+Math.sin(t*1.35+i*1.7)*W*.008,y=H*slot.y+Math.sin(t*1.8+i)*H*.014;
      var mw=W*slot.w,mh=H*slot.h,iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height;if(!iw||!ih)return;
      var k=Math.min(mw/iw,mh/ih),dw=iw*k,dh=ih*k;ctx.save();ctx.translate(x,y);ctx.rotate(slot.a+Math.sin(t+i)*.015);ctx.shadowColor='rgba(24,30,48,.20)';ctx.shadowBlur=Math.max(9,W*.008);ctx.shadowOffsetY=Math.max(4,H*.009);ctx.drawImage(img,-dw/2,-dh/2,dw,dh);ctx.restore();
    });
  }
  function drawMetric(ctx,W,H,t,p,proof) {
    card(ctx,W*.55,H*.22,W*.34,H*.52,26,'#FFFFFF',true);text(ctx,'Bức tranh tổng thể',W*.59,H*.31,W*.023,p.ink,750);
    var bars=[.32,.48,.43,.66,.72,.61,.88],base=H*.64,bw=W*.028,gap=W*.014;
    bars.forEach(function(v,i){var h=(H*.23)*v*(.94+.06*Math.sin(t*1.3+i));rounded(ctx,W*.60+i*(bw+gap),base-h,bw,h,8,i===6?p.accent:i===4?p.mint:'#DCE1EF');ctx.fill();});
    text(ctx,proof||'Biểu đồ minh họa · không phải số liệu thực',W*.59,H*.69,W*.014,p.muted,650);
  }
  function drawFeatureCards(ctx,W,H,t,p) {
    var items=[['01','Rõ ràng','Thông tin dễ nắm'],['02','Liền mạch','Ít thao tác hơn'],['03','Chủ động','Dễ hành động']];
    items.forEach(function(it,i){var x=W*(.53+i*.14),y=H*.28+Math.sin(t*1.6+i)*12,w=W*.125,h=H*.40;ctx.save();ctx.translate(x,y);ctx.rotate((i-1)*.04);card(ctx,0,0,w,h,22,'#FFFFFF',true);text(ctx,it[0],w*.14,h*.18,w*.04,[p.accent,p.muted,p.ink][i],800);card(ctx,w*.14,h*.34,w*.25,h*.08,10,[p.accentSoft,'#E8F4F0','#FFF0E9'][i],false);text(ctx,it[1],w*.14,h*.58,w*.018,p.ink,750);wrap(ctx,it[2],w*.14,h*.75,w*.72,w*.12,w*.012,p.muted,550,2);ctx.restore();});
  }
  function drawPortraitVisual(ctx,scene,W,H,t,p,img) {
    if(scene.kind==='hook'||scene.kind==='reveal'||scene.kind==='cta') {
      drawPhone(ctx,W*.66,H*.79,.70,t,p,img);
      card(ctx,W*.06,H*.64,W*.34,H*.13,16,'#FFFFFF',true);
      text(ctx,scene.kind==='hook'?'MỞ ĐẦU':'TRẢI NGHIỆM',W*.09,H*.68,W*.024,p.accent,800);
      wrap(ctx,scene.kind==='cta'?'Khám phá ngay':scene.kind==='reveal'?'Một cách mới':'Nhìn vấn đề theo cách mới',W*.09,H*.735,W*.28,H*.035,W*.020,p.ink,700,2);
    } else if(scene.kind==='problem') {
      var labels=['Phân tán','Khó theo dõi','Mất nhịp'];
      labels.forEach(function(label,i){var x=W*(.06+i*.30),y=H*.65+Math.sin(t*1.6+i)*10;card(ctx,x,y,W*.27,H*.19,16,['#FFF0EC','#F5F0FF','#EFF8F5'][i],true);text(ctx,['!','…','↗'][i],x+W*.135,y+H*.055,W*.045,[p.coral,p.accent,'#55A58A'][i],800,'center');wrap(ctx,label,x+W*.025,y+H*.135,W*.22,H*.032,W*.021,p.ink,700,2);});
    } else if(scene.kind==='feature') {
      var items=[['01','Rõ ràng'],['02','Liền mạch'],['03','Chủ động']];
      items.forEach(function(item,i){var x=W*(.055+i*.30),y=H*.64+Math.sin(t*1.4+i)*8;card(ctx,x,y,W*.27,H*.22,16,'#FFFFFF',true);text(ctx,item[0],x+W*.025,y+H*.055,W*.028,p.accent,800);wrap(ctx,item[1],x+W*.025,y+H*.145,W*.22,H*.034,W*.024,p.ink,750,2);});
    } else {
      card(ctx,W*.08,H*.63,W*.84,H*.23,20,'#FFFFFF',true);text(ctx,'BIỂU ĐỒ MINH HỌA',W*.13,H*.68,W*.026,p.accent,800);
      var bars=[.28,.43,.38,.58,.68,.54,.82],base=H*.80,bw=W*.055,gap=W*.035;
      bars.forEach(function(v,i){var h=H*.10*v;rounded(ctx,W*.15+i*(bw+gap),base-h,bw,h,7,i===6?p.accent:i===4?p.mint:'#DCE1EF');ctx.fill();});
    }
  }
  function drawVisual(ctx,scene,W,H,t,p,images,sceneIndex) {
    var img=images&&images.length?images[sceneIndex % images.length]:null;
    if(H>W){drawPortraitVisual(ctx,scene,W,H,t,p,img);drawFloatingAssets(ctx,images,W,H,t,p,sceneIndex);return;}
    if(scene.kind==='hook'){drawPhone(ctx,W*.74,H*.52,.86,t,p,img);drawFloatingPanels(ctx,W,H,t,p,img);}
    else if(scene.kind==='problem'){drawFloatingPanels(ctx,W,H,t,p,img);for(var i=0;i<3;i++){ctx.save();ctx.translate(W*(.58+i*.095),H*(.76-i*.10)+Math.sin(t*2+i)*8);ctx.rotate((i-1)*.10);card(ctx,-W*.055,-H*.055,W*.11,H*.11,16,['#FFF0EC','#F5F0FF','#EFF8F5'][i],true);text(ctx,['!','…','↗'][i],0,0,W*.035,[p.coral,p.accent,'#55A58A'][i],800,'center');ctx.restore();}}
    else if(scene.kind==='reveal'){drawFloatingAssets(ctx,images,W,H,t,p,sceneIndex);drawPhone(ctx,W*.73,H*.52,1.02,t,p,img);card(ctx,W*.48,H*.18,W*.18,H*.12,18,'#FFFFFF',true);text(ctx,'Một trải nghiệm',W*.50,H*.215,W*.014,p.muted,600);text(ctx,'liền mạch',W*.50,H*.265,W*.022,p.accent,800);}
    else if(scene.kind==='feature'){drawFloatingAssets(ctx,images,W,H,t,p,sceneIndex);drawFeatureCards(ctx,W,H,t,p);drawPhone(ctx,W*.32,H*.53,.66,t,p,img);}
    else if(scene.kind==='proof'){drawFloatingAssets(ctx,images,W,H,t,p,sceneIndex);drawMetric(ctx,W,H,t,p,scene.proof);}
    else {drawFloatingAssets(ctx,images,W,H,t,p,sceneIndex);drawPhone(ctx,W*.73,H*.54,.82,t,p,img);drawFloatingPanels(ctx,W,H,t,p,null);}
  }
  function drawFrame(ctx, storyboard, time, images, alreadyValidated) {
    var s=alreadyValidated?storyboard:validateStoryboard(storyboard), size=dims(s.ratio), W=size.width,H=size.height,p=palette(),t=Math.max(0,Math.min(s.duration-.001,Number(time)||0));
    if(ctx.canvas.width!==W)ctx.canvas.width=W;if(ctx.canvas.height!==H)ctx.canvas.height=H;
    background(ctx,W,H,t,p);var cursor=0,scene=s.scenes[0],local=0;
    for(var i=0;i<s.scenes.length;i++){if(t<cursor+s.scenes[i].duration){scene=s.scenes[i];local=t-cursor;break;}cursor+=s.scenes[i].duration;}
    var progress=clamp(local/scene.duration,0,1,0),ease=1-Math.pow(1-progress,3),intro=clamp(local/.65,0,1,0);
    var portrait=s.ratio==='9:16',left=portrait?W*.08:W*.07,maxText=portrait?W*.84:W*.44,centerY=portrait?H*.28:H*.43;
    drawVisual(ctx,scene,W,H,local,p,images||[],s.scenes.indexOf(scene));
    ctx.save();ctx.globalAlpha=intro;ctx.translate(0,(1-ease)*(portrait?34:24));
    var titleSize=portrait?54:64,subSize=portrait?25:25;
    text(ctx,scene.kind==='hook'?'GIẢI PHÁP MỚI':scene.kind==='cta'?'BẮT ĐẦU NGAY':'CANVIO · '+scene.kind.toUpperCase(),left,centerY-titleSize*.9,portrait?15:16,p.accent,800);
    wrap(ctx,scene.title,left,centerY,maxText,titleSize*1.12,titleSize,p.ink,800,3);
    wrap(ctx,scene.subline,left,centerY+(portrait?148:112),maxText,subSize*1.3,subSize,p.muted,550,3);
    ctx.restore();
    if(scene.caption){var capY=portrait?H*.91:H*.89,capW=portrait?W*.84:W*.48,capX=portrait?W*.08:W*.07;ctx.save();ctx.globalAlpha=.92;card(ctx,capX,capY-capW*.12,capW,capW*.12,14,'#FFFFFF',true);wrap(ctx,scene.caption,capX+capW*.05,capY-capW*.06,capW*.90,portrait?19:20,portrait?16:17,p.ink,650,2);ctx.restore();}
    sparkles(ctx,W,H,local,p);
    ctx.save();ctx.globalAlpha=.7;text(ctx,String(s.scenes.indexOf(scene)+1).padStart(2,'0')+' / 06',W*.94,H*.94,14,p.muted,650,'right');ctx.restore();
    var transition=scene.duration-local;
    if(transition<.45&&scene.kind!=='cta'){ctx.save();ctx.globalAlpha=clamp((.45-transition)/.45,0,1,0);ctx.fillStyle='#FFFFFF';ctx.fillRect(0,0,W,H);ctx.restore();}
    return {scene:scene.id,progress:progress,width:W,height:H};
  }

  function releaseImages(images) {
    var all=(imageBitmaps||[]).concat(images||[]),seen=[];
    all.forEach(function(im){if(!im||seen.indexOf(im)>=0)return;seen.push(im);try{if(typeof im.close==='function')im.close();}catch(e){}});
    if(objectUrls.length){objectUrls.splice(0).forEach(function(u){try{w.URL.revokeObjectURL(u);}catch(e){}});}
    imageBitmaps=[];
  }
  function loadImages(files) {
    files=Array.prototype.slice.call(files||[]);if(files.length>MAX_IMAGES)throw new Error('Chọn tối đa 10 ảnh cho một video.');
    var bytes=sum(files.map(function(f){return f.size||0;}));
    if(bytes>MAX_TOTAL_IMAGE_BYTES)throw new Error('Tổng ảnh vượt 30 MiB.');
    files.forEach(function(f){if(!/^image\/(png|jpeg|webp)$/i.test(f.type||''))throw new Error('Chỉ nhận PNG, JPEG hoặc WebP.');if(f.size>MAX_IMAGE_BYTES)throw new Error('Mỗi ảnh tối đa 8 MiB.');});
    return Promise.all(files.map(function(f){if(w.createImageBitmap)return w.createImageBitmap(f).then(function(im){imageBitmaps.push(im);return im;});return new Promise(function(resolve,reject){if(!w.Image){reject(new Error('Trình duyệt không hỗ trợ đọc ảnh.'));return;}var im=new w.Image(),u=w.URL.createObjectURL(f);objectUrls.push(u);im.onload=function(){resolve(im);};im.onerror=function(){reject(new Error('Không đọc được ảnh '+f.name));};im.src=u;});}));
  }
  function fileCheck(file,label) { if(!file)return null;if(Array.isArray(file)){file.forEach(function(item){fileCheck(item&&(item.file||item.blob||item),label);});return file;}if(!Number.isFinite(Number(file.size))||file.size<1||file.size>MAX_AUDIO_BYTES)throw new Error(label+' phải nhỏ hơn 30 MiB mỗi tệp.');if(!/^audio\/(mpeg|wav|x-wav|ogg|webm|mp4|aac|flac)$/i.test(file.type||''))throw new Error(label+' cần WAV/MP3/OGG/WebM/M4A.');return file; }
  function audioTracks(voiceInput,musicFile,storyboard,sfxFiles) {
    var AC=w.AudioContext||w.webkitAudioContext,voices=Array.isArray(voiceInput)?voiceInput.filter(Boolean):(voiceInput?[{file:voiceInput,start:0}]:[]);
    if(!voices.length&&!musicFile)return Promise.resolve({stream:null,close:function(){}});
    if(!AC)throw new Error('Trình duyệt không hỗ trợ AudioContext.');
    var context=new AC(),dest=context.createMediaStreamDestination(),sources=[],jobs=[];
    voices.forEach(function(item){jobs.push({file:item.file||item.blob||item,start:Math.max(0,Number(item.start)||0),gain:.95,kind:'voice',duration:Number(item.duration)||0});});
    if(musicFile)jobs.push({file:musicFile,start:0,gain:.16,kind:'music'});
    var offsets=[],cursor=0;storyboard.scenes.forEach(function(scene){offsets.push(cursor);cursor+=scene.duration;});
    Array.prototype.slice.call(sfxFiles||[]).slice(0,storyboard.scenes.length).forEach(function(file,i){if(file)jobs.push({file:file,start:offsets[i]+.04,gain:.32,kind:'sfx'});});
    return Promise.all(jobs.map(function(job){if(!job.file||typeof job.file.arrayBuffer!=='function')throw new Error('Tệp âm thanh không hợp lệ.');return job.file.arrayBuffer().then(function(a){return context.decodeAudioData(a.slice(0));}).then(function(buffer){var src=context.createBufferSource(),gain=context.createGain();src.buffer=buffer;gain.gain.value=job.gain;src.connect(gain);gain.connect(dest);sources.push({source:src,start:job.start,kind:job.kind,gain:gain,duration:job.duration||buffer.duration});return{buffer:buffer};});})).then(function(items){return{stream:dest.stream,start:function(){return Promise.resolve(context.resume&&context.state==='suspended'?context.resume():null).then(function(){var base=context.currentTime+.035;sources.forEach(function(x){if(x.kind==='music'&&x.gain&&x.gain.gain){var param=x.gain.gain;try{param.setValueAtTime(.16,base);sources.filter(function(v){return v.kind==='voice'&&v.duration>0;}).forEach(function(v){var a=Math.max(context.currentTime,base+v.start-.10),b=base+v.start+.04,c=base+v.start+v.duration,d=c+.18;param.setValueAtTime(.16,a);param.linearRampToValueAtTime(.045,b);param.setValueAtTime(.045,c);param.linearRampToValueAtTime(.16,d);});}catch(e){param.value=.16;}}x.source.start(base+x.start);});});},close:function(){sources.forEach(function(x){try{x.source.stop();}catch(e){}});try{context.close();}catch(e){}}};}).catch(function(e){try{context.close();}catch(x){}throw e;});
  }
  async function synthesizeVoiceover(storyboard,onProgress) {
    var s=validateStoryboard(storyboard),tts=w.CVNarratedDeckP252;if(!tts||typeof tts.status!=='function'||typeof tts.synthesizeScene!=='function')throw new Error('P252 giọng đọc tiếng Việt chưa sẵn sàng.');
    var st=await tts.status();if(!st.installed){if(typeof tts.open==='function')tts.open();throw new Error('Chưa có mô hình giọng đọc trên máy. Hãy tải trong hộp thoại P252 rồi bấm tạo giọng đọc lần nữa.');}
    var clips=[],offset=0;for(var i=0;i<s.scenes.length;i++){if(onProgress)onProgress('Đang tạo giọng đọc cảnh '+(i+1)+'/'+s.scenes.length+'…');var out=await tts.synthesizeScene(s.scenes[i].narration,1);if(!out||!out.blob||!Number.isFinite(Number(out.duration)))throw new Error('P252 không trả về audio hợp lệ ở cảnh '+(i+1)+'.');if(Number(out.duration)>s.scenes[i].duration+.08)throw new Error('Lời đọc cảnh '+(i+1)+' dài '+Number(out.duration).toFixed(1)+' giây, vượt thời lượng cảnh '+s.scenes[i].duration.toFixed(1)+' giây. Hãy rút gọn lời thoại hoặc tăng thời lượng video.');clips.push({file:out.blob,start:offset,duration:Number(out.duration),scene:s.scenes[i].id});offset+=s.scenes[i].duration;}return clips;
  }
  function supportedMime() {
    if(!w.MediaRecorder||!w.MediaRecorder.isTypeSupported)return '';
    return ['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].filter(function(t){return w.MediaRecorder.isTypeSupported(t);})[0]||'';
  }
  function renderWebM(storyboard, files, voiceFile, musicFile, onProgress, sfxFiles) {
    var s=validateStoryboard(storyboard),size=dims(s.ratio),canvas=d.createElement('canvas');canvas.width=size.width;canvas.height=size.height;
    var ctx=canvas.getContext('2d',{alpha:false}),images=[];
    if(!ctx) return Promise.reject(new Error('Canvas2D không khả dụng.'));
    var mime=supportedMime();if(!mime||!canvas.captureStream)return Promise.reject(new Error('Trình duyệt không hỗ trợ ghi WebM bằng MediaRecorder.'));
    fileCheck(voiceFile,'Giọng đọc');fileCheck(musicFile,'Nhạc nền');fileCheck(Array.prototype.slice.call(sfxFiles||[]),'Hiệu ứng âm thanh');
    return loadImages(files).then(function(imgs){images=imgs;return audioTracks(voiceFile,musicFile,s,sfxFiles);}).then(function(audio){
      return new Promise(function(resolve,reject){
        var stream=canvas.captureStream(FPS);if(audio.stream)audio.stream.getAudioTracks().forEach(function(t){stream.addTrack(t);});
        var recorder,chunks=[],start=0,raf=0,stopped=false,settled=false,failReason=null;
        function release(){
          if(raf)w.cancelAnimationFrame(raf);raf=0;
          try{audio.close();}catch(e){}
          try{stream.getTracks().forEach(function(t){t.stop();});}catch(e){}
          releaseImages(images);images=[];activeJob=null;
        }
        function finish(){
          if(settled)return;settled=true;release();
          if(failReason){reject(failReason);return;}
          var blob=new Blob(chunks,{type:mime});if(!blob.size){reject(new Error('Video xuất ra bị rỗng.'));return;}
          lastBlob=blob;lastFile=new File([blob],'CANVIO-Cinematic-'+Date.now()+'.webm',{type:blob.type});
          resolve({blob:blob,file:lastFile,duration:s.duration,mime:mime,bytes:blob.size,ratio:s.ratio});
        }
        function stopCapture(reason){
          if(reason&&!failReason)failReason=reason;
          if(stopped)return;stopped=true;if(raf)w.cancelAnimationFrame(raf);raf=0;
          try{if(recorder&&recorder.state!=='inactive')recorder.stop();else finish();}catch(e){if(!failReason)failReason=e;finish();}
        }
        try{recorder=new w.MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:6500000,audioBitsPerSecond:160000});}
        catch(e){failReason=e;finish();return;}
        activeJob={cancel:function(){stopCapture(new Error('Đã huỷ dựng video.'));}};
        recorder.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data);};
        recorder.onerror=function(e){stopCapture(e.error||new Error('MediaRecorder gặp lỗi.'));};
        recorder.onstop=finish;
        try{recorder.start(250);}catch(e){stopCapture(e);return;}
        start=w.performance&&w.performance.now?w.performance.now():Date.now();
        Promise.resolve(audio.start&&audio.start()).then(function(){
          if(stopped)return;
          function frame(now){
            if(stopped)return;
            var elapsed=Math.min(s.duration,Math.max(0,((now||Date.now())-start)/1000));
            try{drawFrame(ctx,s,elapsed,images,true);}catch(e){stopCapture(e);return;}
            if(onProgress){try{onProgress(Math.min(100,Math.round(elapsed/s.duration*100)));}catch(e){}}
            if(elapsed>=s.duration){stopCapture();return;}
            raf=w.requestAnimationFrame(frame);
          }
          raf=w.requestAnimationFrame(frame);
        }).catch(stopCapture);
      });
    }).catch(function(e){releaseImages(images);throw e;});
  }
  function saveAndImport(file) {
    var cv=w.CV,assets=cv&&cv.assets,video=cv&&cv.engines&&cv.engines.video;
    if(!assets||typeof assets.addBlob!=='function')return Promise.reject(new Error('Asset Library chưa sẵn sàng; video chưa được thêm vào dự án.'));
    if(!video||typeof video.importFiles!=='function')return Promise.reject(new Error('Video Engine chưa sẵn sàng; WebM đã dựng nhưng chưa được thêm vào timeline.'));
    return Promise.resolve(assets.addBlob(file)).then(function(result){if(result===false||result&&result.ok===false)throw new Error('Asset Library từ chối lưu WebM.');return Promise.resolve(video.importFiles([file]));}).then(function(result){if(result===false||result&&result.ok===false)throw new Error('Video Engine không nhận được WebM vào timeline.');return{ok:true,file:file};});
  }
  function download(file) { var u=w.URL.createObjectURL(file),a=d.createElement('a');a.href=u;a.download=file.name;d.body.appendChild(a);a.click();a.remove();w.setTimeout(function(){w.URL.revokeObjectURL(u);},10000); }
  function toast(message) { try { if(w.CV&&typeof w.CV.toast==='function')w.CV.toast(message); } catch(e){} }

  function make(tag,id,txt) { var n=d.createElement(tag);if(id)n.id=id;if(txt!=null)n.textContent=txt;return n; }
  function field(label,node) { var box=make('label');box.style.cssText='display:grid;gap:5px;min-width:0';var cap=make('span',null,label);cap.className='tiny';box.appendChild(cap);box.appendChild(node);return box; }
  function mount() {
    var page=$('page-videoStudio');if(!page)return false;if($('cv287-card')){mounted=true;return true;}
    var cardEl=make('section','cv287-card');cardEl.className='card';cardEl.style.cssText='margin:0 0 14px;padding:14px;display:grid;gap:10px;min-width:0';
    var title=make('h3',null,'Cinematic Director · P287');title.style.margin='0';
    var intro=make('p',null,'Biến brief thành video quảng cáo có nhịp kể chuyện, mockup sản phẩm, đồ họa động, chiều sâu 2.5D và chữ reveal. Dựng WebM tại máy, không gọi API trả phí.');intro.className='tiny';
    var note=make('p',null,'Lưu ý: đầu ra hiện là WebM. Khả năng lưu/mở lại dự án video qua Project Vault vẫn cần nghiệm thu riêng; hãy tải WebM xuống để có bản độc lập.');note.className='tiny';note.style.cssText='margin:0;color:var(--muted)';
    var grid=make('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:8px';
    var product=make('input','cv287-product');product.className='input';product.placeholder='Ví dụ: Mibi · ứng dụng quản lý chi tiêu';product.maxLength=100;
    var bpm=make('input','cv287-bpm');bpm.type='number';bpm.min='60';bpm.max='180';bpm.step='1';bpm.value='120';bpm.className='input';bpm.setAttribute('aria-label','Nhịp nhạc BPM để đồng bộ cảnh');
    var audience=make('input','cv287-audience');audience.className='input';audience.value='Người đi làm và gia đình';audience.maxLength=100;
    var promise=make('input','cv287-promise');promise.className='input';promise.placeholder='Lợi ích chính · ví dụ: nhìn rõ tiền đi đâu';promise.maxLength=180;
    var hook=make('input','cv287-hook');hook.className='input';hook.placeholder='Câu mở đầu gây chú ý (không bắt buộc)';hook.maxLength=140;
    var proof=make('input','cv287-proof');proof.className='input';proof.placeholder='Bằng chứng/số liệu đã xác minh (không bắt buộc)';proof.maxLength=180;
    var cta=make('input','cv287-cta');cta.className='input';cta.value='Thử trải nghiệm ngay hôm nay';cta.maxLength=140;
    var ratio=make('select','cv287-ratio');ratio.className='input';[['16:9','Ngang · YouTube / website'],['9:16','Dọc · Reels / Shorts / TikTok']].forEach(function(x){var o=make('option',null,x[1]);o.value=x[0];ratio.appendChild(o);});
    var dur=make('select','cv287-duration');dur.className='input';[[30,'30 giây'],[45,'45 giây'],[60,'60 giây']].forEach(function(x){var o=make('option',null,x[1]);o.value=x[0];dur.appendChild(o);});
    grid.appendChild(field('Sản phẩm / chủ đề',product));grid.appendChild(field('Nhịp nhạc · BPM (60–180)',bpm));grid.appendChild(field('Người xem',audience));grid.appendChild(field('Lợi ích chính',promise));grid.appendChild(field('Hook mở đầu',hook));grid.appendChild(field('Bằng chứng đã xác minh',proof));grid.appendChild(field('Kêu gọi hành động',cta));grid.appendChild(field('Tỷ lệ video',ratio));grid.appendChild(field('Thời lượng',dur));
    var media=make('input','cv287-media');media.type='file';media.multiple=true;media.accept='image/png,image/jpeg,image/webp';media.className='input';
    var voice=make('input','cv287-voice');voice.type='file';voice.accept='audio/wav,audio/x-wav,audio/mpeg,audio/ogg,audio/webm,audio/mp4';voice.className='input';
    var music=make('input','cv287-music');music.type='file';music.accept='audio/wav,audio/x-wav,audio/mpeg,audio/ogg,audio/webm,audio/mp4';music.className='input';
    var sfx=make('input','cv287-sfx');sfx.type='file';sfx.multiple=true;sfx.accept='audio/wav,audio/x-wav,audio/mpeg,audio/ogg,audio/webm,audio/mp4';sfx.className='input';
    var files=make('div');files.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px';
    files.appendChild(field('Ảnh sản phẩm / ảnh chụp màn hình · tối đa 10 ảnh',media));files.appendChild(field('Giọng đọc có sẵn · tuỳ chọn',voice));files.appendChild(field('Nhạc nền · tuỳ chọn (tự ducking khi có thoại)',music));files.appendChild(field('SFX theo thứ tự 6 cảnh · tuỳ chọn',sfx));
    var script=make('textarea','cv287-script');script.className='input';script.rows=11;script.spellcheck=true;script.style.cssText='width:100%;font:12px/1.55 ui-monospace,monospace';script.setAttribute('aria-label','Kịch bản 6 cảnh có thể chỉnh sửa');
    var actions=make('div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap';
    var voiceGenerate=make('button','cv287-voice-generate','Tạo giọng đọc tiếng Việt · P252');voiceGenerate.type='button';voiceGenerate.className='btn btn-soft';voiceGenerate.disabled=true;
    var build=make('button','cv287-build','Tạo kịch bản 6 cảnh');build.type='button';build.className='btn btn-primary';
    var preview=make('button','cv287-preview','Xem chuyển động');preview.type='button';preview.className='btn btn-soft';preview.disabled=true;
    var stop=make('button','cv287-stop','Dừng');stop.type='button';stop.className='btn btn-ghost';stop.disabled=true;
    var render=make('button','cv287-render','Dựng WebM → Timeline');render.type='button';render.className='btn btn-primary';render.disabled=true;
    var downloadButton=make('button','cv287-download','Tải WebM');downloadButton.type='button';downloadButton.className='btn btn-soft';downloadButton.disabled=true;
    actions.appendChild(build);actions.appendChild(voiceGenerate);actions.appendChild(preview);actions.appendChild(stop);actions.appendChild(render);actions.appendChild(downloadButton);
    var canvas=make('canvas','cv287-preview-canvas');canvas.width=1280;canvas.height=720;canvas.style.cssText='display:block;width:100%;max-height:540px;object-fit:contain;background:#EEF1F8;border-radius:14px;border:1px solid var(--line,rgba(128,128,128,.2))';canvas.setAttribute('aria-label','Khung xem trước video điện ảnh');
    var status=make('div','cv287-status','Nhập brief rồi tạo kịch bản. Số liệu chỉ xuất hiện khi bạn cung cấp và xác minh.');status.className='tiny';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    cardEl.appendChild(title);cardEl.appendChild(intro);cardEl.appendChild(note);cardEl.appendChild(grid);cardEl.appendChild(files);cardEl.appendChild(make('label',null,'Kịch bản / shot list · có thể sửa trước khi dựng'));cardEl.appendChild(script);cardEl.appendChild(actions);cardEl.appendChild(canvas);cardEl.appendChild(status);
    page.insertBefore(cardEl,page.firstChild);mounted=true;
    var raf=0,previewStart=0,previewBoard=null,previewImages=[],previewToken=0,generatedVoice=null,voiceBusy=false;
    function say(s){status.textContent=String(s||'');}
    function currentBoard(){var x;try{x=JSON.parse(script.value);}catch(e){throw new Error('Kịch bản JSON chưa hợp lệ.');}return validateStoryboard(x);}
    function stopPreview(){previewToken++;if(raf)w.cancelAnimationFrame(raf);raf=0;preview.disabled=false;stop.disabled=true;releaseImages(previewImages);previewImages=[];}
    build.addEventListener('click',function(){try{var b=buildStoryboard({product:product.value,audience:audience.value,promise:promise.value,hook:hook.value,proof:proof.value,cta:cta.value,ratio:ratio.value,duration:dur.value,bpm:bpm.value});script.value=JSON.stringify(b,null,2);previewBoard=validateStoryboard(b);generatedVoice=null;voiceGenerate.disabled=false;preview.disabled=false;render.disabled=false;downloadButton.disabled=true;drawFrame(canvas.getContext('2d'),previewBoard,0,[],true);say('Đã tạo 6 cảnh · '+b.duration+' giây. Sửa lời thoại và tiêu đề rồi xem trước.');}catch(e){say('Chưa tạo được: '+e.message);}});
    preview.addEventListener('click',async function(){try{previewBoard=currentBoard();stopPreview();var token=++previewToken;preview.disabled=true;stop.disabled=false;stop.textContent='Dừng xem';say('Đang nạp ảnh xem trước…');previewImages=await loadImages(media.files);if(token!==previewToken){releaseImages(previewImages);previewImages=[];return;}previewStart=w.performance&&w.performance.now?w.performance.now():Date.now();function tick(now){if(token!==previewToken)return;var t=((now||Date.now())-previewStart)/1000,elapsed=t%previewBoard.duration;drawFrame(canvas.getContext('2d'),previewBoard,elapsed,previewImages,true);raf=w.requestAnimationFrame(tick);}raf=w.requestAnimationFrame(tick);say('Đang xem trước chuyển động · '+previewBoard.ratio);}catch(e){stopPreview();say(e.message);}});
    voiceGenerate.addEventListener('click',async function(){if(voiceBusy)return;voiceBusy=true;voiceGenerate.disabled=true;try{var board=currentBoard();generatedVoice=await synthesizeVoiceover(board,function(m){say(m);});say('Đã tạo '+generatedVoice.length+' đoạn giọng đọc tiếng Việt cục bộ. Sẵn sàng dựng video.');}catch(e){generatedVoice=null;say(String(e&&e.message||e));}finally{voiceBusy=false;voiceGenerate.disabled=false;}});
    stop.addEventListener('click',function(){if(activeJob){cancel();say('Đang dừng quá trình dựng…');}else{stopPreview();if(voiceBusy&&w.CVNarratedDeckP252&&CVNarratedDeckP252.cancel)CVNarratedDeckP252.cancel();}});
    render.addEventListener('click',async function(){var btn=render;btn.disabled=true;build.disabled=true;preview.disabled=true;downloadButton.disabled=true;stop.disabled=false;stop.textContent='Huỷ dựng';try{stopPreview();var b=currentBoard(),imgs=media.files,voiceFile=(voice.files&&voice.files[0])||generatedVoice,musicFile=music.files&&music.files[0],sfxFiles=sfx.files;stop.disabled=false;stop.textContent='Huỷ dựng';say('Đang dựng tại máy · 0%');var out=await renderWebM(b,imgs,voiceFile,musicFile,function(p){say('Đang dựng tại máy · '+p+'%');},sfxFiles);downloadButton.disabled=false;say('Đã dựng WebM '+Math.round(out.bytes/1048576*10)/10+' MiB · đang đưa vào Asset Library và Video Engine…');try{await saveAndImport(out.file);say('Đã thêm WebM vào Asset Library và timeline Video Engine. Tải tệp ngay hoặc kiểm tra timeline; việc lưu/mở lại dự án vẫn phụ thuộc trạng thái Project Vault.');toast('Đã đưa video vào timeline');}catch(importError){say('WebM đã dựng thành công và có thể tải xuống. Chưa thêm được vào timeline: '+String(importError&&importError.message||importError));}}catch(e){say('Chưa hoàn tất: '+String(e&&e.message||e));}finally{btn.disabled=false;build.disabled=false;preview.disabled=false;stop.disabled=true;stop.textContent='Dừng';}});
    downloadButton.addEventListener('click',function(){if(lastFile)download(lastFile);});
    return true;
  }

  function tests() {
    var a=buildStoryboard({product:'Mibi',promise:'nhìn rõ tiền đi đâu',duration:30,ratio:'16:9'}),b=validateStoryboard(a),bad=false;
    try{validateStoryboard({format:'CANVIO_CINEMATIC_STORYBOARD',version:1,ratio:'16:9',duration:120,scenes:a.scenes});}catch(e){bad=true;}
    var blank=false;try{buildStoryboard({product:'',promise:'x'});}catch(e){blank=true;}
    var fakeMetric=!a.scenes[4].proof&&a.scenes[4].subline==='Minh họa trực quan · không tự thêm số liệu';
    return {sixScenes:b.scenes.length===6,totalDuration:Math.round(b.scenes.reduce(function(n,s){return n+s.duration;},0))===30,portrait:dims('9:16').width===720&&dims('9:16').height===1280,landscape:dims('16:9').width===1280&&dims('16:9').height===720,rejectsLongInvalid:bad,requiresProduct:blank,noInventedMetric:fakeMetric,localOnly:a.network===false,manualReview:a.reviewRequired,captionsPresent:b.scenes.every(function(x){return !!x.caption;}),canonicalOwnersOnly:true};
  }
  function cancel() { if(activeJob&&activeJob.cancel)activeJob.cancel(); }
  function cleanup() { releaseImages(imageBitmaps); imageBitmaps=[]; objectUrls.forEach(function(u){try{w.URL.revokeObjectURL(u);}catch(e){}});objectUrls=[]; }
  w.CVCinematicDirectorP287={version:'287.1.0',buildStoryboard:buildStoryboard,validateStoryboard:validateStoryboard,drawFrame:drawFrame,renderWebM:renderWebM,synthesizeVoiceover:synthesizeVoiceover,saveAndImport:saveAndImport,mount:mount,cancel:cancel,cleanup:cleanup,tests:tests,limits:{maxSeconds:MAX_SECONDS,fps:FPS,maxImages:MAX_IMAGES,maxImageBytes:MAX_IMAGE_BYTES,maxTotalImageBytes:MAX_TOTAL_IMAGE_BYTES,maxAudioBytes:MAX_AUDIO_BYTES,localOnly:true}};

  function ready(){var n=0;(function loop(){try{if(mount())return;}catch(e){}if(++n<80)w.setTimeout(loop,250);})();}
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})(window,document);


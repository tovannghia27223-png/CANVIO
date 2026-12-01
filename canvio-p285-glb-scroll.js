/* CANVIO P285.2 — GLB camera choreography scrubbed by page scroll.
 * Reuses Asset Library + Website Engine and pinned local Three.js r187. No CDN.
 */
(function(root){
'use strict';
if(root.CVScrollGLBP285)return;
const doc=root.document,MAX_BYTES=10*1024*1024,$=id=>doc&&doc.getElementById(id);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,Number.isFinite(+v)?+v:min));
const assets=()=>{try{return root.CV&&root.CV.assets&&typeof root.CV.assets.list==='function'?root.CV.assets.list():[]}catch(e){return[]}};
const isGlb=a=>/\.glb$/i.test(String(a&&a.name||''))||/model\/gltf-binary/i.test(String(a&&a.mime||''));
function selected(){const w=root.CVWeb;return w&&typeof w.getSelected==='function'?w.getSelected():null;}
function validateGlb(buffer){
 if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<20||buffer.byteLength>MAX_BYTES)throw Error('GLB có kích thước không hợp lệ.');
 const viewer=root.CANVIOThreeGLBViewerP74;
 if(viewer&&typeof viewer.inspectGlbBuffer==='function')return viewer.inspectGlbBuffer(buffer);
 const v=new DataView(buffer);if(v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==buffer.byteLength)throw Error('Cần GLB tự chứa chuẩn glTF 2.0.');
 const n=v.getUint32(12,true);if(v.getUint32(16,true)!==0x4e4f534a||n<2||n>buffer.byteLength-20||n%4)throw Error('GLB JSON chunk không hợp lệ.');
 const json=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(buffer,20,n)).replace(/[\u0000\u0020]+$/g,''));
 if(!json.asset||json.asset.version!=='2.0')throw Error('GLB asset.version phải là 2.0.');
 const external=[];(Array.isArray(json.buffers)?json.buffers:[]).forEach((x,i)=>{if(x&&x.uri&&!/^data:/i.test(x.uri))external.push('buffers['+i+']')});
 (Array.isArray(json.images)?json.images:[]).forEach((x,i)=>{if(x&&x.uri&&!/^data:/i.test(x.uri))external.push('images['+i+']')});
 if(external.length)throw Error('GLB tham chiếu tệp ngoài; hãy đóng gói lại thành GLB tự chứa.');
 return{json,bytes:buffer.byteLength};
}
async function dataUrl(asset){
 let blob=asset&&(asset.blob instanceof Blob?asset.blob:asset.data instanceof Blob?asset.data:null);
 if(!blob&&asset&&typeof asset.data==='string'&&/^data:(model\/gltf-binary|application\/octet-stream);base64,/i.test(asset.data)){
  const raw=atob(asset.data.slice(asset.data.indexOf(',')+1)),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  blob=new Blob([bytes],{type:'model/gltf-binary'});
 }
 if(!blob)throw Error('Asset GLB chưa có bytes cục bộ khả dụng; không tải URL ngoài.');
 if(blob.size<20||blob.size>MAX_BYTES)throw Error('GLB nhúng website phải từ 20 byte đến 10 MiB; hãy tối ưu mô hình.');
 const buffer=await blob.arrayBuffer();validateGlb(buffer);const canonicalBlob=new Blob([buffer],{type:'model/gltf-binary'});
 return await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(Error('Không đọc được GLB từ Asset Library.'));r.readAsDataURL(canonicalBlob);});
}
function save(){const web=root.CV&&root.CV.engines&&root.CV.engines.web;if(!web||typeof web.save!=='function')throw Error('Website Engine chưa sẵn sàng lưu.');return web.save();}
function pose(p){return{yaw:clamp($('cv285-glb-'+p+'-yaw').value,-360,360),pitch:clamp($('cv285-glb-'+p+'-pitch').value,-89,89),fov:clamp($('cv285-glb-'+p+'-fov').value,30,120),distance:clamp($('cv285-glb-'+p+'-distance').value,.5,12)};}
function field(id,label,min,max,value){const w=doc.createElement('label');w.className='field cv285-field';const t=doc.createElement('span');t.className='tiny';t.textContent=label;const i=doc.createElement('input');i.id=id;i.type='number';i.min=min;i.max=max;i.value=value;i.className='input';w.append(t,i);return w;}
async function exportedRuntime(){
 'use strict';
 const nodes=[...document.querySelectorAll('[data-canvio-scroll-glb="1"]')].slice(0,3),clean=[];
 if(!nodes.length)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,local=p=>new URL(p,document.baseURI).href;
 let runtimePromise=null;
 function loadRuntime(){
  if(!runtimePromise)runtimePromise=(async()=>{
   if(!window.WebGL2RenderingContext)throw Error('WebGL2 unavailable');
   const m=await Promise.all([
    import(local('assets/three/build/three.module.js')),
    import(local('assets/three/examples/jsm/loaders/GLTFLoader.js')),
    import(local('assets/three/examples/jsm/loaders/DRACOLoader.js')),
    import(local('assets/three/examples/jsm/loaders/KTX2Loader.js')),
    import(local('assets/three/examples/jsm/libs/meshopt_decoder.module.js'))
   ]);
   await m[4].MeshoptDecoder.ready;
   return{T:m[0],G:m[1].GLTFLoader,D:m[2].DRACOLoader,K:m[3].KTX2Loader,M:m[4].MeshoptDecoder};
  })();
  return runtimePromise;
 }
 const num=(v,d,a,b)=>{v=Number(v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d},mix=(a,b,p)=>a+(b-a)*p;
 function mount(n){
  if(reduced){n.dataset.canvioGlbState='reduced-motion-static';return;}
  const data=n.getAttribute('data-canvio-scroll-glb-data')||'',from=JSON.parse(n.getAttribute('data-canvio-scroll-glb-from')||'{}'),to=JSON.parse(n.getAttribute('data-canvio-scroll-glb-to')||'{}');
  if(!/^data:(model\/gltf-binary|application\/octet-stream);base64,/i.test(data)){n.dataset.canvioGlbState='missing-model';return;}
  let renderer=null,io=null,ro=null,raf=0,active=false,dead=false,started=false,starting=false,mixer=null,duration=0,model=null,draco=null,ktx=null,stage=null;
  function stop(){if(raf)cancelAnimationFrame(raf);raf=0;}
  function progress(){const r=n.getBoundingClientRect();return Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));}
  function draw(){
   if(dead||!active||!renderer)return;
   const p=progress(),yaw=mix(num(from.yaw,0,-360,360),num(to.yaw,100,-360,360),p)*Math.PI/180,pitch=mix(num(from.pitch,8,-89,89),num(to.pitch,-8,-89,89),p)*Math.PI/180,d=radius*mix(num(from.distance,3,.5,12),num(to.distance,2,.5,12),p);
   camera.fov=mix(num(from.fov,42,30,120),num(to.fov,34,30,120),p);camera.position.set(d*Math.cos(pitch)*Math.sin(yaw),d*Math.sin(pitch),d*Math.cos(pitch)*Math.cos(yaw));camera.lookAt(0,0,0);
   const w=Math.max(1,n.clientWidth),h=Math.max(1,n.clientHeight);if(canvas.width!==Math.round(w*renderer.getPixelRatio())||canvas.height!==Math.round(h*renderer.getPixelRatio())){renderer.setSize(w,h,false);camera.aspect=w/h;}
   camera.updateProjectionMatrix();if(mixer&&duration)mixer.setTime(p*duration);renderer.render(scene,camera);raf=requestAnimationFrame(draw);
  }
  let canvas=null,camera=null,scene=null,radius=1;
  function tick(){if(!started||!active||dead)return;draw();}
  async function start(){
   if(starting||started||dead)return;starting=true;n.dataset.canvioGlbState='loading';
   try{
    const R=await loadRuntime();if(dead)return;
    stage=document.createElement('div');stage.className='canvio-p285-glb-stage';stage.setAttribute('aria-hidden','true');canvas=document.createElement('canvas');stage.appendChild(canvas);n.insertBefore(stage,n.firstChild);
    renderer=new R.T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=R.T.SRGBColorSpace;
    scene=new R.T.Scene();scene.add(new R.T.HemisphereLight(0xffffff,0x526174,2));const light=new R.T.DirectionalLight(0xffffff,2.4);light.position.set(4,6,5);scene.add(light);
    const fill=new R.T.DirectionalLight(0x9bc8ff,1);fill.position.set(-5,2,-4);scene.add(fill);
    camera=new R.T.PerspectiveCamera(42,1,.001,10000);const loader=new R.G(),D=R.D,K=R.K;draco=new D();ktx=new K();
    draco.setDecoderPath(local('assets/three/examples/jsm/libs/draco/gltf/'));loader.setDRACOLoader(draco);loader.setMeshoptDecoder(R.M);
    ktx.setTranscoderPath(local('assets/three/examples/jsm/libs/basis/'));ktx.detectSupport(renderer);loader.setKTX2Loader(ktx);
    const raw=atob(data.slice(data.indexOf(',')+1)),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    const gltf=await new Promise((ok,no)=>loader.parse(bytes.buffer,'',ok,no));model=gltf.scene||(gltf.scenes&&gltf.scenes[0]);if(!model)throw Error('GLB scene missing');
    const box=new R.T.Box3().setFromObject(model);if(box.isEmpty())throw Error('GLB geometry missing');const center=box.getCenter(new R.T.Vector3()),size=box.getSize(new R.T.Vector3());model.position.sub(center);scene.add(model);
    radius=Math.max(size.x,size.y,size.z)*.5;if(!Number.isFinite(radius)||radius<=0)throw Error('Invalid GLB bounds');
    if(gltf.animations&&gltf.animations.length){mixer=new R.T.AnimationMixer(model);const clip=gltf.animations[0];duration=clip.duration||0;mixer.clipAction(clip).play();}
    started=true;n.dataset.canvioGlbState='ready';
    ro=new ResizeObserver(()=>{if(active&&renderer)renderer.setSize(Math.max(1,n.clientWidth),Math.max(1,n.clientHeight),false);});ro.observe(n);
    if(active)tick();
   }catch(e){n.dataset.canvioGlbState='load-failed';if(renderer)renderer.dispose();if(draco)draco.dispose();if(ktx)ktx.dispose();if(stage)stage.remove();}finally{starting=false;}
  }
  io=new IntersectionObserver(entries=>entries.forEach(e=>{active=e.isIntersecting;if(active){if(!started)start();else tick();}else stop();}),{rootMargin:'120px'});io.observe(n);
  clean.push(()=>{dead=true;stop();if(io)io.disconnect();if(ro)ro.disconnect();if(mixer)mixer.stopAllAction();if(model)model.traverse(o=>{if(o.geometry)o.geometry.dispose();const ms=Array.isArray(o.material)?o.material:o.material?[o.material]:[];ms.forEach(m=>{Object.values(m).forEach(v=>{if(v&&v.isTexture)v.dispose()});m.dispose();});});if(draco)draco.dispose();if(ktx)ktx.dispose();if(renderer)renderer.dispose();if(stage)stage.remove();});
 }
 nodes.forEach(mount);
 addEventListener('pagehide',()=>clean.forEach(fn=>{try{fn();}catch(e){}}),{once:true});
}
function runtimeSource(){return '('+exportedRuntime.toString()+')();'}
function inject(html){
 if(typeof html!=='string'||!html||!html.includes('data-canvio-scroll-glb="1"'))return html;
 const css='<style id="canvio-p285-glb-style">[data-canvio-scroll-glb="1"]{position:relative;isolation:isolate;overflow:hidden;min-height:clamp(320px,65vh,760px)}.canvio-p285-glb-stage{position:absolute;inset:0;z-index:0;pointer-events:none}.canvio-p285-glb-stage canvas{display:block;width:100%;height:100%;opacity:.96}[data-canvio-scroll-glb="1"]>*:not(.canvio-p285-glb-stage){position:relative;z-index:1}@media(prefers-reduced-motion:reduce){.canvio-p285-glb-stage{display:none}}</style>';
 const scriptClose='<'+'/script>';const js='<script type="module" id="canvio-p285-glb-runtime">'+runtimeSource()+scriptClose;let out=html;
 if(!out.includes('id="canvio-p285-glb-style"')){const h=out.toLowerCase().indexOf('</head>');out=h>=0?out.slice(0,h)+css+out.slice(h):css+out;}
 if(!out.includes('id="canvio-p285-glb-runtime"')){const b=out.toLowerCase().lastIndexOf('</body>');out=b>=0?out.slice(0,b)+js+out.slice(b):out+js;}return out;
}
function patchExport(){const q=root.CVWebsitePublishQC;if(!q||typeof q.buildDocument!=='function'||q.buildDocument.__p285GlbWrapped)return false;const old=q.buildDocument;q.buildDocument=function(){return inject(old.apply(this,arguments))};q.buildDocument.__p285GlbWrapped=true;return true;}
function mount(){
 const panel=$('cv285-card');if(!panel||$('cv285-glb-card'))return false;
 const card=doc.createElement('section');card.id='cv285-glb-card';card.className='cv285-card';card.style.marginTop='12px';card.style.border='1px solid var(--cv-line,rgba(128,128,128,.25))';card.style.borderRadius='12px';card.style.padding='12px';
 const title=doc.createElement('div');title.className='tiny';title.textContent='GLB 3D Camera Scroll · P285.2';
 const note=doc.createElement('p');note.className='tiny';note.textContent='Chọn mô hình GLB trong Asset Library. Đặt góc máy đầu/cuối; camera và animation GLB chạy theo cuộn trang. Khi xuất website cần thư mục assets/three r187 cùng cấp để giữ runtime nội bộ.';
 const label=doc.createElement('label');label.className='field';const lt=doc.createElement('span');lt.className='tiny';lt.textContent='Mô hình GLB trong thư viện';const select=doc.createElement('select');select.id='cv285-glb-asset';select.className='input';label.append(lt,select);
 const grid=doc.createElement('div');grid.style.display='grid';grid.style.gridTemplateColumns='repeat(auto-fit,minmax(145px,1fr))';grid.style.gap='8px';
 [['from-yaw','Góc đầu · Yaw',-180,180,0],['from-pitch','Góc đầu · Pitch',-80,80,8],['from-fov','Góc đầu · FOV',30,100,42],['from-distance','Góc đầu · Khoảng cách',1,10,3],['to-yaw','Góc cuối · Yaw',-180,180,100],['to-pitch','Góc cuối · Pitch',-80,80,-8],['to-fov','Góc cuối · FOV',30,100,34],['to-distance','Góc cuối · Khoảng cách',1,10,2]].forEach(x=>grid.append(field('cv285-glb-'+x[0],x[1],x[2],x[3],x[4])));
 const actions=doc.createElement('div');actions.className='row';actions.style.gap='8px';actions.style.flexWrap='wrap';
 const refreshButton=doc.createElement('button');refreshButton.type='button';refreshButton.id='cv285-glb-refresh';refreshButton.className='btn btn-ghost sm';refreshButton.textContent='Làm mới thư viện';
 const apply=doc.createElement('button');apply.type='button';apply.id='cv285-glb-apply';apply.className='btn btn-primary sm';apply.textContent='Gắn GLB & camera scroll';
 const clear=doc.createElement('button');clear.type='button';clear.id='cv285-glb-clear';clear.className='btn btn-ghost sm';clear.textContent='Gỡ GLB';
 const status=doc.createElement('p');status.id='cv285-glb-status';status.className='tiny';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.textContent='Chưa gắn mô hình 3D.';
 actions.append(refreshButton,apply,clear);card.append(title,note,label,grid,actions,status);panel.append(card);
 function refresh(){const current=select.value,all=assets().filter(isGlb);select.replaceChildren();const empty=doc.createElement('option');empty.value='';empty.textContent=all.length?'Chọn GLB…':'Chưa có GLB trong thư viện';select.append(empty);all.forEach(a=>{const o=doc.createElement('option');o.value=String(a.id);o.textContent=String(a.name||a.id);select.append(o)});if(all.some(a=>String(a.id)===current))select.value=current;}refresh();refreshButton.addEventListener('click',refresh);
 apply.addEventListener('click',async()=>{const c=selected();if(!c||typeof c.addAttributes!=='function'||typeof c.addStyle!=='function'){status.textContent='Hãy chọn phần tử trên canvas Website trước.';return;}const a=assets().find(x=>String(x.id)===select.value);if(!a||!isGlb(a)){status.textContent='Chọn asset GLB hợp lệ trong thư viện.';return;}apply.disabled=true;status.textContent='Đang đóng gói GLB cục bộ…';
  try{const data=await dataUrl(a);if(data.length>Math.ceil(MAX_BYTES*1.42))throw Error('GLB vượt giới hạn 10 MiB sau khi mã hóa.');const from=pose('from'),to=pose('to');
   c.addAttributes({'data-canvio-scroll-glb':'1','data-canvio-scroll-glb-id':String(a.id),'data-canvio-scroll-glb-name':String(a.name||'model.glb').slice(0,120),'data-canvio-scroll-glb-data':data,'data-canvio-scroll-glb-from':JSON.stringify(from),'data-canvio-scroll-glb-to':JSON.stringify(to)});
   const saved=await save();if(saved===false)throw Error('Website Engine không xác nhận lưu thay đổi.');
   status.textContent='Đã gắn GLB, camera đầu/cuối và lưu bằng Website Engine. Camera + animation model sẽ scrub theo cuộn trang khi xuất website.';
  }catch(e){status.textContent=e.message||String(e)}finally{apply.disabled=false;}});
 clear.addEventListener('click',async()=>{const c=selected();if(!c||typeof c.addAttributes!=='function'||typeof c.addStyle!=='function'){status.textContent='Hãy chọn phần tử cần gỡ.';return;}c.addAttributes({'data-canvio-scroll-glb':null,'data-canvio-scroll-glb-id':null,'data-canvio-scroll-glb-name':null,'data-canvio-scroll-glb-data':null,'data-canvio-scroll-glb-from':null,'data-canvio-scroll-glb-to':null});try{const saved=await save();status.textContent=saved===false?'Đã gỡ trong canvas; lưu chưa xác nhận.':'Đã gỡ GLB và camera scroll khỏi phần tử.'}catch(e){status.textContent=e.message||String(e)}});
 return true;
}
function ready(){try{mount();patchExport()}catch(e){}if(root.MutationObserver&&doc&&doc.documentElement){const mo=new root.MutationObserver(()=>{try{mount();patchExport()}catch(e){}});mo.observe(doc.documentElement,{childList:true,subtree:true});}}
function tests(){const r=runtimeSource(),e=exportedRuntime.toString();return{sharedAssetLibrary:typeof assets==='function',selfContainedGlbValidation:typeof validateGlb==='function',usesPinnedLocalThree:r.includes('assets/three/build/three.module.js')&&r.includes('GLTFLoader'),cameraScrubFromScroll:r.includes('getBoundingClientRect')&&r.includes('requestAnimationFrame'),modelAnimationScrubbed:r.includes('mixer.setTime(p*duration)'),lazyViewportRuntime:e.indexOf('loadRuntime()')<e.indexOf('function mount(n)')&&e.includes('if(!started)start()'),viewportLifecycle:r.includes('IntersectionObserver')&&r.includes('ResizeObserver'),reducedMotionFallback:r.includes('reduced-motion'),boundedInlineGlb:MAX_BYTES===10*1024*1024,noCdn:!r.includes('https://')&&!r.includes('http://')};}
const api={version:'285.2.0',maxGlbBytes:MAX_BYTES,mount,inject,patchExport,tests,runtimeSource};root.CVScrollGLBP285=api;
if(doc){if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',ready,{once:true});else ready();}
})(window);

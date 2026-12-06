#!/usr/bin/env python3
"""P285.2 browser acceptance: Asset Library GLB -> selected Website component -> exported scroll runtime."""
import os,sys,json,threading,http.server,socketserver,functools,shutil
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
CHROME=os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Quiet,directory=ROOT));server.daemon_threads=True
threading.Thread(target=server.serve_forever,daemon=True).start()
checks={};errors=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
 page=browser.new_page(viewport={'width':1280,'height':900},reduced_motion='reduce')
 page.on('pageerror',lambda e:errors.append(str(e)[:240]))
 page.goto('http://127.0.0.1:%d/index.html'%server.server_address[1],wait_until='commit',timeout=60000)
 page.wait_for_function("!!(window.CV&&window.CVScrollGLBP285&&window.CVScrollStoryP285)",timeout=90000,polling=500)
 page.evaluate("""async()=>{
  const json=JSON.stringify({asset:{version:'2.0'},scene:0,scenes:[{nodes:[]}],nodes:[]}),padded=json+' '.repeat((4-json.length%4)%4),chunk=new TextEncoder().encode(padded),buffer=new ArrayBuffer(20+chunk.length),view=new DataView(buffer);view.setUint32(0,0x46546c67,true);view.setUint32(4,2,true);view.setUint32(8,buffer.byteLength,true);view.setUint32(12,chunk.length,true);view.setUint32(16,0x4e4f534a,true);new Uint8Array(buffer,20).set(chunk);
  if(!window.CV||!window.CV.assets||typeof window.CV.assets.addBlob!=='function'||typeof window.CV.assets.list!=='function')throw new Error('Canonical Asset Library API unavailable');
  await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Asset Library GLB addBlob timed out after 60 seconds')),60000);Promise.resolve(window.CV.assets.addBlob(new File([buffer],'scroll-smoke.glb',{type:'model/gltf-binary'}))).then(v=>{clearTimeout(timer);resolve(v)},e=>{clearTimeout(timer);reject(e)});});
  const row=window.CV.assets.list().find(x=>x&&x.name==='scroll-smoke.glb');
  if(!row)throw new Error('Canonical Asset Library did not return the newly added GLB');
  window.__p285glbAssetId=String(row.id);
  const data={style:{color:'#123456'}};window.__p285glbComponent={addAttributes(v){for(const [k,x] of Object.entries(v)){if(x===null)delete data[k];else data[k]=x;}},addStyle(v){data.style=data.style||{};for(const [k,x] of Object.entries(v)){if(x===null)delete data.style[k];else data.style[k]=x;}},getAttributes(){return data;},getStyle(){return data.style||{};}};
 }""")
 page.evaluate("CV.go('webEngine')")
 page.wait_for_selector('#cv285-glb-card',timeout=30000)
 page.evaluate("""()=>{window.CVWeb={getSelected:()=>window.__p285glbComponent};window.__p285glbSaves=0;window.CV.engines.web.save=()=>{window.__p285glbSaves++;return true;};}""")
 checks['GLB_scroll_controls_mount_inside_existing_motion_builder']=page.locator('#cv285-glb-card').count()==1
 checks['asset_library_refresh_control_exists']=page.locator('#cv285-glb-refresh').count()==1
 page.click('#cv285-glb-refresh')
 page.wait_for_function("window.__p285glbAssetId && Array.from(document.querySelectorAll('#cv285-glb-asset option')).some(o=>o.value===window.__p285glbAssetId)",timeout=15000)
 page.select_option('#cv285-glb-asset',page.evaluate('window.__p285glbAssetId'))
 page.click('#cv285-glb-apply')
 page.wait_for_function("document.querySelector('#cv285-glb-status').textContent !== 'Đang đóng gói GLB cục bộ…'",timeout=20000)
 apply_diag=page.evaluate("""()=>({status:document.querySelector('#cv285-glb-status').textContent,asset:(CV.assets.list()||[]).find(x=>String(x.id)===window.__p285glbAssetId)&&(()=>{const a=(CV.assets.list()||[]).find(x=>String(x.id)===window.__p285glbAssetId);return a?{keys:Object.keys(a),name:a.name,mime:a.mime,type:a.type,size:a.size,dataType:typeof a.data,dataPrefix:typeof a.data==='string'?a.data.slice(0,70):'',blobType:a.blob&&a.blob.type}:null})(),attributes:__p285glbComponent.getAttributes(),saves:window.__p285glbSaves})""")
 checks['selected_component_receives_embedded_local_GLb_and_camera_keyframes']=page.evaluate("""()=>{const a=__p285glbComponent.getAttributes();const f=JSON.parse(a['data-canvio-scroll-glb-from']||'null');const t=JSON.parse(a['data-canvio-scroll-glb-to']||'null');return a['data-canvio-scroll-glb']==='1'&&a['data-canvio-scroll-glb-id']===window.__p285glbAssetId&&typeof a['data-canvio-scroll-glb-data']==='string'&&a['data-canvio-scroll-glb-data'].startsWith('data:model/gltf-binary;base64,')&&f&&t&&f.yaw===0&&t.yaw===100&&__p285glbComponent.getStyle().color==='#123456'}""")
 if not checks['selected_component_receives_embedded_local_GLb_and_camera_keyframes']: print('P285_2_APPLY_DIAGNOSTIC '+json.dumps(apply_diag,ensure_ascii=False))
 checks['existing_Website_Engine_save_owner_used']=page.evaluate("__p285glbSaves===1")
 exported=page.evaluate("""()=>CVScrollGLBP285.inject('<!doctype html><html><head></head><body><section data-canvio-scroll-glb="1"></section></body></html>')""")
 checks['export_contains_local_Three_r187_camera_runtime']='assets/three/build/three.module.js' in exported and 'GLTFLoader' in exported and 'type="module"' in exported
 checks['export_scrubs_camera_and_model_animation_from_scroll']='getBoundingClientRect' in exported and 'mixer.setTime(p*duration)' in exported
 checks['export_has_no_remote_runtime']='https://' not in exported and '<script src=' not in exported
 page.click('#cv285-glb-clear')
 checks['clear_removes_GLb_payload_and_camera_metadata']=page.evaluate("!__p285glbComponent.getAttributes()['data-canvio-scroll-glb']&&!__p285glbComponent.getAttributes()['data-canvio-scroll-glb-data']")
 checks['zero_uncaught_page_errors']=len(errors)==0
 browser.close()
server.shutdown()
result={'suite':'CANVIO_P285_2_GLB_SCROLL_CHROMIUM','checks':checks,'pageErrors':errors,'failed':[k for k,v in checks.items() if not v]}
print(json.dumps(result,ensure_ascii=False,indent=2));sys.exit(1 if result['failed'] else 0)

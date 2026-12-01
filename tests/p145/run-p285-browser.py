#!/usr/bin/env python3
"""P285 same-origin Chromium acceptance for Website Motion Builder scroll story."""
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
 page.wait_for_function("!!(window.CV&&CV.go&&window.CVScrollStoryP285&&window.CVWebsiteMotionBuilder)",timeout=90000,polling=500)
 page.evaluate("CV.go('webEngine')")
 page.wait_for_selector('#canvio-web-motion',timeout=45000)
 page.wait_for_selector('#cv285-card',timeout=20000)
 checks['P285_panel_mounts_in_existing_Website_Motion']=page.locator('#cv285-card').count()==1
 page.evaluate("""()=>{
  const data={},component={
   addAttributes(v){for(const [k,x] of Object.entries(v)){if(x===null)delete data[k];else data[k]=x;}},
   addStyle(v){data.style=data.style||{};for(const [k,x] of Object.entries(v)){if(x===null)delete data.style[k];else data.style[k]=x;}},
   getAttributes(){return Object.assign({},data)},getStyle(){return Object.assign({},data.style||{})}
  };
  window.__p285Component=component;window.CVWeb={getSelected:()=>component};
  window.__p285Saves=0;CV.engines.web.save=()=>new Promise(resolve=>setTimeout(()=>{window.__p285Saves++;resolve(true)},200));
 }""")
 page.select_option('#cv285-effect','depth-3d');page.locator('#cv285-depth').evaluate("el=>{el.value='72';el.dispatchEvent(new Event('input',{bubbles:true}));}");page.locator('#cv285-angle').evaluate("el=>{el.value='18';el.dispatchEvent(new Event('input',{bubbles:true}));}");page.click('#cv285-apply')
 page.wait_for_function("document.querySelector('#cv285-apply').disabled && window.__p285Saves===0",timeout=5000)
 page.wait_for_function("document.querySelector('#cv285-status').textContent.includes('lưu bằng Website Engine hiện tại') && window.__p285Saves===1",timeout=5000)
 checks['selected_component_receives_3D_scroll_metadata']=page.evaluate("__p285Component.getAttributes()['data-canvio-scroll-story']==='depth-3d'&&__p285Component.getStyle()['--cv285-depth']==='72px'&&__p285Component.getStyle()['--cv285-angle']==='18deg'")
 checks['existing_Website_Engine_save_owner_used']=page.evaluate("__p285Saves===1")
 exported=page.evaluate("""()=>{
  const sample='<!doctype html><html><head></head><body><section data-canvio-scroll-story="depth-3d" style="--cv285-depth:72px"></section></body></html>';
  return CVScrollStoryP285.exportCss(sample);
 }""")
 checks['published_HTML_contains_scroll_timeline_runtime']='animation-timeline:view(block)' in exported and 'perspective(' in exported
 checks['published_HTML_has_reduced_motion_fallback']='prefers-reduced-motion:reduce' in exported
 checks['published_HTML_has_no_external_dependency']='https://' not in exported and '<script src=' not in exported
 page.click('#cv285-clear')
 page.wait_for_function("document.querySelector('#cv285-clear').disabled && window.__p285Saves===1",timeout=5000)
 page.wait_for_function("document.querySelector('#cv285-status').textContent.includes('Đã gỡ hiệu ứng và lưu thay đổi') && window.__p285Saves===2",timeout=5000)
 checks['clear_waits_for_existing_Website_Engine_save']=page.evaluate("__p285Saves===2")
 checks['clear_removes_scroll_story_metadata']=page.evaluate("!__p285Component.getAttributes()['data-canvio-scroll-story']&&!__p285Component.getStyle()['--cv285-depth']")
 checks['zero_page_errors']=len(errors)==0
 browser.close()
server.shutdown()
result={'suite':'CANVIO_P285_SCROLL_STORY_CHROMIUM','checks':checks,'pageErrors':errors,'failed':[k for k,v in checks.items() if not v]}
print(json.dumps(result,ensure_ascii=False,indent=2));sys.exit(1 if result['failed'] else 0)

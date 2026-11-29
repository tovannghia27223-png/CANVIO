#!/usr/bin/env python3
"""P258 same-origin Chromium: search and add CC0 SVG icons to existing CV.assets."""
import json,os,shutil,sys,threading,http.server,socketserver,functools
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
CHROME=os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Quiet,directory=ROOT));server.daemon_threads=True
threading.Thread(target=server.serve_forever,daemon=True).start()
origin='http://127.0.0.1:%d'%server.server_address[1];checks={};errors=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
 page=b.new_page(viewport={'width':390,'height':844});page.on('pageerror',lambda e:errors.append(str(e)[:240]))
 page.goto(origin+'/index.html',wait_until='commit',timeout=60000)
 page.wait_for_function("!!window.CVBusinessHrIconsP258&&!!window.CV.assets",timeout=90000)
 page.evaluate("CV.go('assets')");page.wait_for_selector('#cv258-card',timeout=30000)
 checks['panelMounted']=page.locator('#cv258-card').is_visible()
 checks['sixteenIconsShown']=page.locator('#cv258-grid > div').count()==16
 page.locator('#cv258-search').fill('so do')
 checks['diacriticInsensitiveSearch']=page.locator('#cv258-grid > div').count()==1 and 'Sơ đồ tổ chức' in page.locator('#cv258-grid').inner_text()
 page.locator('#cv258-search').fill('');page.locator('#cv258-cat').select_option('finance')
 checks['financeFilter']=page.locator('#cv258-grid > div').count()==3
 page.locator('#cv258-cat').select_option('all');before=page.evaluate("CV.assets.list().length")
 page.locator('#cv258-grid button').first.click()
 page.wait_for_function("(n)=>CV.assets.list().length===n+1",arg=before,timeout=30000)
 checks['iconAddedToExistingAssetLibrary']=page.evaluate("CV.assets.list().some(x=>x.name==='canvio-org-chart.svg'||x.filename==='canvio-org-chart.svg')")
 checks['cc0ProvenanceStored']=page.evaluate("(()=>{const a=CV.assets.list().find(x=>x.name==='canvio-org-chart.svg'||x.filename==='canvio-org-chart.svg');const m=JSON.parse(localStorage.getItem('canvio145:meta')||'{}');return !!(a&&m[a.id]&&m[a.id].license==='cc0'&&m[a.id].packId==='canvio-business-hr-icons')})()")
 checks['noHorizontalOverflow']=page.evaluate("document.documentElement.scrollWidth<=innerWidth")
 page.evaluate("window.scrollTo(0,0)");page.wait_for_timeout(800)
 page.locator('#cv-asset-jump button[data-target="cv261-card"]').click();page.wait_for_timeout(1500)
 checks['jumpBarReachesToolInOneTapAt390']=page.evaluate("(()=>{const r=document.querySelector('#cv261-card').getBoundingClientRect();return r.top<innerHeight*.6&&r.bottom>0})()")
 checks['jumpBarExistsOnce']=page.evaluate("document.querySelectorAll('#cv-asset-jump').length===1&&document.querySelectorAll('#cv-asset-jump button').length>=5")
 checks['noPageErrors']=len(errors)==0
 b.close()
server.shutdown()
result={'suite':'P258_BUSINESS_HR_ICON_LIBRARY','checks':checks,'pageErrors':errors,'failed':[k for k,v in checks.items() if not v]}
print(json.dumps(result,ensure_ascii=False,indent=1));sys.exit(1 if result['failed'] else 0)

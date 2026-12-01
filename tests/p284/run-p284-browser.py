#!/usr/bin/env python3
"""P284 Chromium acceptance for the local CC0 palette gallery and P261 Brand Kit handoff."""
import json,os,sys,threading,http.server,socketserver,functools,shutil
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
CHROME=os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Quiet,directory=ROOT));server.daemon_threads=True
threading.Thread(target=server.serve_forever,daemon=True).start()
origin='http://127.0.0.1:%d'%server.server_address[1]
checks={};errors=[];requests=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1280,'height':900})
 page.on('pageerror',lambda e:errors.append(str(e)[:240]))
 page.on('request',lambda r:requests.append(r.url))
 page.route('**/*',lambda route:route.continue_() if route.request.url.startswith((origin,'blob:','data:')) else route.abort())
 page.goto(origin+'/index.html',wait_until='commit',timeout=60000)
 page.wait_for_function("!!(window.CV&&CV.go&&window.CVAssetHubP264&&window.CVBrandKitP261&&window.CVPaletteStudioP284)",timeout=90000,polling=250)
 page.evaluate("CV.go('assets');CVCreativeCore.create({name:'P284 Palette QA'})")
 page.click('#cv264-card [data-tab=brand]')
 page.wait_for_selector('#cv284-card',state='visible',timeout=30000)
 page.wait_for_selector('#cv261-card',state='visible',timeout=30000)
 checks['palette gallery and existing Brand Kit are in one tab']=page.locator('#cv264-brand-tool-host #cv261-card').count()==1
 checks['forty palettes are available']=page.locator('#cv284-grid button[data-id]').count()==40
 page.select_option('#cv284-group','hr')
 checks['category filter narrows the palette gallery']=page.locator('#cv284-grid button[data-id]').count()==5
 page.select_option('#cv284-group','all');page.fill('#cv284-q','nhân sự')
 checks['Vietnamese category search works']=page.locator('#cv284-grid button[data-id]').count()==5
 page.fill('#cv284-q','');page.locator('#cv284-grid button[data-id=hr-people-first]').click()
 checks['palette detail and six color roles preview']=page.locator('#cv284-detail').is_visible() and page.locator('#cv284-swatches i').count()==6 and 'Đạt tương phản mục tiêu' in page.locator('#cv284-audit').inner_text()
 checks['all 40 palettes include AA-readable muted text']=page.evaluate("CVPaletteStudioP284.tests().mutedTextContrastMeetsAA && CVPaletteStudioP284.tests().contrastPairsMeetTargets")
 page.click('#cv284-apply')
 checks['palette applies through existing project brand owner']=page.evaluate("LS.get('brand').primary===CVPaletteStudioP284.get('hr-people-first').colors.primary && getComputedStyle(document.documentElement).getPropertyValue('--cv-accent').trim()===LS.get('brand').primary")
 page.locator('#cv284-save').click()
 page.wait_for_function("CVCreativeCore.active.documents.brandKitLibraryP261.kits.some(k=>k.id==='palette-hr-people-first')",timeout=15000)
 checks['save creates a project-scoped Brand Kit through P261']=True
 checks['Brand Kit remains editable in existing P261 panel']=page.locator('#cv261-name').is_visible() and page.locator('#cv261-colors input[type=color]').count()==6
 page.set_viewport_size({'width':390,'height':844})
 checks['palette gallery fits mobile without horizontal overflow']=page.evaluate("(()=>{const e=document.querySelector('#cv284-card');return e.scrollWidth<=e.clientWidth+1})()")
 checks['no uncaught browser errors']=len(errors)==0
 browser.close()
server.shutdown()
external=[u for u in requests if not u.startswith((origin,'blob:','data:'))]
report={'suite':'CANVIO_P284_BRAND_PALETTE','checks':checks,'pageErrors':errors,'externalRequests':external,'failed':[k for k,v in checks.items() if not v]}
print(json.dumps(report,ensure_ascii=False,indent=2))
sys.exit(1 if report['failed'] or errors or external else 0)

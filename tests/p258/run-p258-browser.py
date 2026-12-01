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
 page=b.new_page(viewport={'width':390,'height':844});page.on('pageerror',lambda e:errors.append(str(e)[:240]));requests=[];page.on('request',lambda r:requests.append(r.url))
 page.goto(origin+'/index.html',wait_until='commit',timeout=60000)
 page.wait_for_function("!!window.CVBusinessHrIconsP258&&!!window.CV.assets",timeout=90000)
 page.evaluate("CV.go('assets')");page.click('#cv-asset-jump button[data-target="cv258-card"]');page.wait_for_selector('#cv258-card',timeout=30000)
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
 checks['vietnamGalleryFetchesNothingBeforeOpen']=not any('/packs/' in u for u in requests)
 page.locator('#cv-asset-jump button[data-target="cv258vn-card"]').click();page.locator('#cv258vn-open').click();page.wait_for_function("document.querySelectorAll('#cv258vn-grid > div').length===48",timeout=30000)
 checks['vietnamGalleryHas568']=page.evaluate("CVBusinessHrIconsP258.vietnam.load().then(l=>l.length===568&&l.filter(x=>x.group==='mon-an').length===72)")
 page.locator('#cv258vn-more').click();checks['showMoreAddsPage']=page.locator('#cv258vn-grid > div').count()==96
 checks['everyFileMatchesManifestHash']=page.evaluate("""(async()=>{const l=await CVBusinessHrIconsP258.vietnam.load();for(const x of l){const b=await (await fetch('packs/'+x.pack+'/'+x.path)).arrayBuffer();const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(v=>v.toString(16).padStart(2,'0')).join('');if(h!==x.sha256)return false}return true})()""")
 for query,group,mime in (('pho bo','mon-an','image/png'),('trang an','bac','image/svg+xml')):
  page.locator('#cv258vn-group').select_option(group);page.locator('#cv258vn-search').fill(query);n=page.evaluate("CV.assets.list().length")
  page.wait_for_function("()=>{const i=document.querySelector('#cv258vn-grid img');return i&&i.complete&&i.naturalWidth>0}",timeout=30000)
  page.locator('#cv258vn-grid button').first.click();page.wait_for_function("(n)=>CV.assets.list().length===n+1",arg=n,timeout=30000)
  checks['adds_'+group]=page.evaluate("(m)=>{const a=CV.assets.list()[0],meta=JSON.parse(localStorage.getItem('canvio145:meta'))[a.id];return a.name.startsWith('canvio-vn-')&&a.mime===m&&meta.license==='mit'&&meta.author==='Nguyễn Văn Rin'}",mime)
 checks['galleryRespectsLibraryLimit']=page.evaluate("(async()=>{const l=await CVBusinessHrIconsP258.vietnam.load(),list=CV.assets.list;CV.assets.list=()=>Array.from({length:200},(_, i)=>({id:'f'+i}));try{await CVBusinessHrIconsP258.vietnam.add(l[0]);return false}catch(e){return /200/.test(e.message)}finally{CV.assets.list=list}})()")
 checks['galleryNoOverflowAt390']=page.evaluate("document.documentElement.scrollWidth<=innerWidth")
 if os.environ.get('CANVIO_SHOTS'):
  page.set_viewport_size({'width':1280,'height':900});page.locator('#cv258vn-search').fill('');page.locator('#cv258vn-group').select_option('all');page.wait_for_timeout(1500);page.locator('#cv258vn-card').screenshot(path=os.path.join(os.environ['CANVIO_SHOTS'],'vn-gallery.png'))
 checks['packInstallerAcceptsDishPack']=page.evaluate("fetch('packs/canvio-vn-dishes/manifest.json').then(r=>r.json()).then(m=>CVPackP257.validateManifest(m).ok)")
 checks['allVnManifestsValid']=page.evaluate("""(async()=>{for(const id of ['dishes','places-bac-1','places-bac-2','places-trung','places-nam']){const m=await (await fetch('packs/canvio-vn-'+id+'/manifest.json')).json();if(!CVPackP257.validateManifest(m).ok)return false}return true})()""")
 checks['noPageErrors']=len(errors)==0
 b.close()
server.shutdown()
result={'suite':'P258_BUSINESS_HR_ICON_LIBRARY','checks':checks,'pageErrors':errors,'failed':[k for k,v in checks.items() if not v]}
print(json.dumps(result,ensure_ascii=False,indent=1));sys.exit(1 if result['failed'] else 0)

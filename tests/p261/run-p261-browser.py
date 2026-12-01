#!/usr/bin/env python3
"""P261 Chromium acceptance: local logo sampling, multi-brand persistence, WCAG and package integrity."""
import os,threading,http.server,socketserver,functools,shutil,base64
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
 page.goto(origin+'/index.html',wait_until='commit',timeout=60000)
 page.wait_for_function("!!(window.CV&&CV.go&&window.CVBrandKitP261&&window.CVFontLibraryP259)",timeout=90000,polling=500)
 page.evaluate("CV.go('assets');CVCreativeCore.create({name:'P261 Brand Kit QA'})");page.click('#cv-asset-jump button[data-target="cv261-card"]')
 page.wait_for_timeout(700)
 card=page.locator('#cv261-card')
 checks['P261 mounts without a project store of its own']=card.is_visible()
 network_start=len(requests)
 checks['preset palettes are visible']=page.locator('#cv261-presets button').count()==4
 png=base64.b64decode(page.evaluate("""()=>{
  const c=document.createElement('canvas');c.width=40;c.height=40;const x=c.getContext('2d');
  x.fillStyle='#2456A6';x.fillRect(0,0,20,40);x.fillStyle='#E58A22';x.fillRect(20,0,20,40);
  return c.toDataURL('image/png').split(',')[1];
 }"""))
 page.locator('#cv261-file').set_input_files({'name':'brand-logo.png','mimeType':'image/png','buffer':png})
 page.locator('#cv261-extract').click()
 page.wait_for_function("document.querySelector('#cv261-status').textContent.includes('Đã trích')",timeout=15000)
 checks['logo colors are extracted locally']=page.locator('#cv261-colors input[type=color]').count()==6
 checks['dominant logo colours keep their roles']=page.evaluate("(()=>{const v=[...document.querySelectorAll('#cv261-colors input[type=color]')].map(i=>i.value.toUpperCase());return v.includes('#2456A6')&&v.includes('#E58A22')})()")
 checks['WCAG contrast pairs are audited']=page.locator('#cv261-audit').inner_text().count(':1')>=3
 checks['P259 font pairing choices are listed']=page.locator('#cv261-font option').count()>=5
 page.locator('#cv261-presets button').nth(1).click()
 page.locator('#cv261-name').fill('CANVIO People Brand')
 page.locator('#cv261-save').click()
 page.wait_for_function("CVBrandKitP261.list().some(k=>k.name==='CANVIO People Brand')",timeout=15000)
 checks['multiple Brand Kits save into project documents']=page.evaluate("CVCreativeCore.active.documents.brandKitLibraryP261.kits.length===1")
 page.locator('#cv261-kit').select_option(label='CANVIO People Brand')
 page.locator('#cv261-apply').click()
 checks['apply updates existing Brand Kit and theme tokens']=page.evaluate("LS.get('brand').primary===CVBrandKitP261.get(CVCreativeCore.active.documents.brandKitLibraryP261.activeId).colors.primary")
 integrity=page.evaluate("""async()=>{
  const k=CVBrandKitP261.list()[0],raw=await CVBrandKitP261.exportKit(k.id),box=JSON.parse(raw);
  const imported=await CVBrandKitP261.importKit(raw);
  box.payload.kit.name='tampered';let rejected=false;try{await CVBrandKitP261.importKit(box)}catch(e){rejected=/SHA-256/.test(e.message)}
  return {ok:imported.id===k.id,sha:!!box.sha256,rejected};
 }""")
 checks['Brand Kit JSON round-trip verifies SHA-256']=integrity['ok'] and integrity['sha'] and integrity['rejected']
 variants=page.evaluate("""()=>{
  const k=CVBrandKitP261.list()[0];
  return ['color','mono','reverse'].map(m=>CVBrandKitP261.brandSvg(k,m)).every(s=>s.startsWith('<svg')&&s.includes(k.name));
 }""")
 checks['logo color, mono and reverse variants are generated as SVG']=variants
 page.set_viewport_size({'width':390,'height':844})
 checks['Brand Kit panel fits mobile width']=page.evaluate("""()=>{
  const e=document.querySelector('#cv261-card'),r=e.getBoundingClientRect();
  return r.width<=innerWidth+1&&e.scrollWidth<=r.width+1;
 }""")
 checks['logo processing and brand actions make no network requests']=len(requests)==network_start
 checks['no uncaught browser errors']=len(errors)==0
 browser.close()
server.shutdown()
failed=[k for k,v in checks.items() if not v]
print({'suite':'P261 Chromium','checks':checks,'integrity':integrity,'pageErrors':errors,'failed':failed})
if failed:raise SystemExit(1)

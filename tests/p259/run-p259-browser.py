#!/usr/bin/env python3
"""P259 hosted Chromium acceptance: explicit same-origin WOFF2 install, Vietnamese FontFace load and offline use."""
import os,threading,http.server,socketserver,functools,shutil
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
CHROME=os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Quiet,directory=ROOT));server.daemon_threads=True
threading.Thread(target=server.serve_forever,daemon=True).start()
origin='http://127.0.0.1:%d'%server.server_address[1]
checks={};errors=[];requests=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 ctx=browser.new_context(viewport={'width':1280,'height':900})
 page=ctx.new_page()
 page.on('pageerror',lambda e:errors.append(str(e)[:260]))
 page.on('request',lambda r:requests.append(r.url))
 page.on('dialog',lambda d:d.accept())
 page.goto(origin+'/index.html',wait_until='commit',timeout=60000)
 page.wait_for_function("!!(window.CV&&window.CV.go&&window.CVPackP257&&window.CVFontLibraryP259)",timeout=90000,polling=500)
 page.evaluate("CV.go('assets')");page.wait_for_timeout(500)
 card=page.locator('#cv259-card')
 checks['P259 mounts inside existing Asset Library']=card.is_visible()
 checks['no font pack request on boot']=not any('/packs/' in u for u in requests)
 checks['starter metadata lists 31 families and 62 variants']=page.evaluate("CVFontLibraryP259.list().length===31&&CVFontLibraryP259.tests().curatedVietnameseFamilies")
 page.locator('#cv259-category').select_option('monospace')
 checks['monospace filter shows four font families']=page.locator('#cv259-grid article').count()==4
 page.locator('#cv259-category').select_option('all')
 page.locator('#cv259-install').click()
 page.wait_for_function("CVFontLibraryP259.installed().length===62",timeout=120000,polling=250)
 page.wait_for_function("CVPackP257.listInstalled().then(r=>r.some(x=>x.id==='canvio-font-vietnamese'&&x.version==='1.1.0'&&x.files===62))",timeout=60000,polling=500)
 checks['62 WOFF2 variants install through canonical CV.assets']=page.evaluate("CVFontLibraryP259.installed().length===62")
 checks['OFL metadata is recorded by P145.1']=page.evaluate("""()=>{
  const meta=JSON.parse(localStorage.getItem('canvio145:meta')||'{}');
  const rows=CV.assets.list().filter(a=>String(a.name).startsWith('CANVIO-PACK-FILE--canvio-font-vietnamese--'));
  return rows.length===62&&rows.every(a=>meta[a.id]&&meta[a.id].license==='ofl'&&meta[a.id].source);
 }""")
 checks['installed pack passes the P257 hash verification']=page.evaluate("CVPackP257.verifyInstalled('canvio-font-vietnamese').then(r=>r.ok&&r.checked===62)")
 checks['font requests are same-origin only']=all(u.startswith(origin+'/') for u in requests if '/packs/' in u)
 checks['each font file is downloaded exactly once']=sum('/packs/canvio-font-vietnamese/fonts/' in u for u in requests)==62
 page.locator('#cv259-grid button').nth(1).click()
 page.wait_for_function("""document.fonts.check('16px "Be Vietnam Pro"','Xin chào Việt Nam ă â ê ô ơ ư đ')""",timeout=20000,polling=250)
 checks['Be Vietnam Pro renders Vietnamese diacritics']=page.evaluate("""document.fonts.check('16px "Be Vietnam Pro"','Xin chào Việt Nam ă â ê ô ơ ư đ')""")
 css=page.evaluate("CVFontLibraryP259.exportCss()")
 checks['CSS export embeds all 62 local WOFF2 variants']=css.count('@font-face')==62 and 'data:font/woff2;base64,' in css
 checks['CSS export contains no external font URL']=not any(x in css for x in ['fonts.googleapis.com','fonts.gstatic.com','cdn.jsdelivr.net'])
 page.locator('#cv259-pairings button').first.click()
 page.wait_for_function("""document.fonts.check('700 16px "Montserrat"')&&document.fonts.check('400 16px "Inter"')""",timeout=20000,polling=250)
 checks['business heading/body pairing loads both faces']=True
 page.set_viewport_size({'width':390,'height':844})
 checks['P259 panel fits 390px mobile viewport']=page.evaluate("""()=>{
  const r=document.querySelector('#cv259-card').getBoundingClientRect();
  return r.width<=innerWidth+1&&document.querySelector('#cv259-card').scrollWidth<=r.width+1;
 }""")
 ctx.set_offline(True)
 page.evaluate("CVFontLibraryP259.load('playfair-display',400).then(()=>true)")
 page.wait_for_function("""document.fonts.check('16px "Playfair Display"')""",timeout=20000,polling=250)
 checks['another installed font loads with network disabled']=True
 checks['no page errors']=len(errors)==0
 checks['no external font CDN requests']=not any('fonts.googleapis.com' in u or 'fonts.gstatic.com' in u for u in requests)
 browser.close()
server.shutdown()
failed=[k for k,v in checks.items() if not v]
print({'suite':'P259 hosted Chromium','checks':checks,'failed':failed,'pageErrors':errors,'requestCount':len(requests)})
if failed or errors: raise SystemExit(1)

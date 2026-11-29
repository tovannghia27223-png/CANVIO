#!/usr/bin/env python3
"""P257 hosted Chromium acceptance: same-origin install, hash verification, preview and uninstall."""
import json, os, sys, threading, http.server, socketserver, functools, shutil
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
CHROME=os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Quiet,directory=ROOT))
server.daemon_threads=True
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/index.html'%server.server_address[1]
checks={};errors=[]
def check(name,value):
    checks[name]=bool(value)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    context=browser.new_context(viewport={'width':1280,'height':900})
    page=context.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)[:240]))
    page.on('dialog',lambda dialog:dialog.accept())
    page.goto(url,wait_until='commit',timeout=60000)
    page.wait_for_function('!!(window.CV&&CV.go&&window.CVPackP257)',timeout=90000,polling=300)
    page.evaluate("CV.go('assets')")
    page.wait_for_selector('#cv257-card',state='visible',timeout=30000)
    check('P257 mounts inside the existing Asset Library',page.locator('#cv257-card').is_visible())
    check('free-license and manifest contract checks pass',page.evaluate("Object.values(CVPackP257.tests()).every(Boolean)"))
    page.click('#cv257-install')
    page.wait_for_function("document.querySelectorAll('#cv257-installed .cv257-pack').length===1",timeout=30000,polling=300)
    page.wait_for_function("document.querySelectorAll('#cv257-installed .cv257-previews img').length===5",timeout=30000,polling=300)
    check('same-origin CC0 pack installs five SVG assets',page.locator('#cv257-installed .cv257-previews img').count()==5)
    verify=page.evaluate("CVPackP257.verifyInstalled('canvio-icons-starter')")
    check('all installed SVG hashes verify',verify.get('ok') and verify.get('checked')==5)
    list_count=page.evaluate("CV.assets.list().filter(x=>String(x.name||'').startsWith('CANVIO-PACK-FILE--canvio-icons-starter--')).length")
    check('package uses existing CV.assets as its only asset owner',list_count==5)
    page.locator('#cv257-installed .cv257-pack button',has_text='Gỡ gói').click()
    page.wait_for_function("document.querySelectorAll('#cv257-installed .cv257-pack').length===0",timeout=20000,polling=300)
    remaining=page.evaluate("CV.assets.list().filter(x=>String(x.name||'').includes('canvio-icons-starter')).length")
    check('uninstall removes pack assets and registry',remaining==0)
    check('no uncaught page errors',len(errors)==0)
    browser.close()
server.shutdown()
report={'suite':'CANVIO_P257_ASSET_PACK_MANAGER','checks':checks,'pageErrors':errors,'failed':[k for k,v in checks.items() if not v]}
print(json.dumps(report,ensure_ascii=False,indent=2))
sys.exit(1 if report['failed'] or errors else 0)

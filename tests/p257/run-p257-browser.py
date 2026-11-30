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
    page.wait_for_selector('#cv264-card',state='visible',timeout=30000)
    page.click('#cv264-card [data-tab=manage]')
    page.wait_for_selector('#cv257-card',state='visible',timeout=30000)
    check('P257 mounts inside the single Asset Library',page.locator('#cv257-card').is_visible() and page.locator('#cv257-card').evaluate("el=>!!el.closest('#cv264-card')"))
    tilt_safe=page.locator('#cv257-card').evaluate("el=>!el.classList.contains('card')&&!el.hasAttribute('data-tilt')&&getComputedStyle(el).transform==='none'&&getComputedStyle(el).pointerEvents==='auto'")
    check('P257 opts out of global card tilt and preserves control hit targets',tilt_safe)
    check('free-license and manifest contract checks pass',page.evaluate("Object.values(CVPackP257.tests()).every(Boolean)"))
    page.click('#cv257-install')
    page.wait_for_function("document.querySelectorAll('#cv257-installed .cv257-pack').length===1",timeout=30000,polling=300)
    page.wait_for_function("document.querySelectorAll('#cv257-installed .cv257-previews img').length===5",timeout=30000,polling=300)
    check('same-origin CC0 pack installs five SVG assets',page.locator('#cv257-installed .cv257-previews img').count()==5)
    verify=page.evaluate("CVPackP257.verifyInstalled('canvio-icons-starter')")
    check('all installed SVG hashes verify',verify.get('ok') and verify.get('checked')==5)
    list_count=page.evaluate("CV.assets.list().filter(x=>String(x.name||'').startsWith('CANVIO-PACK-FILE--canvio-icons-starter--')).length")
    check('package uses existing CV.assets as its only asset owner',list_count==5)
    license_ok=page.evaluate("""()=>{const meta=JSON.parse(localStorage.getItem('canvio145:meta')||'{}');const rows=CV.assets.list().filter(x=>String(x.name||'').startsWith('CANVIO-PACK-FILE--canvio-icons-starter--'));return rows.length===5&&rows.every(x=>meta[x.id]&&meta[x.id].license==='cc0')}""")
    check('SPDX information reaches the shared P145 license ledger',license_ok)
    remove_button=page.locator('#cv257-installed .cv257-actions button',has_text='Gỡ gói')
    # elementFromPoint returns null outside the viewport, so measure the button where a user would tap it.
    remove_button.scroll_into_view_if_needed();page.wait_for_timeout(300)
    hit_test=remove_button.evaluate("""el=>{
      const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,hit=document.elementFromPoint(x,y);
      const style=getComputedStyle(el),parent=el.closest('.cv257-pack-shell'),ps=parent&&getComputedStyle(parent);
      return{buttonRect:{x:r.x,y:r.y,width:r.width,height:r.height},hitTag:hit&&hit.tagName,hitId:hit&&hit.id,hitClass:hit&&hit.className,buttonPointer:style.pointerEvents,buttonPosition:style.position,buttonZ:style.zIndex,parentRect:(()=>{const q=parent&&parent.getBoundingClientRect();return q&&{x:q.x,y:q.y,width:q.width,height:q.height}})(),parentTransform:ps&&ps.transform,parentOverflow:ps&&ps.overflow,parentZ:ps&&ps.zIndex};
    }""")
    print('P257 uninstall hit-test',json.dumps(hit_test,ensure_ascii=False))
    check('uninstall control is the actual pointer hit target',hit_test.get('hitTag')=='BUTTON' and hit_test.get('hitClass','').find('btn')>=0)
    remove_button.click()
    page.wait_for_function("document.querySelectorAll('#cv257-installed .cv257-pack').length===0",timeout=20000,polling=300)
    remaining=page.evaluate("CV.assets.list().filter(x=>String(x.name||'').includes('canvio-icons-starter')).length")
    check('uninstall removes pack assets and registry',remaining==0)
    remaining_meta=page.evaluate("Object.keys(JSON.parse(localStorage.getItem('canvio145:meta')||'{}')).length")
    check('uninstall clears the related P145 license ledger entries',remaining_meta==0)
    check('no uncaught page errors',len(errors)==0)
    browser.close()
server.shutdown()
report={'suite':'CANVIO_P257_ASSET_PACK_MANAGER','checks':checks,'pageErrors':errors,'failed':[k for k,v in checks.items() if not v]}
print(json.dumps(report,ensure_ascii=False,indent=2))
sys.exit(1 if report['failed'] or errors else 0)

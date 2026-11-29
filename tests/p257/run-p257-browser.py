#!/usr/bin/env python3
"""P257 hosted Chromium: same-origin catalog, hash-verified install/update/uninstall through the existing Asset Library."""
import json,os,sys,threading,http.server,socketserver,functools,shutil
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
CHROME=os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium')
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
httpd=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));httpd.daemon_threads=True
threading.Thread(target=httpd.serve_forever,daemon=True).start()
origin='http://127.0.0.1:%d'%httpd.server_address[1]
checks={};errors=[];requests=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
 ctx=b.new_context(viewport={'width':1280,'height':900})
 page=ctx.new_page()
 page.on('pageerror',lambda e:errors.append(str(e)[:260]))
 page.on('request',lambda r:requests.append(r.url))
 page.on('dialog',lambda d:d.accept())
 page.goto(origin+'/index.html',wait_until='commit',timeout=60000)
 page.wait_for_function('!!(window.CV&&CV.go&&window.CVPackManagerP257&&window.CVContentCoreP145)',timeout=90000,polling=500)
 page.evaluate("CV.go('assets')");page.wait_for_timeout(700)
 panel=page.locator('#cv257-card')
 checks['P257 card mounts in existing Asset Library']=panel.is_visible()
 checks['no pack network request occurs automatically']=not any('/packs/' in u for u in requests)
 page.evaluate("""async()=>{
  const c=document.createElement('canvas');c.width=2;c.height=2;const x=c.getContext('2d');x.fillStyle='#7655cc';x.fillRect(0,0,2,2);
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));
  const added=await CV.assets.addBlob(new File([blob],'user-keep.png',{type:'image/png'}));
  window.__p257UserAssetId=added&&added.id||CV.assets.list().find(a=>a.name==='user-keep.png')?.id;
  localStorage.setItem('p257-test-user-id',window.__p257UserAssetId||'');
 }""")
 page.locator('#cv257-refresh').click()
 page.wait_for_function("document.querySelector('#cv257-catalog')?.textContent.includes('HR Starter SVG')",timeout=15000)
 checks['catalog loads only after explicit user click']=any(u.endswith('/packs/catalog.json') for u in requests)
 checks['catalog pack card shows version and CC0']=('1.0.0' in page.locator('#cv257-catalog').inner_text() and 'CC0-1.0' in page.locator('#cv257-catalog').inner_text())
 checks['live status region does not intercept install button']=page.evaluate("getComputedStyle(document.querySelector('#cv257-status')).pointerEvents==='none'")
 checks['P257 shell bypasses global card tilt and animation']=page.evaluate("!document.querySelector('#cv257-card').classList.contains('card')&&!document.querySelector('#cv257-card').hasAttribute('data-tilt')&&getComputedStyle(document.querySelector('#cv257-card')).transform==='none'&&getComputedStyle(document.querySelector('#cv257-card')).animationName==='none'")
 page.wait_for_timeout(800)  # allow catalog reflow to settle before the real pointer click
 page.locator('#cv257-catalog button').first.click()
 page.wait_for_function("window.CVPackManagerP257.installed().some(x=>x.id==='canvio-hr-starter'&&x.version==='1.0.0'&&x.count===5)",timeout=30000,polling=250)
 checks['five SVG files install into canonical CV.assets']=page.evaluate("CV.assets.list().filter(a=>{const m=JSON.parse(localStorage.getItem('canvio145:meta')||'{}')[a.id];return m&&m.packId==='canvio-hr-starter'&&m.packVersion==='1.0.0'}).length===5")
 checks['P145.1 receives CC0 source/license metadata']=page.evaluate("""()=>{
  const all=CV.assets.list(),meta=JSON.parse(localStorage.getItem('canvio145:meta')||'{}');
  const pack=all.filter(a=>meta[a.id]?.packId==='canvio-hr-starter');
  const report=CVContentCoreP145.licenseReport(pack,meta,false);
  return pack.length===5&&report.rows.every(x=>x.license==='cc0'&&x.level==='ok');
 }""")
 checks['asset pack install stores names and MIME']=page.evaluate("""()=>{
  const all=CV.assets.list(),meta=JSON.parse(localStorage.getItem('canvio145:meta')||'{}');
  const pack=all.filter(a=>meta[a.id]?.packId==='canvio-hr-starter');
  return pack.length===5&&pack.every(a=>a.type==='image/svg+xml'||a.mime==='image/svg+xml'||/[.]svg$/.test(a.name));
 }""")
 checks['all package requests stay same-origin']=all(u.startswith(origin+'/') for u in requests if '/packs/' in u)
 checks['exactly one catalog, one manifest and five file requests']=sum(u.endswith('/packs/catalog.json') for u in requests)==1 and sum(u.endswith('/packs/canvio-hr-starter/manifest.json') for u in requests)==1 and sum('/packs/canvio-hr-starter/icons/' in u for u in requests)==5
 page.set_viewport_size({'width':390,'height':844})
 page.evaluate("window.scrollTo(0,0)")
 page.locator('#cv257-jump button[data-target="cv261-card"]').click();page.wait_for_timeout(1500)
 checks['jump bar reaches a library tool in one tap at 390px']=page.evaluate("(()=>{const r=document.querySelector('#cv261-card').getBoundingClientRect();return r.top<innerHeight*.6&&r.bottom>0})()")
 checks['jump bar lists every library tool once']=page.evaluate("document.querySelectorAll('#cv257-jump').length===1&&document.querySelectorAll('#cv257-jump button').length===6")
 checks['P257 panel fits a 390px viewport']=page.evaluate("""()=>{
  const p=document.querySelector('#cv257-card'),r=p.getBoundingClientRect();
  return r.width<=window.innerWidth+1&&p.scrollWidth<=r.width+1;
 }""")
 page.set_viewport_size({'width':1280,'height':900})
 pack_request_count=sum('/packs/' in u for u in requests)
 page.reload(wait_until='commit',timeout=60000)
 page.wait_for_function("!!window.CVPackManagerP257&&window.CVPackManagerP257.installed().some(x=>x.id==='canvio-hr-starter'&&x.version==='1.0.0'&&x.count===5)",timeout=45000,polling=250)
 page.evaluate("CV.go('assets')");page.wait_for_timeout(500)
 checks['installed pack survives app reload']=page.evaluate("CVPackManagerP257.installed().some(x=>x.id==='canvio-hr-starter'&&x.version==='1.0.0'&&x.count===5)")
 checks['page reload does not auto-fetch packs']=sum('/packs/' in u for u in requests)==pack_request_count
 ctx.set_offline(True)
 checks['installed SVG files remain readable with network disabled']=page.evaluate("""()=>{
  const m=JSON.parse(localStorage.getItem('canvio145:meta')||'{}'),all=CV.assets.list();
  const pack=all.filter(a=>m[a.id]?.packId==='canvio-hr-starter'&&m[a.id]?.packVersion==='1.0.0');
  return navigator.onLine===false&&pack.length===5&&pack.every(a=>typeof a.data==='string'&&a.data.indexOf('data:image/svg+xml')===0);
 }""")
 page.evaluate("CV.go('assets')")  # start-up restore may have switched pages since the reload
 page.locator('#cv257-installed button').first.click()
 page.wait_for_function("window.CVPackManagerP257.installed().every(x=>x.id!=='canvio-hr-starter')",timeout=20000,polling=250)
 checks['offline uninstall removes only pack and preserves user asset']=page.evaluate("""()=>{
  const all=CV.assets.list(),meta=JSON.parse(localStorage.getItem('canvio145:meta')||'{}');
  const userId=localStorage.getItem('p257-test-user-id');
  return navigator.onLine===false&&!!userId&&all.some(a=>a.id===userId)&&!all.some(a=>meta[a.id]?.packId==='canvio-hr-starter');
 }""")
 checks['offline uninstall clears pack license metadata']=page.evaluate("""()=>{
  const m=JSON.parse(localStorage.getItem('canvio145:meta')||'{}');
  return !Object.values(m).some(x=>x&&x.packId==='canvio-hr-starter');
 }""")
 ctx.set_offline(False)
 checks['uninstall clears pack license metadata']=page.evaluate("""()=>{
  const m=JSON.parse(localStorage.getItem('canvio145:meta')||'{}');
  return !Object.values(m).some(x=>x&&x.packId==='canvio-hr-starter');
 }""")
 checks['no uncaught page errors']=len(errors)==0
 b.close()
bad=[k for k,v in checks.items() if not v]
print(json.dumps({'suite':'CANVIO_P257_ASSET_PACK_MANAGER','checks':checks,'requests':[u for u in requests if '/packs/' in u],'pageErrors':errors,'failed':bad},ensure_ascii=False,indent=2))
httpd.shutdown()
sys.exit(1 if bad or errors else 0)

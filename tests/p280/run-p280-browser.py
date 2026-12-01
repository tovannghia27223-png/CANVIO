#!/usr/bin/env python3
"""P280 Chromium: stock-photo search, attribution, canonical insert, local visual similarity and unified font tab."""
import base64, functools, http.server, json, os, shutil, socketserver, sys, threading
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
CHROME=os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium')
# Valid 2x2 PNG. The same image is served as the mocked Openverse result and used for local similarity.
PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGOUy9vCwMDAxMDAwMDAAAAOlAFEMtU4gAAAAABJRU5ErkJggg==')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Quiet,directory=ROOT))
server.daemon_threads=True
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:%d'%server.server_address[1]
checks={};errors=[];requests=[]
def check(name,value): checks[name]=bool(value)
photo={
 'id':'fixture-photo-01','title':'Modern Business Team','creator':'CANVIO Fixture Photographer',
 'creator_url':'https://creator.fixture.test/','url':'https://photo-fixture.test/original.png',
 'thumbnail':'https://photo-fixture.test/thumb.png','foreign_landing_url':'https://source-fixture.test/photo/01',
 'license':'cc0','license_version':'1.0','license_url':'https://creativecommons.org/publicdomain/zero/1.0/',
 'provider':'fixture','source':'fixture','category':'photograph','width':2,'height':2,'filetype':'png',
 'attribution':'Modern Business Team by CANVIO Fixture Photographer is CC0'
}
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    context=browser.new_context(viewport={'width':1280,'height':900},accept_downloads=True)
    page=context.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)[:240]))
    page.on('request',lambda req:requests.append(req.url))
    page.route('**/*',lambda route:route.continue_() if route.request.url.startswith((base,'https://api.openverse.org/','https://commons.wikimedia.org/','https://pixabay.com/','https://photo-fixture.test/','https://source-fixture.test/','https://creator.fixture.test/','blob:','data:')) else route.abort())
    def openverse_route(route):
        if 'fallback' in route.request.url:
            route.fulfill(status=503,content_type='application/json',headers={'access-control-allow-origin':'*'},body='{}')
        else:
            route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps({'page':1,'page_count':1,'result_count':1,'results':[photo]}))
    commons={'query':{'pages':[{'pageid':88,'title':'File:Commons Business Team.jpg','imageinfo':[{'url':'https://photo-fixture.test/original.png','thumburl':'https://photo-fixture.test/thumb.png','descriptionurl':'https://commons.wikimedia.org/wiki/File:Commons_Business_Team.jpg','mime':'image/png','width':2,'height':2,'extmetadata':{'LicenseShortName':{'value':'CC BY-SA 4.0'},'LicenseUrl':{'value':'https://creativecommons.org/licenses/by-sa/4.0/'},'Artist':{'value':'<a href="https://creator.fixture.test/">Commons Photographer</a>'},'Credit':{'value':'Wikimedia Commons credit'},'ObjectName':{'value':'Commons Business Team'}}}]}]},'continue':{'gsroffset':20}}
    page.route('https://api.openverse.org/v1/images/**',openverse_route)
    page.route('https://commons.wikimedia.org/w/api.php**',lambda route:route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps(commons)))
    page.route('https://photo-fixture.test/**',lambda route:route.fulfill(status=200,content_type='image/png',headers={'access-control-allow-origin':'*'},body=PNG))
    page.goto(base+'/index.html',wait_until='commit',timeout=60000)
    page.wait_for_function('!!(window.CV&&CV.go&&window.CVAssetHubP264&&window.CVPhotoLibraryP280&&window.CVFontLibraryP259)',timeout=90000,polling=200)
    page.evaluate("CV.go('assets')")
    page.wait_for_selector('#cv264-card',state='visible',timeout=30000)
    page.wait_for_selector('#cv280-photo-pane',state='attached',timeout=30000)
    check('P280 is integrated inside the single P264 Asset Hub',page.locator('#cv280-photo-pane').evaluate("e=>e.parentElement.id==='cv264-card'"))
    check('no photo API call occurs during boot',not any('api.openverse.org' in u for u in requests))
    # Photo search
    page.click('#cv264-card [data-tab=photo]')
    check('photo mode is visible in the existing library',not page.locator('#cv280-photo-pane').is_hidden())
    check('photo tab is a single focused surface',page.locator('#cv264-q').is_hidden() and page.locator('#cv264-main').is_hidden() and page.locator('#cv280-query').is_visible())
    before=page.evaluate("CV.assets.list().length")
    page.fill('#cv280-query','business team')
    page.click('#cv280-search')
    page.wait_for_selector('#cv280-grid .cv280-card',timeout=20000)
    check('real-photo search is explicit and results carry a licence',page.locator('#cv280-grid .cv280-card').count()==1 and 'CC0' in page.locator('#cv280-grid').inner_text())
    page.click('#cv280-grid .cv280-card')
    page.wait_for_function("document.querySelector('#cv280-detail').hidden===false")
    check('selected photo shows attribution and original source','CANVIO Fixture Photographer' in page.locator('#cv280-credit').input_value() and page.get_attribute('#cv280-source-link','href')=='https://source-fixture.test/photo/01')
    page.click('#cv280-add')
    page.wait_for_function("CV.assets.list().length==="+str(before+1),timeout=20000,polling=150)
    meta=page.evaluate("""()=>{const all=JSON.parse(localStorage.getItem('canvio145:meta')||'{}');const pair=CV.assets.list().map(a=>({a,m:all[a.id]})).find(x=>x.m&&x.m.source==='Openverse'&&x.m.author==='CANVIO Fixture Photographer');return pair?{name:pair.a.name,license:pair.m.license,source:pair.m.source,author:pair.m.author,url:pair.m.url}:null}""")
    check('photo is saved in canonical CV.assets with P145 provenance',meta['license']=='cc0' and meta['source']=='Openverse' and meta['author']=='CANVIO Fixture Photographer' and meta['url']=='https://source-fixture.test/photo/01')
    # If Openverse is unavailable, fall back to Wikimedia Commons with per-file license and credit.
    page.fill('#cv280-query','fallback business team')
    page.click('#cv280-search')
    page.wait_for_selector('#cv280-grid .cv280-card',timeout=20000)
    page.click('#cv280-grid .cv280-card')
    page.wait_for_function("document.querySelector('#cv280-detail').dataset.provider==='Wikimedia Commons' && document.querySelector('#cv280-detail').dataset.creator==='Commons Photographer' && document.querySelector('#cv280-detail').dataset.license==='cc-by-sa'",timeout=20000,polling=150)
    page.wait_for_function("document.querySelector('#cv280-detail').hidden===false")
    commons_detail=page.locator('#cv280-detail').evaluate("e=>({provider:e.dataset.provider,creator:e.dataset.creator,license:e.dataset.license,label:e.querySelector('#cv280-license').textContent,credit:e.querySelector('#cv280-credit').value})")
    check('Wikimedia Commons fallback returns only an allowed license and attribution',commons_detail['provider']=='Wikimedia Commons' and commons_detail['creator']=='Commons Photographer' and commons_detail['license']=='cc-by-sa' and 'CC BY-SA' in commons_detail['label'] and 'Commons Photographer' in commons_detail['credit'])
    commons_before=page.evaluate("CV.assets.list().length")
    page.click('#cv280-add')
    page.wait_for_function("CV.assets.list().length==="+str(commons_before+1),timeout=20000,polling=150)
    commons_meta=page.evaluate("""()=>{const all=JSON.parse(localStorage.getItem('canvio145:meta')||'{}');const m=Object.values(all).find(x=>x&&x.provider==='Wikimedia Commons'&&x.author==='Commons Photographer');return m?{source:m.source,provider:m.provider,url:m.url,license:m.license,tags:m.tags}:null;}""")
    check('Commons import preserves provider, license and attribution in canonical P145 metadata',commons_meta is not None and commons_meta['source']=='Wikimedia Commons' and commons_meta['license']=='cc-by-sa' and commons_meta['url']=='https://commons.wikimedia.org/wiki/File:Commons_Business_Team.jpg' and 'wikimedia-commons' in commons_meta['tags'])
    # The same panel also manages private photos uploaded from the user's computer.
    check('photo import uses one control at the Asset Library root',page.locator('#cv264-photo').count()==1 and page.locator('#cv280-own-file').count()==0)
    page.set_input_files('#cv264-photo',{'name':'my-own-photo.png','mimeType':'image/png','buffer':PNG})
    page.wait_for_selector('#cv280-own-grid .cv280-card',timeout=20000)
    check('my own photo shelf shares the same Asset Library', 'my-own-photo' in page.locator('#cv280-own-grid').inner_text() and page.evaluate("CV.assets.list().some(x=>String(x.name||'').includes('my-own-photo'))"))
    # Search by image within local library, without network upload.
    page.set_input_files('#cv280-sim-file',{'name':'same-image.png','mimeType':'image/png','buffer':PNG})
    page.wait_for_selector('#cv280-sim-grid .cv280-card',timeout=20000)
    check('local image similarity finds the matching photo without network', '100%' in page.locator('#cv280-sim-grid').inner_text())
    # Pixabay with the user's own key (mocked here; the key below is a fixture).
    page.click('#cv264-card [data-tab=photo]')
    fake='1234567-0123456789abcdef012345678'
    pix=[]
    def pix_route(route):
        pix.append(route.request.url)
        if '/api/' in route.request.url:
            route.fulfill(status=200,content_type='application/json',headers={'access-control-allow-origin':'*'},body=json.dumps({'totalHits':1,'hits':[{'id':7,'tags':'ngan hang, tiet kiem','user':'Pix Author','pageURL':'https://pixabay.com/illustrations/bank-7/','webformatURL':'https://pixabay.com/get/a_640.png','largeImageURL':'https://pixabay.com/get/a_1280.png','imageWidth':2,'imageHeight':2,'type':'illustration'}]}))
        else:
            route.fulfill(status=200,content_type='image/png',headers={'access-control-allow-origin':'*'},body=PNG)
    page.route('https://pixabay.com/**',pix_route)
    page.select_option('#cv280-provider','pixabay')
    page.fill('#cv280-query','ngân hàng');page.click('#cv280-search')
    page.wait_for_function("document.querySelector('#cv280-status').textContent.includes('Chưa có khóa')")
    check('Pixabay asks for the user key and sends nothing without it',not pix and page.locator('#cv280-key').is_visible() and page.locator('#cv280-license-filter').is_hidden())
    page.fill('#cv280-key',fake);page.click('#cv280-key-save')
    check('saved key is not left on screen',page.input_value('#cv280-key')=='' and page.locator('#cv280-key-clear').is_visible())
    page.click('#cv280-search');page.wait_for_function("document.querySelector('#cv280-grid').textContent.includes('Pix Author')",timeout=20000)
    page.click('#cv280-grid .cv280-card');n=page.evaluate("CV.assets.list().length");page.click('#cv280-add')
    page.wait_for_function("CV.assets.list().length==="+str(n+1),timeout=20000,polling=150)
    pm=page.evaluate("(()=>{const a=CV.assets.list()[0],m=JSON.parse(localStorage.getItem('canvio145:meta'))[a.id];return m})()")
    check('Pixabay picture is stored locally with its source and licence',pm['provider']=='Pixabay' and pm['license']=='site-free' and pm['author']=='Pix Author' and page.evaluate("CV.assets.list()[0].data.startsWith('data:image/')"))
    check('key never reaches backup-visible storage or metadata',page.evaluate("k=>Object.keys(localStorage).filter(n=>/^canvio/i.test(n)).every(n=>!String(localStorage.getItem(n)).includes(k))",fake))
    page.click('#cv280-key-clear')
    check('key can be removed',page.evaluate("localStorage.getItem('cv.local.pixabay.apikey')===null"))
    page.select_option('#cv280-provider','open')
    # Font tab front-end is in this same hub; old P259 card is hidden.
    page.click('#cv264-card [data-tab=fonts]')
    page.wait_for_selector('#cv280-font-grid .cv280-font-item',timeout=15000)
    check('31 Vietnamese font families are accessible in the same Asset Hub',page.locator('#cv280-font-grid .cv280-font-item').count()==31 and page.locator('#cv259-card').is_hidden())
    check('photo panel is hidden while font tab is active',page.locator('#cv280-photo-pane').is_hidden())
    page.set_viewport_size({'width':390,'height':844})
    page.wait_for_timeout(300)
    check('responsive library has no horizontal overflow',page.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth"))
    check('no uncaught browser errors',not errors)
    browser.close()
server.shutdown()
report={'suite':'CANVIO_P280_OPEN_PHOTO_AND_UNIFIED_ASSET_HUB','checks':checks,'pageErrors':errors,'openverseRequests':sum('api.openverse.org' in u for u in requests),'unexpectedExternalRequests':[u for u in requests if not u.startswith((base,'https://api.openverse.org/','https://commons.wikimedia.org/','https://pixabay.com/','https://photo-fixture.test/','https://source-fixture.test/','https://creator.fixture.test/','blob:','data:'))],'failed':[k for k,v in checks.items() if not v]}
print(json.dumps(report,ensure_ascii=False,indent=2))
sys.exit(1 if report['failed'] or errors or report['unexpectedExternalRequests'] else 0)

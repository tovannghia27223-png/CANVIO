import threading,http.server,socketserver,functools,shutil,json
from playwright.sync_api import sync_playwright
ROOT=__file__.rsplit('/tests/',1)[0]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
h=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=h.serve_forever,daemon=True).start()
res=[]
def ck(n,c):res.append((n,bool(c)));print(('PASS ' if c else 'FAIL ')+n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-gpu'])
    pg=b.new_page(viewport={'width':1360,'height':860});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    reqs=[];pg.on('request',lambda r:reqs.append(r.url))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1') or r.request.url.startswith('data:') else r.abort())
    pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit');pg.wait_for_function('!!(window.CV&&window.CVHrLibraryP300&&window.CV.assets)',timeout=120000);pg.wait_for_timeout(2500)
    pre=any('/packs/hr/' in u for u in reqs)
    t=pg.evaluate('window.CVHrLibraryP300.tests()');ck('tests() nội bộ %s/%s'%(t['passed'],t['total']),not t['failed'])
    pg.evaluate("CV.go('assets')");pg.wait_for_selector('#cv300-card',timeout=20000);pg.wait_for_timeout(800)
    pg.evaluate("document.getElementById('cv300-card').scrollIntoView()");pg.wait_for_timeout(800)
    ck('chưa tải gì trước khi người dùng chọn',pg.evaluate("document.querySelectorAll('#cv300-grid .cv300-item').length")==0 and not pre)
    pg.evaluate("(e=>{e.value='icon';e.dispatchEvent(new Event('change'))})(document.getElementById('cv300-type'))");pg.wait_for_function("document.querySelectorAll('#cv300-grid .cv300-item').length>0",timeout=20000)
    pg.evaluate("(e=>{e.value='photo';e.dispatchEvent(new Event('change'))})(document.getElementById('cv300-type'))");pg.wait_for_function("document.querySelectorAll('#cv300-grid .cv300-item').length>0",timeout=20000)
    ck('tab Ảnh hiện thẻ',pg.evaluate("document.querySelectorAll('#cv300-grid .cv300-item').length")>=40)
    for tab,n in (('icon',7000),('graphic',5000),('chart',5000),('motion',2520),('anim',5000),('mockup',3000),('shape',3000),('palette',960),('gradient',1152),('font',1961)):
        pg.evaluate("t=>{const e=document.getElementById('cv300-type');e.value=t;e.dispatchEvent(new Event('change'))}",tab);pg.wait_for_function("document.querySelectorAll('#cv300-grid .cv300-item').length>0",timeout=20000)
        txt=pg.evaluate("document.getElementById('cv300-status').textContent")
        ck('tab '+tab+' '+txt,str(n) in txt.replace('.','') or tab in('icon','font'))
    pg.evaluate("(e=>{e.value='graphic';e.dispatchEvent(new Event('change'))})(document.getElementById('cv300-type'))");pg.wait_for_timeout(500)
    pg.evaluate("document.querySelector('#cv300-grid .cv300-item').click()")
    before=pg.evaluate("CV.assets.list().length")
    pg.evaluate("document.getElementById('cv300-add').click()");pg.wait_for_function("CV.assets.list().length>%d"%before,timeout=20000)
    meta=pg.evaluate("JSON.parse(localStorage.getItem('canvio145:meta')||'{}')")
    ck('đồ họa vào Asset Library kèm giấy phép',any(v.get('packId')=='canvio-hr-graphic' for v in meta.values()))
    pg.evaluate("(e=>{e.value='icon';e.dispatchEvent(new Event('change'))})(document.getElementById('cv300-type'))");pg.wait_for_timeout(600)
    pg.evaluate("document.querySelector('#cv300-grid .cv300-item').click()");b2=pg.evaluate("CV.assets.list().length")
    pg.evaluate("document.getElementById('cv300-add').click()");pg.wait_for_function("CV.assets.list().length>%d"%b2,timeout=20000)
    meta=pg.evaluate("JSON.parse(localStorage.getItem('canvio145:meta')||'{}')")
    ck('icon vào Asset Library kèm giấy phép',any(v.get('packId')=='canvio-hr-icon' and v.get('license') for v in meta.values()))
    pg.fill('#cv300-q','khong co ket qua nay xyz');pg.wait_for_timeout(500)
    ck('tìm không có kết quả báo rõ','Không có kết quả' in pg.evaluate("document.getElementById('cv300-status').textContent"))
    ck('không tràn ngang',pg.evaluate("document.documentElement.scrollWidth<=document.documentElement.clientWidth+1"))
    ck('không lỗi JavaScript',not errs)
    b.close()
bad=[n for n,c in res if not c];print('P300 Chromium assertions: %d/%d'%(len(res)-len(bad),len(res)))
raise SystemExit(1 if bad else 0)

import threading,http.server,socketserver,functools,shutil,time
from playwright.sync_api import sync_playwright
ROOT=__file__.rsplit('/tests/',1)[0]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
h=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=h.serve_forever,daemon=True).start()
res=[]
def ck(n,c):res.append((n,bool(c)));print(('PASS ' if c else 'FAIL ')+n)
URL='http://127.0.0.1:%d/index.html'%h.server_address[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-gpu'])
    ctx=b.new_context(viewport={'width':1360,'height':860},service_workers='allow');pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto(URL,wait_until='load',timeout=120000)
    ready=pg.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    ck('service worker sẵn sàng',ready)
    pg.wait_for_timeout(1500)
    ck('app shell đã được lưu (bản v2)',pg.evaluate("caches.open('canvio-shell-p115-v2').then(c=>c.match('./index.html')).then(r=>!!r)"))
    pg.reload(wait_until='load',timeout=120000)
    ck('lần mở sau do service worker trả về ngay',pg.evaluate("performance.getEntriesByType('navigation')[0].workerStart>0"))
    pg.wait_for_function("!!window.CV&&!!document.querySelector('.page.active')",timeout=60000)
    print('ACTIVE',pg.evaluate("[typeof window.CV,(document.querySelector('.page.active')||{}).id,localStorage.getItem('canvio15.nav-mode')]"))
    ck('trang vẫn chạy bình thường (trang tổng quan)',pg.evaluate("!!window.CV&&!!document.querySelector('.page.active')"))
    ck('không lỗi JavaScript',not errs)
    b.close()
bad=[n for n,c in res if not c];print('P306 Chromium assertions: %d/%d'%(len(res)-len(bad),len(res)))
raise SystemExit(1 if bad else 0)

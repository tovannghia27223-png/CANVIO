import threading,http.server,socketserver,functools,shutil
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
    pg.add_init_script("try{localStorage.setItem('canvio15.nav-mode','v16')}catch(e){}")
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1') or r.request.url.startswith('data:') else r.abort())
    pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit');pg.wait_for_function('!!(window.CV&&window.CVFastShellP303&&window.CVTypeStandardP281)',timeout=120000);pg.wait_for_timeout(2500)
    ck('mở ra là trang tổng quan',pg.evaluate("document.querySelector('.page.active').id==='page-home'"))
    n0=pg.evaluate("document.querySelectorAll('#page-poster [data-cvt]').length")
    pg.evaluate("CV.go('poster')");pg.wait_for_timeout(700)
    ck('trang được chuẩn hoá khi mở (không quét lúc khởi động)',pg.evaluate("document.querySelectorAll('#page-poster [data-cvt]').length")>n0+20)
    pg.evaluate("CV.go('home')");pg.wait_for_timeout(300)
    w0=pg.evaluate("document.querySelector('.page.active').getBoundingClientRect().width")
    pg.evaluate("document.querySelector('.railBtn').click()");pg.wait_for_timeout(500)
    ck('thu gọn: ẩn hẳn thanh icon',pg.evaluate("document.body.classList.contains('rail')&&getComputedStyle(document.getElementById('side')).display==='none'"))
    w1=pg.evaluate("document.querySelector('.page.active').getBoundingClientRect().width")
    ck('thu gọn: nội dung rộng hơn',w1>w0+40)
    ck('thu gọn: nội dung tràn hết bề ngang',pg.evaluate("document.querySelector('.page.active').getBoundingClientRect().right>window.innerWidth-40"))
    ck('nút mở lại menu vẫn hiện',pg.evaluate("(()=>{const r=document.querySelector('.railBtn').getBoundingClientRect();return r.width>0&&r.left>=0})()"))
    pg.evaluate("document.querySelector('.railBtn').click()");pg.wait_for_timeout(500)
    ck('mở rộng: thanh menu trở lại',pg.evaluate("getComputedStyle(document.getElementById('side')).display!=='none'"))
    ck('không lỗi JavaScript',not errs)
    b.close()
bad=[n for n,c in res if not c];print('P303 Chromium assertions: %d/%d'%(len(res)-len(bad),len(res)))
raise SystemExit(1 if bad else 0)

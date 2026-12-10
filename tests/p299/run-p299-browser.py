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
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1') or r.request.url.startswith('data:') else r.abort())
    pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit');pg.wait_for_function('!!(window.CV&&window.CVUxStandardP299)',timeout=120000);pg.wait_for_timeout(6500)
    ck('có CSS chuẩn UX',pg.evaluate("!!document.getElementById('canvio-p299-css')"))
    ck('theme graffiti dùng màu nhấn xanh',pg.evaluate("getComputedStyle(document.body).getPropertyValue('--cv-accent').trim().toLowerCase()==='#2563eb'"))
    ck('không còn nút nền hồng nhìn thấy',pg.evaluate("[...document.querySelectorAll('header.top button,.page.active button')].filter(e=>{const c=getComputedStyle(e).backgroundColor.match(/\\d+/g);return e.offsetParent&&c&&+c[0]>180&&+c[1]<130&&+c[2]>70&&+c[2]<220&&c[0]-c[1]>110}).length")==0)
    ck('không lỗi JavaScript',not errs)
    b.close()
bad=[n for n,c in res if not c];print('P299 Chromium assertions: %d/%d'%(len(res)-len(bad),len(res)))
raise SystemExit(1 if bad else 0)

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
    pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit');pg.wait_for_function('!!(window.CV&&window.CVNoteBadgeP304)',timeout=120000);pg.wait_for_timeout(3000)
    ck('ghi chú dài được ẩn khỏi giao diện',pg.evaluate("document.querySelectorAll('.cv304-hold').length")>=1)
    ck('ghi chú ẩn vẫn còn trong trang',pg.evaluate("[...document.querySelectorAll('[data-cv304]')].every(e=>e.isConnected&&e.textContent.trim().length>=40)"))
    ck('không còn ghi chú dài hiện trên trang',pg.evaluate("[...document.querySelectorAll('section.page.active :is(.tiny,.hint,.note,.muted,small,.help,.sub,.lead,.desc),section.page.active > .head p')].filter(e=>!e.closest('[role=status],[aria-live],[role=alert],.err,.error,button,label,th,td,[data-cv-content],#stage')&&!e.querySelector('button,input,select,textarea,a[href]')&&e.textContent.trim().length>=40&&!e.classList.contains('cv304-hold')).length===0"))
    ck('ghi chú ẩn không chiếm chỗ',pg.evaluate("(()=>{const e=document.querySelector('.cv304-hold');const r=e.getBoundingClientRect();return r.width<=2&&r.height<=2})()"))
    ck('không lỗi JavaScript',not errs)
    b.close()
bad=[n for n,c in res if not c];print('P304 Chromium assertions: %d/%d'%(len(res)-len(bad),len(res)))
raise SystemExit(1 if bad else 0)

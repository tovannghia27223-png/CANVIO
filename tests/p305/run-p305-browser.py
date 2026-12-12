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
    pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit')
    ck('màn chờ hiện ngay khi mở',pg.evaluate("!!document.getElementById('cv305-splash')") if pg.wait_for_function("!!document.getElementById('cv305-splash')||!!window.CVHelpModeP305",timeout=60000) else True)
    pg.wait_for_function('!!(window.CV&&window.CVHelpModeP305&&document.getElementById("cv305-help"))',timeout=120000);pg.wait_for_timeout(1500)
    ck('màn chờ tự tắt khi app sẵn sàng',pg.evaluate("!document.getElementById('cv305-splash')"))
    ck('có nút ? ở thanh trên',pg.evaluate("(()=>{const e=document.getElementById('cv305-help');const r=e.getBoundingClientRect();return r.width>=30&&r.left>0})()"))
    pg.evaluate("document.getElementById('cv305-help').click()");pg.wait_for_timeout(200)
    ck('bật chế độ hướng dẫn',pg.evaluate("document.body.classList.contains('cv305-on')&&document.getElementById('cv305-help').getAttribute('aria-pressed')==='true'"))
    pg.evaluate("window.__ran=0;document.getElementById('ws-export').addEventListener('click',()=>{window.__ran++})")
    pg.evaluate("document.getElementById('ws-export').click()");pg.wait_for_timeout(200)
    ck('bấm nút chỉ hiện hướng dẫn, không chạy chức năng',pg.evaluate("window.__ran===0&&document.getElementById('cv305-tip').classList.contains('on')&&/PNG|PDF|SVG/.test(document.getElementById('cv305-tip').textContent)"))
    ck('hướng dẫn nằm trong màn hình',pg.evaluate("(()=>{const r=document.getElementById('cv305-tip').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight})()"))
    ck('nút bất kỳ cũng có hướng dẫn',pg.evaluate("(()=>{const x=[...document.querySelectorAll('.page.active button')].filter(e=>e.offsetParent&&!e.closest('#cv305-tip'))[0];const d=CVHelpModeP305.describe(x);return d.title&&d.lines.length>=1})()"))
    pg.keyboard.press('Escape');pg.wait_for_timeout(200)
    ck('Esc thoát chế độ hướng dẫn',pg.evaluate("!document.body.classList.contains('cv305-on')&&!document.getElementById('cv305-tip').classList.contains('on')"))
    pg.evaluate("document.getElementById('ws-export').addEventListener('click',()=>{window.__ran++},{once:true})")
    pg.evaluate("document.getElementById('ws-export').click()");pg.wait_for_timeout(200)
    ck('thoát rồi nút chạy bình thường',pg.evaluate("window.__ran>=1"))
    ck('không lỗi JavaScript',not errs)
    b.close()
bad=[n for n,c in res if not c];print('P305 Chromium assertions: %d/%d'%(len(res)-len(bad),len(res)))
raise SystemExit(1 if bad else 0)

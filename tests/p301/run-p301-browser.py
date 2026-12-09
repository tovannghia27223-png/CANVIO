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
    pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit');pg.wait_for_function('!!(window.CV&&window.CVTemplateBankP301&&window.CV.poster)',timeout=120000);pg.wait_for_timeout(2500)
    t=pg.evaluate('window.CVTemplateBankP301.tests()');ck('tests() nội bộ %s/%s %s'%(t['passed'],t['total'],t['failed']),not t['failed'])
    pg.evaluate("CV.go('templates')");pg.wait_for_selector('#cv301-card',timeout=20000);pg.evaluate("document.getElementById('cv301-card').scrollIntoView()")
    pg.wait_for_function("document.querySelectorAll('#cv301-grid .cv301-item').length>=24",timeout=20000)
    ck('lưới có mẫu',True)
    for fmt in ('poster','slide','story','square'):
        pg.select_option('#cv301-fmt',fmt);pg.wait_for_timeout(300)
        n=pg.evaluate("document.querySelectorAll('#cv301-grid .cv301-item').length");ck('định dạng '+fmt+' có mẫu',n>0)
    pg.select_option('#cv301-fmt','poster');pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector('#cv301-grid .cv301-item').click()")
    pg.evaluate("document.getElementById('cv301-open').click()");pg.wait_for_timeout(1200)
    ck('mở vào Poster Studio',pg.evaluate("CV.poster.doc&&CV.poster.doc.layers.length")>=8)
    pg.evaluate("CV.go('templates')");pg.wait_for_selector('#cv301-card');pg.select_option('#cv301-fmt','slide');pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector('#cv301-grid .cv301-item').click()");n0=pg.evaluate("CVPages.pages.length")
    pg.evaluate("document.getElementById('cv301-append').click()");pg.wait_for_timeout(800)
    ck('thêm trang slide',pg.evaluate("CVPages.pages.length")==n0+1)
    ck('không lỗi JavaScript',not errs)
    b.close()
bad=[n for n,c in res if not c];print('P301 Chromium assertions: %d/%d'%(len(res)-len(bad),len(res)))
raise SystemExit(1 if bad else 0)

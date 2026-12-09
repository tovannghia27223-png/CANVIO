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
    pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit');pg.wait_for_function('!!(window.CV&&window.CVWeb3dP302&&window.CV.poster)',timeout=120000);pg.wait_for_timeout(2500)
    t=pg.evaluate('window.CVWeb3dP302.tests()');ck('tests() nội bộ %s/%s %s'%(t['passed'],t['total'],t['failed']),not t['failed'])
    pg.wait_for_function('!!window.CVTemplateBankP301',timeout=60000)
    pg.evaluate("CV.go('templates')");pg.wait_for_selector('#cv301-card',timeout=20000);pg.evaluate("document.getElementById('cv301-card').scrollIntoView()")
    pg.wait_for_function("document.querySelectorAll('#cv301-grid .cv301-item').length>0",timeout=20000)
    pg.evaluate("document.querySelector('#cv301-grid .cv301-item').click()")
    pg.wait_for_selector('#cv302-row',state='attached',timeout=20000)
    ck('nút Figma/Blender/Web hiện',pg.evaluate("['cv302-web','cv302-fig','cv302-figd','cv302-bl'].every(i=>!!document.getElementById(i))"))
    sv=pg.evaluate("(()=>{const r=CVTemplateBankP301.selected();const p=CVWeb3dP302.plan(r);return [CVWeb3dP302.figmaSvg(p).length,CVWeb3dP302.blenderPy(p).length]})()")
    ck('SVG và script có nội dung',sv[0]>2000 and sv[1]>3000)
    with pg.expect_download() as dd: pg.evaluate("document.getElementById('cv302-bl').click()")
    ck('tải script .py',dd.value.suggested_filename.endswith('.py'))
    with pg.expect_download() as d2: pg.evaluate("document.getElementById('cv302-figd').click()")
    ck('tải SVG',d2.value.suggested_filename.endswith('.svg'))
    ok=pg.evaluate('window.CVWeb3dP302.useSite(window.CVTemplateBankP301.selected())') or pg.evaluate('window.CVWeb3dP302.useSite(window.CVTemplateBankP301.selected())')
    ck('dựng web trong Web Engine',ok and pg.evaluate("(CVWeb.getHtml?CVWeb.getHtml():'').indexOf('w3-sec')>-1"))
    ck('không lỗi JavaScript',not errs)
    b.close()
bad=[n for n,c in res if not c];print('P302 Chromium assertions: %d/%d'%(len(res)-len(bad),len(res)))
raise SystemExit(1 if bad else 0)

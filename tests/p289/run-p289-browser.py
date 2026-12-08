import threading,http.server,socketserver,functools,shutil
from playwright.sync_api import sync_playwright
ROOT=__file__.rsplit('/tests/',1)[0]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
h=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=h.serve_forever,daemon=True).start()
res=[]
def ck(n,c):res.append((n,bool(c)));print(('PASS ' if c else 'FAIL ')+n)
IDS=['hiring','event','promo','report','company','training','product','welcome','quote','roadmap']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-gpu'])
    pg=b.new_page(viewport={'width':1360,'height':860});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit');pg.wait_for_function('!!(window.CV&&window.CVStyleVaultP289)',timeout=120000);pg.wait_for_timeout(2500)
    t=pg.evaluate('window.CVStyleVaultP289.tests()');ck('tests() nội bộ %s/%s'%(t['passed'],t['total']),not t['failed'])
    g=pg.evaluate("(()=>{CV.go('templates');const V=window.CVStyleVaultP289,n={};['poster','slide','web','video'].forEach(f=>{V.select(f);n[f]=document.querySelectorAll('#cv289-grid .cv289-c').length});return n})()")
    ck('lưới 10/10/10/10',g=={'poster':10,'slide':10,'web':10,'video':10})
    ck('poster >=8 lớp',pg.evaluate("window.CVStyleVaultP289.usePoster('hiring')&&CV.poster.doc.layers.length")>=8)
    d=pg.evaluate("(()=>{const V=window.CVStyleVaultP289;V.useDeck('event',false);const a=CVPages.pages.length;V.useDeck('quote',true);return [a,CVPages.pages.length]})()")
    ck('slide 4 rồi 8 trang',d==[4,8])
    for i in IDS:
        ok=pg.evaluate('i=>window.CVStyleVaultP289.useSite(i)',i) or pg.evaluate('i=>window.CVStyleVaultP289.useSite(i)',i)
        css=pg.evaluate('CVWeb.getCss()')
        ck('website '+i,ok and 'animation-timeline' in css and '@keyframes' in css and 'prefers-reduced-motion' in css)
    for i in IDS:
        ok=pg.evaluate('async i=>await window.CVStyleVaultP289.useVideo(i)',i) or (pg.wait_for_timeout(1500) or False)
        ck('video '+i,ok);pg.wait_for_timeout(500)
    ck('90 clip video',pg.evaluate('CV.engines.video._state().clips.length')==90)
    ck('không lỗi JavaScript',not errs)
    b.close()
bad=[n for n,c in res if not c];print('P289 Chromium assertions: %d/%d'%(len(res)-len(bad),len(res)))
raise SystemExit(1 if bad else 0)

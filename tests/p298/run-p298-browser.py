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
    for name,vp in (('desktop',{'width':1440,'height':900}),('mobile',{'width':390,'height':844})):
        pg=b.new_page(viewport=vp);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit');pg.wait_for_function('!!(window.CV&&window.CVCompactTabsP298)',timeout=120000);pg.wait_for_timeout(1500)
        for n in ('webEngine','videoStudio','videoEngine'):
            pg.evaluate('n=>CV.go(n)',n);pg.wait_for_timeout(1500)
            try: pg.wait_for_function('n=>document.querySelectorAll("#page-"+n+" > .c298-tabs .c298-tab").length>=3',arg=n,timeout=10000)
            except Exception: pass
            tabs=pg.evaluate('n=>document.querySelectorAll("#page-"+n+" > .c298-tabs .c298-tab").length',n)
            ck(name+' '+n+' có tab nhóm',tabs>=3)
            pg.evaluate('n=>document.querySelector("#page-"+n+" .c298-tab[data-c298k=all]").click()',n);pg.wait_for_timeout(300)
            full=pg.evaluate('n=>document.getElementById("page-"+n).scrollHeight',n)
            pg.evaluate('n=>document.querySelector("#page-"+n+" .c298-tab").click()',n);pg.wait_for_timeout(300)
            compact=pg.evaluate('n=>document.getElementById("page-"+n).scrollHeight',n)
            ck(name+' '+n+' tab đầu gọn hơn rõ rệt (%d -> %d)'%(full,compact),compact<full*0.6)
            ck(name+' '+n+' "Tất cả" trả đủ bố cục, không xoá khối',pg.evaluate('n=>[...document.getElementById("page-"+n).children].every(e=>e.getAttribute("data-c298"))',n))
        pg.evaluate('CVCompactTabsP298.select("webEngine","qa")');ck(name+' reveal mở nhóm chứa phần tử',pg.evaluate('(()=>{const e=document.querySelector("#page-webEngine>[data-c298=edit]");CVCompactTabsP298.reveal(e);return CVCompactTabsP298.state().webEngine==="edit"})()'))
        ck(name+' không lỗi JavaScript',not errs)
        pg.close()
    b.close()
bad=[n for n,c in res if not c];print('P298 Chromium assertions: %d/%d'%(len(res)-len(bad),len(res)))
raise SystemExit(1 if bad else 0)

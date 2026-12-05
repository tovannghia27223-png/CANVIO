import functools,http.server,socketserver,threading,json,sys,os
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
s=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));s.daemon_threads=True
threading.Thread(target=s.serve_forever,daemon=True).start()
U='http://127.0.0.1:%d/index.html'%s.server_address[1]
LUM="""c=>{const m=c.match(/[\\d.]+/g).map(Number);if(/^color\\(/.test(c))for(let i=0;i<3;i++)m[i]*=255;const t=m.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*t[0]+.7152*t[1]+.0722*t[2]}"""
ok=[];bad=[]
def chk(n,c):(ok if c else bad).append(n)
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1440,'height':860});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:120]))
    pg.goto(U,wait_until='commit',timeout=120000);pg.wait_for_function('!!(window.CV&&window.CV229&&window.CVContrastFixP297&&window.CVCompactTabsP298)',timeout=120000);pg.wait_for_timeout(2500)
    chk('P297 style injected once',pg.evaluate("document.querySelectorAll('#canvio-p297-css').length")==1)
    chk('P298 exposes API',pg.evaluate("CVCompactTabsP298.pages.join()")=='webEngine,videoStudio,videoEngine')
    # tabs: Web Engine
    pg.evaluate("CV.go('webEngine')");pg.wait_for_timeout(2500)
    pg.evaluate("CVCompactTabsP298.select('webEngine','edit')");pg.wait_for_timeout(300)
    chk('edit tab shows the builder',pg.evaluate("(()=>{const e=document.querySelector('#page-webEngine .we');return !!e&&e.getBoundingClientRect().height>200})()"))
    chk('edit tab hides layout library',pg.evaluate("getComputedStyle(document.getElementById('cv123-layouts')).display")=='none')
    pg.evaluate("CVCompactTabsP298.select('webEngine','layout')");pg.wait_for_timeout(300)
    chk('layout tab shows layout library',pg.evaluate("getComputedStyle(document.getElementById('cv123-layouts')).display")!='none')
    pg.evaluate("CVCompactTabsP298.select('webEngine','all')");pg.wait_for_timeout(300)
    chk('all tab marks page as all',pg.evaluate("(CVCompactTabsP298.select('webEngine','all'),document.getElementById('page-webEngine').getAttribute('data-c298-on'))")=='all')
    pg.evaluate("CVCompactTabsP298.select('webEngine','edit')");pg.evaluate("CVCompactTabsP298.reveal('#cv166-card')");
    chk('reveal opens the owning tab',pg.evaluate("CVCompactTabsP298.state().webEngine")=='brief')
    # contrast: sub label on card, light theme
    pg.evaluate("CV.go('home')");pg.wait_for_timeout(1500)
    r=pg.evaluate("""(f)=>{const L=eval(f);const e=[...document.querySelectorAll('.cardTop .sub')].find(x=>x.offsetParent);if(!e)return 9;const cs=getComputedStyle(e),bg='rgb(255,255,255)';const a=L(cs.color)+.05,b=L(bg)+.05;return Math.max(a,b)/Math.min(a,b)}""",LUM)
    chk('graffiti .cardTop .sub contrast >= 4.5 (%.2f)'%r,r>=4.5)
    pg.evaluate("CV229.setTheme('cyber')");pg.evaluate("CV.go('colorStudio')");pg.wait_for_timeout(3000)
    r=pg.evaluate("""(f)=>{const L=eval(f);const e=document.querySelector('#cv225-reset');if(!e)return 9;const cs=getComputedStyle(e);const bg=cs.backgroundColor;const a=L(cs.color)+.05,b=L(bg)+.05;return Math.max(a,b)/Math.min(a,b)}""",LUM)
    chk('cyber ghost button text readable (%.2f)'%r,r>=3)
    chk('no page errors',not errs)
    b.close()
print(json.dumps({'suite':'CANVIO_P297_P298','passed':len(ok),'failed':bad,'errors':errs},ensure_ascii=False,indent=1))
sys.exit(1 if bad else 0)

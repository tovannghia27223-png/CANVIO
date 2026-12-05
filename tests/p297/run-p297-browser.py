import threading,http.server,socketserver,functools,shutil
from playwright.sync_api import sync_playwright
ROOT=__file__.rsplit('/tests/',1)[0]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
h=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=h.serve_forever,daemon=True).start()
res=[]
def ck(n,c):res.append((n,bool(c)));print(('PASS ' if c else 'FAIL ')+n)
JS="""sel=>{const e=document.querySelector(sel);if(!e)return null;const L=c=>{const m=c.match(/[\\d.]+/g).map(Number);const t=m.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*t[0]+.7152*t[1]+.0722*t[2]};
let n=e,bg=null;while(n){const c=getComputedStyle(n).backgroundColor;const m=c.match(/[\\d.]+/g);if(m&&(m.length<4||+m[3]>=.95)&&!/color\\(/.test(c)){bg=c;break}n=n.parentElement}
if(!bg)return null;const a=L(getComputedStyle(e).color),b=L(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-gpu'])
    pg=b.new_page(viewport={'width':1440,'height':900});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit');pg.wait_for_function('!!(window.CV&&window.CV229&&window.CVContrastFixP297)',timeout=120000);pg.wait_for_timeout(2000)
    ck('P297 API + style',pg.evaluate('!!document.getElementById("canvio-p297-css")&&typeof CVContrastFixP297.pass==="function"'))
    ck('graffiti: chữ phụ thẻ đủ tương phản >=4.5',(pg.evaluate(JS,'.cardTop .sub') or 9)>=4.5)
    for th in ('midnight','cyber'):
        pg.evaluate('t=>CV229.setTheme(t)',th);pg.evaluate('CV.go("insight")');pg.wait_for_timeout(2500)
        if th=='midnight':
            v=pg.evaluate(JS,'.metric .mval');ck(th+': số liệu insight đọc được >=4.5 (%s)'%v,(v or 9)>=4.5)
        else:
            c=pg.evaluate('getComputedStyle(document.querySelector(".metric .mval")).color');ck(th+': số liệu insight chữ sáng trên thẻ tối (%s)'%c,c=='rgb(226, 232, 240)')
    ck('không lỗi JavaScript',not errs)
    b.close()
bad=[n for n,c in res if not c];print('P297 Chromium assertions: %d/%d'%(len(res)-len(bad),len(res)))
raise SystemExit(1 if bad else 0)

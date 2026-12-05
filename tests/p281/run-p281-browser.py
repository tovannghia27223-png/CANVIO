"""P281: every visible interface text on every page uses the one font and size scale; user designs stay untouched."""
import functools,http.server,json,socketserver,sys,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=str(ROOT)));srv.daemon_threads=True
threading.Thread(target=srv.serve_forever,daemon=True).start();BASE='http://127.0.0.1:%d'%srv.server_address[1]
AUDIT='''()=>{const T=CVTypeStandardP281;T.flush();const bad=[];let seen=0;
document.querySelectorAll('body *').forEach(el=>{
 if(el.matches('script,style,template,noscript,option,optgroup')||el.closest(T.contentSelector)||el.closest('.kc-h1'))return;
 const field=el.matches('input,select,textarea');if(field&&/^(range|color|checkbox|radio|file|hidden)$/.test(el.type))return;
 let t='';for(const n of el.childNodes)if(n.nodeType===3)t+=n.nodeValue;t=t.trim();if(!field&&!t)return;
 if(el.querySelector(T.contentSelector.replace(',svg,canvas,iframe','')))return;
 const r=el.getBoundingClientRect(),c=getComputedStyle(el);if(!r.width||!r.height||c.visibility==='hidden')return;seen++;
 const icon=!field&&T.isIcon(t),size=parseFloat(c.fontSize),mono=el.getAttribute('data-cvf')==='mono';
 if(!size)return;
 if((!icon&&!T.scale.includes(size))||(!mono&&!c.fontFamily.startsWith('Inter'))||!T.weights.includes(Number(c.fontWeight)))
  bad.push([el.tagName,el.id,String(el.getAttribute('class')||'').slice(0,40),size,c.fontWeight,c.fontFamily.slice(0,24),t.slice(0,30)]);
});return{seen,bad:bad.slice(0,15),count:bad.length}}'''
results={'checks':[],'failed':[]}
def check(name,ok,info=None):
    results['checks'].append(name)
    if not ok:results['failed'].append({'check':name,'info':info})
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--no-sandbox'])
    for width,height in ((1366,820),(390,844)):
        pg=b.new_page(viewport={'width':width,'height':height});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
        pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE) else r.abort())
        pg.goto(BASE+'/index.html',wait_until='commit');pg.wait_for_function('!!(window.CV&&window.CVTypeStandardP281&&window.CVAssetHubP264)',timeout=90000);pg.wait_for_timeout(4000)
        names=pg.evaluate("[...document.querySelectorAll('[id^=page-]')].map(e=>e.id.slice(5))");total=0
        for n in names:
            pg.evaluate('n=>CV.go(n)',n);pg.wait_for_timeout(800);a=pg.evaluate(AUDIT);total+=a['seen']
            check('%d %s follows the type standard'%(width,n),a['count']==0,a)
            cut=pg.evaluate("[...document.querySelectorAll('[id^=page-] button')].filter(e=>e.offsetParent&&parseFloat(getComputedStyle(e).fontSize)>0&&!e.closest(CVTypeStandardP281.contentSelector)&&e.innerText.trim().length>2&&e.scrollWidth>e.clientWidth+4).map(e=>[e.id,e.innerText.slice(0,40),e.scrollWidth,e.clientWidth])")
            check('%d %s has no cut button label'%(width,n),not cut,cut[:6])
        check('%d audit saw the interface'%width,len(names)>30 and total>500,[len(names),total])
        pg.evaluate("CV.go('home')")
        pg.evaluate('''()=>{const d=document.createElement('div');d.id='p281probe';d.innerHTML='<button style="font-size:9px">Nút mới</button><div class="tiny" style="font:500 8px serif">chú thích</div>';document.querySelector('#page-home').prepend(d);
          const s=document.createElement('div');s.id='p281design';s.setAttribute('data-cv-content','1');s.innerHTML='<p style="font:300 9px serif">Chữ trong thiết kế</p>';document.querySelector('#page-home').prepend(s)}''')
        try:  # the probe is judged once the page has had time to react; a busy runner gets up to 8 s, the assertion is unchanged
            pg.wait_for_function("getComputedStyle(document.querySelector('#p281probe button')).fontSize==='13px'&&getComputedStyle(document.querySelector('#p281probe .tiny')).fontSize==='12px'",timeout=8000)
        except Exception:
            pass
        got=pg.evaluate("['#p281design p','#p281probe button','#p281probe .tiny'].map(q=>{const c=getComputedStyle(document.querySelector(q));return [c.fontSize,c.fontWeight,c.fontFamily.split(',')[0]]})")
        check('%d later content is normalised'%width,got[1][0]=='13px' and got[2][0]=='12px' and got[1][2]=='Inter' and got[2][2]=='Inter' and got[1][1] in('400','600','700') and got[2][1] in('400','600','700'),got)
        check('%d user design text is untouched'%width,got[0]==['9px','300','serif'],got)
        check('%d poster stage is untouched'%width,pg.evaluate("document.querySelectorAll('#stage [data-cvf],#stage[data-cvf]').length")==0)
        pg.evaluate("CV.go('assets')");pg.wait_for_timeout(300)
        check('%d font previews keep the chosen font'%width,pg.evaluate("document.querySelectorAll('#cv1457-preview [data-cvf],.cv280-font-preview [data-cvf],#cv259-preview [data-cvf]').length")==0)
        check('%d no page errors'%width,not errors,errors[:3])
        pg.close()
    b.close()
srv.shutdown();print(json.dumps(results,ensure_ascii=False,indent=1));sys.exit(1 if results['failed'] else 0)

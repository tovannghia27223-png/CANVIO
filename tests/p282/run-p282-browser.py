"""P282: one accent colour (the Spatial accent) for all interface chrome, in every theme; design areas stay untouched."""
import re,functools,http.server,json,socketserver,sys,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=str(ROOT)));srv.daemon_threads=True
threading.Thread(target=srv.serve_forever,daemon=True).start();BASE='http://127.0.0.1:%d'%srv.server_address[1]
THEMES=sys.argv[1].split(',') if len(sys.argv)>1 else ['indigo','midnight','neonlight','graffiti']
CHROME='button,a,.btn,.chip,.tab,[role=tab],.side *,.top *,.eyebrow,.badgeSoft,.cv11-chip,input,select'
AUDIT='''([chrome,keep])=>{const P=CVAccentStandardP282;P.flush();P.apply(document.body);document.querySelectorAll('section.page').forEach(p=>P.apply(p));
const probe=document.createElement('i');document.body.appendChild(probe);
const col=v=>{probe.style.color='var('+v+')';return getComputedStyle(probe).color};
const ok=new Set([col('--cv-accent'),col('--cv-accent-ink'),col('--cv-accent-soft'),col('--cv-accent-line')]);probe.remove();
const hsl=m=>{let[r,g,b]=m.slice(0,3).map(x=>x/255);const M=Math.max(r,g,b),n=Math.min(r,g,b),l=(M+n)/2;if(M==n)return[0,0,l];const d=M-n,s=l>.5?d/(2-M-n):d/(M+n);let h=M==r?(g-b)/d+(g<b?6:0):M==g?(b-r)/d+2:(r-g)/d+4;return[h*60,s,l]};
const parse=v=>{const m=String(v).match(/rgba?\\(([\\d.]+),\\s*([\\d.]+),\\s*([\\d.]+)(?:,\\s*([\\d.]+))?/);return m?[+m[1],+m[2],+m[3],m[4]===undefined?1:+m[4]]:null};
const bad=[];let seen=0;
document.querySelectorAll('[id^=page-] :is('+chrome+'), body > :is(.side,.top) *').forEach(el=>{
 if(el.closest('#stage,[data-cv-content],svg,canvas,iframe,'+CVTypeStandardP281.contentSelector.replace(',svg,canvas,iframe','')+','+keep))return;
 const c=getComputedStyle(el);seen++;
 for(const [k,v] of [['bg',c.backgroundColor],['fg',c.color],['bd',parseFloat(c.borderTopWidth)>0?c.borderTopColor:'']]){
  const m=parse(v);if(!m||m[3]<.6||ok.has(v))continue;const x=hsl(m);
  if(x[1]>.35&&x[0]>165&&x[0]<265&&x[2]>.25&&x[2]<.72&&!(k==='bg'&&c.backgroundImage!=='none'))bad.push([k,v,el.tagName,el.id,String(el.className).slice(0,30),(el.innerText||'').trim().slice(0,20)]);}
});return{seen,count:bad.length,bad:bad.slice(0,12)}}'''
PRIM='''()=>{const P=CVAccentStandardP282;const acc=(()=>{const i=document.createElement('i');document.body.appendChild(i);i.style.color='var(--cv-accent)';const v=getComputedStyle(i).color;i.remove();return v})();
const out=[];document.querySelectorAll(P.primarySelector).forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;const c=getComputedStyle(e);out.push([e.id||e.className,c.backgroundColor===acc,c.backgroundImage])});return{acc,out}}'''
results={'checks':[],'failed':[]}
def check(name,ok,info=None):
    results['checks'].append(name)
    if not ok:results['failed'].append({'check':name,'info':info})
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--no-sandbox'])
    for width,height in (((1366,820),(390,844)) if len(sys.argv)<3 else ((1366,820),)):
        for theme in (THEMES if width>500 else THEMES[:2]):
            pg=b.new_page(viewport={'width':width,'height':height});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
            pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE) else r.abort())
            pg.goto(BASE+'/index.html',wait_until='commit');pg.wait_for_function('!!(window.CV&&window.CVTypeStandardP281&&window.CVAccentStandardP282&&window.CV229)',timeout=90000);pg.wait_for_timeout(3000)
            pg.evaluate('t=>CV229.setTheme(t)',theme);pg.add_style_tag(content='*,*::before,*::after{transition:none!important;animation:none!important}');pg.wait_for_timeout(700)
            check('%d %s theme applied'%(width,theme),pg.evaluate('document.body.className').find(theme)>=0 or theme=='indigo',pg.evaluate('document.body.className'))
            if theme=='neonlight':
                hue=pg.evaluate("()=>{const i=document.createElement('i');document.body.appendChild(i);i.style.color='var(--cv-accent)';const m=getComputedStyle(i).color.match(/\\d+/g).map(Number);i.remove();const[r,g,b]=m.map(x=>x/255),M=Math.max(r,g,b),n=Math.min(r,g,b),d=M-n;const h=M==r?(g-b)/d+(g<b?6:0):M==g?(b-r)/d+2:(r-g)/d+4;return h*60}")
                check('%d neonlight accent is the Spatial blue, not teal'%width,200<=hue<=225,hue)
            names=pg.evaluate("[...document.querySelectorAll('[id^=page-]')].map(e=>e.id.slice(5))");seen=0
            for n in names:
                pg.evaluate('n=>CV.go(n)',n);pg.wait_for_timeout(150)
                a=pg.evaluate(AUDIT,[CHROME,pg.evaluate('CVAccentStandardP282.keepSelector')]);seen+=a['seen']
                check('%d %s %s chrome uses only the Spatial accent'%(width,theme,n),a['count']==0,a)
                prim=pg.evaluate(PRIM)
                check('%d %s %s primary buttons are solid accent'%(width,theme,n),all(o[1] and (o[2]=='none' or (o[2].startswith('linear-gradient') and set(re.findall(r'rgb\([^)]*\)',o[2]))=={prim['acc']})) for o in prim['out']),prim)
            check('%d %s audit saw the interface'%(width,theme),len(names)>30 and seen>300,[len(names),seen])
            check('%d %s no page errors'%(width,theme),not errors,errors[:3])
            pg.close()
        pg=b.new_page(viewport={'width':width,'height':height})
        pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE) else r.abort())
        pg.goto(BASE+'/index.html',wait_until='commit');pg.wait_for_function('!!(window.CV&&window.CVAccentStandardP282)',timeout=90000);pg.wait_for_timeout(3000)
        pg.evaluate("CV.go('home')")
        pg.evaluate('''()=>{const d=document.createElement('div');d.id='p282probe';d.innerHTML='<button class="x" style="background:#4f46e5;color:#fff;border:1px solid #2563eb">Nút mới</button><span class="y" style="color:#06b6d4">chữ mới</span>';document.querySelector('#page-home').prepend(d);
          const s=document.createElement('div');s.id='p282design';s.setAttribute('data-cv-content','1');s.innerHTML='<p style="color:#4f46e5;background:#2563eb">Thiết kế</p>';document.querySelector('#page-home').prepend(s)}''')
        pg.add_style_tag(content='*,*::before,*::after{transition:none!important;animation:none!important}')
        pg.wait_for_function("()=>{const x=document.querySelector('#p282probe .x');return x&&x.hasAttribute('data-cva')}",timeout=8000)
        got=pg.evaluate("""()=>{const i=document.createElement('i');document.body.appendChild(i);i.style.color='var(--cv-accent)';const a=getComputedStyle(i).color;i.remove();const g=q=>getComputedStyle(document.querySelector(q));
          return [a,g('#p282probe .x').backgroundColor,g('#p282probe .x').borderTopColor,g('#p282probe .y').color,g('#p282design p').color,g('#p282design p').backgroundColor]}""")
        check('%d later content follows the accent'%width,got[1]==got[0] and got[2]==got[0] and got[3]==got[0],got)
        check('%d user design colours are untouched'%width,got[4]=='rgb(79, 70, 229)' and got[5]=='rgb(37, 99, 235)',got)
        check('%d poster stage is untouched'%width,pg.evaluate("document.querySelectorAll('#stage [data-cva],#stage[data-cva]').length")==0)
        pg.close()
    b.close()
srv.shutdown();print(json.dumps({"total":len(results["checks"]),"failed":results["failed"]},ensure_ascii=False,separators=(",",":")));sys.exit(1 if results['failed'] else 0)

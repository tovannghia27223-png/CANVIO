"""P296: CapCut Pro style Video Editor layout (desktop + phone). Moves existing controls; engine stays canonical."""
import functools,http.server,json,socketserver,sys,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=str(ROOT)));srv.daemon_threads=True
threading.Thread(target=srv.serve_forever,daemon=True).start();BASE='http://127.0.0.1:%d'%srv.server_address[1]
SRC=(ROOT/'canvio-p296-video-capcut.js').read_text(encoding='utf8')
results={'checks':[],'failed':[]}
def check(name,ok,info=None):
    results['checks'].append(name)
    if not ok:results['failed'].append({'check':name,'info':info})
HANDLERS=['addFiles','addText','split','crossfade','srtImport','srtExport','vttImport','vttExport','runCaptionQC','whisperCaption','edl','beatPrompt','autoCutPrompt','beatSyncPrompt','undoAuto','redo','save','exportWebM','exportMP4','cancelExport','whisperCancel','whisperUnload']
def open_page(b,w,h):
    pg=b.new_page(viewport={'width':w,'height':h});errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(BASE) else r.abort())
    pg.goto(BASE+'/index.html',wait_until='commit')
    pg.wait_for_function('!!(window.CV&&window.CVVideoShellP233&&window.CVEditorShellP231)',timeout=90000);pg.wait_for_timeout(2500)
    if not pg.evaluate('!!window.CVVideoCapCutP296'):pg.evaluate(SRC)
    pg.add_style_tag(content='*,*::before,*::after{transition:none!important;animation:none!important}')
    pg.evaluate("CV.go('videoEngine')")
    pg.wait_for_function('!!(window.CVVideoCapCutP296&&CVVideoCapCutP296.state().mounted)',timeout=40000);pg.wait_for_timeout(800)
    return pg,errs
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',headless=True,args=['--no-sandbox'])
    # ---------- desktop ----------
    pg,errs=open_page(b,1366,820)
    t=pg.evaluate('CVVideoCapCutP296.tests()')
    check('desktop mounted + 5 tabs',t.get('mounted') and t.get('tabs')==5,t)
    check('desktop every legacy handler still present',t.get('handlers')==[],t.get('handlers'))
    check('desktop export/play/zoom/ruler exist',all(t.get(k) for k in ('exportBtn','play','zoom','ruler')),t)
    lay=pg.evaluate('''()=>{const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height]};
      const sh=document.getElementById('cv231-shell-videoEngine');return {rail:r('#cv231-shell-videoEngine .cv231-rail'),canvas:r('#cv231-shell-videoEngine .cv231-canvas'),props:r('#cv231-shell-videoEngine .cv231-props'),bottom:r('#cv231-shell-videoEngine .cv231-bottom'),cv:r('#vtCanvas'),ovf:sh.scrollWidth-sh.clientWidth,doc:document.documentElement.scrollWidth-innerWidth}}''')
    check('desktop 3 columns (rail >=280, canvas widest, props >=230)',lay['rail'] and lay['rail'][2]>=280 and lay['props'][2]>=230 and lay['canvas'][2]>lay['rail'][2] and lay['canvas'][2]>lay['props'][2],lay)
    check('desktop timeline height >=170 and preview height >=200',lay['bottom'][3]>=170 and lay['canvas'][3]>=200,lay)
    check('desktop no horizontal overflow',lay['ovf']<=1 and lay['doc']<=1,lay)
    # export popover
    pg.click('#c296-export');pg.wait_for_timeout(150)
    vis=pg.evaluate("[...document.querySelectorAll('#c296-export-pop .btn')].filter(e=>e.getBoundingClientRect().width>0).map(e=>(e.getAttribute('onclick')||'').replace('CV.engines.video.',''))")
    check('desktop export popover lists WebM + MP4',any('exportWebM' in x for x in vis) and any('exportMP4' in x for x in vis),vis)
    pg.mouse.click(700,300);pg.wait_for_timeout(150)
    check('desktop export popover closes on outside click',not pg.evaluate("document.getElementById('c296-export-pop').classList.contains('open')"))
    # tabs
    for tab in ('audio','text','cc','fx','media'):
        pg.click('.c296-tab[data-tab=%s]'%tab);pg.wait_for_timeout(80)
        on=pg.evaluate("[...document.querySelectorAll('.c296-pane.on')].map(e=>e.dataset.pane)")
        check('desktop tab %s shows only its pane'%tab,on==[tab],on)
    cc=pg.evaluate("(()=>{pg=document.querySelector('.c296-pane[data-pane=cc]');return !!(pg.querySelector('#vtWhisperModel')&&pg.querySelector('[onclick*=\"srtImport(\"]')&&pg.querySelector('[onclick*=\"vttImport(\"]'))})()")
    check('desktop captions pane holds whisper model + SRT/VTT import',cc)
    # right tabs
    pg.click('.c296-rtabs [data-rt=cap]');pg.wait_for_timeout(80)
    st=pg.evaluate("[getComputedStyle(document.getElementById('vtCapCard')).display,getComputedStyle(document.getElementById('vtProps').closest('.card')).display]")
    check('desktop right tab Phụ đề shows captions only',st[0]!='none' and st[1]=='none',st)
    pg.click('.c296-rtabs [data-rt=det]');pg.wait_for_timeout(80)
    # play / split / delete / zoom / ruler
    pg.evaluate('CV.engines.video.addText()');pg.wait_for_timeout(400)
    n0=pg.evaluate('CV.engines.video._state().clips.length');check('desktop add text clip',n0>=1,n0)
    pg.click('#c296-play');pg.wait_for_timeout(500)
    pl=pg.evaluate('CV.engines.video._state().playing');check('desktop play toggles on',pl is True,pl)
    pg.click('#c296-play');pg.wait_for_timeout(300)
    check('desktop play toggles off',pg.evaluate('CV.engines.video._state().playing')is False)
    pg.evaluate('CV.engines.video.seek(1)');pg.wait_for_timeout(100)
    pg.evaluate("CV.engines.video.select(CV.engines.video._state().clips[0].id)");pg.wait_for_timeout(100)
    pg.keyboard.press('Control+b');pg.wait_for_timeout(300)
    n1=pg.evaluate('CV.engines.video._state().clips.length');check('desktop Ctrl+B splits clip',n1==n0+1,[n0,n1])
    pg.evaluate("CV.engines.video.select(CV.engines.video._state().clips[0].id)");pg.wait_for_timeout(100)
    pg.keyboard.press('Delete');pg.wait_for_timeout(300)
    n2=pg.evaluate('CV.engines.video._state().clips.length');check('desktop Delete removes selected clip',n2==n1-1,[n1,n2])
    w0=pg.evaluate("document.querySelector('#vtTimeline [data-vt-track]>div:last-child').getBoundingClientRect().width")
    pg.evaluate("CVVideoCapCutP296.setZoom(4)");pg.wait_for_timeout(200)
    w1=pg.evaluate("document.querySelector('#vtTimeline [data-vt-track]>div:last-child').getBoundingClientRect().width")
    check('desktop zoom x4 widens the lane',w1>w0*3.2,[w0,w1])
    pg.evaluate("CVVideoCapCutP296.setZoom(1)");pg.wait_for_timeout(200)
    box=pg.evaluate("(()=>{const r=document.querySelector('.c296-ruler').getBoundingClientRect(),l=document.querySelector('#vtTimeline [data-vt-track]>div:last-child').getBoundingClientRect();return [l.left,l.width,r.top+8]})()")
    pg.mouse.click(box[0]+box[1]*0.5,box[2]);pg.wait_for_timeout(200)
    tm=pg.evaluate('[CV.engines.video._state().time,CV.engines.video._state().duration]')
    check('desktop ruler click seeks to ~50%',abs(tm[0]-tm[1]*0.5)<=tm[1]*0.08,tm)
    small=pg.evaluate('''()=>[...document.querySelectorAll('#cv231-shell-videoEngine .c296-tb,#cv231-shell-videoEngine .c296-tab,#cv231-shell-videoEngine .c296-rtabs button')].filter(e=>e.getBoundingClientRect().width>0&&parseFloat(getComputedStyle(e).fontSize)<12).length''')
    check('desktop editor labels follow type scale (>=12px)',small==0,small)
    check('desktop no page errors',not errs,errs[:3]);pg.close()
    # ---------- phone ----------
    pg,errs=open_page(b,390,844)
    t=pg.evaluate('CVVideoCapCutP296.tests()')
    check('phone mounted + legacy handlers present',t.get('mounted') and t.get('handlers')==[],t)
    lay=pg.evaluate('''()=>{const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return [b.x,b.y,b.width,b.height]};
      return {cv:r('#vtCanvas'),bottom:r('#cv231-shell-videoEngine .cv231-bottom'),rail:r('#cv231-shell-videoEngine .cv231-rail'),exp:r('#c296-export'),doc:document.documentElement.scrollWidth-innerWidth,save:document.querySelector('.c296-save')&&document.querySelector('.c296-save').closest('.c296-pop')!==null}}''')
    check('phone preview canvas >=110px tall',lay['cv'] and lay['cv'][3]>=110,lay)
    check('phone timeline visible >=130px',lay['bottom'] and lay['bottom'][3]>=130,lay)
    check('phone export button inside viewport',lay['exp'] and lay['exp'][0]>=0 and lay['exp'][0]+lay['exp'][2]<=391,lay)
    check('phone save moved into export sheet',lay['save'] is True,lay)
    check('phone no horizontal page overflow',lay['doc']<=1,lay)
    pg.click('.c296-tab[data-tab=cc]');pg.wait_for_timeout(150)
    op=pg.evaluate("(()=>{const l=document.querySelector('.c296-lp'),p=document.querySelector('.c296-panes').getBoundingClientRect();return [l.classList.contains('open'),p.height>40,p.top>=0]})()")
    check('phone tab opens bottom sheet',op==[True,True,True],op)
    pg.click('.c296-tab[data-tab=cc]');pg.wait_for_timeout(150)
    check('phone tab tap again closes sheet',pg.evaluate("!document.querySelector('.c296-lp').classList.contains('open')"))
    pg.click('#c296-export');pg.wait_for_timeout(150)
    pv=pg.evaluate("(()=>{const r=document.getElementById('c296-export-pop').getBoundingClientRect();return [r.left>=0,r.right<=391,r.height>40]})()")
    check('phone export sheet fits the screen',pv==[True,True,True],pv)
    check('phone no page errors',not errs,errs[:3]);pg.close()
    b.close()
print(json.dumps({'checks':len(results['checks']),'failed':results['failed']},ensure_ascii=False,indent=1))
sys.exit(1 if results['failed'] else 0)

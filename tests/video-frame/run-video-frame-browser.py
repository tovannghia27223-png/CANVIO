#!/usr/bin/env python3
"""Real Chromium acceptance for the Video Engine 9:16 frame: no stretching, export size, undo, reload."""
import base64, functools, http.server, json, os, shutil, socketserver, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))

class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

server = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
server.daemon_threads = True
threading.Thread(target=server.serve_forever, daemon=True).start()

# A centred white circle on blue: its drawn width/height reveals any stretching.
ADD_CIRCLE = """async ([w,h,name])=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
x.fillStyle='#0000ff';x.fillRect(0,0,w,h);x.fillStyle='#ffffff';x.beginPath();x.arc(w/2,h/2,Math.min(w,h)*.2,0,7);x.fill();
const b=await new Promise(r=>c.toBlob(r,'image/png'));const V=CV.engines.video;
await V.importFiles({target:{files:[new File([b],name,{type:'image/png'})],value:''}});
for(let i=0;i<60;i++){const k=V._state().clips.find(c=>c.name===name);if(k&&k.el&&k.el.complete){k.start=0;k.duration=1;V.seek(.5);return true}await new Promise(r=>setTimeout(r,100))}return false}"""
MEASURE = """()=>{const c=document.getElementById('vtCanvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
let a=1e9,b=-1,t=1e9,u=-1,blue=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const i=(y*c.width+x)*4;
if(d[i]>230&&d[i+1]>230&&d[i+2]>230){a=Math.min(a,x);b=Math.max(b,x);t=Math.min(t,y);u=Math.max(u,y)}else if(d[i+2]>200&&d[i]<40)blue++}
return {w:c.width,h:c.height,cw:b-a+1,ch:u-t+1,blue:blue/(c.width*c.height)}}"""
EXPORT = """async (o)=>{const blob=await CV.engines.video.exportWebM(Object.assign({download:false},o));if(!blob)return null;
const v=document.createElement('video');v.muted=true;v.src=URL.createObjectURL(blob);
await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=()=>j(new Error('decode'));});return {w:v.videoWidth,h:v.videoHeight,bytes:blob.size}}"""

checks, errors = {}, []
try:
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'), args=['--no-sandbox'])
        page = browser.new_page(viewport={'width': 1280, 'height': 900})
        page.add_init_script("try{if(navigator.serviceWorker)navigator.serviceWorker.register=()=>Promise.reject(new Error('disabled in test'))}catch(e){}")
        page.on('pageerror', lambda e: errors.append(str(e)))
        url = 'http://127.0.0.1:%d/index.html' % server.server_address[1]

        def open_video():
            page.wait_for_function('!!(window.CV&&CV.engines&&CV.engines.video&&CV.engines.video.setRatio)', timeout=90000, polling=500)
            page.wait_for_timeout(5000)
            page.evaluate("CV.go('videoEngine')")
            page.wait_for_timeout(1500)

        page.goto(url, wait_until='commit')
        open_video()
        V = 'CV.engines.video'
        checks['default frame is 16:9 and the saved format is unchanged'] = page.evaluate(
            f"document.getElementById('vtCanvas').width===960&&!('ratio' in {V}.snapshotState())")
        checks['invalid ratio is refused'] = page.evaluate(f"{V}.setRatio('4:3')===false")
        page.select_option('#vtFrame', '9:16') if page.locator('#vtFrame').is_visible() else page.evaluate(f"{V}.setRatio('9:16')")
        checks['frame picker switches the canvas to 540x960'] = page.evaluate(
            f"(()=>{{const c=document.getElementById('vtCanvas');return c.width===540&&c.height===960&&{V}.snapshotState().ratio==='9:16'}})()")
        checks['portrait image is added'] = page.evaluate(ADD_CIRCLE, [720, 1280, 'tall.png'])
        m = page.evaluate(MEASURE)
        checks['portrait image keeps its proportions'] = m['cw'] > 200 and abs(m['cw'] - m['ch']) <= 3 and m['blue'] > .5
        box = page.evaluate("(()=>{const c=document.getElementById('vtCanvas'),r=c.getBoundingClientRect();return [r.width,r.height,getComputedStyle(c).objectFit,innerHeight]})()")
        checks['portrait preview is letterboxed and fits the screen'] = box[2] == 'contain' and 0 < box[1] <= box[3]
        page.evaluate(f"(()=>{{const S={V}._state();S.clips=[];S.time=0}})()")
        checks['landscape image is added'] = page.evaluate(ADD_CIRCLE, [1280, 720, 'wide.png'])
        m = page.evaluate(MEASURE)
        checks['landscape image is cropped, not stretched, in 9:16'] = m['cw'] > 200 and abs(m['cw'] - m['ch']) <= 3
        page.evaluate(f"(()=>{{const S={V}._state();S.duration=1}})()")
        out = page.evaluate(EXPORT, {'width': 720, 'height': 1280})
        checks['exports a real 720x1280 WebM'] = bool(out) and (out['w'], out['h']) == (720, 1280) and out['bytes'] > 1000
        out = page.evaluate(EXPORT, {'width': 1280, 'height': 720})
        checks['a landscape preset follows the portrait frame'] = bool(out) and (out['w'], out['h']) == (720, 1280)
        checks['non 16:9 size is still refused'] = page.evaluate(f"(async()=>await {V}.exportWebM({{download:false,width:800,height:800}}))()") is None
        checks['preview returns to 540x960 after export'] = page.evaluate("document.getElementById('vtCanvas').width===540")
        page.evaluate(f"{V}.save()")
        page.reload(wait_until='commit')
        open_video()
        checks['portrait frame survives a reload'] = page.evaluate(
            f"{V}.snapshotState().ratio==='9:16'&&document.getElementById('vtCanvas').width===540")
        page.evaluate(f"{V}.setRatio('16:9')")
        checks['switching back restores 960x540'] = page.evaluate("document.getElementById('vtCanvas').width===960")
        page.evaluate(f"{V}.undo()")
        checks['one undo brings the portrait frame back'] = page.evaluate("document.getElementById('vtCanvas').width===540")
        page.evaluate(f"{V}.redo()")
        checks['redo returns to landscape'] = page.evaluate("document.getElementById('vtCanvas').width===960")
        checks['a timeline saved without a ratio opens as 16:9'] = page.evaluate(
            f"(()=>{{{V}.setRatio('9:16');const s={V}.snapshotState();delete s.ratio;{V}.restoreState(s);return document.getElementById('vtCanvas').width===960}})()")
        page.evaluate(f"(()=>{{const S={V}._state();S.clips=[];S.time=0}})()")
        page.evaluate(ADD_CIRCLE, [1280, 720, 'wide2.png'])
        m = page.evaluate(MEASURE)
        checks['16:9 drawing is unchanged'] = (m['w'], m['h']) == (960, 540) and abs(m['cw'] - m['ch']) <= 3
        page.set_viewport_size({'width': 390, 'height': 844})
        page.evaluate(f"{V}.setRatio('9:16')")
        page.wait_for_timeout(800)
        checks['390px has no sideways overflow'] = page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        checks['no page errors'] = not errors
        browser.close()
finally:
    server.shutdown()

failed = [k for k, v in checks.items() if not v]
print(json.dumps({'checks': checks, 'failed': failed, 'errors': errors[:5]}, ensure_ascii=False, indent=1))
sys.exit(1 if failed or len(checks) < 18 else 0)

import threading,http.server,socketserver,functools,shutil,os
from playwright.sync_api import sync_playwright
ROOT=__file__.rsplit('/tests/',1)[0]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
h=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=h.serve_forever,daemon=True).start()
res=[]
def ck(n,c):res.append((n,bool(c)));print(('PASS ' if c else 'FAIL ')+n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-gpu'])
    pg=b.new_page(viewport={'width':1360,'height':860});errs=[];reqs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('request',lambda r:reqs.append(r.url))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(('http://127.0.0.1','data:','about:','blob:')) else r.abort())
    pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit')
    pg.wait_for_function('!!(window.CV&&window.CVMotionPhotoP308&&document.getElementById("cv308-card"))',timeout=150000);pg.wait_for_timeout(600)
    ck('thẻ ảnh động nằm trong Kho mẫu',pg.evaluate("document.getElementById('cv301-card').contains(document.getElementById('cv308-card'))"))
    ck('chưa tải ảnh khi chưa bấm',not any('web3d/img' in u for u in reqs))
    pg.evaluate("document.getElementById('cv308-open').click()");pg.wait_for_function('!document.getElementById("cv308-ctl").hidden&&/Đang phát/.test(document.getElementById("cv308-st").textContent)',timeout=20000)
    ck('mở bộ ảnh: 14 ảnh, 10 kiểu',pg.evaluate("document.getElementById('cv308-ph').options.length===14&&document.getElementById('cv308-fx').options.length===10"))
    pg.wait_for_timeout(500)
    var=pg.evaluate("(()=>{const c=document.getElementById('cv308-cv').getContext('2d').getImageData(0,0,1280,720).data;let s=0,m=0;for(let i=0;i<c.length;i+=400){s+=c[i];m=Math.max(m,c[i])}return m>40})()")
    ck('khung phát có hình thật (không đen)',var)
    diff=pg.evaluate("(()=>{const P=CVMotionPhotoP308;const a=P.snapshot('zoom',.1),b=P.snapshot('zoom',.9);let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])>12)n++;return n>200})()")
    ck('chuyển động thật: đầu và cuối clip khác nhau',diff)
    allfx=pg.evaluate("CVMotionPhotoP308.effects.every(f=>{const a=CVMotionPhotoP308.snapshot(f,.15),b=CVMotionPhotoP308.snapshot(f,.8);let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])>10)n++;return n>100})")
    ck('cả 10 kiểu đều chuyển động',allfx)
    pg.evaluate("(()=>{const s=document.getElementById('cv308-ratio');s.value='9:16';s.dispatchEvent(new Event('change'))})()");pg.wait_for_timeout(300)
    ck('đổi khung 9:16',pg.evaluate("(()=>{const c=document.getElementById('cv308-cv');return c.width===720&&c.height===1280})()"))
    with pg.expect_download(timeout=40000) as dl: pg.evaluate("document.getElementById('cv308-dl').click()")
    path=dl.value.path();ck('tải clip (.mp4/.webm) có dung lượng',dl.value.suggested_filename.endswith(('.webm','.mp4')) and os.path.getsize(path)>20000)
    pg.evaluate("document.getElementById('cv308-aud').value='pad'")
    with pg.expect_download(timeout=40000) as dl2: pg.evaluate("document.getElementById('cv308-dl').click()")
    dl2.value.save_as('/tmp/clip2.'+dl2.value.suggested_filename.split('.')[-1]);p2=dl2.value.path();ck('clip có nhạc nền tạo sẵn (có track âm thanh)',os.path.getsize(p2)>20000 and (b'Opus' in open(p2,'rb').read() or b'mp4a' in open(p2,'rb').read() or b'A_OPUS' in open(p2,'rb').read()))
    api=pg.evaluate("CVMotionPhotoP308.tests()");ck('tự kiểm tra của module',api['passed']==api['total'])
    ck('không lỗi JavaScript',not errs);b.close()
bad=[n for n,c in res if not c];print('P308 Chromium assertions: %d/%d'%(len(res)-len(bad),len(res)))
raise SystemExit(1 if bad else 0)

import threading,http.server,socketserver,functools,shutil,json
from playwright.sync_api import sync_playwright
ROOT=__file__.rsplit('/tests/',1)[0]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
h=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=h.serve_forever,daemon=True).start()
res=[]
def ck(n,c):res.append((n,bool(c)));print(('PASS ' if c else 'FAIL ')+n)
idx=json.load(open(ROOT+'/packs/web3d/index.json'))
ck('105 mẫu trong gói',len(idx)==105)
ck('không còn phông/thương hiệu cũ',not any(s in open(ROOT+'/packs/web3d/'+r['file'].split('/',1)[1],encoding='utf8').read() for r in idx for s in ('Playfair','Space Grotesk','Be Vietnam','TalentCraft','googleapis')))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-gpu'])
    pg=b.new_page(viewport={'width':1360,'height':860});errs=[];reqs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.on('request',lambda r:reqs.append(r.url))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1') or r.request.url.startswith('data:') or r.request.url.startswith('about:') else r.abort())
    pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit')
    pg.wait_for_function('!!(window.CV&&window.CVWeb3dPackP307&&document.getElementById("cv307-card"))',timeout=150000);pg.wait_for_timeout(800)
    ck('thẻ web 3D nằm trong Kho mẫu',pg.evaluate("document.getElementById('cv301-card').contains(document.getElementById('cv307-card'))"))
    ck('chưa tải gói khi chưa bấm',not any('packs/web3d' in u for u in reqs))
    pg.evaluate("document.getElementById('cv307-open').click()");pg.wait_for_function('document.getElementById("cv307-ctl")&&!document.getElementById("cv307-ctl").hidden',timeout=20000)
    ck('mở kho: có kiểu web và bảng màu',pg.evaluate("document.getElementById('cv307-dsg').options.length>=20&&document.getElementById('cv307-pal').options.length>=3"))
    pg.evaluate("document.getElementById('cv307-pv').click()");pg.wait_for_function('!document.getElementById("cv307-frame").hidden&&document.getElementById("cv307-frame").srcdoc.length>1000',timeout=30000)
    ck('xem trước đã nhúng phông, không còn liên kết ngoài',pg.evaluate("(()=>{const s=document.getElementById('cv307-frame').srcdoc;return /font-family:'Crimson Text'/.test(s)&&/data:font\\/woff/.test(s)&&!/orra-fonts\\.css/.test(s)})()"))
    fr=pg.frame_locator('#cv307-frame');pg.wait_for_timeout(1200)
    ck('khung xem trước hiển thị nội dung',fr.locator('body').evaluate("b=>b.innerText.trim().length>20"))
    with pg.expect_download(timeout=30000) as dl: pg.evaluate("document.getElementById('cv307-dl').click()")
    ck('tải được file .html độc lập',dl.value.suggested_filename.endswith('.html'))
    api=pg.evaluate("CVWeb3dPackP307.tests()");ck('tự kiểm tra của module',api['passed']==api['total'])
    ck('không lỗi JavaScript',not errs)
    b.close()
bad=[n for n,c in res if not c];print('P307 Chromium assertions: %d/%d'%(len(res)-len(bad),len(res)))
raise SystemExit(1 if bad else 0)

import threading,http.server,socketserver,functools,shutil,base64
from playwright.sync_api import sync_playwright
ROOT=__file__.rsplit('/tests/',1)[0]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
h=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=h.serve_forever,daemon=True).start()
res=[]
def ck(n,c):res.append((n,bool(c)));print(('PASS ' if c else 'FAIL ')+n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'),headless=True,args=['--no-sandbox','--disable-gpu'])
    pg=b.new_page(viewport={'width':1360,'height':860},accept_downloads=True);errs=[];reqs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('request',lambda r:reqs.append(r.url))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(('http://127.0.0.1','data:','about:','blob:')) else r.abort())
    pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit')
    pg.wait_for_function('!!(window.CV&&window.CVQuickToolsP320&&document.getElementById("cv320-card"))',timeout=150000);pg.wait_for_timeout(500)
    ck('tự kiểm tra của module',pg.evaluate("CVQuickToolsP320.tests().every(x=>x[1])"))
    ck('thẻ gập sẵn, nằm trong Kho mẫu',pg.evaluate("!document.getElementById('cv320-card').open&&document.getElementById('cv301-card').contains(document.getElementById('cv320-card'))"))
    pg.evaluate("document.getElementById('cv320-card').open=true")
    mk=lambda col:{'name':'m.png','mimeType':'image/png','buffer':base64.b64decode(pg.evaluate("c=>{const k=document.createElement('canvas');k.width=600;k.height=400;const x=k.getContext('2d');x.fillStyle=c[0];x.fillRect(0,0,300,400);x.fillStyle=c[1];x.fillRect(300,0,300,400);return k.toDataURL('image/png').split(',')[1]}",col))}
    pg.set_input_files('#cv320-pimg',mk(['#c85040','#2850a0']))
    pg.wait_for_function("document.querySelectorAll('#cv320-pal [data-hex]').length>=2",timeout=15000)
    hx=pg.evaluate("[...document.querySelectorAll('#cv320-pal [data-hex]')].map(x=>x.dataset.hex)")
    ck('trích bảng màu từ ảnh (2 màu chính)',len(hx)==2 and any(x.startswith('#C') for x in hx) and any(x.startswith('#2') for x in hx))
    pg.evaluate("const s=document.getElementById('cv320-fmt');s.value='image/jpeg';const m=document.getElementById('cv320-mw');m.value='800'")
    with pg.expect_download(timeout=30000) as dl: pg.set_input_files('#cv320-cimg',mk(['#102030','#d0e0f0']))
    d1=dl.value;bb=open(d1.path(),'rb').read();ck('đổi ảnh sang JPG cỡ 800',d1.suggested_filename.endswith('.jpg') and bb[:2]==b'\xff\xd8')
    pg.evaluate("const x=document.getElementById('cv320-txt');x.value='Xin chào thế giới\\ndòng hai';x.dispatchEvent(new Event('input'))")
    ck('đếm chữ hiển thị',pg.evaluate("/6 từ/.test(document.getElementById('cv320-cnt').textContent)"))
    ck('phối màu có 4 nhóm',pg.evaluate("document.querySelectorAll('#cv320-cout [data-hex]').length>=7"))
    pg.evaluate("const a=document.getElementById('cv320-fg');a.value='#777777';a.dispatchEvent(new Event('input'));const b=document.getElementById('cv320-bg');b.value='#888888';b.dispatchEvent(new Event('input'))")
    ck('kiểm tra tương phản báo chưa đạt',pg.evaluate("/chưa đạt/.test(document.getElementById('cv320-cr').textContent)"))
    pg.evaluate("const x=document.getElementById('cv320-tin');x.value='Đà Nẵng Đẹp';document.querySelector('[data-op=slug]').click()")
    ck('đổi chữ sang slug',pg.evaluate("document.getElementById('cv320-tin').value")=='da-nang-dep')
    pg.evaluate("document.getElementById('cv320-lg').click()")
    ck('tạo văn bản mẫu',pg.evaluate("document.getElementById('cv320-lout').value.split('\\n\\n').length")==3)
    ck('chưa gọi mạng ngoài',not any(u.startswith('http') and '127.0.0.1' not in u for u in reqs))
    ck('không có lỗi script',not errs)
    print('P320 Chromium assertions: %d/%d'%(sum(1 for _,c in res if c),len(res)))
    b.close()
raise SystemExit(0 if all(c for _,c in res) else 1)

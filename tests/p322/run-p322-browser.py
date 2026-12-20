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
    pg=b.new_page(viewport={'width':1360,'height':860},accept_downloads=True);errs=[];reqs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('request',lambda r:reqs.append(r.url))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(('http://127.0.0.1','data:','about:','blob:')) else r.abort())
    pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit')
    pg.wait_for_function('!!(window.CV&&window.CVJobLettersP322&&document.getElementById("cv322-card"))',timeout=150000);pg.wait_for_timeout(500)
    ck('tự kiểm tra của module',pg.evaluate("CVJobLettersP322.tests().every(x=>x[1])"))
    ck('thẻ gập sẵn, nằm trong Kho mẫu',pg.evaluate("!document.getElementById('cv322-card').open&&document.getElementById('cv301-card').contains(document.getElementById('cv322-card'))"))
    pg.evaluate("document.getElementById('cv322-card').open=true")
    pg.evaluate("[['name','Nguyễn An'],['pos','Chuyên viên nhân sự'],['co','ABC'],['skills','tuyển dụng, đào tạo']].forEach(([k,v])=>{document.getElementById('cv322-'+k).value=v})")
    pg.evaluate("document.getElementById('cv322-go').click()")
    ck('soạn thư xin việc',pg.evaluate("/ABC/.test(document.getElementById('cv322-out').value)&&/Chuyên viên/.test(document.getElementById('cv322-sub').value)"))
    for k in ['send','thanks','decline']:
        pg.evaluate("k=>{const s=document.getElementById('cv322-kind');s.value=k;s.dispatchEvent(new Event('change'))}",k)
        ck('loại '+k,pg.evaluate("document.getElementById('cv322-out').value.length>60"))
    with pg.expect_download(timeout=15000) as dl: pg.evaluate("document.getElementById('cv322-dl').click()")
    ck('tải .txt',dl.value.suggested_filename.endswith('.txt'))
    ck('chưa gọi mạng ngoài',not any(u.startswith('http') and '127.0.0.1' not in u for u in reqs))
    ck('không có lỗi script',not errs)
    print('P322 Chromium assertions: %d/%d'%(sum(1 for _,c in res if c),len(res)))
    b.close()
raise SystemExit(0 if all(c for _,c in res) else 1)

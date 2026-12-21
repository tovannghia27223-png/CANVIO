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
    pg.wait_for_function('!!(window.CV&&window.CVQuickNotesP326&&document.getElementById("cv326-card"))',timeout=150000);pg.wait_for_timeout(500)
    pg.evaluate("localStorage.removeItem('cv326-notes')")
    ck('tự kiểm tra của module',pg.evaluate("CVQuickNotesP326.tests().every(x=>x[1])"))
    ck('thẻ gập sẵn',pg.evaluate("!document.getElementById('cv326-card').open"))
    pg.evaluate("document.getElementById('cv326-card').open=true")
    for t in ['Gọi cho HR công ty ABC','Mua sách phỏng vấn']:
        pg.evaluate("t=>{document.getElementById('cv326-in').value=t;document.getElementById('cv326-add').click()}",t)
    ck('lưu 2 ghi chú',pg.evaluate("document.querySelectorAll('#cv326-list .cv326-row').length")==2)
    pg.evaluate("const q=document.getElementById('cv326-q');q.value='hr';q.dispatchEvent(new Event('input'))")
    ck('tìm kiếm lọc còn 1',pg.evaluate("document.querySelectorAll('#cv326-list .cv326-row').length")==1)
    pg.evaluate("const q=document.getElementById('cv326-q');q.value='';q.dispatchEvent(new Event('input'))")
    pg.evaluate("document.querySelectorAll('#cv326-list .cv326-row')[1].querySelector('button').click()")
    ck('ghim đưa lên đầu',pg.evaluate("document.querySelector('#cv326-list .cv326-txt').textContent.startsWith('★')"))
    with pg.expect_download(timeout=15000) as dl: pg.evaluate("document.getElementById('cv326-dl').click()")
    ck('tải .txt',dl.value.suggested_filename.endswith('.txt'))
    pg.evaluate("document.querySelectorAll('#cv326-list .cv326-row')[0].querySelectorAll('button')[1].click()")
    ck('xoá ghi chú',pg.evaluate("document.querySelectorAll('#cv326-list .cv326-row').length")==1)
    ck('chưa gọi mạng ngoài',not any(u.startswith('http') and '127.0.0.1' not in u for u in reqs))
    ck('không có lỗi script',not errs)
    print('P326 Chromium assertions: %d/%d'%(sum(1 for _,c in res if c),len(res)))
    b.close()
raise SystemExit(0 if all(c for _,c in res) else 1)

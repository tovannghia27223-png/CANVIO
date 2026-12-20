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
    pg=b.new_page(viewport={'width':1360,'height':860});errs=[];reqs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('request',lambda r:reqs.append(r.url))
    pg.route('**/*',lambda r:r.continue_() if r.request.url.startswith(('http://127.0.0.1','data:','about:','blob:')) else r.abort())
    pg.goto('http://127.0.0.1:%d/index.html'%h.server_address[1],wait_until='commit')
    pg.wait_for_function('!!(window.CV&&window.CVMoneyDateP325&&document.getElementById("cv325-card"))',timeout=150000);pg.wait_for_timeout(500)
    ck('tự kiểm tra của module',pg.evaluate("CVMoneyDateP325.tests().every(x=>x[1])"))
    ck('thẻ gập sẵn',pg.evaluate("!document.getElementById('cv325-card').open"))
    pg.evaluate("document.getElementById('cv325-card').open=true;document.getElementById('cv325-amt').value='15.500.000';document.getElementById('cv325-mg').click()")
    ck('đọc số tiền thành chữ',pg.evaluate("/Mười lăm triệu năm trăm nghìn đồng/.test(document.getElementById('cv325-mo').textContent)"))
    pg.evaluate("document.getElementById('cv325-d1').value='2026-12-20';document.getElementById('cv325-d2').value='2027-01-20';document.getElementById('cv325-mn').value='2';document.getElementById('cv325-dg').click()")
    ck('tính khoảng cách và cộng tháng',pg.evaluate("/31 ngày/.test(document.getElementById('cv325-do').textContent)&&/20\\/02\\/2027/.test(document.getElementById('cv325-do').textContent)"))
    ck('chưa gọi mạng ngoài',not any(u.startswith('http') and '127.0.0.1' not in u for u in reqs))
    ck('không có lỗi script',not errs)
    print('P325 Chromium assertions: %d/%d'%(sum(1 for _,c in res if c),len(res)))
    b.close()
raise SystemExit(0 if all(c for _,c in res) else 1)

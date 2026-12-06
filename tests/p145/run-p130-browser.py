#!/usr/bin/env python3
"""P130 Chrome: giao diện đồng bộ Supabase trong "Dự án của tôi" + đồng bộ thật giữa 2 hồ sơ trình duyệt qua máy chủ giả."""
import json, os, sys, subprocess, threading, http.server, socketserver, functools, shutil, time
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CHROME = os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
httpd = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT)); httpd.daemon_threads = True
threading.Thread(target=httpd.serve_forever, daemon=True).start()
url = 'http://127.0.0.1:%d/index.html' % httpd.server_address[1]
# máy chủ giả chạy bằng node, có CORS
srv = subprocess.Popen(['node', '-e', """
const m=require('%s/tests/p130/mock-supabase.cjs'),http=require('http');
m.start({}).then(S=>{const orig=S;console.log(JSON.stringify({url:S.url,anon:S.anon}));});
""" % ROOT.replace('\\', '/')], stdout=subprocess.PIPE, text=True)
info = json.loads(srv.stdout.readline())
# proxy CORS đơn giản: Chrome gọi 127.0.0.1 khác cổng -> cần CORS; bọc bằng máy chủ trung gian
import urllib.request
class P(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def _cors(self):
        self.send_header('Access-Control-Allow-Origin', '*'); self.send_header('Access-Control-Allow-Headers', '*'); self.send_header('Access-Control-Allow-Methods', '*')
    def do_OPTIONS(self): self.send_response(204); self._cors(); self.end_headers()
    def _go(self):
        n = int(self.headers.get('content-length') or 0); body = self.rfile.read(n) if n else None
        rq = urllib.request.Request(info['url'] + self.path, data=body, method=self.command, headers={k: v for k, v in self.headers.items() if k.lower() not in ('host', 'origin', 'content-length')})
        try: r = urllib.request.urlopen(rq); code = r.status; data = r.read()
        except urllib.error.HTTPError as e: code = e.code; data = e.read()
        self.send_response(code); self._cors(); self.send_header('Content-Type', 'application/json'); self.end_headers(); self.wfile.write(data)
    do_GET = do_POST = do_PATCH = do_DELETE = _go
px = socketserver.ThreadingTCPServer(('127.0.0.1', 0), P); px.daemon_threads = True; threading.Thread(target=px.serve_forever, daemon=True).start()
SB = 'http://127.0.0.1:%d' % px.server_address[1]
c = {}; errs = []
def load(pg):
    pg.goto(url, wait_until='commit', timeout=60000)
    pg.wait_for_function("!!(window.CV&&window.CANVIOPersistentProjects&&window.CVCloudP130&&window.CANVIOSecurity)", timeout=90000, polling=300)
    pg.evaluate("CV.go('projectVault')"); pg.wait_for_selector('#cv130-card', timeout=20000); pg.wait_for_function("(()=>{const pg=document.getElementById('page-projectVault');if(!pg)return false;if(getComputedStyle(pg).display==='none')CV.go('projectVault');const e=document.querySelector('#cv130-pass');return getComputedStyle(pg).display!=='none'&&!!e&&e.getBoundingClientRect().width>0})()", timeout=30000, polling=300)
def vis(pg):
    pg.wait_for_function("(()=>{const pg=document.getElementById('page-projectVault');if(pg&&getComputedStyle(pg).display==='none')CV.go('projectVault');const e=document.querySelector('#cv130-pass');return !!pg&&getComputedStyle(pg).display!=='none'&&!!e&&e.getBoundingClientRect().width>0})()", timeout=30000, polling=300)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, headless=True, args=['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'])
    ctxA = b.new_context(viewport={'width': 1200, 'height': 900}); A = ctxA.new_page(); A.on('pageerror', lambda e: errs.append(str(e)[:200]))
    load(A)
    c['cardVisible'] = A.is_visible('#cv130-card') and A.is_visible('#cv130-sync') and A.is_visible('#cv130-unlock')
    # cấu hình sai bị từ chối
    A.evaluate("v=>{const e=document.querySelector('#cv130-url');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", 'http://evil.com'); A.evaluate("v=>{const e=document.querySelector('#cv130-anon');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", info['anon']); A.evaluate("v=>{const e=document.querySelector('#cv130-email');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", 'a@x.vn'); A.evaluate("v=>{const e=document.querySelector('#cv130-pw');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", 'matkhau123'); A.evaluate("document.querySelector('#cv130-up').click()")
    c['rejectsBadUrl'] = 'Supabase' in A.inner_text('#cv130-st')
    A.evaluate("v=>{const e=document.querySelector('#cv130-url');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", SB); A.evaluate("document.querySelector('#cv130-up').click()"); A.wait_for_function("document.querySelector('#cv130-st').textContent.indexOf('Đã đăng nhập')>=0", timeout=15000)
    c['signedIn'] = 'a@x.vn' in A.inner_text('#cv130-st')
    c['sessionTokensUseTabStorage'] = A.evaluate("""()=>{const s=JSON.parse(sessionStorage.getItem('canvio.p130.session')||'null');return !!(s&&s.access_token&&s.refresh_token)&&localStorage.getItem('canvio.p130.session')===null}""")
    c['p131MigratesLegacyP130Session'] = A.evaluate("""()=>{const raw=sessionStorage.getItem('canvio.p130.session');if(!raw)return false;localStorage.setItem('canvio.p130.session',raw);sessionStorage.removeItem('canvio.p130.session');const scan=CANVIOSecurity.scanStorage();const found=scan.found.some(x=>x.key==='canvio.p130.session'&&x.migratable);const moved=CANVIOSecurity.migrateToSession(scan);return found&&moved.moved.indexOf('canvio.p130.session')>=0&&localStorage.getItem('canvio.p130.session')===null&&!!sessionStorage.getItem('canvio.p130.session')&&CVCloudP130.client.session().access_token===JSON.parse(raw).access_token}""")
    A.reload(wait_until='commit', timeout=60000); A.wait_for_function("!!(window.CV&&window.CVCloudP130&&window.CANVIOSecurity)", timeout=90000, polling=300); A.wait_for_function("(()=>{const pg=document.getElementById('page-projectVault');if(!pg)return false;if(getComputedStyle(pg).display==='none')CV.go('projectVault');return getComputedStyle(pg).display!=='none'&&!!document.querySelector('#cv130-pass')&&document.querySelector('#cv130-pass').getBoundingClientRect().width>0})()", timeout=30000, polling=300)
    c['sessionSurvivesSameTabReload'] = A.evaluate("!!(CVCloudP130.client&&CVCloudP130.client.session()&&CVCloudP130.client.session().access_token)")
    A.evaluate("v=>{const e=document.querySelector('#cv130-pass');e.value=v;document.querySelector('#cv130-unlock').click()}", 'cum-mat-khau-dai'); A.wait_for_function("document.querySelector('#cv130-st').textContent.indexOf('khóa mã hóa mới')>=0||document.querySelector('#cv130-st').textContent.indexOf('mở khóa')>=0", timeout=30000)
    c['unlockedNewKey'] = 'khóa dự phòng' in A.inner_text('#cv130-st')
    # tạo một bản ghi Vault thật rồi đồng bộ
    A.evaluate("""()=>new Promise((ok,no)=>{const q=indexedDB.open('CANVIO_PROJECT_VAULT_18_7');q.onsuccess=()=>{const d=q.result;const tx=d.transaction('documents','readwrite');tx.objectStore('documents').put({key:'demo:poster',projectId:'demo',projectName:'Poster thử',editor:'poster',savedAt:new Date().toISOString(),state:{layers:['Bí mật Một']},versions:[]});tx.oncomplete=ok;tx.onerror=()=>no(tx.error)}})""")
    A.evaluate("document.querySelector('#cv130-sync').click()"); A.wait_for_function("document.querySelector('#cv130-st').textContent.indexOf('Xong:')>=0", timeout=30000)
    c['pushedFromUi'] = 'gửi lên 1' in A.inner_text('#cv130-st') or 'gửi lên' in A.inner_text('#cv130-st')
    A.evaluate("()=>{LS.set('brand',{name:'Thương hiệu Bí Mật'});LS.set('notes',[{id:'n1',text:'ghi chú kín'}]);localStorage.setItem('canvio18:google-font-key','KHOA-API-123')}")
    A.evaluate("document.querySelector('#cv130-sync').click()"); A.wait_for_function("document.querySelector('#cv130-st').textContent.indexOf('Xong:')>=0", timeout=30000)
    c['extraDataPushed'] = 'gửi lên' in A.inner_text('#cv130-st')
    # trình duyệt thứ hai (hồ sơ riêng) kéo về
    ctxB = b.new_context(viewport={'width': 1200, 'height': 900}); B = ctxB.new_page(); B.on('pageerror', lambda e: errs.append(str(e)[:200]))
    load(B)
    B.evaluate("v=>{const e=document.querySelector('#cv130-url');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", SB); B.evaluate("v=>{const e=document.querySelector('#cv130-anon');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", info['anon']); B.evaluate("v=>{const e=document.querySelector('#cv130-email');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", 'a@x.vn'); B.evaluate("v=>{const e=document.querySelector('#cv130-pw');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}", 'matkhau123'); B.evaluate("document.querySelector('#cv130-in').click()")
    B.wait_for_function("document.querySelector('#cv130-st').textContent.indexOf('Đã đăng nhập')>=0", timeout=15000)
    B.evaluate("v=>{const e=document.querySelector('#cv130-pass');e.value=v;document.querySelector('#cv130-unlock').click()}", 'sai-cum-mat-khau'); B.wait_for_function("document.querySelector('#cv130-st').textContent.indexOf('Giải mã thất bại')>=0", timeout=30000)
    c['wrongPassphraseRejected'] = True
    B.evaluate("v=>{const e=document.querySelector('#cv130-pass');e.value=v;document.querySelector('#cv130-unlock').click()}", 'cum-mat-khau-dai'); B.wait_for_function("document.querySelector('#cv130-st').textContent.indexOf('đã mở khóa')>=0", timeout=30000)
    B.evaluate("document.querySelector('#cv130-sync').click()"); B.wait_for_function("document.querySelector('#cv130-st').textContent.indexOf('Xong:')>=0", timeout=30000)
    got = B.evaluate("""()=>new Promise((ok,no)=>{const q=indexedDB.open('CANVIO_PROJECT_VAULT_18_7');q.onsuccess=()=>{const r=q.result.transaction('documents').objectStore('documents').get('demo:poster');r.onsuccess=()=>ok(r.result)}})""")
    c['deviceBReceived'] = bool(got) and got['state']['layers'][0] == 'Bí mật Một' and got['projectName'] == 'Poster thử'
    ex = B.evaluate("()=>({brand:LS.get('brand',null),notes:LS.get('notes',[]),key:localStorage.getItem('canvio18:google-font-key')})")
    c['deviceBGotBrandAndNotes'] = ex['brand'] and ex['brand']['name'] == 'Thương hiệu Bí Mật' and len(ex['notes']) == 1
    c['apiKeyNotSyncedByDefault'] = ex['key'] is None
    # token không nằm trong localStorage dưới dạng cụm mật khẩu / khóa
    ls = B.evaluate("JSON.stringify(Object.assign({},localStorage))")
    c['noPassphraseStored'] = 'cum-mat-khau-dai' not in ls and 'matkhau123' not in ls
    # tải khóa dự phòng
    with B.expect_download() as d: B.evaluate("document.querySelector('#cv130-key').click()")
    kf = json.load(open(d.value.path()))
    c['keyBackupDownloaded'] = kf.get('format') == 'CANVIO_P130_KEY'
    B.evaluate("document.querySelector('#cv130-out').click()"); B.wait_for_function("document.querySelector('#cv130-st').textContent.indexOf('Chưa đăng nhập')>=0", timeout=10000)
    c['signOutWorks'] = True
    c['signOutClearsTabSession'] = B.evaluate("sessionStorage.getItem('canvio.p130.session')===null && localStorage.getItem('canvio.p130.session')===null")
    b.close()
srv.terminate()
res = {'checks': c, 'pageErrors': errs, 'failed': [k for k, v in c.items() if not v]}
print(json.dumps(res, ensure_ascii=False, indent=1)); sys.exit(1 if res['failed'] or errs else 0)

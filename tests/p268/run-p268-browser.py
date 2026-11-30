#!/usr/bin/env python3
"""P268 hosted Chromium: local directory scan, worker search/hash, explicit insert and ZIP STORE fallback."""
import json, os, sys, threading, http.server, socketserver, functools, shutil, zlib, struct
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
CHROME=os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Quiet,directory=ROOT))
server.daemon_threads=True
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:%d'%server.server_address[1]
checks={};errors=[];requests=[]
def check(name,value):
    checks[name]=bool(value)
def make_zip(entries):
    local=[];central=[];offset=0
    for name,data in entries:
        name_b=name.encode('utf-8');data_b=data if isinstance(data,bytes) else data.encode('utf-8')
        crc=zlib.crc32(data_b)&0xffffffff
        lh=struct.pack('<IHHHHHIIIHH',0x04034b50,20,0,0,0,0,crc,len(data_b),len(data_b),len(name_b),0)+name_b+data_b
        cd=struct.pack('<IHHHHHHIIIHHHHHII',0x02014b50,20,20,0,0,0,0,crc,len(data_b),len(data_b),len(name_b),0,0,0,0,0,offset)+name_b
        local.append(lh);central.append(cd);offset+=len(lh)
    local_bytes=b''.join(local);central_bytes=b''.join(central)
    eocd=struct.pack('<IHHHHIIH',0x06054b50,0,0,len(entries),len(entries),len(central_bytes),len(local_bytes),0)
    return local_bytes+central_bytes+eocd
mock_fs = r"""
(() => {
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><path d="M2 2h20v20H2z"/></svg>';
 const license=JSON.stringify({spdx:'CC0-1.0',source:'CANVIO hosted fixture',author:'CANVIO'});
 const data=new Map();
 class FileHandle {
  constructor(name,file){this.kind='file';this.name=name;this.file=file;}
  async getFile(){return this.file;}
 }
 class DirectoryHandle {
  constructor(name,entries){this.kind='directory';this.name=name;this.nodes=entries;}
  async *entries(){for(const [name,node] of this.nodes)yield [name,node];}
  async getFileHandle(name,opts){
   if(!this.nodes.has(name)&&opts&&opts.create)this.nodes.set(name,new FileHandle(name,new File([''],'application/json',{type:'application/json'})));
   const node=this.nodes.get(name);
   if(!node||node.kind!=='file')throw new Error('file handle unavailable');
   const owner=this;
   return {name,async createWritable(){let text='';return{async write(v){text=typeof v==='string'?v:await v.text();},async close(){owner.nodes.set(name,new FileHandle(name,new File([text],name,{type:'application/json'})));data.set(name,text);}};}};
  }
 }
 const entries=new Map();
 entries.set('briefcase.svg',new FileHandle('briefcase.svg',new File([svg],'briefcase.svg',{type:'image/svg+xml'})));
 entries.set('briefcase.svg.license.json',new FileHandle('briefcase.svg.license.json',new File([license],'briefcase.svg.license.json',{type:'application/json'})));
 for(let i=1;i<2000;i++){
  const name='photo-'+String(i).padStart(4,'0')+'.png';
  entries.set(name,new FileHandle(name,new File([new Uint8Array([137,80,78,71,i&255])],name,{type:'image/png'})));
 }
 const root=new DirectoryHandle('CANVIO_Test_Library',entries);
 window.__p268MockFolder=root;
 window.__p268MockIndex=data;
 window.showDirectoryPicker=async()=>root;
})();
"""
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    context=browser.new_context(viewport={'width':1280,'height':900},accept_downloads=True)
    page=context.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)[:240]))
    page.on('request',lambda req:requests.append(req.url))
    page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(base) else route.abort())
    page.add_init_script(mock_fs)
    page.goto(base+'/index.html',wait_until='commit',timeout=60000)
    page.wait_for_function('!!(window.CV&&CV.go&&window.CVLocalLibraryP268)',timeout=90000,polling=300)
    page.evaluate("CV.go('assets')")
    page.wait_for_selector('#cv264-card',state='visible',timeout=30000)
    page.click('#cv264-card [data-tab=manage]')
    page.wait_for_selector('#cv268-card',state='visible',timeout=30000)
    check('P268 mounts inside the single Asset Library and opts out of global card tilt',
          page.locator('#cv268-card').evaluate("el=>el.isConnected&&!!el.closest('#cv264-card')&&!el.classList.contains('card')&&!el.hasAttribute('data-tilt')&&getComputedStyle(el).transform==='none'"))
    check('P268 public API unit contracts pass',page.evaluate("Object.values(CVLocalLibraryP268.tests()).every(Boolean)"))
    check('no separate P268 database or upload client',page.evaluate("CVLocalLibraryP268.tests().noSecondDatabase && !/fetch\\s*\\(|XMLHttpRequest/.test(CVLocalLibraryP268.scanDirectory.toString())"))
    page.locator('#cv268-folder').click()
    page.wait_for_function("document.querySelector('#cv268-status').textContent.includes('Đã quét 2000 mục')",timeout=90000,polling=300)
    check('directory scan indexes 2,000 assets locally',page.evaluate("CVLocalLibraryP268.status().count===2000"))
    check('directory scan does not copy files before user insert',page.evaluate("CV.assets.list().filter(x=>String(x.name||'').includes('briefcase.svg')).length===0"))
    check('license sidecar is parsed without adding it as an asset',page.evaluate("CVLocalLibraryP268.items().find(x=>x.name==='briefcase.svg').license==='cc0'"))
    check('virtualized list renders only first page',page.locator('#cv268-list .cv268-row').count()<=40)
    page.fill('#cv268-search','briefcase')
    page.wait_for_function("document.querySelectorAll('#cv268-list .cv268-row').length===1",timeout=15000,polling=100)
    check('search finds the selected local asset',page.locator('#cv268-list .cv268-row').count()==1)
    page.locator('#cv268-list .cv268-actions button',has_text='Tính SHA').click()
    page.wait_for_function("document.querySelector('#cv268-list .cv268-actions button').textContent.includes('…')",timeout=20000,polling=100)
    sha=page.evaluate("CVLocalLibraryP268.items().find(x=>x.name==='briefcase.svg').sha256")
    check('worker computes on-demand SHA-256',len(sha)==64 and all(c in '0123456789abcdef' for c in sha))
    page.locator('#cv268-list .cv268-actions button',has_text='Chèn').click()
    page.wait_for_function("CV.assets.list().some(x=>x.name==='briefcase.svg')",timeout=20000,polling=200)
    meta=page.evaluate("""()=>{const a=CV.assets.list().find(x=>x.name==='briefcase.svg');const m=JSON.parse(localStorage.getItem('canvio145:meta')||'{}');return !!a&&m[a.id]&&m[a.id].license==='cc0' }""")
    check('explicit insert writes through existing CV.assets and P145 license metadata',meta)
    page.locator('#cv268-index').click()
    page.wait_for_function("window.__p268MockIndex.has('.canvio-library-index.json')",timeout=10000,polling=100)
    check('index is saved into user-selected folder only',page.evaluate("JSON.parse(window.__p268MockIndex.get('.canvio-library-index.json')).items.length===2000"))
    # Exercise the strict stored-only ZIP fallback with one asset and its sidecar.
    page.fill('#cv268-search','')
    page.wait_for_timeout(100)
    archive=make_zip([
      ('Marketing/brand.svg','<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script><circle cx="8" cy="8" r="5"/></svg>'),
      ('Marketing/brand.svg.license.json',json.dumps({'spdx':'CC0-1.0','source':'ZIP fixture','author':'CANVIO'}))
    ])
    page.locator('#cv268-zip-file').set_input_files({'name':'local-pack.zip','mimeType':'application/zip','buffer':archive})
    page.wait_for_function("CVLocalLibraryP268.status().zipMode && CVLocalLibraryP268.items().length===1",timeout=20000,polling=200)
    check('stored ZIP fallback preserves nested path and license',page.evaluate("CVLocalLibraryP268.items()[0].path==='Marketing/brand.svg'&&CVLocalLibraryP268.items()[0].license==='cc0'"))
    page.locator('#cv268-list .cv268-actions button',has_text='Chèn').click()
    page.wait_for_function("CV.assets.list().some(x=>x.name==='brand.svg')",timeout=20000,polling=200)
    check('ZIP asset is copied only after explicit insert',page.evaluate("CV.assets.list().some(x=>x.name==='brand.svg')"))
    safe_svg=page.evaluate("""()=>{const a=CV.assets.list().find(x=>x.name==='brand.svg');try{return a&&atob(a.data.split(',')[1]).indexOf('<script')<0;}catch(e){return false;}}""")
    check('ZIP SVG is sanitized through P131 before entering Asset Library',safe_svg)
    page.set_viewport_size({'width':390,'height':844})
    page.wait_for_timeout(350)
    overflow=page.evaluate("document.documentElement.scrollWidth>document.documentElement.clientWidth")
    check('mobile layout has no horizontal overflow',not overflow)
    worker_requests=[u for u in requests if 'canvio-p268-index-worker.js' in u]
    check('local search/hash worker is loaded from the same origin',len(worker_requests)>=1 and all(u.startswith(base) for u in worker_requests))
    p268_source=open(os.path.join(ROOT,'canvio-p268-local-library.js'),encoding='utf-8').read()
    worker_source=open(os.path.join(ROOT,'assets/canvio-p268-index-worker.js'),encoding='utf-8').read()
    check('P268 module and worker contain no network upload client', 'XMLHttpRequest' not in p268_source+worker_source and 'navigator.sendBeacon' not in p268_source+worker_source)
    check('no uncaught page errors',len(errors)==0)
    browser.close()
server.shutdown()
report={'suite':'CANVIO_P268_LOCAL_FOLDER_LIBRARY','checks':checks,'pageErrors':errors,'externalRequests':[u for u in requests if not u.startswith(base)],'failed':[k for k,v in checks.items() if not v]}
print(json.dumps(report,ensure_ascii=False,indent=2))
sys.exit(1 if report['failed'] or errors or report['externalRequests'] else 0)

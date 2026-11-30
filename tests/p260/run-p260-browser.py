#!/usr/bin/env python3
"""P260 browser acceptance: chart rendering, local asset save, PPTX shape conversion and mobile layout."""
import os,threading,http.server,socketserver,functools,shutil
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'../..'))
CHROME=os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Quiet,directory=ROOT));server.daemon_threads=True
threading.Thread(target=server.serve_forever,daemon=True).start()
origin='http://127.0.0.1:%d'%server.server_address[1]
checks={};errors=[];requests=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=CHROME,headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1280,'height':900},accept_downloads=True)
 page.on('pageerror',lambda e:errors.append(str(e)[:240]))
 page.on('request',lambda r:requests.append(r.url))
 page.goto(origin+'/index.html',wait_until='commit',timeout=60000)
 page.wait_for_function("!!(window.CV&&CV.go&&window.CVChartLibraryP260&&window.CVNativePptxP249)",timeout=90000,polling=500)
 page.evaluate("CV.go('assets')");page.wait_for_timeout(700)
 page.wait_for_selector('#cv264-card',state='visible',timeout=30000)
 page.click('#cv264-card [data-tab=chart]')
 page.wait_for_selector('#cv260-card',state='visible',timeout=30000)
 card=page.locator('#cv260-card')
 checks['P260 mounts in existing Asset Library']=card.is_visible()
 checks['dedicated shell bypasses global card tilt']=page.evaluate("!document.querySelector('#cv260-card').classList.contains('card')")
 network_before_chart_actions=len(requests)
 page.locator('#cv260-preset').select_option('department-headcount')
 page.locator('#cv260-render').click()
 page.wait_for_selector('#cv260-preview svg')
 checks['HR department headcount renders']=page.locator('#cv260-preview svg').count()==1
 checks['SVG uses named editable groups and alt description']=page.locator('#cv260-preview [data-cv-shape="true"]').count()>15 and page.locator('#cv260-preview svg > desc').text_content()!=''
 types=page.evaluate("""()=>{
  const out={};for(const t of CVChartLibraryP260.types()){
   const p=CVChartLibraryP260.getPreset(t.id==='org-chart'?'org-chart':'department-headcount');
   const svg=CVChartLibraryP260.render(p.data,{type:t.id,title:t.name,patterns:true});
   out[t.id]=svg.startsWith('<svg')&&svg.includes('data-cv-shape="true"')&&!/<script|href=|NaN|Infinity/.test(svg);
  }return out;
 }""")
 checks['all 17 chart types render safe SVG']=len(types)==17 and all(types.values())
 checks['eight HR/analytics datasets are available']=page.evaluate("CVChartLibraryP260.presets().length===8")
 page.locator('#cv260-csv').fill('Phòng ban,Hiện tại,Định biên\n"Kinh doanh, Miền Bắc",42,45\nNhân sự,8,9\nTài chính,12,12')
 page.locator('#cv260-preset').select_option('')
 page.locator('#cv260-type').select_option('bar-grouped')
 page.locator('#cv260-title').fill('Nhân sự theo phòng ban')
 page.locator('#cv260-desc').fill('Hiện trạng và định biên')
 page.locator('#cv260-render').click()
 checks['quoted Vietnamese CSV renders without label corruption']=page.locator('#cv260-preview svg > title').text_content()=='Nhân sự theo phòng ban' and 'Kinh doanh, Miền Bắc' in page.locator('#cv260-preview svg').inner_html()
 before=page.evaluate('CV.assets.list().length')
 page.locator('#cv260-save').click()
 page.wait_for_function('CV.assets.list().length===%d'%(before+1),timeout=20000,polling=250)
 checks['chart SVG saves into canonical CV.assets']=page.evaluate("""()=>{
  const a=CV.assets.list().slice(-1)[0],m=JSON.parse(localStorage.getItem('canvio145:meta')||'{}')[a.id];
  return !!a&&/\.svg$/.test(a.name)&&m&&m.packId==='canvio-p260-charts'&&m.license==='cc0';
 }""")
 export=page.evaluate("""async()=>{
  const data=CVChartLibraryP260.getPreset('department-headcount').data;
  const x=await CVChartLibraryP260.exportPptx(data,{title:'HR Headcount'});
  return {size:x.blob.size,slides:x.slides,mime:x.mime,signature:Array.from(new Uint8Array(await x.blob.slice(0,4).arrayBuffer()))};
 }""")
 checks['P249 exports the chart as editable PPTX shapes']=export['size']>1500 and export['slides']==1 and export['signature']==[80,75,3,4]
 checks['export model contains independently editable shapes']=page.evaluate("CVChartLibraryP260.toPptxElements(CVChartLibraryP260.getPreset('department-headcount').data).length>20")
 page.set_viewport_size({'width':390,'height':844})
 checks['P260 controls and preview stay inside 390px viewport']=page.evaluate("""()=>{
  const c=document.querySelector('#cv260-card'),r=c.getBoundingClientRect();
  return r.width<=innerWidth+1&&c.scrollWidth<=r.width+1;
 }""")
 checks['chart operations make no network requests']=len(requests)==network_before_chart_actions
 checks['no uncaught page errors']=len(errors)==0
 browser.close()
server.shutdown()
failed=[k for k,v in checks.items() if not v]
print({'suite':'P260 Chromium','checks':checks,'chartTypes':types,'pptx':export,'pageErrors':errors,'failed':failed})
if failed:raise SystemExit(1)

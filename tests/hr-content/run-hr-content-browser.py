#!/usr/bin/env python3
"""Hosted Chromium acceptance for HR Content Pack native PPTX, document import, templates and HR guard."""
import base64, functools, http.server, io, os, shutil, socketserver, threading, zipfile, xml.etree.ElementTree as ET
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
server = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
server.daemon_threads = True
threading.Thread(target=server.serve_forever, daemon=True).start()
checks, errors, external = [], [], []
tracking = {'enabled': False}
def ck(name, ok):
    checks.append(bool(ok)); print(('PASS ' if ok else 'FAIL ') + name, flush=True)
def make_docx():
    out = io.BytesIO()
    xml = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
           '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'
           '<w:p><w:pPr><w:pStyle w:val="Heading1"/></w:pPr><w:r><w:t>Mô tả công việc</w:t></w:r></w:p>'
           '<w:p><w:r><w:t>Vị trí: Chuyên viên nhân sự</w:t></w:r></w:p>'
           '<w:p><w:r><w:t>Trách nhiệm: tuyển dụng và đào tạo</w:t></w:r></w:p>'
           '<w:p><w:r><w:t>Yêu cầu: kỹ năng giao tiếp</w:t></w:r></w:p>'
           '<w:p><w:r><w:t>Quyền lợi: bảo hiểm</w:t></w:r></w:p>'
           '<w:p><w:r><w:t>Ứng tuyển: gửi hồ sơ cho HR</w:t></w:r></w:p>'
           '</w:body></w:document>')
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('[Content_Types].xml', '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>')
        z.writestr('word/document.xml', xml)
    return out.getvalue()
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium'),
        headless=True, args=['--no-sandbox', '--disable-gpu', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'])
    page = browser.new_page(viewport={'width': 1440, 'height': 900}, accept_downloads=True)
    page.on('pageerror', lambda e: errors.append(str(e)))
    def track_request(req):
        if not tracking['enabled'] or req.url.startswith('http://127.0.0.1:'): return
        if 'fonts.googleapis.com' in req.url or 'fonts.gstatic.com' in req.url: return
        external.append(req.url)
    page.on('request', track_request)
    page.on('dialog', lambda x: x.accept())
    page.goto('http://127.0.0.1:%d/index.html' % server.server_address[1], wait_until='domcontentloaded', timeout=120000)
    page.wait_for_function('!!(window.CVNativePptxP249&&window.CVDocToDeckP250&&window.CVHrTemplatesP251&&window.CVHrGuardP255&&window.CVBriefPackP239)', timeout=90000)
    page.evaluate("CV.go('projectVault')")
    page.wait_for_selector('#cvstudio-pro-p239', timeout=60000)
    page.wait_for_selector('#cv249pptx-export', timeout=30000)
    page.wait_for_selector('#cv250doc-card', timeout=30000)
    page.wait_for_selector('#cv251-hr-card', timeout=30000)
    page.wait_for_selector('#cv255-hr-card', timeout=30000)
    page.wait_for_selector('#cv254-hr-card', timeout=30000)
    tracking['enabled'] = True
    ck('all four HR production panels mount once', page.evaluate("""()=>['cv249pptx-card','cv250doc-card','cv251-hr-card','cv254-hr-card','cv255-hr-card'].every(id=>document.querySelectorAll('#'+id).length===1)"""))
    ck('native PPTX XML contract', page.evaluate("Object.values(CVNativePptxP249.tests()).every(Boolean)"))
    ck('six HR templates and three palettes', page.evaluate("Object.values(CVHrTemplatesP251.tests()).every(Boolean)"))
    ck('HR privacy rules pass synthetic fixture', page.evaluate("Object.values(CVHrGuardP255.tests()).every(Boolean)"))
    # DOCX is read in-browser from the user's selected file, not uploaded.
    page.locator('#cv250doc-file').set_input_files({'name': 'mo-ta-cong-viec.docx', 'mimeType': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'buffer': make_docx()})
    page.locator('#cv250doc-analyze').click()
    page.wait_for_function("document.querySelector('#cv250doc-status').textContent.includes('Đã tạo dàn ý')", timeout=30000)
    extracted = page.locator('#cv250doc-source').input_value()
    ck('DOCX compressed XML is extracted locally with Vietnamese text', 'Mô tả công việc' in extracted and 'tuyển dụng và đào tạo' in extracted)
    outline = page.evaluate("JSON.parse(document.querySelector('#cv250doc-outline').value)")
    ck('rules-first HR JD outline is reviewable before approval', outline['kind'] == 'job-description' and len(outline['slides']) >= 5 and page.locator('#cv250doc-apply').is_enabled())
    page.locator('#cv250doc-apply').click()
    page.wait_for_function("document.querySelector('#cv250doc-status').textContent.includes('Đã áp dụng')")
    ck('approved outline writes into the existing Brief Pack owner', page.evaluate("CVBriefPackP239.read().documents.slides.slides.length>=5"))
    # Create one of the six editable HR decks; then add local image/table fixtures to prove Open XML support.
    made = page.evaluate("""()=>CVHrTemplatesP251.apply('recruitment',{company:'Công ty thử nghiệm',role:'Chuyên viên nhân sự',period:'Q4/2026'},'blue')""")
    ck('selected HR template creates six slides', made['ok'] and made['slides'] == 6 and page.evaluate("CVBriefPackP239.read().documents.slides.slides.length===6"))
    page.evaluate("""()=>{const p=CVBriefPackP239.read(),s=p.documents.slides.slides;
      const c=document.createElement('canvas');c.width=48;c.height=48;const x=c.getContext('2d');x.fillStyle='#16866A';x.fillRect(0,0,48,48);
      s[0].notes='Ghi chú diễn giả: chào mừng ứng viên và giới thiệu doanh nghiệp.';
      s[0].images=[{dataUrl:c.toDataURL('image/png'),alt:'Biểu trưng công ty',x:700,y:210,w:160,h:160}];
      s[1].notes='Ghi chú tiếng Việt cho slide hai.';
      s[1].table={headers:['Hạng mục','Thông tin'],rows:[['Vị trí','Chuyên viên HR'],['Địa điểm','[Điền]']]};
      CVCreativeCore.capture('project');
    }""")
    with page.expect_download(timeout=90000) as dl:
        page.locator('#cv249pptx-export').click()
    pptx_bytes = open(dl.value.path(), 'rb').read()
    ck('export produces a real ZIP-based PPTX file', pptx_bytes[:2] == b'PK' and len(pptx_bytes) > 8000)
    package_ok = False
    try:
        with zipfile.ZipFile(io.BytesIO(pptx_bytes)) as z:
            names = set(z.namelist())
            slide_names = sorted([n for n in names if n.startswith('ppt/slides/slide') and n.endswith('.xml') and '/_rels/' not in n])
            note_names = [n for n in names if n.startswith('ppt/notesSlides/notesSlide') and n.endswith('.xml') and '/_rels/' not in n]
            xml_files = [n for n in names if n.endswith('.xml') or n.endswith('.rels')]
            for n in xml_files: ET.fromstring(z.read(n))
            ns = {'a':'http://schemas.openxmlformats.org/drawingml/2006/main','p':'http://schemas.openxmlformats.org/presentationml/2006/main'}
            slide1 = ET.fromstring(z.read('ppt/slides/slide1.xml'))
            slide2 = ET.fromstring(z.read('ppt/slides/slide2.xml'))
            text1 = ''.join((n.text or '') for n in slide1.findall('.//a:t', ns))
            notes1 = ET.fromstring(z.read('ppt/notesSlides/notesSlide1.xml'))
            note_text = ''.join((n.text or '') for n in notes1.findall('.//a:t', ns))
            relationships = [n for n in names if n.endswith('.rels')]
            targets = []
            for n in relationships:
                root = ET.fromstring(z.read(n))
                targets.extend((r.attrib.get('Target',''), r.attrib.get('TargetMode','')) for r in root)
            has_image = any(n.startswith('ppt/media/image') and n.endswith('.png') for n in names)
            has_table = bool(slide2.findall('.//a:tbl', ns))
            editable = bool(slide1.findall('.//p:sp/p:txBody', ns)) and 'Cơ hội nghề nghiệp' in text1
            no_external = all(mode != 'External' and not target.startswith('http') for target, mode in targets)
            package_ok = len(slide_names) == 6 and len(note_names) == 6 and has_image and has_table and editable and 'Ghi chú diễn giả' in note_text and no_external
            ck('PPTX has six editable slides and real speaker-note parts', len(slide_names) == 6 and len(note_names) == 6 and editable and 'Ghi chú diễn giả' in note_text)
            ck('PPTX stores an editable DrawingML table and embedded PNG', has_table and has_image)
            ck('all XML parts parse and no external media links exist', len(xml_files) >= 25 and no_external)
    except Exception as e:
        print('PPTX package validation error:', repr(e), flush=True)
        ck('PPTX Open XML package validation', False)
    ck('PPTX package passes relationship/part integrity checks', package_ok)
    # HR content guard: sensitive data is flagged; only personal data is redacted.
    pii = 'CCCD: 079203001234; Điện thoại: 0901234567; Email: lan@example.com; Mức lương: 25–30 triệu/tháng. Ưu tiên tuyển nam, ngoại hình ưa nhìn.'
    page.locator('#cv255-hr-input').fill(pii)
    page.locator('#cv255-hr-scan').click()
    status = page.locator('#cv255-hr-status').inner_text()
    guard_report = page.evaluate('text => CVHrGuardP255.collect(text)', pii)
    status_count_matches = (str(len(guard_report['suggestions'])) + ' gợi ý') in status
    ck('HR guard reports all sensitive fields and review suggestions', len(guard_report['findings']) == 4 and len(guard_report['suggestions']) >= 2 and '4 mục nhạy cảm' in status and status_count_matches)
    page.locator('#cv255-hr-mask').click()
    redacted = page.locator('#cv255-hr-output').input_value()
    ck('redaction hides personal data without auto-editing bias wording', '079203001234' not in redacted and '0901234567' not in redacted and 'lan@example.com' not in redacted and 'Ưu tiên tuyển nam' in redacted)
    # P254 batch: 50 personnel rows become 50 individualized editable PPTX decks.
    csv = 'name,department,start_date,company\n' + '\n'.join('Nhân viên %02d,Nhân sự,01/12/2026,CANVIO' % i for i in range(1,51))
    page.locator('#cv254-hr-csv').fill(csv)
    page.locator('#cv254-hr-preview').click()
    page.wait_for_function("document.querySelector('#cv254-hr-status').textContent.includes('50 dòng')")
    ck('P254 preview handles 50 Vietnamese personnel rows', '50 dòng hợp lệ' in page.locator('#cv254-hr-status').inner_text())
    with page.expect_download(timeout=120000) as batch_dl:
        page.locator('#cv254-hr-run').click()
    batch_bytes = open(batch_dl.value.path(), 'rb').read()
    count = 0
    first_name_ok = False
    try:
        with zipfile.ZipFile(io.BytesIO(batch_bytes)) as outer:
            decks = [n for n in outer.namelist() if n.endswith('.pptx')]
            count = len(decks)
            with zipfile.ZipFile(io.BytesIO(outer.read(decks[0]))) as one:
                sl = ET.fromstring(one.read('ppt/slides/slide1.xml'))
                tx = ''.join((n.text or '') for n in sl.findall('.//{http://schemas.openxmlformats.org/drawingml/2006/main}t'))
                first_name_ok = 'Nhân viên 01' in tx and 'Nhân sự' in tx
    except Exception as e:
        print('P254 batch ZIP validation error:', repr(e), flush=True)
    ck('P254 returns 50 independent PPTX files in one ZIP', count == 50)
    ck('P254 personalizes Vietnamese name and department in first deck', first_name_ok)
    # P253 rules-first scenes persist into the existing Video Studio storyboard only.
    page.evaluate("CV.go('videoStudio')")
    page.wait_for_selector('#cv253-topic-card', timeout=30000)
    page.locator('#cv253-topic').fill('3 điều cần biết trong ngày đầu đi làm')
    page.locator('#cv253-generate').click()
    page.wait_for_function("JSON.parse(document.querySelector('#cv253-script').value).scenes.length===5")
    page.locator('#cv253-apply').click()
    page.wait_for_function("document.querySelector('#cv253-status').textContent.includes('Đã thêm 5/5 cảnh')", timeout=30000)
    storyboard = page.evaluate("""()=>{const p=JSON.parse(localStorage.getItem('canvio5:media_video_project_v1')||'{}');return p.shots||[]}""")
    ck('P253 stores five editable HR scenes and narration metadata in Storyboard', len(storyboard) >= 5 and all(x.get('hrScript',{}).get('voiceover') for x in storyboard[-5:]))
    ck('P253 exposes the local narrated-video path', page.locator('#cv253-build-video').count()==1 and page.locator('#cv253-open-voice').count()==1 and page.locator('#cv253-media-files').count()==1 and page.locator('#cv253-music-file').count()==1)
    ck('P253 explains storyboard versus narrated timeline routes', 'Tạo video có giọng đọc' in page.locator('#cv253-status').inner_text())
    page.set_viewport_size({'width':390,'height':844})
    page.wait_for_timeout(700)
    ck('PPTX and HR guard panels fit a phone viewport', page.evaluate("""()=>['cv249pptx-card','cv250doc-card','cv251-hr-card','cv254-hr-card','cv255-hr-card'].every(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+2})"""))
    ck('no external runtime requests or uncaught page errors', not external and not errors)
    if external: print('external requests:', external[:10], flush=True)
    if errors: print('page errors:', errors, flush=True)
    browser.close()
server.shutdown()
print('HR Content Pack Chromium assertions: %d/%d passed' % (sum(checks), len(checks)), flush=True)
raise SystemExit(0 if all(checks) else 1)

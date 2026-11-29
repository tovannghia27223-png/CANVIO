#!/usr/bin/env python3
"""E1/E2 data safety acceptance: work survives reload, imports are atomic and honest, nothing is dropped silently."""
import functools, http.server, json, os, shutil, socketserver, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CHROME = os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium')


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
READY = "!!(window.CV && window.CANVIOPersistentProjects && window.CVUnifiedLayers && CV.poster)"
HAS = "e => JSON.stringify(CVUnifiedLayers.snapshotState(e)).includes('KEEPMARK')"
RECORDS = "() => CANVIOPersistentProjects.list().then(r => r.map(x => [x.key, x.name, JSON.stringify(x.state).includes('KEEPMARK')]).sort())"
errors, passed = [], []


def check(name, ok, detail=''):
    if not ok:
        raise AssertionError('%s %s' % (name, detail))
    passed.append(name)
    print('PASS', name, flush=True)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=CHROME, headless=True, args=['--no-sandbox', '--disable-dev-shm-usage'])

    def new_page():
        ctx = browser.new_context(viewport={'width': 1366, 'height': 768}, accept_downloads=True)
        ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(('http://127.0.0.1', 'data:', 'blob:')) else r.abort())
        page = ctx.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)[:200]))
        page.on('dialog', lambda d: d.accept())
        page.goto(URL, wait_until='load', timeout=90000)
        settle(page)
        return ctx, page

    def settle(page):
        page.wait_for_function(READY, timeout=90000)
        page.wait_for_timeout(9000)

    def go(page, page_id, ms=2500):
        page.evaluate('i => CV.go(i)', page_id)
        page.wait_for_timeout(ms)

    poster = """async () => { CV.poster.add('text'); const L = CV.poster.getLayers(); CV.poster.renameLayer(L[L.length - 1].id, 'KEEPMARK'); }"""
    video = """async () => { const E = CV.engines.video; await E.addText('text'); await new Promise(r => setTimeout(r, 600));
               const L = E.getLayers(); E.renameLayer(L[L.length - 1].id, 'KEEPMARK'); }"""
    cases = [('poster, reload in place', 'poster', 'poster', None, poster),
             ('poster, leave to home', 'poster', 'poster', 'home', poster),
             ('video, reload in place', 'videoStudio', 'videoEngine', None, video),
             ('video, leave to poster', 'videoStudio', 'videoEngine', 'poster', video),
             ('video, leave to designer', 'videoStudio', 'videoEngine', 'designEngine', video)]
    for name, editor, page_id, leave, edit in cases:
        ctx, page = new_page()
        go(page, page_id)
        page.evaluate(edit)
        page.wait_for_timeout(1500)
        page.evaluate('e => CANVIOPersistentProjects.save(e, "e1")', editor)
        if leave:
            go(page, leave)
        check(name + ': edit present before reload', page.evaluate(HAS, editor))
        for cycle in (1, 2, 3):
            page.reload(wait_until='load')
            settle(page)
            rows = [r for r in page.evaluate(RECORDS) if r[0] == 'local-workspace::' + editor]
            check('%s: saved record intact after boot %d' % (name, cycle), rows and rows[0][2], rows)
            go(page, page_id, 3500)
            check('%s: work survives reload %d' % (name, cycle), page.evaluate(HAS, editor))
        ctx.close()

    ctx, page = new_page()
    check('fresh profile still gets a default poster', page.evaluate("async () => { CV.go('poster'); await new Promise(r => setTimeout(r, 1500)); return CV.poster.doc.layers.length > 0; }"))

    # atomic, validated backup import
    go(page, 'projectVault', 1000)
    rows_before = page.evaluate(RECORDS)
    broken = {'app': 'CANVIO', 'format': 'CANVIO_PERSISTENT_PROJECTS', 'version': 1, 'documents': [
        {'key': 'e1::poster', 'editor': 'poster', 'projectId': 'e1', 'name': 'FIRST', 'savedAt': '2026-01-01T00:00:00Z', 'state': {'layers': []}},
        {'key': 'e2::poster', 'editor': 'poster', 'projectId': 'e2', 'name': 'BROKEN', 'savedAt': '2026-01-01T00:00:00Z', 'state': {'$cvgBlob': True, 'data': '%%%'}}]}
    page.set_input_files('#pvImport', {'name': 'broken.json', 'mimeType': 'application/json', 'buffer': json.dumps(broken).encode()})
    page.wait_for_timeout(2500)
    keys = [r[0] for r in page.evaluate(RECORDS)]
    check('broken backup writes nothing', 'e1::poster' not in keys and 'e2::poster' not in keys, keys)
    broken['documents'].pop()
    page.set_input_files('#pvImport', {'name': 'good.json', 'mimeType': 'application/json', 'buffer': json.dumps(broken).encode()})
    page.wait_for_timeout(2500)
    check('valid backup still imports', 'e1::poster' in [r[0] for r in page.evaluate(RECORDS)])

    # project list keeps everything; export-all can be imported back without overwriting
    go(page, 'poster', 1200)
    kept = page.evaluate("""() => { const base = JSON.parse(JSON.stringify(CV.poster.doc));
        for (let i = 1; i <= 26; i++) { const d = JSON.parse(JSON.stringify(base)); d.id = 'e1doc' + i; d.name = 'E1-' + i; CV.poster.setDoc(d); CV.project.save(false); }
        return JSON.parse(localStorage.getItem('canvio5:projects')).filter(x => /^e1doc/.test(x.id)).length; }""")
    check('26 saved projects are all kept', kept == 26, kept)
    with page.expect_download(timeout=20000) as info:
        page.evaluate('CV.project.exportAll()')
    exported = open(info.value.path(), 'rb').read()
    total = len(json.loads(exported)['projects'])
    page.evaluate("() => localStorage.setItem('canvio5:projects', JSON.stringify([{id:'mine',name:'MINE',savedAt:new Date().toISOString(),doc:{id:'mine',name:'MINE',layers:[]}}]))")
    importer = page.locator('input[type=file][onchange*="project.importJSON"]').first
    importer.set_input_files({'name': 'all.json', 'mimeType': 'application/json', 'buffer': exported})
    page.wait_for_timeout(1500)
    names = page.evaluate("JSON.parse(localStorage.getItem('canvio5:projects')).map(x => x.name)")
    check('export-all imports back and keeps existing projects', 'MINE' in names and len(names) >= total + 1 and 'E1-1' in names, (total, len(names)))
    importer.set_input_files({'name': 'all.json', 'mimeType': 'application/json', 'buffer': exported})
    page.wait_for_timeout(1500)
    again = page.evaluate("JSON.parse(localStorage.getItem('canvio5:projects')).length")
    check('importing the same file twice adds nothing', again == len(names), (again, len(names)))
    hostile = {'projects': [{'id': "x');window.PWN=1;('", 'name': 'H', 'doc': {'name': 'H', 'layers': []}}]}
    importer.set_input_files({'name': 'h.json', 'mimeType': 'application/json', 'buffer': json.dumps(hostile).encode()})
    page.wait_for_timeout(1200)
    check('imported ids are sanitised', page.evaluate("JSON.parse(localStorage.getItem('canvio5:projects')).every(x => /^[\\w-]{1,80}$/.test(x.id))"))

    # asset validation
    result = page.evaluate("""async () => { const png = await new Promise(r => { const c = document.createElement('canvas'); c.width = c.height = 4; c.toBlob(r, 'image/png'); });
        const out = {}; for (const [k, f] of [['empty', new File([], 'e.png', {type: 'image/png'})], ['corrupt', new File(['abc'], 'c.png', {type: 'image/png'})],
          ['program', new File(['MZ'], 'x.exe', {type: 'application/octet-stream'})], ['good', new File([png], 'ok.png', {type: 'image/png'})]]) {
          try { await CV.assets.addBlob(f); out[k] = 'added'; } catch (e) { out[k] = 'rejected'; } }
        out.names = CV.assets.list().map(a => a.name); return out; }""")
    check('unusable assets are rejected, good ones added', [result[k] for k in ('empty', 'corrupt', 'program', 'good')] == ['rejected'] * 3 + ['added'] and result['names'] == ['ok.png'], result)
    kept_assets = page.evaluate("""async () => { LS.set('assets', Array.from({length: 205}, (_, i) => ({id: 'e1a' + i, name: 'a' + i, mime: 'text/plain', size: 1, cat: 'Khác', data: 'data:text/plain,x', at: new Date().toISOString()})));
        await CV.assets.addBlob(new File(['x'], 'new.txt', {type: 'text/plain'})); return CV.assets.list().length; }""")
    check('no asset is dropped past 200', kept_assets == 206, kept_assets)

    # honest save state when storage is full
    status = page.evaluate("""async () => { const w = ms => new Promise(r => setTimeout(r, ms)); let chunk = 'x'.repeat(1 << 20), i = 0;
        while (chunk.length >= 1) { try { Storage.prototype.setItem.call(localStorage, 'e1fill' + (i++), chunk); } catch (e) { chunk = chunk.slice(0, Math.floor(chunk.length / 2)); } }
        CV.poster.doc.name = 'AFTER-QUOTA-' + 'y'.repeat(4000); CV.project.autosave(); await w(450);
        const text = document.querySelector('#saveState').textContent;
        let rejected = false; try { await CV.assets.addBlob(new File(['z'.repeat(40000)], 'big.txt', {type: 'text/plain'})); } catch (e) { rejected = true; }
        Object.keys(localStorage).filter(k => k.startsWith('e1fill')).forEach(k => localStorage.removeItem(k));
        CV.project.autosave(); await w(450); return {text, rejected, after: document.querySelector('#saveState').textContent}; }""")
    check('full storage is not reported as saved', 'Chưa lưu được' in status['text'] and status['rejected'] and 'Đã lưu' in status['after'], status)
    ctx.close()
    browser.close()
srv.shutdown()
if errors:
    raise SystemExit('FAIL page errors: %s' % errors[:5])
print('PASS data safety: %d checks, no page errors' % len(passed))

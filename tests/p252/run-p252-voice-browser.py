#!/usr/bin/env python3
"""P252 acceptance: consented voice download, real on-device synthesis, 8-slide deck on the Video Engine
timeline, one-step undo, cancel safety, reload persistence, WebM export with sound, responsive dialog.

In CI the pinned model is downloaded for real. Offline, set CANVIO_P252_MODEL to a local
vi_VN-vais1000 ONNX file; only then are the download URL and its expected hash replaced."""
import functools, hashlib, http.server, json, os, shutil, socketserver, tempfile, threading, time
from playwright.sync_api import sync_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
CHROME = os.environ.get('CHROME_BIN') or shutil.which('google-chrome') or shutil.which('chromium')
LOCAL = os.environ.get('CANVIO_P252_MODEL')
MANIFEST = json.load(open(os.path.join(ROOT, 'assets/tts/P252-TTS-MANIFEST.json'), encoding='utf-8'))
if LOCAL:
    MODEL = open(LOCAL, 'rb').read()
    MANIFEST['model'].update(bytes=len(MODEL), sha256=hashlib.sha256(MODEL).hexdigest())


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
srv.daemon_threads = True
threading.Thread(target=srv.serve_forever, daemon=True).start()
ORIGIN = 'http://127.0.0.1:%d' % srv.server_address[1]
errors, passed, external, voice_requests = [], [], [], []
mode = {'value': 'real'}


def check(name, ok, detail=''):
    if not ok:
        raise AssertionError('%s %s' % (name, detail))
    passed.append(name)
    print('PASS', name, flush=True)


def model_route(route):
    m = mode['value']
    if m == 'corrupt':
        body = bytearray(MANIFEST['model']['bytes'])
        route.fulfill(body=bytes(body), content_type='application/octet-stream', headers={'Access-Control-Allow-Origin': '*'})
    elif m == 'hang':
        pass  # never answered: the user cancels
    elif LOCAL:
        route.fulfill(body=MODEL, content_type='application/octet-stream', headers={'Access-Control-Allow-Origin': '*'})
    else:
        route.continue_()


SCENES = [{'title': 'Cảnh %d · Hội nhập' % (i + 1), 'body': 'Nội dung chính số %d' % (i + 1),
           'narration': text} for i, text in enumerate([
               'Chào mừng bạn đến với công ty.', 'Ngày bắt đầu là 01/12/2026.', 'Giờ làm việc từ 8:30.',
               'Thử việc hưởng 85% lương.', 'Hãy gặp người hướng dẫn.', 'Đọc kỹ nội quy.',
               'Hỏi phòng nhân sự khi cần.', 'Chúc bạn làm việc vui vẻ.'])]

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=CHROME, headless=True,
                                args=['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'])
    ctx = browser.new_context(viewport={'width': 1440, 'height': 900}, accept_downloads=True)
    # Keep the app's service worker out of the way so the offline fixtures below are what the page receives.
    ctx.add_init_script("try { if (navigator.serviceWorker) navigator.serviceWorker.register = () => new Promise(() => {}) } catch (e) { /* sandboxed frame */ }")

    def guard(route):
        url = route.request.url
        if url.startswith((ORIGIN, 'data:', 'blob:')):
            if LOCAL and url.endswith('P252-TTS-MANIFEST.json'):
                return route.fulfill(body=json.dumps(MANIFEST), content_type='application/json')
            return route.continue_()
        # Only the voice download may leave the machine, and only in a real run.
        if 'huggingface.co' in url or '.hf.co' in url:
            external.append(url)
            return route.continue_() if not LOCAL else route.abort()
        return route.abort()

    ctx.route('**/*', guard)
    ctx.route(MANIFEST['model']['url'], lambda r: (external.append(r.request.url), model_route(r)))
    page = ctx.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)[:300]))
    page.on('dialog', lambda d: d.accept())
    page.on('request', lambda r: voice_requests.append(r.url) if '/assets/tts/' in r.url or 'canvio-vi-tts' in r.url else None)

    def settle():
        page.wait_for_function('!!(window.CV && CV.engines && CV.engines.video && window.CVNarratedDeckP252 && window.CVBriefPackP239)', timeout=90000)
        page.wait_for_timeout(9000)

    def text(sel):
        return page.inner_text(sel)

    def snap():
        return page.evaluate('() => CV.engines.video.snapshotState().clips')

    page.goto(ORIGIN + '/index.html', wait_until='load', timeout=90000)
    settle()
    check('nothing is fetched before the user opens the voice dialog', not external and not voice_requests, str(voice_requests + external))

    rules = page.evaluate('''() => { const n = CVNarratedDeckP252.normalize; return [n('Ngày 01/12/2026'), n('lúc 8:30'), n('lương 1.500.000đ'),
        n('đạt 85%'), n('2-3 ngày'), n('Q&A'), n('đồng đội')] }''')
    check('spoken text normalises dates, times, money, percent and ranges',
          rules == ['ngày 1 tháng 12 năm 2026', 'lúc 8 giờ 30 phút', 'lương 1500000 đồng', 'đạt 85 phần trăm', '2 đến 3 ngày', 'Q và A', 'đồng đội'], str(rules))
    parts = page.evaluate('''() => CVNarratedDeckP252.chunks('Một câu. Hai câu! ' + 'từ '.repeat(80) + '. Phiên bản 2.5 mới')''')
    check('long narration splits into short subtitle chunks without losing words',
          max(map(len, parts)) <= 90 and ' '.join(parts).split() == ('Một câu. Hai câu! ' + 'từ ' * 80 + '. Phiên bản 2.5 mới').split(), str(parts))
    check('empty and oversized scenes are rejected', page.evaluate('''() => { const v = CVNarratedDeckP252.validate, bad = [[], [{title:'a', narration:''}],
        [{narration:'a'.repeat(901)}], Array(21).fill({narration:'xin chào'})]; return bad.every(x => { try { v(x); return false } catch (e) { return true } }) }'''))

    page.evaluate("CV.go('videoEngine')")
    page.evaluate("()=>{const e=document.querySelector('#cv252-open-video');if(e&&!e.offsetParent){for(const t of document.querySelectorAll('.c296-tab,.c296-rtabs button')){t.click();if(e.offsetParent)break}}}")  # P296 keeps it in a tab pane
    page.wait_for_selector('#cv252-open-video', state='visible')
    check('entry button is visible in the video toolbar', True)
    page.click('#cv252-open-video')
    page.wait_for_selector('#cv252-download', state='visible')
    check('dialog states the size and licence before any download',
          'MB' in text('#cv252-download') and 'CC BY 4.0' in text('#cv252') and 'GPL-3.0' in text('#cv252') and not external)
    check('synthesis buttons are locked until the voice is installed', page.is_disabled('#cv252-build') and page.is_disabled('#cv252-listen'))
    refused = page.evaluate('''async s => { try { await CVNarratedDeckP252.build(s); return 'built' } catch (e) { return e.message } }''', SCENES[:1])
    check('building without the voice refuses and leaves the timeline alone', 'Chưa có giọng đọc' in refused and snap() == [], refused)

    mode['value'] = 'hang'
    page.click('#cv252-download')
    page.wait_for_selector('#cv252-cancel-download', state='visible')
    page.wait_for_timeout(500)
    page.click('#cv252-cancel-download')
    page.wait_for_function("document.querySelector('#cv252-status').textContent.includes('Đã huỷ tải')")
    check('a download can be cancelled and nothing is kept', not page.evaluate('CVNarratedDeckP252.status().then(s => s.installed)'))
    mode['value'] = 'corrupt'
    page.click('#cv252-download')
    page.wait_for_function("document.querySelector('#cv252-status').textContent.includes('không khớp')", timeout=120000)
    check('a file with the wrong hash is rejected', not page.evaluate('CVNarratedDeckP252.status().then(s => s.installed)'))
    mode['value'] = 'real'
    started = time.time()
    page.click('#cv252-download')
    page.wait_for_function("document.querySelector('#cv252-status').textContent.includes('Đã tải và kiểm tra')", timeout=600000)
    check('the pinned voice downloads, verifies and installs (%.0fs)' % (time.time() - started), page.is_visible('#cv252-remove'))

    page.fill('#cv252-scenes .scene textarea[data-f=narration]', 'Xin chào, đây là giọng đọc thử.')
    page.click('#cv252-listen')
    page.wait_for_function("/Cảnh đầu dài|lỗi|Không|Thiếu/.test(document.querySelector('#cv252-status').textContent)", timeout=180000)
    audible = page.evaluate('''async () => { const b = await (await fetch(document.querySelector('#cv252-player').src)).arrayBuffer();
        const a = await new AudioContext().decodeAudioData(b); const x = a.getChannelData(0); let s = 0; for (const v of x) s += v * v;
        return [a.duration, Math.sqrt(s / x.length)] }''')
    check('preview produces audible speech with the stated length', audible[0] > 1 and audible[1] > 0.02, str(audible) + text('#cv252-status'))

    page.click('#cv252-close')
    page.evaluate("CV.engines.video.addText()")
    page.wait_for_timeout(500)
    before = snap()

    cancelled = page.evaluate('''async s => { try { await CVNarratedDeckP252.build(s, { onProgress: (t, i) => { if (i === 2) setTimeout(() => CVNarratedDeckP252.cancel(), 50) } }); return 'built' }
        catch (e) { return e.message } }''', SCENES)
    check('cancelling mid-way leaves the timeline untouched', 'huỷ' in cancelled and snap() == before, cancelled)

    started = time.time()
    result = page.evaluate('s => CVNarratedDeckP252.build(s)', SCENES)
    took = time.time() - started
    clips = snap()
    new = [c for c in clips if c['id'] not in {b['id'] for b in before}]
    images = sorted([c for c in new if c['type'] == 'image'], key=lambda c: c['start'])
    audios = sorted([c for c in new if c['type'] == 'audio'], key=lambda c: c['start'])
    captions = sorted([c for c in new if c['type'] == 'text'], key=lambda c: c['start'])
    check('8 slides become 8 picture and 8 voice segments (%.1fs of video in %.0fs)' % (result['duration'], took),
          result['scenes'] == 8 and len(images) == 8 and len(audios) == 8, str((len(images), len(audios))))
    check('each picture matches its voice and segments are contiguous after existing clips',
          all(abs(i['start'] - a['start']) < 1e-6 and abs(i['duration'] - a['duration']) < 1e-6 for i, a in zip(images, audios))
          and all(abs(audios[k]['start'] + audios[k]['duration'] - audios[k + 1]['start']) < 1e-6 for k in range(7))
          and abs(audios[0]['start'] - max(c['start'] + c['duration'] for c in before)) < 1e-6)
    page.wait_for_timeout(1500)
    real = page.evaluate('() => CV.engines.video._state().clips.filter(c => c.type === "audio").sort((a,b) => a.start - b.start).map(c => [c.el.duration, c.duration])')
    check('clip length equals the real audio length', len(real) == 8 and all(abs(a - b) < 0.05 for a, b in real), str(real))
    check('subtitles keep the written text and sit inside their segment',
          ' '.join(c['text'] for c in captions).split() == ' '.join(s['narration'] for s in SCENES).split()
          and all(any(a['start'] - 1e-6 <= c['start'] and c['start'] + c['duration'] <= a['start'] + a['duration'] + 1e-6 for a in audios) for c in captions))
    seen = set(page.evaluate('CVCaptionVoiceP244.captions().map(c => c.id)'))
    check('P244 sees the subtitles for SRT export', {c['id'] for c in captions} <= seen)

    page.evaluate("CV.engines.video.undo()")
    page.wait_for_timeout(800)
    check('one undo removes the whole lesson', snap() == before, str(len(snap())))
    page.evaluate("CV.engines.video.redo()")
    page.wait_for_timeout(1500)
    check('redo brings it back', len(snap()) == len(clips))

    page.reload(wait_until='load', timeout=90000)
    settle()
    page.evaluate("CV.go('videoEngine')")
    page.wait_for_function('''() => { const c = CV.engines.video._state().clips.filter(x => x.type !== 'text'); return c.length === 16 && c.every(x => x.el) }''', timeout=30000)
    check('lesson and its media survive a reload', len(snap()) == len(clips))
    check('the installed voice survives a reload', page.evaluate('CVNarratedDeckP252.status().then(s => s.installed)'))

    # Building from another page: entering the video editor restores its saved copy first, nothing is lost.
    page.evaluate("CV.go('poster')")
    page.wait_for_timeout(1500)
    kept = len(snap())
    page.evaluate('s => CVNarratedDeckP252.build(s)', SCENES[:1])
    page.wait_for_timeout(5000)
    check('building from another page keeps old and new clips', len(snap()) == kept + 2 + 1, '%d %d' % (kept, len(snap())))

    # Short export: two scenes only, because MediaRecorder renders in real time.
    page.evaluate('''async s => { const V = CV.engines.video, st = V.snapshotState(); st.clips = []; V.restoreState(st); await CVNarratedDeckP252.build(s) }''', SCENES[:2])
    sound = page.evaluate('''async () => { const V = CV.engines.video, st = V._state(); const end = Math.max(...st.clips.map(c => c.start + c.duration)); st.duration = end; 
        const blob = await V.exportWebM({ download: false }); if (!blob) return null; const out = blob.blob || blob;
        const a = await new AudioContext().decodeAudioData(await out.arrayBuffer()); const x = a.getChannelData(0); let s = 0; for (const v of x) s += v * v;
        return [out.size, a.duration, Math.sqrt(s / x.length), end] }''')
    check('WebM export contains the narration', bool(sound) and sound[0] > 20000 and sound[2] > 0.01 and sound[1] >= sound[3] - 1.5, str(sound))

    # Deck from Brief Pack feeds the dialog.
    got = page.evaluate('''() => { const P = CVBriefPackP239; const made = P.build('Hội nhập nhân viên\\n\\nQuy trình ngày đầu tiên và nội quy.', { title: 'Hội nhập' });
        return [made.ok, CVNarratedDeckP252.fromDeck().map(s => [s.title, s.narration.length > 0])] }''')
    check('an open deck fills the scene list', got[0] and len(got[1]) > 0 and all(x[1] for x in got[1]), str(got))
    topic = page.evaluate("() => CVNarratedDeckP252.fromTopic('Quy trình nghỉ phép')")
    check('an HR topic yields a reviewable script', len(topic) == 5 and all(s['narration'] for s in topic))

    tall = page.evaluate('''async s => { const V = CV.engines.video, st = V.snapshotState(); st.clips = []; delete st.ratio; V.restoreState(st);
        await CVNarratedDeckP252.build(s, { ratio: '9:16' }); const c = document.getElementById('vtCanvas'), S = V._state(); V.seek(.5); await new Promise(r => setTimeout(r, 600));
        const img = S.clips.find(x => x.type === 'image').el, frame = [c.width, c.height], slide = [img.naturalWidth, img.naturalHeight];
        S.duration = Math.max(...S.clips.map(x => x.start + x.duration)); const blob = await V.exportWebM({ download: false, width: 720, height: 1280 });
        const v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(blob); await new Promise(r => v.onloadeddata = r);
        return [frame, slide, [v.videoWidth, v.videoHeight]] }''', SCENES[:1])
    check('a 9:16 lesson fills a 9:16 frame and exports 720x1280', tall == [[540, 960], [720, 1280], [720, 1280]], str(tall))
    if os.environ.get('CANVIO_SHOTS'):
        page.evaluate("CV.engines.video.seek(.5)")
        page.wait_for_timeout(1200)
        page.screenshot(path=os.path.join(os.environ['CANVIO_SHOTS'], 'portrait-timeline.png'))
    page.evaluate("CV.engines.video.undo()")
    page.wait_for_timeout(500)
    check('one undo returns the frame to 16:9', page.evaluate("document.getElementById('vtCanvas').width") == 960)

    portrait = page.evaluate('''async () => {
        const blob = await CVNarratedDeckP252.slideImage({title:'Hội nhập nhân viên',body:'Nội dung hướng dẫn và quy trình nội bộ.'},0,1,'9:16');
        const image = await createImageBitmap(blob), size = [image.width, image.height]; image.close(); return size;
    }''')
    check('generated P253 slide uses a true portrait 9:16 canvas', portrait == [720, 1280], str(portrait))

    p253_result = page.evaluate('''async () => {
        const V = CV.engines.video, before = V._state().clips.map(c => c.id);
        const outline = CVTopicVideoP253.build('Quy trình hội nhập nhân viên', {ratio:'9:16'});
        const rate = 16000, seconds = 120, payload = rate * seconds * 2, bytes = new Uint8Array(44 + payload);
        const view = new DataView(bytes.buffer);
        const ascii = (at, s) => { for (let i = 0; i < s.length; i++) view.setUint8(at + i, s.charCodeAt(i)); };
        ascii(0,'RIFF'); view.setUint32(4,36+payload,true); ascii(8,'WAVE'); ascii(12,'fmt ');
        view.setUint32(16,16,true); view.setUint16(20,1,true); view.setUint16(22,1,true);
        view.setUint32(24,rate,true); view.setUint32(28,rate*2,true); view.setUint16(32,2,true); view.setUint16(34,16,true);
        ascii(36,'data'); view.setUint32(40,payload,true);
        const music = new File([bytes],'P253-test-music.wav',{type:'audio/wav'});
        const canvas = document.createElement('canvas'); canvas.width=320; canvas.height=180;
        const ctx=canvas.getContext('2d'); ctx.fillStyle='#23324b'; ctx.fillRect(0,0,320,180);
        const stillBlob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
        const still=new File([stillBlob],'P253-local-scene.png',{type:'image/png'});
        const result = await CVTopicVideoP253.buildVideo(outline,{mediaFiles:[still],musicFile:music});
        const added = V._state().clips.filter(c => !before.includes(c.id));
        const pictures = added.filter(c => c.type === 'image');
        const audio = added.filter(c => c.type === 'audio');
        const soundtrack = audio.find(c => c.id === result.soundtrackId);
        const voice = audio.filter(c => c.id !== result.soundtrackId);
        const captions = added.filter(c => c.type === 'text');
        return {before:before,after:V._state().clips.map(c=>c.id),result:result,
            pictures:pictures.length,voice:voice.length,captions:captions.length,
            portraitVisuals:pictures.every(c=>c.track===1),
            voiceVolumes:voice.every(c=>Math.abs((Number(c.volume)||0)-1)<0.001),
            soundtrack:!!soundtrack, soundtrackVolume:soundtrack&&soundtrack.volume,
            soundtrackDuration:soundtrack&&soundtrack.duration,
            voiceDuration:voice.reduce((n,c)=>n+c.duration,0)};
    }''')
    check('P253 connects its approved five-scene script to the canonical Video Engine', 
          p253_result['result']['ok'] and p253_result['result']['scenes']==5 and p253_result['pictures']==5
          and p253_result['voice']==5 and p253_result['captions']>=5 and p253_result['portraitVisuals'], str(p253_result))
    check('P253 accepts and imports the selected local image',
          p253_result['result']['mediaCount']==1 and len(p253_result['result']['segments'])==5, str(p253_result))
    check('P253 adds optional local soundtrack below full-volume narration',
          p253_result['soundtrack'] and abs(p253_result['soundtrackVolume']-0.14)<0.001
          and p253_result['soundtrackDuration']>=p253_result['voiceDuration']-0.05, str(p253_result))
    page.evaluate('CV.engines.video.undo()')
    page.wait_for_timeout(900)
    check('one undo removes the complete P253 lesson and soundtrack',
          page.evaluate('() => CV.engines.video._state().clips.map(c=>c.id)')==p253_result['before'])

    for width, height in ((1440, 900), (1280, 800), (390, 844)):
        page.set_viewport_size({'width': width, 'height': height})
        page.evaluate("() => { const d = document.querySelector('#cv252'); if (d) { d.close(); d.remove() } CVNarratedDeckP252.open() }")
        page.wait_for_selector('#cv252-from-deck', state='visible')
        page.click('#cv252-from-deck')
        page.wait_for_timeout(600)
        box = page.evaluate('''() => { const d = document.querySelector('#cv252'), r = d.getBoundingClientRect(), b = d.querySelector('#cv252-build').getBoundingClientRect(), s = d.querySelector('.b');
            return [r.left, r.right, r.top, r.bottom, s.scrollWidth - s.clientWidth, b.bottom, b.right] }''')
        check('dialog and its main action fit %dx%d' % (width, height),
              box[0] >= 0 and box[1] <= width and abs(box[0] - (width - box[1])) <= 2 and box[2] >= 0 and box[3] <= height and box[4] <= 0 and box[5] <= height and box[6] <= width, str(box))
        shot = os.environ.get('CANVIO_SHOTS')
        if shot:
            page.screenshot(path=os.path.join(shot, 'p252-%d.png' % width))

    video_batch = page.evaluate('''async () => {
        const V = CV.engines.video, before = JSON.stringify(V.snapshotState());
        const readKeys = () => new Promise((resolve, reject) => {
            const req = V._state().db.transaction('media','readonly').objectStore('media').getAllKeys();
            req.onsuccess = () => resolve(req.result.map(String)); req.onerror = () => reject(req.error);
        });
        const keysBefore = await readKeys();
        const pending = CVHrWelcomeBatchP254.buildVideoBatch('name,department,start_date,company\\nNguyễn An,Nhân sự,01/12/2026,CANVIO', {company:'CANVIO', speed:1.25});
        await new Promise(resolve => setTimeout(resolve, 250));
        const overlayShown = !!document.getElementById('cv254-video-batch-lock');
        const out = await pending;
        const keysAfter = await readKeys();
        return {count:out.count,failed:out.failed,bytes:out.totalBytes,zip:out.blob.type,
                seconds:out.durations[0] && out.durations[0].durationSeconds,
                restored:JSON.stringify(V.snapshotState())===before,
                tempMediaClean:keysAfter.length===keysBefore.length && keysBefore.every(k=>keysAfter.includes(k)),
                cleanup:out.manifest.temporaryMediaCleaned,
                overlayShown:overlayShown,overlayRemoved:!document.getElementById('cv254-video-batch-lock'),
                filename:out.durations[0] && out.durations[0].name};
    }''')
    check('P254 renders a real 15-second personalized WebM and restores the canonical timeline',
          video_batch['count'] == 1 and video_batch['failed'] == 0 and video_batch['zip'] == 'application/zip'
          and 14.0 <= video_batch['seconds'] <= 16.5 and video_batch['restored']
          and video_batch['filename'].endswith('.webm'), str(video_batch))
    check('P254 shows its edit lock and removes all temporary IndexedDB media',
          video_batch['overlayShown'] and video_batch['overlayRemoved'] and video_batch['tempMediaClean']
          and video_batch['cleanup'] >= 6, str(video_batch))

    page.click('#cv252-remove')
    page.wait_for_selector('#cv252-download', state='visible')
    check('the voice can be deleted from the machine', not page.evaluate('CVNarratedDeckP252.status().then(s => s.installed)'))
    check('no page errors', not errors, str(errors))
    browser.close()
srv.shutdown()
print('P252 voice acceptance: %d checks passed' % len(passed))

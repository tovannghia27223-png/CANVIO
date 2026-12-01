'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const ROOT = path.resolve(__dirname, '../..');
const sourcePath = path.join(ROOT, 'canvio-p287-cinematic-director.js');
const source = fs.readFileSync(sourcePath, 'utf8');
const results = [];
async function check(name, fn) {
  try { await fn(); results.push({ name, ok: true }); }
  catch (error) { results.push({ name, ok: false, error: error.message }); }
}
function canvasContext() {
  return {
    canvas: { width: 1280, height: 720 },
    createLinearGradient() { return { addColorStop() {} }; },
    measureText(value) { return { width: String(value).length * 18 }; },
    save() {}, restore() {}, fillRect() {}, beginPath() {}, moveTo() {}, lineTo() {},
    quadraticCurveTo() {}, closePath() {}, fill() {}, stroke() {}, clip() {},
    translate() {}, rotate() {}, scale() {}, setTransform() {}, ellipse() {}, arc() {},
    fillText() {}, drawImage() {}
  };
}
let clock = 0, frameId = 0;
const streamTrack = { stopped: false, stop() { this.stopped = true; } };
class MockMediaRecorder {
  static isTypeSupported() { return true; }
  constructor(stream, options) { this.stream = stream; this.options = options; this.state = 'inactive'; }
  start() { this.state = 'recording'; }
  stop() {
    if (this.state === 'inactive') return;
    this.state = 'inactive';
    setImmediate(() => {
      if (this.ondataavailable) this.ondataavailable({ data: new Blob(['mock-webm-frame']) });
      if (this.onstop) this.onstop();
    });
  }
}
const document = {
  readyState: 'complete', documentElement: {},
  getElementById() { return null; },
  createElement(tag) {
    if (tag === 'canvas') {
      const ctx = canvasContext();
      return { width: 0, height: 0, getContext() { ctx.canvas = this; return ctx; }, captureStream() {
        return { addTrack() {}, getAudioTracks() { return []; }, getTracks() { return [streamTrack]; } };
      } };
    }
    return { getContext() { return canvasContext(); } };
  }
};
const window = {
  document, MediaRecorder: MockMediaRecorder,
  setTimeout() { return 1; }, clearTimeout() {},
  requestAnimationFrame(cb) { const id = ++frameId; clock += 1000; setImmediate(() => cb(clock)); return id; },
  cancelAnimationFrame() {},
  performance: { now: () => 0 },
  URL: { createObjectURL: () => 'blob:test', revokeObjectURL() {} },
  getComputedStyle() { return { getPropertyValue() { return ''; } }; }
};
const sandbox = { window, document, console, Blob, File, Promise, Math, Date, Number, String, Array, Object, Error, RegExp, Set, setImmediate };
vm.runInNewContext(source, sandbox, { filename: sourcePath, timeout: 3000 });
const api = window.CVCinematicDirectorP287;
assert.ok(api, 'P287 API should load when Video Studio is not active');

(async () => {
  await check('six-scene story structure and exact target duration', () => {
    const result = api.buildStoryboard({ product: 'Mibi', promise: 'giúp nhìn rõ dòng tiền', duration: 30 });
    assert.equal(result.scenes.length, 6);
    assert.equal(Math.round(result.scenes.reduce((n, scene) => n + scene.duration, 0) * 10) / 10, 30);
    assert.deepEqual(Array.from(result.scenes, scene => scene.kind), ['hook', 'problem', 'reveal', 'feature', 'proof', 'cta']);
  });
  await check('portrait and landscape output geometry', () => {
    const p = api.validateStoryboard(api.buildStoryboard({ product: 'HR Studio', promise: 'tuyển dụng rõ ràng', ratio: '9:16', duration: 45 }));
    const l = api.validateStoryboard(api.buildStoryboard({ product: 'HR Studio', promise: 'tuyển dụng rõ ràng', ratio: '16:9', duration: 45 }));
    assert.equal(p.ratio, '9:16'); assert.equal(p.duration, 45); assert.equal(l.ratio, '16:9'); assert.equal(l.duration, 45);
  });
  await check('rejects empty brief and out-of-range storyboard duration', () => {
    assert.throws(() => api.buildStoryboard({ product: '', promise: 'x' }));
    const good = api.buildStoryboard({ product: 'CANVIO', promise: 'làm việc liền mạch' });
    assert.throws(() => api.validateStoryboard({ ...good, duration: 120 }));
  });
  await check('does not fabricate quantified proof or display a fake metric', () => {
    const generic = api.buildStoryboard({ product: 'CANVIO', promise: 'thiết kế và dựng video nhanh hơn' });
    assert.equal(generic.scenes[4].proof, '');
    assert.equal(generic.scenes[4].subline, 'Minh họa trực quan · không tự thêm số liệu');
    assert.ok(source.includes('Biểu đồ minh họa · không phải số liệu thực'));
    assert.ok(!source.includes('+ 24%'));
  });
  await check('requires human review and sanitizes control characters', () => {
    const board = api.buildStoryboard({ product: 'Mibi\u0000', promise: 'quản lý dòng tiền\nnhẹ nhàng' });
    assert.equal(board.reviewRequired, true); assert.equal(board.product, 'Mibi'); assert.equal(board.promise, 'quản lý dòng tiền nhẹ nhàng');
  });
  await check('draws a valid landscape frame', () => {
    const board = api.buildStoryboard({ product: 'Mibi', promise: 'nhìn rõ tiền đi đâu' });
    const r = api.drawFrame(canvasContext(), board, 1.2, []);
    assert.equal(r.width, 1280); assert.equal(r.height, 720);
    assert.ok(['hook', 'problem', 'reveal', 'feature', 'proof', 'cta'].includes(r.scene));
  });
  await check('draws a valid portrait frame', () => {
    const board = api.buildStoryboard({ product: 'HR Studio', promise: 'tuyển dụng thuận tiện', ratio: '9:16' });
    const ctx = canvasContext(), r = api.drawFrame(ctx, board, 1.2, []);
    assert.equal(r.width, 720); assert.equal(r.height, 1280); assert.equal(ctx.canvas.width, 720); assert.equal(ctx.canvas.height, 1280);
  });
  await check('renders a WebM through local MediaRecorder with a deterministic test stream', async () => {
    clock = 0; frameId = 0;
    const board = api.buildStoryboard({ product: 'Mibi', promise: 'nhìn rõ dòng tiền', duration: 15 });
    const progress = [];
    const out = await api.renderWebM(board, [], null, null, p => progress.push(p));
    assert.ok(out.blob.size > 0); assert.equal(out.mime.startsWith('video/webm'), true);
    assert.equal(out.duration, 15); assert.equal(out.ratio, '16:9'); assert.ok(progress.includes(100));
  });
  await check('mixes scene-by-scene P252 voice clips at their scene offsets with local background music', async () => {
    const starts = [];
    class MockAudioContext {
      constructor() { this.currentTime = 0.25; this.state = 'running'; }
      createMediaStreamDestination() { return { stream: { getAudioTracks() { return []; } } }; }
      createBufferSource() { return { connect() {}, start(at) { starts.push(at); }, stop() {} }; }
      createGain() { return { gain: { value: 1 }, connect() {} }; }
      decodeAudioData() { return Promise.resolve({ duration: 1 }); }
      close() { return Promise.resolve(); }
      resume() { return Promise.resolve(); }
    }
    window.AudioContext = MockAudioContext;
    const board = api.buildStoryboard({ product: 'CANVIO', promise: 'kể chuyện bằng chuyển động', duration: 15 });
    const voices = [
      { file: new Blob(['voice-1'], { type: 'audio/wav' }), start: 0 },
      { file: new Blob(['voice-2'], { type: 'audio/wav' }), start: board.scenes[0].duration }
    ];
    const music = new Blob(['music'], { type: 'audio/wav' });
    const out = await api.renderWebM(board, [], voices, music);
    assert.ok(out.blob.size > 0);
    assert.equal(starts.length, 3);
    assert.ok(Math.abs(starts[0] - 0.285) < 0.001);
    assert.ok(Math.abs(starts[1] - (0.285 + board.scenes[0].duration)) < 0.001);
    assert.ok(Math.abs(starts[2] - 0.285) < 0.001);
    delete window.AudioContext;
  });
  await check('imports output through canonical Asset Library and Video Engine only', async () => {
    const calls = [];
    window.CV = {
      assets: { addBlob(file) { calls.push(['asset', file.name]); return Promise.resolve({ id: 'asset-1' }); } },
      engines: { video: { importFiles(files) { calls.push(['timeline', files.length]); return Promise.resolve(true); } } }
    };
    const result = await api.saveAndImport({ name: 'sample.webm' });
    assert.equal(result.ok, true); assert.deepEqual(calls, [['asset', 'sample.webm'], ['timeline', 1]]);
    delete window.CV;
  });
  await check('fails closed if canonical destination owners are unavailable', async () => {
    delete window.CV;
    await assert.rejects(api.saveAndImport({ name: 'sample.webm' }), /Asset Library chưa sẵn sàng/);
  });
  await check('does not add backend, network, database or project-store writes', () => {
    assert.doesNotMatch(source, /\bfetch\s*\(|XMLHttpRequest|WebSocket|indexedDB\.open|createObjectStore|localStorage\.(?:setItem|removeItem)/);
    assert.match(source, /CV\.assets/);
    assert.match(source, /cv&&cv\.engines&&cv\.engines\.video/);
  });
  await check('reuses the existing P252 local Vietnamese TTS without adding a second voice engine', async () => {
    const board = api.buildStoryboard({ product: 'CANVIO', promise: 'kể câu chuyện sản phẩm rõ ràng', duration: 30 });
    const calls = [];
    window.CVNarratedDeckP252 = {
      async status() { return { installed: true }; },
      async synthesizeScene(text) { calls.push(text); return { blob: new Blob(['voice']), duration: 0.8 }; }
    };
    const clips = await api.synthesizeVoiceover(board);
    assert.equal(clips.length, 6);
    assert.equal(calls.length, 6);
    assert.equal(clips[0].start, 0);
    assert.equal(clips[1].start, board.scenes[0].duration);
    assert.equal(clips[5].scene, 'cta');
    delete window.CVNarratedDeckP252;
  });
  await check('does not let generated narration run past its scene', async () => {
    const board = api.buildStoryboard({ product: 'CANVIO', promise: 'tạo video có nhịp kể chuyện', duration: 30 });
    window.CVNarratedDeckP252 = {
      async status() { return { installed: true }; },
      async synthesizeScene() { return { blob: new Blob(['voice']), duration: 30 }; }
    };
    await assert.rejects(api.synthesizeVoiceover(board), /vượt thời lượng cảnh/);
    delete window.CVNarratedDeckP252;
  });
  await check('all built-in contract tests return true including BPM, SFX, and voice-ducking paths', () => {
    for (const [key, value] of Object.entries(api.tests())) assert.equal(value, true, key);
  });

  await check('snaps scene cuts to the selected BPM beat grid', () => {
    const board = api.buildStoryboard({ product: 'CANVIO', promise: 'motion theo nhịp', duration: 30, bpm: 120 });
    let offset = 0;
    for (const scene of board.scenes.slice(0, -1)) {
      offset += scene.duration;
      assert.ok(Math.abs(offset / 0.5 - Math.round(offset / 0.5)) < 0.001, 'scene boundary should land on a half-second beat');
    }
    assert.equal(board.bpm, 120);
  });
  await check('adds scene-positioned SFX and ducks music under voice-over', async () => {
    const starts = [], automation = [];
    class MixAudioContext {
      constructor() { this.currentTime = 0.5; this.state = 'running'; }
      createMediaStreamDestination() { return { stream: { getAudioTracks() { return []; } } }; }
      createBufferSource() { return { connect() {}, start(at) { starts.push(at); }, stop() {} }; }
      createGain() { return { gain: { value: 1, setValueAtTime(v,t) { automation.push(['set',v,t]); }, linearRampToValueAtTime(v,t) { automation.push(['ramp',v,t]); } }, connect() {} }; }
      decodeAudioData() { return Promise.resolve({ duration: 1 }); }
      close() { return Promise.resolve(); }
      resume() { return Promise.resolve(); }
    }
    window.AudioContext = MixAudioContext;
    const board = api.buildStoryboard({ product: 'CANVIO', promise: 'motion theo nhịp', duration: 15, bpm: 120 });
    const voice = [{ file: new Blob(['voice'], { type: 'audio/wav' }), start: 0, duration: 1.2 }];
    const music = new Blob(['music'], { type: 'audio/wav' });
    const sfx = [new Blob(['whoosh'], { type: 'audio/wav' })];
    const out = await api.renderWebM(board, [], voice, music, null, sfx);
    assert.ok(out.blob.size > 0);
    assert.equal(starts.length, 3, 'voice, music and one SFX should be scheduled');
    assert.ok(automation.some(x => x[0] === 'ramp' && x[1] < 0.1), 'music should ramp down during narration');
    assert.ok(automation.some(x => x[0] === 'ramp' && x[1] > 0.1), 'music should ramp back up after narration');
    delete window.AudioContext;
  });

  const failures = results.filter(x => !x.ok);
  for (const item of results) console.log((item.ok ? 'PASS ' : 'FAIL ') + item.name + (item.error ? ' — ' + item.error : ''));
  console.log((results.length - failures.length) + '/' + results.length + ' P287 checks passed');
  if (failures.length) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });


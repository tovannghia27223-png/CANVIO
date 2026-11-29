/* CANVIO P252 · on-device Vietnamese voice worker. All runtime files are same-origin; model bytes arrive from the page. */
'use strict';
var BASE = new URL('./tts/', self.location.href).href;
var session = null, config = null, wasmBinary = null, dataPackage = null, loaded = false;

function fetchBytes(path) {
  return fetch(BASE + path, { credentials: 'same-origin' }).then(function (r) {
    if (!r.ok) throw new Error('Thiếu tệp bộ máy giọng đọc: ' + path + ' (HTTP ' + r.status + ')');
    return r.arrayBuffer();
  });
}
function loadRuntime() {
  if (loaded) return;
  importScripts(BASE + 'ort/ort.wasm.min.js', BASE + 'piper/piper_phonemize.js');
  self.ort.env.wasm.wasmPaths = BASE + 'ort/';
  self.ort.env.wasm.numThreads = 1;
  loaded = true;
}
async function init(model) {
  loadRuntime();
  var parts = await Promise.all([fetchBytes('voice-vi-vais1000.json'), fetchBytes('piper/piper_phonemize.wasm'), fetchBytes('piper/piper_phonemize.data')]);
  config = JSON.parse(new TextDecoder().decode(parts[0]));
  wasmBinary = parts[1]; dataPackage = parts[2];
  session = await self.ort.InferenceSession.create(new Uint8Array(model), { executionProviders: ['wasm'] });
}
/* The command-line phonemizer prints one JSON object per input line; one module instance handles one batch. */
async function phonemize(sentences) {
  var out = [], errors = [];
  var mod = await self.createPiperPhonemize({
    print: function (line) { try { var j = JSON.parse(line); if (j && j.phoneme_ids) out.push(j.phoneme_ids); } catch (e) { errors.push(line); } },
    printErr: function (line) { errors.push(line); },
    wasmBinary: wasmBinary.slice(0),
    getPreloadedPackage: function () { return dataPackage.slice(0); },
    locateFile: function (name) { return BASE + 'piper/' + name; }
  });
  mod.callMain(['-l', config.espeak.voice, '--input', JSON.stringify(sentences.map(function (t) { return { text: t }; })), '--espeak_data', '/espeak-ng-data']);
  if (out.length !== sentences.length) throw new Error('Không phiên âm được đủ câu: ' + errors.slice(-2).join(' ').slice(0, 200));
  return out;
}
async function speak(sentences, speed) {
  if (!session) throw new Error('Giọng đọc chưa được nạp.');
  var ids = await phonemize(sentences), chunks = [], inf = config.inference || {};
  for (var i = 0; i < ids.length; i++) {
    var feeds = {
      input: new self.ort.Tensor('int64', BigInt64Array.from(ids[i].map(function (n) { return BigInt(n); })), [1, ids[i].length]),
      input_lengths: new self.ort.Tensor('int64', BigInt64Array.from([BigInt(ids[i].length)]), [1]),
      scales: new self.ort.Tensor('float32', Float32Array.from([inf.noise_scale == null ? 0.667 : inf.noise_scale, (inf.length_scale || 1) / speed, inf.noise_w == null ? 0.8 : inf.noise_w]), [3])
    };
    var result = await session.run(feeds);
    chunks.push(Float32Array.from(result.output.data));
    self.postMessage({ type: 'progress', done: i + 1, total: ids.length });
  }
  return { chunks: chunks, sampleRate: config.audio.sample_rate };
}
self.onmessage = async function (event) {
  var m = event.data || {};
  try {
    if (m.action === 'init') { await init(m.model); self.postMessage({ type: 'done', id: m.id }); return; }
    if (m.action === 'speak') {
      var r = await speak(m.sentences, m.speed || 1);
      self.postMessage({ type: 'done', id: m.id, chunks: r.chunks, sampleRate: r.sampleRate }, r.chunks.map(function (c) { return c.buffer; }));
      return;
    }
    throw new Error('Lệnh không hỗ trợ.');
  } catch (error) { self.postMessage({ type: 'error', id: m.id, error: String(error && error.message || error) }); }
};

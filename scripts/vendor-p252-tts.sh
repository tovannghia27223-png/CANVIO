#!/usr/bin/env bash
# P252 · Self-host the on-demand Vietnamese voice runtime. Model weights are NOT stored in git:
# the browser downloads them from the pinned revision only after the user agrees.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
DEST="$ROOT/assets/tts"
PIPER_WASM_VERSION="1.0.0"; ORT_VERSION="1.22.0"
MODEL_REPO="rhasspy/piper-voices"
MODEL_DIR="vi/vi_VN/vais1000/medium"
npm install --prefix "$TMP/npm" --no-save --no-package-lock --ignore-scripts --no-audit --no-fund \
  "@diffusionstudio/piper-wasm@$PIPER_WASM_VERSION" "onnxruntime-web@$ORT_VERSION"
NM="$TMP/npm/node_modules"
STAGE="$TMP/stage"; mkdir -p "$STAGE/piper" "$STAGE/ort" "$STAGE/licenses"
for name in piper_phonemize.js piper_phonemize.wasm piper_phonemize.data; do
  src="$(find "$NM/@diffusionstudio/piper-wasm" -type f -name "$name" -print -quit)"
  test -n "$src" || { echo "Missing $name" >&2; find "$NM/@diffusionstudio/piper-wasm" -type f >&2; exit 1; }
  cp "$src" "$STAGE/piper/$name"
done
for name in ort.wasm.min.js ort-wasm-simd-threaded.wasm ort-wasm-simd-threaded.mjs; do
  test -s "$NM/onnxruntime-web/dist/$name"; cp "$NM/onnxruntime-web/dist/$name" "$STAGE/ort/$name"
done
get(){ echo "GET $1"; curl --fail --location --silent --show-error --retry 3 --output "$2" "$1"; test -s "$2"; }
first(){ out="$1"; shift; for u in "$@"; do if get "$u" "$out"; then return 0; fi; done; return 1; }
get https://raw.githubusercontent.com/espeak-ng/espeak-ng/master/COPYING "$STAGE/licenses/ESPEAK-NG-GPL-3.0.txt"
P=https://raw.githubusercontent.com/rhasspy/piper-phonemize
first "$STAGE/licenses/PIPER-PHONEMIZE-MIT.txt" "$P/master/LICENSE.md" "$P/master/LICENSE" https://raw.githubusercontent.com/diffusion-studio/piper-wasm/main/LICENSE
node -e 'const p=require(process.argv[1]);if(p.license!=="MIT")throw new Error("Unexpected ONNX Runtime license: "+p.license)' "$NM/onnxruntime-web/package.json"
cat > "$STAGE/licenses/ONNXRUNTIME-MIT.txt" <<'ORT_MIT'
MIT License

Copyright (c) Microsoft Corporation

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
ORT_MIT
# Pin the model revision: reuse the committed pin, otherwise resolve it once.
REV="${P252_MODEL_REVISION:-}"
if test -z "$REV" && test -s "$DEST/P252-TTS-MANIFEST.json"; then
  REV="$(node -e 'process.stdout.write(require(process.argv[1]).model.revision)' "$DEST/P252-TTS-MANIFEST.json")"
fi
if test -z "$REV"; then
  get "https://huggingface.co/api/models/$MODEL_REPO" "$TMP/repo.json"
  REV="$(node -e 'process.stdout.write(require(process.argv[1]).sha)' "$TMP/repo.json")"
fi
BASE="https://huggingface.co/$MODEL_REPO/resolve/$REV/$MODEL_DIR"
get "$BASE/vi_VN-vais1000-medium.onnx" "$TMP/model.onnx"
get "$BASE/vi_VN-vais1000-medium.onnx.json" "$STAGE/voice-vi-vais1000.json"
get "$BASE/MODEL_CARD" "$STAGE/licenses/VOICE-VAIS1000-MODEL_CARD.txt"
cat > "$STAGE/P252-TTS-NOTICE.md" <<NOTICE
# CANVIO P252 on-demand Vietnamese voice: third-party notice
| Component | Version | License | Source |
|---|---|---|---|
| ONNX Runtime Web | $ORT_VERSION | MIT | https://github.com/microsoft/onnxruntime |
| piper-phonemize WebAssembly build (@diffusionstudio/piper-wasm) | $PIPER_WASM_VERSION | MIT | https://github.com/diffusion-studio/piper-wasm and https://github.com/rhasspy/piper-phonemize |
| eSpeak NG (compiled into piper_phonemize.wasm / .data) | as built upstream | GPL-3.0-or-later | https://github.com/espeak-ng/espeak-ng |
| Voice vi_VN-vais1000-medium (not redistributed here) | $REV | CC BY 4.0 (VAIS-1000 corpus) | https://huggingface.co/$MODEL_REPO/tree/$REV/$MODEL_DIR |

The phonemizer files in \`piper/\` contain GPL code. They run unmodified in a separate worker.
Voice attribution: VAIS-1000 Vietnamese speech synthesis corpus (CC BY 4.0),
https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus
Caveat: the model card states the voice was fine-tuned from Piper's en_US-lessac-medium; the Lessac /
Blizzard 2013 data behind that base voice is published for research use. Review this before commercial use.
NOTICE
node - "$STAGE" "$TMP/model.onnx" "$REV" "$MODEL_REPO" "$MODEL_DIR" "$PIPER_WASM_VERSION" "$ORT_VERSION" <<'NODE'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const [root,model,rev,repo,dir,piper,ort]=process.argv.slice(2),files=[];
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else{const b=fs.readFileSync(p);files.push({path:path.relative(root,p).split(path.sep).join('/'),bytes:b.length,sha256:sha(b)});}}})(root);
files.sort((a,b)=>a.path.localeCompare(b.path));
const weights=fs.readFileSync(model);
const manifest={format:'CANVIO_P252_TTS_MANIFEST',schemaVersion:1,packages:{piperWasm:piper,onnxruntimeWeb:ort},
 model:{id:'vi_VN-vais1000-medium',revision:rev,url:`https://huggingface.co/${repo}/resolve/${rev}/${dir}/vi_VN-vais1000-medium.onnx`,bytes:weights.length,sha256:sha(weights),license:'CC BY 4.0',redistributed:false},files};
fs.writeFileSync(path.join(root,'P252-TTS-MANIFEST.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify(manifest,null,2));
NODE
rm -rf "$DEST"; mkdir -p "$(dirname "$DEST")"; cp -a "$STAGE" "$DEST"

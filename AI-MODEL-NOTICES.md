# CANVIO local AI model and runtime notices

| Feature | Model | Upstream license | Purpose |
|---|---|---|---|
| P102 background removal | Orangebot/ormbg-ONNX | Apache-2.0 (model repository declaration) | User-triggered local background removal to transparent PNG |
| P105 depth estimation | onnx-community/depth-anything-v2-small-ONNX | Apache-2.0 (model repository declaration) | User-triggered relative depth map generation |
| P80/P59 transcription | Xenova/whisper-tiny | Apache-2.0 (model repository declaration) | User-triggered multilingual transcription |

## Local runtime and privacy boundary
- Transformers.js 3.8.1 and matching ONNX Runtime Web WASM files are self-hosted under `assets/p85/transformers/`, loaded from same-origin workers only after an explicit user action.
- Model weights are not included in the static site. The first use downloads the selected model from the model repository over HTTPS; subsequent availability depends on browser cache retention.
- Image/audio inputs are transferred to local browser workers. CANVIO does not call a paid inference API and embeds no API key or authorization token.
- The model repository's declared license must be preserved together with its upstream license file before model-weight redistribution. Model weights are not redistributed by this project.
- Quality is model-dependent: depth values are relative, not calibrated distances; background removal may need manual review around fine hair/transparent objects; transcription depends on speech/noise/accent and has no blanket accuracy guarantee.

## P252 on-demand Vietnamese voice
| Component | License | Delivery |
|---|---|---|
| Voice vi_VN-vais1000-medium (rhasspy/piper-voices, pinned revision) | CC BY 4.0, attribution: VAIS-1000 corpus | Downloaded from Hugging Face only after the user presses the download button; SHA-256 verified; not stored in git |
| ONNX Runtime Web 1.22.0 | MIT | Self-hosted under `assets/tts/ort/` |
| piper-phonemize WebAssembly (@diffusionstudio/piper-wasm 1.0.0) | MIT, **contains eSpeak NG (GPL-3.0-or-later)** | Self-hosted under `assets/tts/piper/`, run unmodified in a separate worker; source: https://github.com/espeak-ng/espeak-ng and https://github.com/rhasspy/piper-phonemize |

The voice model card states it was fine-tuned from `en_US-lessac-medium`, whose underlying Lessac / Blizzard 2013 data is published for research use. Review this before commercial use. Full notices: `assets/tts/P252-TTS-NOTICE.md` and `assets/tts/licenses/`.

## P299 — Chuẩn UX
Luật vùng chạm, focus, nhãn truy cập, cỡ chữ ô nhập, chuyển động tham khảo từ ui-ux-pro-max-skill (MIT, nextlevelbuilder). Màu hồng của nút được đổi sang xanh #2563eb cho khớp phần còn lại.

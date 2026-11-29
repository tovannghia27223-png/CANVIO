# CANVIO P252 on-demand Vietnamese voice: third-party notice
| Component | Version | License | Source |
|---|---|---|---|
| ONNX Runtime Web | 1.22.0 | MIT | https://github.com/microsoft/onnxruntime |
| piper-phonemize WebAssembly build (@diffusionstudio/piper-wasm) | 1.0.0 | MIT | https://github.com/diffusion-studio/piper-wasm and https://github.com/rhasspy/piper-phonemize |
| eSpeak NG (compiled into piper_phonemize.wasm / .data) | as built upstream | GPL-3.0-or-later | https://github.com/espeak-ng/espeak-ng |
| Voice vi_VN-vais1000-medium (not redistributed here) | 7d1912925c997866f80a3948d2122926c87a6058 | CC BY 4.0 (VAIS-1000 corpus) | https://huggingface.co/rhasspy/piper-voices/tree/7d1912925c997866f80a3948d2122926c87a6058/vi/vi_VN/vais1000/medium |

The phonemizer files in `piper/` contain GPL code. They run unmodified in a separate worker.
Voice attribution: VAIS-1000 Vietnamese speech synthesis corpus (CC BY 4.0),
https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus
Caveat: the model card states the voice was fine-tuned from Piper's en_US-lessac-medium; the Lessac /
Blizzard 2013 data behind that base voice is published for research use. Review this before commercial use.

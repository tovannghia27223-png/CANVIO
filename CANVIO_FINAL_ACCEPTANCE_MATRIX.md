# CANVIO 23.3.112 Studio Pro final acceptance matrix

| Gate | Automated evidence | Current acceptance boundary |
|---|---|---|
| P74/P81 Three.js r187/Draco/Meshopt/KTX2 | Vendor manifest SHA + hosted GLB load | Compression fixtures must pass hosted runner before marking decoder acceptance |
| P85 PostFX/OpenCV/dotLottie/Rive | P85 vendor manifest, WASM initialization, PostFX render, optical-flow clip | Experimental WebGPU Path Tracing; player runtime, not animation authoring |
| P80/P102/P105 inference | Hosted model inference reports | Synthetic inputs prove pipeline execution only, not model accuracy |
| P106 rendering | Chromium WebGL/SwiftShader | Software GPU only; physical GPU and target-device performance remain open |
| P107 portability | ZIP CRC, independent Asset Library import and rollback tests | No cloud Project Vault sync or physical two-device acceptance claimed |
| P125.4 split-asset storyboard ZIP | Node package/path/manifest checks + hosted Chromium ZIP integrity, image signatures and offline final-frame decode | Hosted synthetic WebM/desktop browser only; no audio, touch/mobile and long real-media performance remain manual |
| P145.2 shader transitions/FX | Standalone/embedded parity + hosted Chromium render endpoints and PNG smoke | SwiftShader/software rendering only; physical 60 fps and real-footage acceptance remain open; optional MP4 is video-only |
| P145.6 Offline SVG icons | 25 original icons, category/search/filter, preview, SVG/sprite/contact-sheet exports; Node + Chromium | Larger stock catalogue and creative review remain open |
| P145.7 Typography presets | Six system-font presets, bounded controls, CSS export and physical Playwright hit-test | No bundled commercial fonts; OS typography review remains manual |
| P145.8 Vector illustrations | Eight original SVG illustrations, four palettes, filter/preview/vector export; Node + Chromium | Starter pack only; not stock photography or a large illustration catalogue |
| P145.9/.10 Asset Search & Quality Gate | Read-only local search/filter and shared license/source/size/hash gate | Full live Asset Vault enumeration and hashing every uploaded binary require canonical provider |
| P132.1 local PDF page import | PDF.js 6.5.438 local vendor (189 SHA-verified files, Apache-2.0); Node contract 11/11; same-origin Chromium 8/8 for local page count, page validation, page-2 PNG handoff to existing Pixel input, correct canvas pixels, same-origin worker and zero page errors | One-page raster import only; editable PDF text/vector, password files, multi-page batch and representative customer PDFs remain outside automated acceptance. |
| P163.1.1 visible character-profile labels | P169 Chromium verifies visible labels for existing P163 profile controls, eight labelled Character Studio fields, Shared Core profile round-trip, preview/save/reset and mobile overflow; P143 source parity | Automated label/layout checks are not WCAG certification; keyboard, screen reader, 200% zoom and physical-device review remain manual. |
| P161.2 / P74.1 GLB camera-pose replay | Existing Three.js r187 viewer applies and reads back yaw/pitch/FOV; hosted GLB fixture replays P161 preset through Asset Library with nonzero X/Y/Z; OrbitControls damping flush; same-origin GLB and Draco/Meshopt/KTX2 decoder fixtures | Complex animated/multi-camera production GLBs, physical GPU/frame rate and target-device visual review remain manual. |
| P166.2 brief-to-Website Engine handoff | P160–P166 Chromium 32/32; delayed lazy-editor Node test; P131 sanitized body inserted into existing GrapesJS owner, scoped base/mobile rules in canonical CSS Manager, Shared Core metadata and native Website Engine save; no page errors | Output is a static landing page. Backend form submission, CRM, hosting/live publishing and authored customer Website project review are not included. |
| P239 Brief Pack | Chromium/Node verifies five project-scoped structured documents | Data documents with native editor routes; semantic poster/slide rendering remains a follow-up |
| P240 Magic Resize | Six bounded sizes, safe inset, collision report and SVG ZIP path | No semantic reflow of every complex design group |
| P241 CSV Data Merge | Bounded 500-row UTF-8/quoted CSV and placeholder merge | Current bulk output is SVG; batch PNG/PDF remain open |
| P242 .canvio bundle | Stored-ZIP CRC32, project SHA-256, secret-key scrub, explicit confirmation and bounded asset/project payload | Supported project documents/assets only; does not replace full IndexedDB/P170 portable backup |
| P243 Website Publish | SEO gate and explicit GitHub Contents API upload; token kept only in input/memory | Repo/branch must exist; Pages source settings and contact-form backend remain manual/open |
| P244 Caption & Voice | Canonical Video Engine text cues to SRT; browser SpeechSynthesis | Whisper quality and voice inventory require real Vietnamese/English review |
| P245 Beat Sync | Local onset proxy with 40 MiB / 5 min / 96 kHz / stereo bounds; non-destructive plan | Approximate onset suggestions, not a music-grade beat grid or auto timeline edit |
| P246 Review | Project-local pinned comments, snapshots and read-only share payload | Not Supabase multi-user/RLS/E2E cloud collaboration |
| P247 Performance/PWA | Navigation/resource metrics and existing Service Worker readiness | Full main-index code splitting and viewport/editor performance matrix remain open |
| P248 Local Models | Metadata catalogue, bounded SHA for small files and explicit loopback ComfyUI model inventory | No model downloads, model inference or physical GPU certification |
| P70 Stable release | Fourteen fail-closed manual gates | releaseCertified:false until every gate has reviewed production evidence |

## Required manual gates
1. HTTPS and supported browser matrix on deployed origin.
2. Native IndexedDB persistence, restore and quota behavior.
3. Real media recording/export A/V synchronization.
4. Whisper inference and transcription quality on representative labelled Vietnamese/English audio.
5. Keyboard, screen-reader and 200% reflow accessibility review.
6. Production CSP/CORS/COOP/COEP, worker MIME and security headers.
7. Real multi-track project timeline round-trip, undo/redo and recovery.
8. Real footage tracking and stabilization quality review.
9. User-selected AI provider output, licensing and provenance review.
10. Typography, font fallback, pagination, bleed and physical print/PDF review.
11. Offline OBJ package opened on a clean disconnected machine.
12. Physical target-device GPU/VRAM, performance and long-render testing.
13. Cross-origin backup/restore and independent-device recovery.
14. Rollback, release observability, alerting and production incident drill.

| P139.1 Motion Lab hierarchy/text animator | Node contract + centralized P143 source parity + hosted Chromium rendered-PNG comparison and snapshot round-trip | Real project/export review, precomp, word/range selection, advanced keyframes, motion blur and physical GPU/device performance remain manual. |

| P120/P126 local ComfyUI bridge | Node contract tests + hosted Chromium with local mock HTTP server (API workflow, upload, queue/history/view, Asset Library handoff) | Connector plumbing only; real ComfyUI, free custom-node/model licensing, GPU inference, RIFE/Real-ESRGAN/video quality and browser CORS remain manual. |

| P137.2 character/table styles | P137 Node + Chromium checks for one-paragraph text selection, five character presets, three table presets, HTML metadata and rehydration; P143 standalone/embedded parity | Cross-paragraph selection, nested character styles, formulas/merged tables/sort/filter and print pagination remain manual/out of scope. |

| P119.2 shared easing in P145.2 | Node loads actual P119 and P145.2 sources; Chromium verifies preset/custom Motion curve changes equal-progress transition output | Video Engine clip/keyframe easing, Website Engine/CSS timeline, real GPU and target-device export performance remain open. |

| P119.3 Video Engine keyframe easing | Node P119 preset/custom-Motion contracts; Chromium applies P119 to a real image clip, verifies motionAt output and existing snapshot restore; P143 source parity | Website Engine/CSS timeline, legacy curves outside P119 normalisation range, physical GPU and 60 fps target-device acceptance remain open. |
| P143.4 lexical global evidence | PR #83 post-merge #551 53/53; Pages #275; 32/32 parity, 14/14 scanner, 17/17 inventory verifier | Lexical candidates only; semantic data flow and Phase 3 staged extraction/rollback/offline/CSP remain open. |

| P119.4 Website Motion shared easing | Node derives six curves from CVEasingP119; Chromium checks import/apply/clear, canonical component attributes/styles, Website save hook and reduced-motion export; P143 34-pair parity | Real authored projects, production publish host/CSP, keyboard/screen-reader and physical device review remain manual. |

| P124.4 selected component layouts | Node/Chromium selected Grid/Stack/Row/Split, responsive CSS, whitelisted variants, existing CSS Manager/save path, P143 parity | No structural tree conversion, nested variants, drag/resize, complex user-project or assistive-technology certification. |

| P135.2 editable Pixel adjustment stack | Node PNG metadata/CRC/32-layer round-trip; hosted Chromium snapshot → reload → native restore and unchanged raster check; P143 standalone/embedded parity | Independent two-device/cloud sync, third-party PNG re-encoding, masks/local corrections, smart objects, clone/patch and liquify remain unverified/out of scope. |


| P249.HR1 native PPTX | Node VM + hosted same-origin Chromium; parse all XML/rels, verify editable text boxes, DrawingML table, embedded PNG and per-slide speaker notes | Real PowerPoint/LibreOffice open/edit/render and Vietnamese font layout remain manual; no native charts/transitions or embedded-font licence validation |
| P250.HR1 document → deck | Node parser/rules fixtures + Chromium compressed DOCX extraction, outline review and explicit approval into P239 Brief Pack | PDF real-world corpus, password/image-only PDFs, complex DOCX layout and AI opt-in path remain open |
| P251.HR1 HR templates | Six template families × six slides, three palette contract checks, placeholders and Brand Kit hook | Visual review for all layouts/palettes; bulk CSV export is not yet integrated |
| P255.HR1 HR privacy guard | Local synthetic fixtures for ID/phone/email/salary redaction and non-auto-edit bias suggestions | False-positive/false-negative review on real HR documents; legal compliance is not certified |
| P256 HR acceptance | Candidate browser path: document → approved outline → HR template → PPTX → guard | PARTIAL only: no narrated audio (P252), topic video (P253), personalized batch video/deck (P254), hardware timing/RAM acceptance or PowerPoint/LibreOffice review |
| P257–P283 Asset Library | Not included in this branch | OPEN; do not infer from P145.6–P145.10 starter assets that the full Asset Library exists |


| P253.HR1 topic-to-storyboard | Node rules fixture and hosted Chromium: five scenes, hook/three points/CTA, saved HR voice/caption metadata in P155 storyboard | Partial: no captured speech audio, no canonical Video Engine clip insert, no automatic user-asset selection workflow and no rendered short video |
| P254.HR1 batch welcome | Node max-500/aliases and archive contracts; browser 50-row preview and nested PPTX round-trip | Partial: generates one editable PPTX per employee; no personalized 15-second MP4/WebM, TTS capture or hardware-duration measurement |
| P252 narrated lesson | No new audio claim; P244 browser SpeechSynthesis playback remains present | OPEN until speech is captured as a durable local audio file/track with cancel/retry and export acceptance |

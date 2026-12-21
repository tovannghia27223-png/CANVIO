# CANVIO P70 — QA & Stable Release Candidate Report

**Date:** 2026-11-17  
**Candidate:** `23.3.84-p70` · **PhaseSuite:** `70.0.0` · **Base:** P67 / `23.3.81-p67`  
**Disposition:** P68–P70 source and Chromium checks pass. Fourteen manual gates remain OPEN. P70 is not CANVIO 1.0 Stable and is not production-certified.

## 1. Architecture / mutation boundaries

P68–P70 are additive. P68 builds a standalone HTML from user-selected OBJ geometry; it does not mutate the active project. P69 is read-only. P70 is a report-only fail-closed candidate gate. The existing Video Engine timeline, Project Vault, Asset Library, Layout Foundry, `CANVIO_81_MEDIA`, `CVZip` and restore parser remain the owners. No project database, alternate timeline, cloud service or background worker was added.

## 2. Static checks

| Check | Result |
|---|---:|
| Inline JavaScript syntax | **91/91 PASS** |
| Static HTML IDs | **504/504 unique** |
| Duplicate IDs | 0 |
| External `<script src>` references | 0 |
| P63–P67 module syntax + index synchronization | PASS |
| P68–P70 module syntax + index synchronization | PASS |
| Whisper worker syntax | PASS |
| Workflow YAML parse | PASS |
| P70 marker/title | `23.3.84-p70` |

The 504 IDs count includes the `canvio-p68-p70-main` inline script ID. Panel control IDs are created dynamically at runtime and are checked in browser smoke.

## 3. Regression evidence

| Suite | Result |
|---|---:|
| P47 integration / Bezier / restore / CRC fixtures | PASS |
| P48 | 26/26 |
| P49 | 35/35 |
| P50 | 27/27 |
| P55 | 49/49 |
| P56 | 27/27 |
| P57–P62 | 15/15 |
| P63–P67 | 18/18 |
| P68–P70 | **16/16** |

P55's standalone VM fixture reports some runtime-only flags unavailable in the isolated test context; the full browser smoke runs the integrated application and confirms the inherited runtime PhaseSuite flags.

## 4. Inherited browser regression

`tests/p63-p67/run-p63-p67-browser-smoke.py` runs the actual P70 `index.html` while exercising the P63–P67 paths. Chromium 144.0.7559.96: **43/43 PASS**. It covers SPA routing, P57–P62 diagnostics/gates, archive preflight, track controls/WebVTT, synthetic WebM/MP4 encode/decode and cancel/retry, canonical timeline bridges/group/ripple/snap, local tracking fixtures, SVG asset transfer, typography/print preflight and viewport widths. The P70 title observer is verified not to revert to P42.

## 5. P68–P70 browser smoke

`tests/p68-p70/run-p68-p70-browser-smoke.py` runs actual P70 source in Chromium 144.0.7559.96. **16/16 PASS**, including:

- P70 build marker and title survive legacy title observers.
- P68–P70 control panel mounts on Video Engine; PhaseSuite flags are all true.
- A tetrahedron OBJ fixture parses and packages into single HTML with all six offline preflight checks passing.
- P69 read-only DOM/resource audit and browser frame sample complete. The observed P70 DOM scan was 13,466 nodes in this test fixture; this is a diagnostic count, not a performance failure by itself.
- P70 report lists fourteen pending gates; `releaseCertified:false`; the asynchronous P62 check is not auto-run by the summary.
- Exported offline viewer renders visible mesh pixels, toggles wireframe, resets view and emits zero browser errors or network requests.
- 375 px viewport has no horizontal overflow; zero uncaught page errors and zero console errors.

## 6. P68 / P69 scope limitations

P68 accepts only geometry-only Wavefront OBJ, up to 5 MiB, 100,000 vertices and 12,000 triangles. MTL, materials, textures, GLB/GLTF, FBX, STL, rigged animation and full Three.js Website scene packaging are not supported. Chromium smoke verifies a generated package in an isolated browser document; a clean-machine test with the network physically disabled remains pending.

P69's canvas/image/video bytes are estimates based on surface dimensions. Resource Timing and `performance.memory` may be missing or incomplete. The frame sample is short and device-specific. It is not a profiling suite and does not automatically change cache, media, project or DOM state.

## 7. Fourteen manual acceptance gates — OPEN

| Gate | Evidence required |
|---|---|
| HTTPS browser matrix | Chrome, Edge and Safari on production-like HTTPS |
| Native persistence | IndexedDB save/close/reopen, quota and ZIP restore |
| Real media | Full export decode, duration, real audio/video synchronization |
| Whisper | Real Vietnamese/English inference, cancel, retry, unload |
| Accessibility | Keyboard, screen reader, contrast, focus, true 200% zoom/reflow |
| Hosting/security | Pages, CSP, CORS, HSTS, MIME/cache headers and worker path |
| Real timeline project | MotionCut/Shape transfer, ripple/group/undo/redo and locks |
| Real tracking | Representative footage, occlusion, camera motion and stabilization quality |
| AI/provider | Real provider output, CORS/rate limits, provenance and licensing |
| Typography/print | Target fonts, pagination, physical bleed/crop and printer/PDF workflow |
| Offline 3D | Open OBJ HTML on a clean machine with network disabled |
| Target performance | Large projects and minimum supported hardware |
| Cross-origin recovery | Backup/restore on same and new origin with value checks |
| Release operations | Rollback, error logging and post-release observability |

## 8. CI / delivery

The hosted workflow pins Node.js 24 and Actions by immutable commit, verifies the exact P70 `index.html` SHA, audits scripts/IDs, runs retained regressions and both Chromium smoke suites.

- PR [#8](https://github.com/tovannghia27223-png/CANVIO/pull/8) was merged into `main` (merge commit `917792742d1a8e3b13307162eebb5bc3cbe20e40`).
- Main release workflow [run #47](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44110607967) completed successfully. Both validation/package and deployment jobs succeeded; all listed validation, regression and Chromium smoke steps passed.
- Workflow #47 validated commit `0217c253b36a145b979397cafa785fdd5232ec3d`; the workflow promotion produced current `main` head [`93d4840`](https://github.com/tovannghia27223-png/CANVIO/commit/93d484037ca8a00f49cd07e44e702f03964e0b4e).
- GitHub Pages [run #92](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44110606281) succeeded for the validated commit; final deployment [run #93](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44110828590) succeeded for current `main`.

The green workflow/deployment result confirms the hosted pipeline completed. It does not establish real-browser runtime acceptance, real media/Whisper behavior, accessibility, production security headers or the other manual gates listed above. Those remain open pending evidence on the target environment.

## 9. Final disposition

P70 is the CANVIO 1.0 Stable Release Candidate integrated on `main` and deployed through the successful GitHub Pages workflow described above. `window.CANVIOStableRelease.inspect().releaseCertified` remains `false` by design. Fourteen manual gates remain open. Do not label the product CANVIO 1.0 Stable or production-certified until those gates are evidenced, reviewed and approved.


### 2026-11-17 — Previous hosted verification (run #46)

- CANVIO Node.js 24 workflow [run #46](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44104323930) completed successfully for validation and deployment jobs. The validation job completed every listed step, including exact P70 source verification, retained regression suites, both Chromium smoke suites and source promotion.
- Workflow #46 validated the candidate at head SHA `d14096255e16dfad4ce70260914c837f4bd7dd5c`. The current `main` head is [`3e6be7e`](https://github.com/tovannghia27223-png/CANVIO/commit/3e6be7e2653a1f5d999ece355236a6bf4e8738e5).
- GitHub Pages [run #91](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44104556386) completed successfully for that current `main` head.
- This updates hosted pipeline evidence only. It does not close any of the fourteen real-world acceptance gates or certify CANVIO 1.0 Stable.


### 2026-11-17 — Latest hosted verification (run #47)

- CANVIO Node.js 24 workflow [run #47](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44110607967) completed successfully. Both jobs succeeded and every listed validation/package and deployment step completed successfully.
- Current `main` is [`93d4840`](https://github.com/tovannghia27223-png/CANVIO/commit/93d484037ca8a00f49cd07e44e702f03964e0b4e). GitHub Pages [run #93](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44110828590) completed successfully for this promoted commit.
- Pages [run #92](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44110606281) also completed successfully for the workflow-validated documentation commit. Application version remains `23.3.84-p70`.
- Fourteen real-world acceptance gates remain OPEN. Workflow success does not certify native persistence, real A/V sync, real Whisper inference, WCAG acceptance, production headers or target-device/project acceptance.


### 2026-11-17 — Latest hosted verification (run #50)

- CANVIO Node.js 24 workflow [run #50](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44113215411) completed successfully. Build and deploy jobs both passed. P47 fixtures; P48 26/26; P49 35/35; P50 27/27; P55 49/49; P56 27/27; P57–P62 15/15; P63–P67 18/18; and P68–P70 16/16 all passed.
- Chromium smoke: inherited P63–P67 43/43; P68–P70 16/16. Static audit: 91/91 inline scripts parse; 504/504 IDs unique; zero duplicate IDs or external script sources.
- The workflow verified all 57 manifest entries, including SHA-256 and byte counts. Main promotion is `b1c0ecf8e080beafc5f96f357efbbcaddad1444c`; GitHub Pages deployment [run #98](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44113545232) succeeded for that promoted `main`.
- Browser regression reports are now uploaded as GitHub Actions artifacts; the tracked reports are restored before manifest calculation. Only a changed manifest can be committed by the workflow, so smoke output does not create repeated source commits.
- Fourteen real-world acceptance gates remain OPEN. P70 remains a Stable Release Candidate, not production-certified.


## Báo cáo tích hợp Slideshow / Depth AI / 2.5D / Preset — 2026-11-18

Phạm vi: nhánh ứng viên `canvio/23-3-111-github-runtime-ci`; không thay thế trạng thái production/main.

| Hạng mục | Tích hợp trong mã nguồn | Kiểm thử đã xác nhận | Trạng thái / giới hạn |
|---|---|---|---|
| Slideshow / Ken Burns (P104) | Chọn ảnh từ Asset Library; tạo clip ảnh trong Video Engine canonical; keyframe zoom/pan có seed ổn định; fade; một lần Undo; giới hạn 24 ảnh, 5 MiB/ảnh, 40 MiB/lượt. | Có 16 local assertions trong `CANVIOKenBurnsSuite.tests()`; chưa có kết quả chạy riêng trong hosted browser ở run này. | Đã tích hợp mã. Chuyển động là 2D; GIF dùng frame đầu; khung xuất hiện khóa 16:9; chưa xác nhận nghiệm thu với media/dự án thực. |
| P105 Depth Anything AI | Worker riêng `assets/canvio-depth-worker.js`; Depth Anything V2 Small ONNX; user-triggered; backend WebGPU → WASM q8; runtime Transformers.js/ONNX WASM self-hosted; giới hạn ảnh 1 MP; ghi ảnh nguồn và depth map vào Asset Library. | Source-contract P105/P102 worker check PASS trong hosted run #45. Hosted browser real ONNX inference đang được chạy lại ở run #46. | Đã tích hợp mã; chưa kết luận inference thực tế cho đến khi run #46 hoàn tất. Model weights được tải khi người dùng chủ động bấm chạy; không tự tải lúc boot. |
| P106 2.5D Parallax | WebGL depth-displacement shader dùng ảnh nguồn + depth map; preview, điều chỉnh strength/duration, xuất WebM vào Video Engine; fallback Ken Burns 2D khi WebGL không sẵn sàng. | Source-contract tích hợp PASS trong run #45. | Đã tích hợp mã. Software WebGL/SwiftShader không chứng minh GPU vật lý; chưa nghiệm thu trên thiết bị/GPU mục tiêu. Fallback 2D không được ghi nhận là 2.5D. |
| P107 Asset Preset / chuyển preset | ZIP portable gồm đúng `manifest.json`, `source.png`, `depth.png`; kiểm tra CRC32, PNG chunks/dimensions, ZIP STORE, path traversal/encryption/extra entries; import vào Asset Library hiện có; rollback asset mới nếu ghi asset thứ hai thất bại. | Hosted Node round-trip PASS 6/6 trong run #45: parse ZIP, giữ strength=0, dimensions độc lập, reject ZIP sai, import Asset Library, rollback khi lỗi ghi. | Portable file transfer đã kiểm thử. Không có cloud sync/Project Vault server sync; chuyển sang thiết bị khác bằng xuất ZIP rồi nhập thủ công. |

### Bằng chứng hosted gần nhất

- Run #45: [GitHub Actions](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44306334901) — P47–P70 regression PASS; integrated source contracts PASS; P107 ZIP round-trip 6/6 PASS. Browser stage phát hiện lỗi thụt lề trong harness Python, không phải lỗi assertion của P107.
- Run #46: [GitHub Actions](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44306542913) — chạy lại hosted browser acceptance sau khi sửa indentation; trạng thái cần xác nhận từ kết quả cuối cùng.
- Không tuyên bố GPU vật lý, đồng bộ cloud/hai thiết bị hoặc production acceptance khi chưa có bằng chứng tương ứng.

## Hosted runtime verification — CANVIO 23.3.111

The GitHub-hosted Node 24 runner provisions same-origin Three.js r187 and P85 runtimes, verifies every vendored file against SHA-256 manifests, checks extracted module/worker syntax, runs P47–P70 regressions, validates P107 ZIP import rollback and runs Chromium against a same-origin HTTP origin. Browser inference checks execute actual P80 Whisper Tiny, P102 ORMBG and P105 Depth Anything ONNX WASM workers using synthetic test data; this verifies execution plumbing, not accuracy on real user data. SwiftShader is software, not a physical GPU. Real two-device Project Vault synchronization is not claimed. P70 remains releaseCertified:false with fourteen manual acceptance gates open.


## 2026-11-20 continuation audit — documentation checkpoint

- Reviewed current GitHub main commit `9290d128ca553b06195500d37210c8ffcc45dbbb` and the current Guide, Roadmap, Progress Report, QA Report and Manifest.
- Confirmed P131.2's latest source change is limited to the P66 SVG ingestion path delegating to `CANVIOSecurity.sanitizeSvg`. This does not establish that every import/export path is sanitized.
- Confirmed P127 capabilities and limitations as recorded in the Roadmap: edit plan, quality gate/EDL, silence-cut UI, LUFS measurement and text templates are partial implementations; real-media/audio acceptance and advanced director behavior remain open.
- No new runtime tests were executed in this checkpoint. The combined status response for commit `9290d128ca553b06195500d37210c8ffcc45dbbb` returned an empty status list; therefore no new CI PASS is claimed.
- Manifest was not manually rewritten because a trustworthy full-file SHA-256/package rebuild was not performed. The repository workflow must refresh manifest entries after any subsequent tracked-file update.
- Release disposition remains BLOCKED pending real-world acceptance; do not call CANVIO 1.0 Stable or production-certified.


## CI follow-up — missing ffmpeg dependency (2026-11-20)

- Root cause from failed hosted run [#116](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44689280423): all preceding source contracts, P131 browser security checks, 48-page navigation smoke, P127 UI smoke and P85/GLB runtime checks passed; the job failed only when `tests/p127/run-p125f-browser.py` attempted to spawn `ffmpeg`, which was not installed on the Ubuntu runner.
- Workflow fix committed at `ccd4f2a0c9d17e617e4cfb09c4ff2cbaaff8e755`: add `ffmpeg` to the existing apt-provisioned native test utilities alongside `zip`. This should unblock the P125.1 real-browser test; it is not yet a PASS until the new hosted run completes.
- Existing run #116 remains FAILED. Do not rewrite its conclusion or report the workflow fix as validated before the rerun.


## 2026-11-20 — Hosted runtime verification after ffmpeg repair

- Candidate: `23.3.111-github-runtime-ci`; runtime workflow [#125](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44692957703) completed **success** on source SHA `6a003524a1a46a9254035361303a779d9f4401b9`. All steps in the `verify` job completed successfully, including native test utility provisioning, source/module audits, P47–P70 regressions, P107 ZIP round-trip, Chromium runtime checks, documentation/manifest refresh and artifact upload.
- P125.1 browser acceptance completed after provisioning `ffmpeg`; the earlier run #116 remains failed in history, but the dependency repair is now verified by run #125.
- P131: source/VM suite 18/18; browser sanitizer/app smoke completed, with 18/18 app-smoke assertions and no page errors. This is evidence for the tested SVG/HTML payloads and current UI path, not blanket certification of every legacy import/export format.
- P127: Edit Plan 13/13; Quality Gate/EDL 14/14; P127.3 LUFS, P127.5 templates and P125.1 source tests report OK; P127 browser UI smoke 18/18 with no page/console/navigation errors. Real user audio/video quality, true peak and Whisper-directed editing remain unverified.
- P107 portable ZIP round-trip 6/6, including strict ZIP rejection, Asset Library import and rollback.
- Three.js r187 vendor set (29 files) and P85 vendor set (23 files) passed SHA-256 manifest verification. Hosted Chromium decoded uncompressed, Draco, Meshopt and KTX2 GLB fixtures; initialized P85 renderer/OpenCV/dotLottie/Rive runtimes; rendered PostFX; and processed a short synthetic/local optical-flow clip. P106 used ANGLE SwiftShader software rendering, not a physical GPU.
- Manifest generated by the workflow: candidate `23.3.111-github-runtime-ci`, 184 files, index SHA-256 `a371b7ebbdfce8632c69e49ad836232fddf9734a41c86d0399cccaa5f1994cbf`, `releaseCertified:false`, 14/14 P70 manual gates pending. Artifact `CANVIO-23.3.111-GITHUB-RUNTIME-VERIFIED-125` (21,310,667 bytes; SHA-256 `7f912f905db6158f77671b91205d912cfd8d72a0d5d4d80d8c61acaaaa0815d2`).
- GitHub Pages workflow [#145](https://github.com/tovannghia27223-png/CANVIO/actions/runs/44692957814) completed **success** for source SHA `6a003524a1a46a9254035361303a779d9f4401b9`. The hosted runtime workflow subsequently committed its verified build/QA output as `ebc7331361f4215bdd14366c07e4748a955b233d` (`build: commit verified CANVIO 23.3.111 runtimes and QA`).
- Release remains **BLOCKED_PENDING_REAL_WORLD_ACCEPTANCE**. Do not close the fourteen manual gates or claim CANVIO 1.0 Stable / production-certified from this CI result.


## P127.7 / P145 continuation — hosted verification #136

- Candidate branch added `canvio-p127-duck.js` and embedded lot `canvio-lot127k` into canonical `index.html`. P127.7 unit regression passed 7/7; it uses subtitle cues from text track 3 and writes a bounded volume envelope to one existing audio clip using the canonical Video Engine commit/undo path. Lock refusal and commit rollback are covered.
- Workflow #136 completed SUCCESS: integration step, inline JavaScript syntax/HTML audit, established P47–P70 regressions, integrated source contracts, P107 ZIP round-trip, hosted Chromium same-origin acceptance, P85/ONNX runtime acceptance, P145 core/SFX browser checks, P136/P134/P138 browser checks, manifest refresh and source package.
- P145.1 core and P145.3 synthetic SFX are verified within the exercised tests. This does not mean the entire P145 Content Factory is complete. Shader transitions, curated offline music/SFX, template factory, icon/font/stock packs, full quality gate and unified search remain open.
- P127.7 still needs hands-on review with real subtitle/music projects and listening tests. P70 release certification remains false; fourteen manual gates are pending. No cloud/two-device sync, physical GPU or production certification is claimed.

Workflow: https://github.com/tovannghia27223-png/CANVIO/actions/runs/44747203664


## Documentation refresh verification — workflow #137

- Workflow #137 completed SUCCESS after the Guide, Roadmap, QA and acceptance documentation were updated. The source/index candidate remains the same P127.7-integrated build already validated by workflow #136; this second run re-executed the hosted candidate pipeline and regenerated the manifest/package.
- Keep P70 release certification false and all fourteen manual gates pending until real-world evidence is reviewed.

Workflow: https://github.com/tovannghia27223-png/CANVIO/actions/runs/44747930420

## P145.2 shader verification

The candidate workflow runs standalone/embedded source parity and API tests for the nine transitions, eight shader FX plus the no-effect option, bounded resolution and P79 muxer handoff. Hosted Chromium smoke verifies the Video Engine panel, all transition start/end frames, crossfade midpoint, module checks and PNG download. This exercises WebGL through CI SwiftShader or the documented Canvas2D fallback; it does not certify physical GPU performance, a 60 fps target on mid-range hardware, user-footage visual quality or MP4 H.264 availability on every browser. MP4 output is a short video-only transition segment with no audio.


## P145.4b — Official embedded music preview

- Added standalone/embedded parity and unit assertions for YouTube, Spotify, SoundCloud, unsafe protocol rejection, host/path validation, cue formatting and no-autoplay defaults.
- Added hosted Chromium smoke for Asset Library mounting, saved cue selection, official privacy embed host, sandbox/referrer policy, cue display, stop/teardown and uncaught page errors.
- Limits: no provider network playback is asserted in offline CI; the test validates the generated official iframe URL and local integration only. Provider availability, user account restrictions and actual playback/listening remain manual checks.


## P145.4 local background music composer — hosted candidate checks added

- Unit suite covers four presets, BPM/bar clamps, chord progression, deterministic mood plans, PCM WAV header/format and peak normalization.
- Hosted browser suite renders all four moods with OfflineAudioContext, checks non-silent output, -1 dBFS peak normalization, 4-bar duration at 96 BPM, imports WAV via the canonical Video Engine importer, downloads/decodes WAV using ffprobe, and exercises loop preview/stop.
- This is procedural synthesized music, not a curated/licensed music library. Listening quality, musical suitability and mix review on actual user projects remain manual.


## P125.2 Scroll Storyboard — hosted acceptance

- Unit tests cover caption range clamping, text limit, position/animation allow-lists and drag-order data behavior.
- Chromium test extracts a generated video, opens editor, edits/adds captions, sets position/animation, parallax/easing and exports standalone HTML. It checks scroll mapping, caption settings and reduced-motion fallback.
- P125.1 browser test now follows the two-stage extraction/editor/export flow. Real-project and physical touch/mobile review remain manual.

## P136.2 Bezier smoothing — hosted acceptance

- Unit checks cover optional cubic output, default compatibility, finite/clamped coordinates and preserved layer/loop counts.
- Chromium smoke keeps the existing unsmoothed pixel round-trip baseline and exports a second 65% smooth SVG; checks the slider, cubic paths and script-free safe SVG.
- Review on diverse production artwork remains manual.


## P145.5 Template Factory — hosted acceptance

- Unit checks cover five template types, rendering, XSS-like text escaping, field bounds, palette allow-list, offline output and validated JSON round-trip/rejection.
- Hosted Chromium run #44773327159 passed its candidate workflow, including Template Factory browser coverage for Asset Library mount, presets, escaped preview, local save, standalone HTML export, JSON import/export and local persistence.
- Manual typography/print proof and native Poster/Slide document integration remain open. Browser-local template persistence is not cloud synchronization.

## P131 — export-boundary hardening hosted acceptance

- P67: tested script/iframe/event-handler/javascript URL removal while retaining safe visible text, safe HTTPS links and cleaned inline CSS.
- P145 Content Factory: tested shared P131 key redaction before text/HTML/JSONL Blob creation, fail-closed behavior and redaction count.
- P73 Offline Website: tested final HTML redaction and refusal to package without P131 redactor; package report includes redacted count.
- Source-contract test validates P67/P73/P145 standalone owners and sync configuration. Hosted workflow run #44774969271 passed before the merge-base-only refresh.
- Manual acceptance remains for hostile HTML/PPTX/ZIP importers, archive-bomb quotas on every import route and deployment HTTP CSP headers.

## P136.3 — Single-line Stroke Trace tests added

- Unit suite now checks optional filled Bezier output plus stroke-only output (fill="none"), rounded line ends, reduced skeleton pixel count, stroke-width clamp and invalid-input rejection.
- Hosted Chrome suite runs existing filled trace round-trip, checks Bezier export, then selects Stroke mode, verifies preview/status and downloads a static open-path SVG without filled colour layers.
- Synthetic fixture demonstrates the code path on high-contrast artwork only; complex illustrations, photographs, handwriting and print production remain manual review items.

 
## P132.2 APNG — automated coverage added
- Unit checks cover PNG signature/IEND, APNG frame/play counts, sequence layout, IDAT/fdAT placement, CRC-32 on every chunk, frame delay and invalid/oversize rejection.
- Hosted Chromium test downloads both GIF and APNG from the Video Engine UI; FFprobe checks codec, width and decoded frame count for each.
- Synthetic timeline fixture only. Real timeline footage, transparency gradients, long animations and memory/performance on ordinary devices remain manual.


## P127.2 — Caption-guided Director hosted acceptance

- Node checks cover subtitle cue filtering, pause-boundary analysis, valid/invalid clip selection and bounded motion/keyframe output.
- Hosted Chromium test imports a generated 5-second WebM with deterministic 440 Hz audio bursts separated by silence, seeds caption cues, verifies the pause report, applies/persists punch-in keyframes, runs the canonical AutoCut route and checks Undo availability.
- The synthetic audio fixture is a deterministic UI/code-path test only. Whisper transcription accuracy, real speech, face tracking, multi-speaker editorial decisions and human review on project footage remain manual acceptance.


## P125.4 — Split-asset ZIP acceptance (rebased to current main)

- Added a dedicated Node suite for P125.1 source/embedded parity, allow-listed relative image paths, unsafe-path fallback, manifest creation and separate binary image entries.
- Added hosted Chromium acceptance using a generated synthetic WebM. The test exports ZIP, checks ZIP integrity and image signatures, extracts the package and opens the HTML via file://, scrolls to the last frame and waits for its relative image to decode (naturalWidth > 0).
- The current 1–50 MB control is explicitly documented as an encoded-frame data budget. Final ZIP bytes are reported separately; manifest records frame bytes and package structure.
- Hosted runtime run #271 (2026-11-20, GitHub Actions run 44798663309) passed the P125.4 Node package suite (14 assertions) and Chromium acceptance. Browser checks passed ZIP integrity, manifest/README presence, separate image files and image signatures, relative frame references, final-frame scroll and final relative-image decode; no page errors were reported. This later run supersedes the initial #255 confirmation. The synthetic WebM/desktop browser scope does not replace real-media/mobile acceptance.
- Manual acceptance remains for real user footage, audio requirements, mobile/touch controls and large-file memory/performance.


## P145.6–P145.10 — Asset Library candidate test plan (rebased to current main)

- P145.6 Node/browser tests: 25 icon catalogue and unique IDs, category/search, preview, safe standalone SVG, sprite and contact sheet; verifies no remote assets and no uncaught page errors.
- P145.7 Node/browser tests: six presets, numeric bounds, local font support reporting, CSS output without remote fonts, live preview and physical Playwright mouse clicks on Apply/preset controls. The card is intentionally excluded from the global `.card` tilt observer.
- P145.8 Node/browser tests: eight illustrations, four categories/themes, SVG palette resolution, category/search, preview, individual export, sprite and contact-sheet output.
- P145.9/.10 Node/browser tests: shared license/source/size/hash gate, duplicate hash behavior, search/type/status filters, read-only behavior and local provider fixture.
- Root-cause history: run #263 failed P145.7 because the global MutationObserver tagged every `.card` under `#page-assets` with `data-tilt`; pointer movement rotated the typography panel and caused the real Playwright click to be intercepted. A z-index-only patch failed. Current branch removes the `.card` class from the P145.7 shell and the regression test asserts no `data-tilt`/transform while still using a physical click.
- Status: hosted runtime run #298 (`44800999215`) completed success on the current-main rebase. P145.6 9/9, P145.7 7/7, P145.8 11/11, P145.9/.10 8/8 Node suites passed; the four Chromium suites returned `failed: []` and `pageErrors: []`.
- Live vault boundary: browser fixtures use a test provider. Production asset listing and hash coverage are not certified until a canonical live provider is wired and reviewed.


### P145.6–P145.10 — prior hosted run #276 evidence (2026-11-20)
- Superseded pre-rebase branch run #276 (`44799265880`) completed success. Node suites passed: P145.6 9/9, P145.7 7/7, P145.8 11/11 and P145.9/.10 PASS. All four hosted Chromium suites returned no failed assertions and no uncaught page errors.
- P145.7 specifically passed the real Playwright pointer interaction after replacing the `.card` shell with the dedicated `cv1457-card` wrapper. This confirms the global tilt pointer-interception fix on that branch.
- The newer current-main run #298 includes the P145.9/.10 insertion-order correction after P145.8 and supersedes this historical pre-rebase result.


### P145.6–P145.10 current-main hosted QA — run #298 (2026-11-20)
- Workflow #298 (`44800999215`) completed success (all 33 job steps closed; commit-on-branch is skipped for pull_request events by design). Candidate restoration, source/module integration, Three.js r187 and P85 SHA manifests, module extraction, full HTML/inline-JS audit, P47–P70 regression suites and P107 portable ZIP tests passed.
- Node results: P145.6 9/9, P145.7 7/7, P145.8 11/11, P145.9/.10 8/8.
- Chromium results: P145.6 icon preview/search/download/sprite/contact sheet; P145.7 system typography presets, live controls, CSS export and real mouse interaction; P145.8 eight illustration cards/theme/search/vector exports; P145.9/.10 read-only search, provider fixture, license/hash gate and filter behavior. All four suites reported `failed: []`, `pageErrors: []`.
- Same-origin GLB Draco/Meshopt/KTX2, P85 runtime and synthetic P80 Whisper/P102 ORMBG/P105 Depth Anything ONNX worker inference completed successfully. This validates execution plumbing on synthetic data and CI renderer only, not production model accuracy or physical GPU/performance.


## Main-branch consolidation — PR #32 and #33 (2026-11-21)

- PR #32 merged P125.4 to `main` (merge commit `0f485fcfbdcc19cc19acf09320ee90eaefd46e17`). Hosted run #271 (`44798663309`) passed 14 Node assertions and the offline Chromium ZIP round-trip, including the final relative-image decode check.
- PR #33 merged P145.6–P145.10 to `main` (merge commit `4f56fcb002e4ef9f10c08b7fc920c50457ecc6e1`). Hosted run #298 (`44800999215`) passed P145.6 9/9, P145.7 7/7, P145.8 11/11, P145.9/.10 8/8; all four Chromium suites had `failed: []` and `pageErrors: []`.
- Current post-merge main build commit: `782aa562f5341172330d114ccb21a3269efbbb37`. Mainline workflow #282 (`44799501341`) concluded success. The candidate-branch commit step was skipped because the run was PR-triggered; it is not counted as a failure.
- Remaining non-automated scope: canonical live Asset Vault provider coverage/hash verification, real user media, mobile/touch, OS font/print review and the fourteen P70 production acceptance gates. None is certified by synthetic CI fixtures.

## P132.3 Animated WebP — corrective verification in progress (2026-11-21)

- Original run #300 (`44804824106`) failed only at the WebP browser assertions: the test interpreted RIFF chunks as size-then-FourCC instead of FourCC-then-size; ffprobe recognized the WebP codec but did not provide dimensions or frame count. GIF/APNG and all P145 browser suites in that same run passed with no page errors.
- Corrective branch fixes RIFF chunk parsing, validates RIFF byte length, VP8X animation/canvas flags, ANIM and exactly ten ANMF chunks, checks each frame contains a VP8/VP8L image subchunk with matching dimensions and positive duration, and asks Chromium `createImageBitmap` to decode the downloaded WebP.
- The test derives expected output height from the actual `#vtCanvas` aspect ratio. ffprobe output is retained as diagnostic metadata only, not used as a pass/fail check where the runner cannot report animated WebP frame count.
- Status: implementation and browser test are rebased to current main; corrected hosted result pending. Do not mark P132.3 accepted until the full hosted workflow succeeds.


### P132.3 run #303 diagnosis
- The corrected parser verified valid RIFF size/chunk traversal, VP8X animation flag, ANIM, 10 ANMF frames, 10 VP8 frame payloads, dimensions 200×113 and 200 ms per frame. Chromium `createImageBitmap` returned `ok:true`, width 200, height 113; no page errors.
- CI failed only because `webpChromiumDecoder` still compared height with 200 instead of the already-derived `expected_height` (113). That assertion is corrected. ffprobe logs “image data not found” and width 0 for WebP on this runner, while Chromium decodes it; ffprobe is no longer a required pass/fail check. Corrected rerun pending.


## P132.3 final verification — hosted run #304 PASS (2026-11-21)

- Corrected candidate on PR #36 completed workflow #304 (`44809678883`) with job `verify` conclusion `success`; browser/runtime acceptance passed.
- WebP checks: download/status/button reset, RIFF+WEBP signature and declared RIFF size, chunk walk and padding, VP8X animation flag/canvas dimensions, ANIM, exactly 10 ANMF frames, each with VP8 payload, 200×113 per-frame dimensions, 200 ms delay and Chromium `createImageBitmap` decode all true. Browser report ended with `pageErrors: []` and `failed: []`.
- GIF and APNG controls, signatures and decoding also passed. Workflow-wide HTML/JS audit, P47–P70 regressions, integrated source contracts/P107 ZIP round-trip, vendor SHA verification, compressed GLB fixtures and same-origin P85/ONNX/worker browser acceptance passed.
- Hosted artifact `CANVIO-23.3.111-GITHUB-RUNTIME-VERIFIED-304` uploaded (21,573,301 bytes). Human acceptance still needed for actual footage, alpha/color profile, mobile browser support and long-form memory/performance; P70 remains uncertified.


## P145.10 — local Asset Library SHA-256 (rebased candidate; 2026-11-21)

- Confirms native local owner `CV.assets.list()` / `CV.assets.addBlob()` and existing `LS('assets')` persistence; earlier wording that the provider itself was missing is corrected.
- Adds manual byte-level SHA-256 for base64 data URLs. Results are session-only and passed into the shared quality gate; no asset mutation or metadata write.
- Bounded at 40 rows, 25 MiB per file and 64 MiB aggregate. Unsupported or over-budget items remain unverified. No network/upload/background scan.
- Original PR #37 run #305 (`44811157725`) passed full hosted runtime and Chromium acceptance. Rebased current-main run pending.



## P136.4 — SVG pattern fill test coverage (candidate; 2026-11-21)

- Added six local SVG pattern fills (dots, diagonal, grid, cross, wave, checker) per traced colour layer; default none preserves the prior vector SVG. Pattern is disabled in single-line Stroke mode.
- Node test suite extends CVTraceP136.tests() while retaining standalone/embedded parity; assertions cover exact default output parity, one local pattern definition/reference per colour path, static/self-contained SVG and invalid preset fallback.
- Hosted Chromium test exercises the actual Image Studio control, downloads SVG, checks defs/pattern and local fragment references, awaits preview decode, and verifies single-line Stroke remains usable with pattern disabled.
- Status: source and test changes are on work/p136-pattern-fill-20261121; hosted workflow result pending. Do not mark accepted until both Node and Chromium checks pass.



## P136.4 — final hosted verification PASS (run #312, 2026-11-21)

- PR #39 merged at `1eb4129f4252b31c41f819d23f1cd9dd02948d68`. Workflow #312 (`44813838108`) completed success; 33 steps, no failures.
- Node P136 tests and Chromium pattern-preview/download checks passed. Full workflow also passed source extraction/syntax, complete HTML/inline-JS audit, P47–P70 regression, integrated source contracts, genuine P107 ZIP round-trip, pinned Three.js r187/Draco/Meshopt/KTX2 and P85 vendor checks, and same-origin GLB/P85/ONNX worker browser acceptance.
- Artifact `CANVIO-23.3.111-GITHUB-RUNTIME-VERIFIED-312` uploaded at 21,583,636 bytes. Browser uses software SwiftShader, not physical GPU; model inference workflow_dispatch tests were not run. P70 remains blocked with 14 manual gates pending.

## P131.3 — Safe HTML import candidate (2026-11-21)

- Standalone security hub adds bounded `prepareHtmlImport` and async `importHtmlText`; local user file picker restricted to .html/.htm and text/html/application/xhtml+xml. Hard cap 5 MiB.
- Uses existing allow-list sanitizer, removes remote image/source URLs but keeps local raster data URLs, strips active HTML and confirms before adding to current Website Engine. Uses only `CVWeb.addComponents` and `CV.engines.web.save`.
- Workflow explicitly syncs standalone/embedded lot before P131 parity tests. New browser assertions cover safe content, removed scripts/handlers/forms/iframes, remote asset stripping, save result, save failure reporting and actual file picker path. Hosted result pending; do not merge until full P131 workflow passes.



## P131.3 — final hosted and mainline verification PASS (2026-11-21)

- PR #41 merged at `1ac185d7aea7b14ad13a0517f51e72292cc42162`; workflow #315 (`44816184861`) completed success. P131 Chromium suite: 31 passed, zero failures, zero page errors. P131 app smoke: 21 passed across 48 pages, no console/navigation errors.
- Mainline push build commit `4fdaae3219cde7ebc6c4c9358bf40b3d57812f16` wrote generated `index.html` and Manifest. The main blob was re-read and verified to include P131.3's `prepareHtmlImport`, version `131.3.0` and **Nhập HTML an toàn · Website Studio** action. Manifest index SHA-256 `e419b50f1bd459201ad19d94f6a2cd5ea08c03b539be3c0a3b7899b8b925a7ac`; bytes 5,358,886; 237 files.
- All P131 browser assertions passed: dangerous active elements and unsafe attributes removed, Vietnamese content and normal hyperlinks retained, local base64 raster retained, remote image source removed, cap enforced, canonical Website Engine add/save used, imported script not executed, no remote image request, save failure warning, actual file-picker flow.
- Run #315 also passed full source/syntax, HTML/inline-JS audit, P47–P70 regressions, integrated source contracts/all Node suites, P107 ZIP round-trip, pinned Three.js r187/P85 vendor manifests, compressed Draco/Meshopt/KTX2 GLB runtime, OpenCV Lucas–Kanade, and full Chromium browser smoke. SwiftShader software rendering was used, not a physical GPU; full model inference was not performed.
- Artifact `CANVIO-23.3.111-GITHUB-RUNTIME-VERIFIED-315`: 21,590,752 bytes; SHA-256 `12305d7990ed16b93d6d653cd3fd1d662a3cd90144b9800773e560a5a55fa06c`.
- Previous “P131.3 pending/candidate/main-index promotion pending” entries are superseded by this PASS. P70 remains fail-closed with 14 manual gates pending and release certification false.

## P145.10 — hosted mainline verification (run #310, 2026-11-21)

- PR #38 merged as `c0ee9749dbfda84abcf43466a034dfa5539222c9`. Hosted workflow #310 (`44812233871`) completed successfully.
- Node P145.9/.10: **10/10**. Chromium P145.9/.10: **14/14**, `failed: []`, `pageErrors: []`. Browser assertions confirmed the default native provider is `CV.assets.list()`, the panel lists real local-provider fixture rows, shared Quality Gate status/search/type filters work, computed SHA-256 is 64 lowercase hex characters, duplicate detection uses local bytes, transient hashes do not mutate vault records and the module remains read-only.
- Full verify job also passed candidate source restoration, integration of P125/P136/P145/P127/P131/P132 modules, source extraction and syntax checks, full HTML/inline-JS audit, P47–P70 regression suites, source-contract tests, P107 strict ZIP round-trip, Three.js r187/P85 manifest SHA checks, compressed Draco/Meshopt/KTX2 GLB runtime fixtures, same-origin P85/ONNX worker/browser acceptance and app smoke. The PR-only commit-to-feature-branch step was skipped by design.
- Artifact `CANVIO-23.3.111-GITHUB-RUNTIME-VERIFIED-310`: 21,579,190 bytes; SHA-256 `302274465126dec415716d796981168ed96fc0d2091514581725557e67a22843`.
- Bounds: explicit user-triggered local scan; only eligible local base64 data URLs; hashes session-only; 40 rows / 25 MiB per asset / 64 MiB aggregate. Unsupported, unavailable-Web-Crypto and over-budget entries remain unverified. No remote/cloud inventory or cross-device sync is verified.
- P70 remains fail-closed with fourteen real-world gates pending. SwiftShader/software rendering, synthetic media and fixture contexts are not physical GPU, production media, accessibility or release certification.

## PR #44 documentation reconciliation — hosted workflow #320

- Workflow #320 (`44859258258`) completed successfully. The verify job finished with `conclusion: success`; module integration, Node test utilities, vendor provisioning, extraction/syntax, full HTML/inline-JS audit, P47–P70 regression, source contracts/P107 ZIP round-trip and same-origin GLB/P85/ONNX/worker Chromium acceptance all passed.
- The workflow refreshed the Guide/Roadmap/QA/Acceptance Matrix/Manifest in the candidate workspace and uploaded `CANVIO-23.3.111-GITHUB-RUNTIME-VERIFIED-320`: 21,602,814 bytes; SHA-256 `74cb03f31a7c55d94f69376b74f46a22bef1538b473aeca1165c42296f2e69ba`.
- PR-only commit step was skipped by design; the CI artifact is verification output and does not imply every backlog item is implemented.
- P122.3 MCP, P124 Auto Layout/Component, P133 OPFS/proxy and P143 full code split have no source/test owner in the current main tree; P144 overlaps P109's existing palette and needs scope parity review. P130 remains blocked on real backend/RLS/two-device infrastructure.
- P142 Pages deployment main run #192 (`44819441586`) passed build, report and deploy jobs; real-origin/browser/physical-device matrix remains manual.
- P70 remains fail-closed with 14/14 real-world gates open.

## Consolidated candidate — P124 / P133.2 / P144.3 (2026-11-21)

- P124 responsive Auto Layout; P133.2 4K-to-720p local proxy; P144.3 contextual Studio help are staged together on work/canvio-p124-p133-p144-final-20261121.
- Hosted workflow integrates all three modules and runs Node/Chromium tests; P133 proxy also uses ffmpeg/ffprobe decode validation.
- Disposition: pending hosted CI. Advanced P124 editor controls, remaining P133 OffscreenCanvas/OPFS migration, and human accessibility/real-media acceptance remain open.


### P133.2 QA correction — CI #347 (2026-11-21)

- First hosted Chromium run successfully generated a 1280×720 WebM, preserved Opus audio, fully decoded the file and confirmed the original clip remained unchanged.
- It caught an actual integration race: the UI did not await the asynchronous Video Engine importFiles() promise, so the proxy download existed but the new timeline clip was not yet present when reported. Updated the module to await importFiles(), verify clip-count increase and retain the download link if timeline ingestion fails.
- CI must be rerun on the corrected commit; no proxy acceptance/merge claim until timeline import passes.


### P144.3 route-coverage correction — CI #354 (2026-11-21)

- Hosted Chromium confirmed the workspace registry contains 38 routes, not only the 25 initially covered. It identified 13 missing help topics: templates, brand, designSystem, responsive, collab, hub, platform, one, promptForge, insight, hallmark, guide and shield.
- Added page-specific guidance for all 13, using Guide-documented behavior and explicit boundaries (e.g. collab is local notes/activity, Prompt Forge is prompt handoff, Shield does not certify server headers).
- P133.2 passed all 11 Chromium checks in the same run, including actual timeline import, clip duration, audio, full decode and original preservation. P124 passed 9/9.
- Rerun required to verify all 38 CVWS routes have contextual help; no merge claim until that coverage check passes.

## 2026-11-21 mainline regression after PR #51

- Main commit e4e3647b8b49dcc931065c3f7893f68b48d9a071; hosted workflow #362 completed PASS 39/39. Candidate run #360 also PASS 39/39.
- P124 Auto Layout Chromium acceptance: 9/9 (preset panel, 5 controls, 4 variants, responsive grid insert, selected variant, canonical save, save failure reporting, mobile viewport and no page errors).
- P133.2 proxy acceptance: synthetic 4K source imported, proxy added as a second timeline clip, original preserved, 1280×720 WebM, Opus audio, complete ffmpeg decode, zero page errors.
- P144.3 F1 contextual help: 38 registered CVWS routes, 0 missing; focus trap/Escape and shortcut tests pass.
- P70 is still NOT certified. Fourteen manual gates listed in §7 remain open.

## P143 Phase 1 — current-main candidate

- Branch work/p143-parity-current-main-final-20261121 is based on main 6481d83 and runs the 20-module standalone/embedded source parity gate before the full HTML audit.
- Prior candidate #363 passed 39/39 including the parity gate and same-origin browser acceptance. Current-main CI pending.
- Full P143 source split remains open.


## P134.2 WebM duration measurement correction — candidate

- Hosted run #371 showed the previous test divided video frame count by inaccurate `r_frame_rate=60/1` because WebM format duration and `avg_frame_rate` were missing. It recorded 2.05 s for output whose expected length is ~4.1 s; all other P134 checks (moving subject, 720×1280, audio, full decode, local-only, preview) passed.
- The test now measures video packet PTS span plus median packet duration and emits packet diagnostics. The 3.5–4.5 s assertion remains unchanged. Latest-main rerun #373 pending.
## P143 Phase 2 — inline script inventory gate (candidate)

- Hosted workflow runs tests/p143/build-inline-source-inventory.cjs after integrations and before full HTML/JS audit.
- Generates tests/p143/inline-source-inventory.json for all canonical script tags in execution order; the report is included in the source ZIP and evidence artifact.
- Records script identity/attributes, bytes, SHA-256 and heuristic global references. This is not a semantic dependency graph or CSS/template inventory. Current hosted result pending.

## Final hosted verification — 2026-11-21

- PR #54 candidate run #384: SUCCESS 41/41. Mainline merge run #385: SUCCESS 41/41. Pages #222: SUCCESS build, deploy and report.
- P143 parity gate: 20 standalone modules have exactly one canonical inline lot, syntax and normalized content parity pass. Complete script inventory committed: 150 tags, 150 inline, 0 external src, 0 module/async/defer, 147 script IDs, 0 duplicate IDs. Canonical HTML size 5,459,631 bytes.
- P134 Auto Reframe: 123 video packets, measured duration 4.063 s using PTS, within unchanged 3.5–4.5 s assertion; 720×1280 VP9 + Opus, full decode, moving subject tracking, local-only and no page errors.
- P133.2 Proxy: 4K fixture imported; timeline contains source and proxy; proxy duration 3.008 s, 1280×720 VP9 + Opus, full decode; source unchanged, no page errors.
- P124 Auto Layout: Chromium 9/9, mobile viewport without overflow, canonical save and save-failure reporting.
- P144.3 contextual help: all 38/38 CVWS routes have tips; palette, keyboard, F1 focus trap/Escape and first-run tour pass.
- P133 resilience: OPFS 3 MB round-trip, path traversal rejection, crash banner, restore and settings pass. P133 denoise Worker parity maxDiff=0 and UI remains responsive.
- P70 release disposition remains NOT CERTIFIED. Fourteen real-world gates in the original QA section are OPEN; hosted fixtures do not replace target hardware/media, provider, accessibility, hosting-header, cross-origin restore or operations evidence.


## P143 parity extension — 27 module candidate (2026-11-21)

- Central parity map expanded from 20 to 27 standalone/embedded module pairs, adding P127 Loudness/Templates, P133 Resilience, P134 Scopes, P138 Denoise, P140 Charts and P145 SFX.
- Each added module already has an individual source/embedded parity suite; central P143 gate now includes them. No runtime behavior change.
- Hosted run pending. Full script/style dependency DAG and project-wide extraction remain open.

## Final QA — 2026-11-21 after PR #55

- Candidate workflow #386: **SUCCESS 41/41**. Mainline workflow #387: **SUCCESS 41/41**. Pages #224 and #225 completed successfully.
- P143 source/embedded central parity: **27/27 passed, 0 failed**. Includes the seven new source pairs listed in the tracker.
- P143 canonical inventory: HTML 5,459,631 bytes; 150 script tags, all inline; 0 external src, 0 module/async/defer; 147 unique IDs; 0 duplicate IDs. Inventory committed at `tests/p143/inline-source-inventory.json`.
- P134 Auto Reframe: 123 video packets; measured duration 4.076 s from packet PTS, within unchanged 3.5–4.5 s assertion; VP9 720×1280 + Opus, full decode, moving-subject tracking, local-only, no page errors.
- P133.2: 4K synthetic input imported; timeline holds original and proxy; 1280×720 VP9 + Opus; 3.008 s proxy duration; full decode; original unchanged and no page errors.
- P124 Auto Layout: Chromium 9/9, mobile viewport without overflow, canonical save and save-failure reporting.
- P144.3: 38/38 CVWS route help; palette, keyboard, F1 focus trap/Escape and first-run tour pass.
- P133 resilience and denoise Worker acceptance pass (OPFS round-trip/recovery; Worker matches main-thread output with maxDiff=0 and page responsive).
- **P70 remains NOT CERTIFIED**: fourteen real-world gates are still open. Hosted fixtures do not prove physical target hardware, production provider, all media, screen-reader/accessibility, security headers, cross-origin restore or release operations.


## Follow-on engineering candidate — 2026-11-21 (P124.2 / P133.3 / P143.3)

Status: pending hosted PR verification. Do not treat this section as a PASS report.

- P124.2: source now exposes five layouts, four surface variants and configurable title/description/gap/minimum-width/mobile/tablet breakpoints and column counts. Node suite updated to 16 module checks plus direct CSS and save-path assertions; Chromium suite updated to 12 UI checks.
- P133.3: proxy scaler attempts a same-origin Blob Worker with OffscreenCanvas and ImageBitmap transfer; it falls back to main-thread canvas when unavailable or failed. Browser acceptance now explicitly expects renderPath === 'offscreen-worker' in hosted Chromium and checks fallback API, 720p dimensions, audio, full decode, source preservation and timeline insertion.
- P143.3: new style/template/dynamic-loader report generator and validator are wired into the candidate workflow and artifact. CSS/global dependency candidates are heuristic, not semantic.
- No hosted test result has been observed for this branch at the time of this note. First candidate workflow must be inspected before merge. P70 remains uncertified; its fourteen real-world gates are deferred, not passed.



## Verified update — 2026-11-21 — P124.3

- PR #63 (selected Website Engine component responsive breakpoints) merged to `main` as `ed6679faec689483db62eb718aa55e068866618b` after hosted candidate workflow run #444 succeeded.
- Hosted Chromium evidence: P124 UI interaction **15/15**; selected component received a scoped class, desktop/tablet/mobile rules were written through GrapesJS CSS Manager, canonical `CV.engines.web.save()` was called, save failure was surfaced, mobile viewport had no overflow, and page errors were zero.
- The workflow also completed its existing regression/runtime steps successfully, including the P133.2 proxy and P133.4 OPFS checks in run #444. This does not close remaining P124 advanced component editing or P133 migration work.
- PR #64 P135.1 is NOT merged: its hosted run #467 failed at the unrelated P133.2 proxy gate with UI status `Tạo proxy vượt thời gian cho phép.`; no page errors were reported. Its head is now non-mergeable against the updated main and must be rebased/cleaned before another acceptance run. Do not mark P135 complete.
- PR #65 is a duplicate/stale P139 candidate (mergeable=false; no hosted run). PR #66 is the clean P139.1 candidate stacked on the P135 branch (no hosted run yet); keep P139 partial and do not merge before the P135 base is accepted.
- P135.1 remains a partial non-destructive adjustment stack; reload persistence, masks/local corrections, smart objects, clone/patch and liquify remain open. P139.1 remains partial; precomp, physical motion blur, word/range selector, expanded keyframe editor and real-project/export acceptance remain open.


## Verified mainline QA — P133/P135 — 2026-11-21

- P133 branch #67 CI run 44911472539: 44/44 passed; P135 branch #68 CI run 44911475373: 45/45 passed; post-merge main run 44912553516: 45/45 passed.
- P133 browser fixture acceptance exercised a 4K-to-720p proxy, OffscreenCanvas Worker path, independent bitmap-capture watchdog, fallback availability, video end handling, output WebM streams/full decode and timeline insertion while preserving the original clip.
- P135 Node/Chromium checks exercised nine adjustment types, ordered stack behavior, enable/disable, rename/reorder/delete/reset, stack undo/redo, derived-canvas export and Asset Library handoff. Original raster remains unchanged.
- P135 persistent editable stack state is not claimed: source document remains flattened PNG; adjustments reset on reload/new image. Masks/local adjustments, smart objects, clone/patch and liquify are not covered.
- CI uses a generated short synthetic video and headless Chromium. This is not long real-footage compatibility, real multi-hour export, physical GPU throughput or cross-device acceptance.


## P139.1 live renderer adapter QA

Automated checks validate source/embedded parity and the existing Motion Lab canvas render path. The browser acceptance creates a real text layer, adds a Null parent, applies an animator, compares rendered PNG output with the animator enabled/disabled, and confirms object metadata survives the existing Motion Lab snapshot/restore. This validates adapter execution in headless Chromium, not physical GPU frame-rate performance, production footage quality, complex font shaping, precomp or motion blur.


## Verified P120/P126 QA — local ComfyUI connector — 2026-11-21

- Hosted workflow run #44914277311 passed 48/48 after clean-main PR #73 merge. Browser mock server confirms successful workflow completion, optional media upload, explicit prompt/media node replacement, ComfyUI queue/history polling, output retrieval, Asset Library handoff and download link; zero page errors.
- API boundary checks enforce local loopback origin only, API workflow graph validation, node/input allowlists through user-selected fields, bounded payload/file sizes and bounded polling.
- Not tested: actual ComfyUI process, model/custom-node availability, free model licensing, GPU/VRAM pressure, real inference speed, image/video quality, CORS configuration on the user's PC or browser local-network prompt. These remain real-environment acceptance.


## P120/P126 ComfyUI connector hosted checks

Candidate CI runs Node contract/security tests and Chromium against a local mock ComfyUI server. The checks cover loopback URL restrictions, API workflow JSON validation, bounded node/input overrides, /system_stats connection, optional file upload, /prompt submission, /history polling, /view retrieval, output caps and Asset Library addBlob handoff. This verifies connector plumbing only; no actual ComfyUI installation, GPU inference, model accuracy, RIFE or Real-ESRGAN output quality is certified.

## P137.2 character/table style QA

Hosted Node and Chromium checks cover five named character styles, three table presets, selection inside one paragraph, persisted data-cv137-char/data-cv137-table metadata, inline styles and restyleHtml reapplication. Table rows/cells are not replaced and use the existing Layout Foundry page HTML owner. Cross-paragraph character selection and advanced table editing remain out of scope.

## P119.2 shared easing transition QA

Hosted Node tests load both P119 and P145.2 and verify actual preset/custom curve resolution. Hosted Chromium checks the P145.2 easing selector and compares the output frame at equal raw progress with linear and custom P119 curves, verifying that the derived easing value affects both renderer paths. Video Engine clip/keyframe easing and Website Engine motion remain unverified and are not part of this increment.

## P135.2 editable project snapshot QA

Node tests round-trip the private PNG tEXt metadata and enforce CRC/version/safe layer limits. Hosted Chromium applies a non-destructive adjustment, confirms the underlying PNG snapshot bytes are unchanged, restores the stack using the existing Pixel restoreState() API, then reloads and restores the saved snapshot again. The test verifies ordered layer values and preview filter state with no page errors. It does not certify independent cloud sync or third-party PNG re-encoding.


## Verified hosted mainline — P137.2 / P119.2 / P135.2 — 2026-11-21

- P137.2: PR #76 candidate #534 and post-merge #535 passed 51/51. Chromium verified character/table controls, application and rehydration.
- P119.2: PR #78 candidate #536 and post-merge #538 passed 52/52; P119/P145.2 Node suites passed and Chromium confirmed eased progress changes the actual transition frame. Pages #271 passed.
- P135.2: PR #81 candidate #547 and post-merge #549 passed 53/53; Node PNG metadata/CRC checks and Chromium snapshot→reload→restore suite passed with zero page errors. Pages #273/#274 passed. P143 parity after P135 registration: 32/32.
- Limits: software Chromium does not certify physical GPU/image performance; P135.2 ancillary PNG metadata can be stripped by third-party re-encoding and does not prove two-device/cloud sync. P70 remains blocked with 14 manual gates.

## P143.4 candidate QA — lexical global-reference evidence — 2026-11-21

- Candidate adds static lexical evidence only; scanner fixture and generated dependency map will be accepted only after current-main hosted CI. It is not an AST or semantic runtime dependency graph and does not change application execution order.


## Verified hosted mainline — P137.2 / P119.2 / P135.2 — 2026-11-21

- P137.2: PR #76 candidate #534 and post-merge #535 passed 51/51. Chromium verified character/table controls, application and rehydration.
- P119.2: PR #78 candidate #536 and post-merge #538 passed 52/52; P119/P145.2 Node suites passed and Chromium confirmed eased progress changes the actual transition frame. Pages #271 passed.
- P135.2: PR #81 candidate #547 and post-merge #549 passed 53/53; Node PNG metadata/CRC checks and hosted Chromium snapshot→reload→restore suite passed with zero page errors. Pages #273/#274 passed. P143 parity after P135 registration: 32/32.
- Limits: software Chromium does not certify physical GPU/image performance; P135.2 ancillary PNG metadata can be stripped by third-party re-encoding and does not prove two-device/cloud sync. P70 remains blocked with 14 manual gates.

## P143.4 candidate QA — lexical global-reference evidence — 2026-11-21

- Candidate adds static lexical evidence only; scanner fixtures and generated ordering map will be accepted only after current-main hosted CI. It is not an AST or semantic runtime dependency graph and does not change application execution order.


## Verified P143.4 post-merge QA — 2026-11-21

- Mainline #551 passed 53/53 and Pages #275 passed. P143 parity 32/32, scanner fixtures 14/14, inventory validation 17/17; 119 style blocks, 1,490 inline style attributes and 78 dynamic-loader sites. Its 456 lexical edges are candidates only; 33 references remain unresolved.

## P119.3 candidate QA — Video Engine shared keyframe easing

- Node tests verify the six P119 presets, curve matching, native custom-Bezier field mapping, Motion cubic-bezier import and rejection of linear() spring strings. The source is a UI adapter only; it creates no second timeline/store.
- Hosted Chromium uses a real image clip through CV.engines.video.importFiles(), applies a preset via the existing keyframe inspector and native Apply path, checks motionAt against CVEasingP119.bez, round-trips the existing Video Engine snapshot, then imports a Motion curve. Website CSS timeline and physical GPU/performance remain open until separately verified.

## P119.3 Video Engine easing QA

- Node suite checks the six original P119 presets, custom Motion cubic-bezier parsing, rejection of linear() spring strings, native field mapping and absence of new storage/timeline owners.
- Chromium creates a real image clip on the canonical Video Engine, applies a P119 preset through existing keyframe fields, verifies vMotionAt against CVEasingP119.bez, round-trips the existing snapshot, imports a Motion custom curve and verifies invalid spring import does not mutate the clip.
- Shared evaluator delegates supported legacy curves to P119.bez; curves outside P119's normalisation domain or with greater stored precision retain the previous Video Engine solver. Website CSS timeline and target GPU/performance remain unverified.

## Verified P143.4 hosted mainline QA

Mainline workflow #551 passed 53/53; Pages #275 passed build/deploy. P143 parity 32/32, lexical scanner 14/14 and inventory validator 17/17. The 456 edges are lexical candidates, not semantic runtime dependencies; 33 unresolved reads and 209 same-script references remain visible for human review.

## P119.4 Website Motion shared easing QA

- Node contract suite verifies all six preset options are derived from CVEasingP119.PRESETS, each value is canonical CSS cubic-bezier, arbitrary CSS and spring linear() are rejected, and the module has no independent persistence owner.
- Hosted Chromium verifies the existing Website Motion Builder panel receives six P119 options, a custom cubic-Bezier can be staged from Motion, the existing Apply/Clear callbacks write/remove component attributes/styles and use CV.engines.web.save(), and exported HTML retains the easing CSS variable plus prefers-reduced-motion fallback.
- The browser component is a deterministic GrapesJS-compatible fixture; this is an adapter-contract test, not manual review of an authored user project, deployed publish origin, or physical mobile accessibility.


## P146.1 Home Guided Creative Workflows — candidate test scope

- Node source-contract checks exactly one canonical inline P146 lot, byte-normalized standalone/embedded parity, syntax, five flow definitions, existing destination fields, Shared Core API reuse and absence of a new network/storage owner.
- Chromium acceptance covers five workflow entries, brief prefill through the existing Home prompt, HR Visual and Video Studio handoff, Shared Core ownership and no-overwrite behavior for a non-empty project brief. HR Visual’s optional AI tab is activated only to reveal `#hrPrompt`; the test asserts no Pollinations request and does not click the image-generation action.
- Successful automated checks validate deterministic local routing only; they do not certify content quality, accessibility, physical-device UX or cloud sync.

## P124.4 selected component layout QA

- Node suite checks bounded responsive CSS, whitelisted selected-layout kinds, safe selectors, four design variants, metadata ownership, selected GrapesJS component class/attributes, CSS rule registration and the existing Website save hook.
- Hosted Chromium reuses the P124 UI fixture and tests existing layout insertion/breakpoint flow, then applies Grid and a Surface/Soft variant to the selected component. The component tag/content/child model is not replaced; responsive CSS is scoped through the existing CSS Manager.
- This is automated component-contract/browser evidence, not a manual review of user-authored nested component trees or full drag/resize behavior. Nested variants, visual breakpoint authoring, keyboard/screen-reader and physical-device review remain open.


## P159 Shared Core integration — candidate QA (2026-11-24)
- Node acceptance file: `tests/p159/run-p159-tests.cjs`. It exercises P153 Asset Library insertion/metadata, Core asset linking, project-scoped character/space cards, P156 P128 local handler and Storyboard append/preservation, plus P157 camera preset assignment.
- Hosted workflow now re-embeds standalone P153/P155/P159 modules in canonical `index.html` before P143 parity and syntax audits. Run #688 is pre-embedding and expected to fail parity; run #689 includes the embedding step and is pending at report time.
- No human acceptance claim: migration against an existing browser profile, real panorama footage, global deletion with reused assets, and real Supabase/two-device sync remain separate gates.

## P159–P166 integrated candidate QA — 2026-11-24

### Source and integration evidence
- Added seven standalone source modules P160–P166 and seven inline lot IDs; P143 source map expanded from 38 to 45 pairs and `totalModules` was reconciled to 45.
- CI workflow embeds source modules before parity, syntax-checks all seven sources, runs `tests/p160/run-p160-166-tests.cjs` and `tests/p160/run-p160-166-browser.py`, then continues with P143/HTML audit and the established regression stages.
- P159 Node test in the earlier hosted run #697 passed 13/13; P153–P157 Node suite passed 34 checks. That complete run still failed later at five P150 “export button color” browser assertions; do not misattribute those failures to P159.

### P160–P166 implementation scope
- P160 project-scoped collections and tag metadata, `CV.assets` links, JSON exchange, metadata ZIP export and P128 Studio moodboard handoff.
- P161 project camera presets, P154 panorama renderer, panorama drag/WASD/arrow/wheel controls, Storyboard bridge and P74/P81 GLB handoff.
- P162 reference role layers and reorderable visual cards; P128 prompt handoff to Image Studio / Designer.
- P163 character profiles with reference asset IDs, descriptive checklist/palette comparison, P128 prompt and Storyboard attachment.
- P164 per-shot production metadata on canonical Storyboard, transition presets, CSV export and browser Print-to-PDF.
- P165 five local roles with step logs, maximum two evaluation/revision cycles, explicit optional P128 local-model path and deterministic fallback; generator remains a handoff.
- P166 responsive static landing HTML, hero asset handoff, reduced-motion CSS, HTML and ZIP offline export, Shared Core metadata.

### Known limitations (do not promote to PASS/complete)
- Latest candidate workflow #727 (head `b8fdc528…`) was triggered after correcting P143 `totalModules` to 45; final result must be inspected before marking hosted acceptance.
- P160 ZIP contains metadata and README, not image source binaries. JSON and ZIP metadata import are supported with ZIP CRC/size/method validation; Asset IDs resolve only where source assets already exist in the receiving CANVIO project.
- P161 stores GLB camera preset metadata and opens the canonical P74/P81 viewer; exact replay of stored GLB camera pose is not yet implemented/verified. Panorama camera controls are local canvas rendering.
- P162 has reorderable reference cards, role/note/scale controls and Asset Library bindings, not a full multi-image raster compositor or Unified Layers replacement.
- P163 scoring is heuristic text/palette comparison, not AI vision or facial recognition.
- P164 PDF is browser print-to-PDF, not a separate PDF rendering engine.
- P165 only uses P128 local tier when explicitly selected; no paid/cloud fallback. The ComfyUI button pre-fills the existing P120/P126 local panel, but does not run it; the user must load workflow, connect localhost and press Run. Generator step remains handoff-only.
- P166 creates a static offline landing package; it does not yet import a GrapesJS component tree, provide a form backend, host the site or implement design-to-MP4/GIF.
- Real profile migration, user media, real GLB, real configured local AI model, full Project Vault round-trip, accessibility/device acceptance and P130 real Supabase/two-device synchronization remain manual/external gates. P70 remains fail-closed with fourteen open gates.



### P159–P166 hosted acceptance correction · 2026-11-24
- Candidate baseline: `4efdb5d4a3a7b3dd32f98c0bf5b7907ea57357df` (workflow #767) passed the P160–P166 Node contract suite and 27/28 Chromium integration assertions with `pageErrors: []`.
- The only browser assertion failure was P164's P128 prompt text case check (`Shot list` vs `shot list`); P164 now emits the heading `Shot list từ brief`, and the browser assertion is case-insensitive to avoid a casing-only regression.
- This is a candidate correction, not acceptance. Re-run hosted workflow, inspect final result, and retain manual gates for real assets/GLB/local model, project round-trip, device/accessibility, and P130 two-device sync. P70 remains fail-closed.


## 2026-11-24 — P150.11 regression fix candidate
- Reproduced failure from hosted runs #769 and #770: `tests/p145/run-p150-browser.py` passed all checks until the five non-Home routes (design, site, media, proj, ai), where the original pink `#ws-export` button had been recolored by broad P150 CSS selectors.
- Corrected `canvio-p150-home-sky.js` to remove the unscoped export button and descendant text color overrides; retained the Home-only rules. Bumped module version to 150.11.0.
- Updated candidate CI to synchronize the standalone P150.11 source into `index.html`'s `canvio-lot150h` before the existing Chromium test.
- Prior-run context only (not a post-fix PASS): P167 Node 30/30, P168 Node 17/17, P159 integration 13/13, P160–P166 browser 28/28. New candidate CI remains the acceptance authority.
- Status: FIX COMMITTED TO REVIEW BRANCH; browser re-test and full CI pending. No claim of zero warnings/failures until the run is green.


## P169 Character Studio QA (candidate)

- Node: `tests/p169/run-p169-tests.cjs` covers bounded fields, SVG output, profile-feature round-trip and field count.
- Chromium: `tests/p145/run-p169-browser.py` covers mounted panel, eight controls, SVG preview update, save into selected P163 Shared Core character profile, read-back of all eight features/checklist items, visual-only reset, mobile overflow and zero page errors.
- This is functional browser evidence, not professional character-art review, real user photo validation, rigging/3D model editing or identity recognition.

## P150.12 QA correction (candidate)

- Run #777 passed build, syntax, P143 and P47–P70 suites but failed 5/5 checks asserting original Export button color in non-Home workspaces. Root cause: Home toolbar CSS was keyed to a page class that could remain present while Home was hidden.
- P150.12 uses actual visible-Home state and route mutation observation. The following hosted workflow must pass all P150 desktop/mobile checks, including the five workspace export assertions, before acceptance.

## P169 dock visibility fixture correction (candidate)

- The P169 Chromium test explicitly opens `#cv163-card` from the existing P159.1 dock before asserting Character Studio visibility; it continues to verify all eight fields, SVG preview, P163 profile persistence, reset isolation, mobile layout and zero page errors.


## P150.13 follow-up after run #782

- Run #782 failed only the five non-Home Export color assertions (69/74 P150 checks). The Home-only marker was off on Design/Site/Media/Project/AI; P150.13 now also resets the root `data-home-skin` to `classic` outside Home, preventing selectors scoped to retained/hidden Home descendants from affecting shared toolbar controls.
- P167: Chromium checks passed. P168: Chromium checks passed. P169: 7/7 checks passed, including all eight character fields and P163 shared-profile persistence. P160–P166: 28/28 passed. P150 requires a fresh run.


## P150.13 QA fixture correction after run #783

- Run #783 confirmed root Home skin fallback to `classic` was applied, but the five pink-background assertions remained false because the test page retained P47's default `canvio16:skin=holo`, which independently sets a Holographic gradient on `#ws-export`.
- Updated browser test setup: the base-pink regression explicitly selects P47 `plain`; a separate Holo regression captures the computed export appearance and verifies it is unchanged on all five non-Home workspaces after setting P150 tech while Home is hidden.
- P150.13 is not accepted until the new complete hosted run passes both modes at desktop/mobile and all other browser suites.


## P150.13 regression diagnosis — run #783

- Run #783 passed the P150 root fallback assertion (5/5 workspaces) but failed the Export color assertion (5/5); total 74/79. P167/P168/P169 and P160–P166 browser suites passed in that same run.
- P150.13 itself only changes `data-home-skin`; it does not own P47 `data-skin` or P229 `body.cv229-theme-*`. The next P150 fixture explicitly applies P47 plain + P229 graffiti via their public owners, validates the pink baseline first, and records full computed-style diagnostics for every workspace. The Holo regression remains a separate positive test.


## P150.13 QA fixture correction after run #785

- Run #785: P167 30/30 Node, P168 17/17 Node, P169 5/5 Node + 7/7 Chromium, P160–P166 Chromium 28/28. P85/GLB/ONNX runtime suites completed successfully; no uncaught page errors were reported in P150.
- P150's Holo preservation checks passed 5/5. The five non-Home checks printed no P150_EXPORT_DIAGNOSTIC, indicating their computed background was exactly the expected pink. The six failed assertions were the baseline check and five comparisons to a baseline captured while Home-tech was still active.
- Updated the test to enter Design and wait for Home scope to switch to classic before capturing the pink baseline. This corrects the fixture, not the product styles. Await a fresh hosted run before acceptance.


## P167.1 — Trình chỉnh đối tượng và đa camera (2026-11-24)

- `canvio-p167-blocking.js` nâng lên `167.1.0`; vẫn là chủ sở hữu duy nhất của `CVCreativeCore.active.documents.blocking`.
- Thêm inspector theo đối tượng đang chọn: tên, X/Z, rộng/sâu/cao, yaw và màu; thay đổi được chuẩn hóa theo giới hạn hiện có rồi lưu vào tài liệu dự án.
- Bổ sung camera position X/Z và look-at X/Z bên cạnh FOV, độ cao, thời lượng và follow target.
- Mặt bằng có chế độ kéo để xoay (yaw) và đổi cỡ (scale) đối tượng bằng chuột; chế độ di chuyển điểm đầu/điểm cuối cũ vẫn giữ.
- Bổ sung preview đồng thời tối đa 8 camera và xuất một PNG contact sheet gồm 4 mốc thời gian cho mỗi camera (tối đa 32 khung). Đây là bảng khung tĩnh, không phải render video/chuỗi file độc lập.
- Không thêm dependency, API, kho dữ liệu hoặc timeline mới. Renderer hiện vẫn là phép chiếu phối cảnh CPU trên Canvas 2D; P167.1 không được mô tả là scene graph/WebGL 3D đầy đủ.
- Trạng thái: candidate; chờ hosted Node/Chromium, P143 parity, full smoke và mainline verification. Không đóng các manual gates P70 bằng kết quả CI.


### P167.1 verification record — pending

- Source changes and expanded browser assertions are committed on the feature branch. Hosted Node/Chromium, P143 source parity, canonical `index.html` synchronization and full regression are pending; do not report P167.1 accepted until the exact branch SHA completes all required checks.
\n\n## P167.1 + P168.1 — regression fix and candidate QA (2026-11-25)\n\n- Prior hosted run #792 failed only the P167.1 immediate object-name save assertion. The other P167.1 browser checks in that suite passed, and the browser reported zero page errors. The name handler now saves on `input`; the reload persistence assertion was added.\n- P168.1 extends the existing P168 browser and Node suites for direct Poster SVG / Designer snapshot-or-Canvas source loading, no intermediate asset creation, and a composited text overlay. Five motion modes and three styles/positions are bounded by the module API.\n- Final status remains candidate until the latest exact branch head completes the hosted Chromium, Node, P143 parity, full audit, and generated-index steps. Do not treat a cancelled/older run as acceptance.\n

## P132.1 — PDF page import QA (2026-11-25 · candidate)

- First Chromium evidence showed local same-origin PDF.js and worker, page 2 rasterized into Pixel Atelier's native 300×150 canvas with the expected red sample pixel, zero page errors and no external PDF runtime requests.
- The only initial browser assertion read `#pxFile.files` after Pixel's own handler cleared the picker. The test captures `File.name/type/size` in a one-shot capture-phase `change` listener before cleanup; product cleanup is unchanged.
- Old-base run #813 passed 65/65. This v3 branch was rebuilt on latest main; its own exact-head hosted run is the required acceptance record.


## P163.1.1 — Visible character profile labels QA (2026-11-25 · candidate)

- The previous P163 form relied on placeholder/ARIA text for seven fields. Added visible labels with matching `for` attributes while preserving input/select IDs, event listeners, Shared Core data path and Storyboard/Asset Library owners.
- `tests/p145/run-p169-browser.py` asserts all seven labels contain the expected control and are visible in browser layout, alongside P169 profile round-trip and mobile overflow checks.
- Earlier PR #93 run #811 passed its exact initial candidate head; the new current-mainline branch requires its own exact-head workflow before merge. Manual assistive-tech/zoom checks remain open.


## P161.2 / P74.1 — GLB camera pose replay QA (2026-11-25 · candidate)

- P74.1 adds bounded `applyCameraPose()` and `getCameraPose()` to the existing Three.js r187 viewer. It flushes pending OrbitControls damping inertia before setting an absolute pose, then restores the prior damping configuration.
- P161 awaits the native GLB load and applies stored yaw/pitch/FOV and optional X/Y/Z through P74; the same viewer owns camera/render state. The existing `spatialWorkspace` document remains the only P161 persistence owner.
- Hosted same-origin GLB fixture checks P74 orientation/FOV and P161 Asset Library preset replay including nonzero X/Y/Z. Previous #812 caught residual damping (requested 37°/18°, read back ~32.3°/16.1°); corrected code is in this current-mainline branch and awaits its exact-head rerun.


## P166.2 — GrapesJS landing handoff QA correction (2026-11-25 · candidate)

- Hosted run #817 reached the P160–P166 Chromium suite with all earlier P159–P165 checks passing and zero page errors. P166 failed because the test invoked `CVWeb` immediately after `CV.go('webEngine')`, before the Website Engine's lazy-loaded GrapesJS global was available.
- Product path corrected: `sendToWebsite()` now polls for the existing editor, CSS Manager, P131 sanitizer and save owner for at most 12 seconds, then gives an explicit timeout instead of a ReferenceError. It does not instantiate a substitute editor or relax the acceptance.
- Node test now simulates the editor becoming available after 120 ms. Chromium test continues to require actual scoped GrapesJS component insertion, CSS base/mobile rules, Shared Core metadata and canonical save, then checks mobile overflow. New exact-head full hosted run pending.


### P166.2.1 — Node lazy-readiness fixture ordering correction (2026-11-25)

- Run #827 failed in the new Node test before the Chromium stage. The fixture deleted `window.CVWeb` and started the wait before initializing the mock P131 sanitizer and `CV.engines.web.save`; the bounded helper correctly timed out because the full Website Engine contract had not been provided.
- Reordered the fixture: initialize P131/CVWeb/save mocks first, then remove only `CVWeb`, restore it after 120 ms and await readiness. Product code is unchanged by this test-only correction. New exact-head hosted workflow is pending.


## P153.1 — Reload persistence browser wait correction (2026-11-25)

- The earlier full hosted Chromium run #830 failed before reaching the P160–P166 suite, in `tests/p145/run-p153-browser.py` after page reload. The browser log showed three persisted Asset Library cards already present in `#cv153-grid`, but the test used Playwright's default visible-state wait and timed out because the cards' container was not yet in the visible state after `CV.go('assets')`.
- Replaced that wait with an exact DOM-count wait for three cards, matching the following persistence assertion. The test still checks the three records after reload, image blob data in IndexedDB and subsequent user interactions; no product visibility logic or source behavior was weakened.
- This failure is unrelated to P166.2 and occurred before its browser suite. The combined PR #102 requires a fresh exact-head hosted run with this test correction.

## P132/P163/P161/P166 — integrated mainline verification

- PR #102 merged as 08efae63b9372fcf8941deac77decad99f3a5076. Exact same-tree GitHub-hosted run #836 passed all 66 steps with no failed steps. The main push workflow #838 repeats hosted acceptance post-merge; record its result independently.
- P132.1 Node contract 11/11 and same-origin Chromium 8/8. Browser report confirms a two-page local PDF opens, invalid page is rejected, page 2 renders into Pixel Atelier's existing input/canvas (300×150 fixture with the expected red pixel), PDF runtime/worker are same-origin and there are no page errors or external PDF runtime requests.
- P161.2 hosted GLB fixture loaded via P74/P81 Three.js r187; saved pose readback matched yaw 48 degrees, pitch 21 degrees, FOV 66 degrees and explicit X/Y/Z (1.5, 0.9, 2.25). The direct P74 pose API, P161 replay, and Draco/Meshopt/KTX2 fixture decoder checks passed.
- P163.1.1/P169 Chromium confirms visible profile labels, eight labelled controls, preview/save, Shared Core round-trip and mobile no-overflow.
- P166.2/P160–P166 Chromium passed 32/32: actual GrapesJS root insertion, P131 sanitization, scoped CSS base/mobile rule, Shared Core metadata and canonical Website Engine save. Lazy readiness is bounded; a save failure is surfaced as unsaved.
- P143 parity, full HTML/inline-script audit, P47–P70 regression and the integrated Node/P107 ZIP stage passed. P70 remains 14/14 manual gates pending, zero passed; no stable-release or physical-GPU claim.


## P231/P232 local candidate QA — 2026-11-25

- Node source contracts: 6/6 PASS.
- Playwright Chromium on an opaque page.set_content fixture: 13/13 PASS. Checked Poster shell mounting and region ownership at 1440×900 / 1280×720, top-level vertical scrolling, native export/undo/redo/save control presence, real add/Undo/Redo layer-count round-trip, exact legacy DOM restoration, shell re-entry without duplicate IDs, Project.save(true), releasing/reapplying the app lock while navigating away/back, mobile 390 px width and property drawer action; zero uncaught page errors.
- The browser fixture uses test-only storage shims. It does not verify native IndexedDB, user profile persistence, deployed HTTPS, cross-browser behavior, assistive technology or production media export.
- Mainline workflow #941 was FAIL (85/86) before P231/P232. The failing assertion was a stale P150 expected-color constant (rgb(255, 61, 154)) after P230's unified accent changed to #F83E9F; the assertion is updated to compare the computed button color with the active --cv-accent token. Re-run on this exact PR head is required before treating hosted CI as PASS.

- Mainline regression diagnosis: hosted run #948 failed the P150 suite at 81/86 only because its assertion compared a raw computed RGB background string with a Canvas-normalized hex baseline. The five failures were the same accent color expressed in different CSS serializations, not five distinct UI regressions. The P150 browser assertion now normalizes each observed computed color through Canvas before comparing; this changes test comparison only, not the UI theme or production button styles. Re-run is required on the updated exact PR head.

## P233.1 — External editor card adapter regression (2026-11-25)

- Exact-head hosted run #45617365852 reached the hosted same-origin runtime check and failed the uncaught-page-error gate with `ReferenceError: externalCard is not defined`.
- Root cause: `canvio-p233-video-shell.js` referenced `externalCard` in its mount guard and adoption list without resolving the existing Video Engine External editor card.
- Correction: resolve the existing Reframe anchor (`a[href^="https://reframe-os.netlify.app/"]`) and adopt its closest existing `.card` into P231's inspector. No replacement card or separate editor engine is introduced.
- Added P233 Node source-contract and Chromium DOM assertions for inspector adoption and exact Legacy Layout restoration. The corrected exact-head hosted workflow remains required; do not mark P233–P236 accepted until it completes green.


## P231–P236.1 — Sửa chặn CI, bố cục editor và easing P119.3 (2026-11-26 · candidate)

### Đã sửa
| Mã | Vấn đề | Cách sửa | File chủ |
|---|---|---|---|
| P119.3.1 | CI báo `customMotionCurveSaved`: curve đã chọn có thể mất khi Video Engine vẽ lại inspector trước Apply (nguyên nhân suy ra; trên máy này test gốc PASS nên chưa tái hiện được lỗi CI) | Giữ curve chưa áp dụng (draft) theo clip, khôi phục sau khi vẽ lại, bỏ khi clip đổi motion. Apply/Undo/snapshot giữ nguyên. Thêm kiểm tra `draftCurveSurvivesInspectorRedraw` | `canvio-p119-video.js` |
| P231.2 | Khung editor cao 0px ở Poster/Video vì thẻ cũ chiếm hết chỗ; thanh sticky che nút | Shell cao đúng 100% trang và đứng đầu; thẻ cũ nằm bên dưới, cuộn trong trang; nút ⊕ "Tiện ích mở rộng" để nhảy xuống/lên. Không xoá thẻ nào | `canvio-p231-editor-shell.js` |
| P231.3 | Mobile: editor chỉ còn 320px; thanh "Nguồn chung" nhiều hàng; nút bị bóp | `.main` cao theo cửa sổ, `#ws-src` một hàng cuộn ngang, nút không co; 390×844 đạt khoảng 669px | `canvio-p231-editor-shell.js` |
| P233.2 | Thanh công cụ Video tràn trên desktop | Cho xuống hàng, giới hạn chiều cao | `canvio-p233-video-shell.js` |
| P234.2 | Clarity Lab: nút Xuất PNG không vào shell | Chọn đúng thanh công cụ chứa nút export | `canvio-p234-native-studio-shell.js` |
| P235.1 | Thêm clip chữ không hoàn tác được (Ctrl+Z không có tác dụng) | `vPushUndo()` trong `vAddText`, vá qua bước CI P231–P236 | workflow |
| P236.1 | Gợi ý lần đầu che nút zoom/nút đóng rời | Gộp thành một thẻ gọn phía dưới | `canvio-p236-editor-experience.js` |
| CI | Bước P230 thiếu dòng kết thúc heredoc `NODE` (cảnh báo bash); `String.replace` có thể hỏng khi mã chứa `$` | Thêm `NODE`; dùng hàm thay thế | workflow |

### Sửa bài test (không nới tiêu chí)
- P234 mobile: bản cũ đo trang đang ẩn (rộng 0) nên luôn FAIL; nay mở từng trang rồi đo, thêm kiểm tra không tràn ngang.
- P133a: chờ ghi IndexedDB xong (tối đa 20 giây) thay vì chờ cứng 1,5 giây.

### Kết quả kiểm thử (máy cloud 2 nhân, Chrome headless, KHÔNG phải GitHub CI)
- Các bước workflow từ "Restore complete candidate index" đến "Run integrated source contracts": 38 bước chạy OK; bỏ qua các bước cài/tải runtime vì không có mạng.
- Editor: P231 18/18 · P233 13/13 · P234 11/11 · P235 12/12 · P236 28/28.
- Lượt chạy toàn bộ cuối (3 suite song song): 58 PASS; `p133a`, `p133w` FAIL do thời gian; `run-hosted-runtime-acceptance` chưa chạy trọn (thiếu GLB fixture/runtime phải tải).
- `p133a` sau khi sửa: 4/4 PASS. `p133w` còn chập chờn (kiểm tra độ phản hồi event-loop phụ thuộc tải máy; chạy riêng 2/3 PASS ở lượt cuối). Chưa sửa.

### Còn mở
Chạy CI thật trên GitHub cho PR #107; thử trên Chrome thật, bàn phím/trình đọc màn hình/zoom 200%; chạm hai ngón; lưu và mở lại dự án thật; trên mobile tên công cụ bị ẩn và vài thanh cần cuộn ngang; P237–P248 chưa làm.


## P237 — Kết quả kiểm thử (2026-11-26, máy cloud, Chrome headless, không phải GitHub CI)
- Editor: P231 18/18 · P233 13/13 · P234 11/11 · P235 12/12 · P236 28/28 · P237 37/37.
- Toàn bộ suite trình duyệt: 61/62 PASS; còn `run-hosted-runtime-acceptance` chưa chạy trọn vì thiếu GLB fixture/runtime phải tải.
- 38 bước workflow (khôi phục index → source contracts) chạy OK. `p133w` đạt ở lượt này nhưng từng chập chờn.
- OPEN: GitHub CI, thiết bị thật, trình đọc màn hình.


## P239–P248 — Studio Pro candidate QA (2026-11-26)

- Added Node contract suite: tests/p239/run-p239-248-tests.cjs.
- Added Chromium acceptance suite: tests/p239/run-p239-248-browser.py.
- Added workflow integration step to embed 11 script lots (P239–P248 and shared UI), update candidate marker to 23.3.112-p239-p248-studio-pro, syntax-check all ten source modules, run Node contracts, P143 source parity and real Chromium checks.
- Results are PENDING until the exact branch/PR Actions run is complete. No PASS count is recorded here before execution.
- Known scope limits: P241 currently outputs SVG rather than batch PNG/PDF; P243 publishes file content but does not configure Pages settings or Supabase forms; P246 is local-only, not Supabase collaboration; P247 does not code-split the main index; P248 stores model metadata rather than model binaries; Whisper and GPU inference need real media/hardware review.


### P242/P248 follow-up QA — 2026-11-26
- P242 browser suite exercises actual `CVZip.build()` output, stored ZIP parsing, per-entry CRC32, manifest format and SHA-256 comparison of the project payload. Asset ID remapping is covered by source/API contract; a full second-project media restore still needs real-project acceptance.
- P248 includes opt-in local ComfyUI model-folder inventory; a live user-installed ComfyUI server is needed to verify actual folder results. Model inference remains outside this utility check.
- Run #984 failed in the new Node test harness because the `MockDOMParser` class had mismatched braces; the harness syntax is corrected in commit `92155b8`. Run #985 is the exact-head rerun for that fix and the latest module updates; do not mark PASS until complete.


## P47–P70 regression adjustment — candidate title 23.3.112 (2026-11-26)
- P239–P248 candidate intentionally advances build marker/title from 23.3.111 to 23.3.112. Updated P55 regression assertions for the exact current title and P42 title-observer version mapping while preserving the independent P62 lineage assertion.
- Run #989 reached P47–P70 and stopped only because P55 still expected the prior 23.3.111 candidate title; the P239–P248 Node suite (11/11), P143 source parity (72/72), inline inventory (206 scripts / 635 unique IDs) and boot-order check all passed. This P55 expectation correction is queued in the next exact-head run.


## P56 title assertion update — Studio Pro candidate 23.3.112 (2026-11-26)
- Run #991 confirmed the P55 title/observer assertion is now correct; it next stopped at the P56 test which still hard-coded the prior 23.3.111 candidate marker.
- Updated only the P56 title-observer expectation to `23.3.112-p239-p248-studio-pro` / “CANVIO 23.3.112 — Studio Pro P239–P248 Candidate”. P56 archive preflight order, parser, integrity and P62 lineage checks remain intact.
- A fresh exact-head workflow is pending; no regression pass is claimed from runs #989–#991.


## P242/P245 hardening update — 2026-11-26
- P242 export now recursively removes token, API-key, password, authorization, credential, secret and private-key fields before creating the project JSON; the manifest records the number of excluded fields. Asset data is bounded (100 assets inspected, per-data-URL ceiling, 14 MiB aggregate asset bytes, 25 MiB project JSON) before ZIP creation. Import retains the existing stored-ZIP/CRC/SHA checks and explicit confirmation.
- P245 local beat analysis now bounds the input to 40 MiB, 300 seconds, 96 kHz and two channels and always closes AudioContext. This is a CPU/RMS onset proxy, not an exact musical beat-grid detector.
- Run #993 executed P231–P237 Chromium suites successfully (including P237 37/37) but stopped when the P239–P248 Python smoke file failed to parse: an async JavaScript expression had been placed directly in a Python argument instead of inside page.evaluate(...). The browser harness has been corrected; a new exact-head run is required.


## P239–P248 browser mount failure analysis — run #994 (2026-11-26)
- Run #994 passed build/syntax, P143, P47–P70, integrated source contracts and P107 ZIP roundtrip. Chromium suites P231–P237 also passed, including P237 37/37.
- The new Studio Pro browser smoke then timed out waiting for `#cv240-card` after `#cvstudio-pro-p239` had appeared. The shared UI used one broad try/catch and a short post-root retry window, so one mount exception could stop remaining feature panels without diagnostics.
- Corrected the P239 container to call the Studio Pro mount API when it is created/reused. The UI now mounts each panel independently, records per-module errors and presence in `CVStudioProUI239248Diagnostics`, retries while any card is missing, and exposes `mountNow()` for route-driven re-entry. Chromium harness now explicitly invokes that idempotent mount and prints diagnostics if a required panel is absent.


## P239–P248 Chromium mount root cause and repair — run #995 (2026-11-26)
- Run #994: all source/Node/P143/P47–P70/integrated-contract steps passed; browser reached P239 after P231–P237 suites passed, then timed out on `#cv240-card`.
- Run #995: source/Node/P143/P47–P70/integrated-contract stages passed with the independent `mountNow()` retry/diagnostics, but the browser step was still running at the point this update was written.
- Root cause confirmed by code review: the shared UI helper `addSection(id, html)` appended the generated panel but never assigned `n.id = id`. The panels were created without the selectors used by the browser smoke and repeat mounts could append duplicates.
- Fix: assign the requested ID before append, return an existing element by ID, and guard a missing root separately. Browser suite now verifies all nine diagnostic cards, zero mount errors and exactly one element for every `cv240-card` … `cv248-card` ID.


## P242 bundle-size compatibility repair — run #996 (2026-11-26)
- Chromium confirmed the Studio Pro panels and their IDs mount correctly; P239 creation, P240 six-format generation, P241 Vietnamese CSV parsing, and P242 secret scrubbing all passed.
- The real P242 ZIP round-trip failed because the writer allowed up to 25 MiB of JSON, equal to the reader's maximum uncompressed size per ZIP entry; serialized data URLs/base64 and project metadata could push the actual entry beyond the reader boundary.
- Export budgets are now deliberately below the reader limit: project JSON <=20 MiB, embedded raw assets <=6 MiB, at most 50 assets and <=8 MiB per data URL; final archive <=64 MiB. Manifest records exact JSON bytes and included asset bytes. Browser acceptance inspects the actual ZIP central directory (STORE method, zero flags, entry size) before passing the same ZIP to the canonical reader and verifying SHA-256.


## Sửa lỗi P239–P248 (2026-11-27, kiểm tra cục bộ, chưa chạy trên GitHub CI)
- P242: không nhập lại được file .canvio vì (1) CVZip gắn cờ tên UTF-8, (2) bộ đọc lấy CRC sai vị trí trong local header. Đã sửa cả hai; bộ đọc vẫn chặt như cũ.
- P240: chữ trong SVG nay tự xuống dòng và thu nhỏ theo khung; `overflow` tính theo bố cục chữ.
- P239: nút "Mở" nạp nội dung vào Poster Studio, Dàn trang (có khôi phục), Website Engine, Video Studio.
- P246: mở link chia sẻ hiện bản chỉ đọc (chỉ dùng textContent); giới hạn dữ liệu 60.000 ký tự.
- Test: 8 assertion Chromium mới, không nới assertion cũ. P239–P248 25/25; Node 11/11; bước nguồn 39/39.
- 62 bộ browser: 61 đạt khi chạy song song; p133w (đo thời gian) chập chờn cả trên bản chưa sửa, chạy riêng đạt 3/3. Chưa chạy hosted acceptance (thiếu fixture GLB cục bộ).
- Chưa kiểm: P244 với phụ đề thật, P245 với file nhạc, P248 với ComfyUI. P238 chưa có trên main.


## P238 — Kết quả kiểm thử (2026-11-26, máy cloud, Chrome headless, chưa chạy trên GitHub CI)
- `tests/p238/run-p238-browser.py`: 81/81 PASS khi chạy riêng (lặp lại, kể cả 3 tiến trình song song).
- 38 bước workflow (khôi phục index → source contracts) chạy OK; bỏ qua các bước cài/tải runtime vì không có mạng.
- Lượt chạy mọi suite (3 song song): 4 FAIL. `p238` lỗi phần chuẩn bị của test khi máy tải nặng (đã sửa: đợi thiết kế khởi động ổn định, lấy id từ đối tượng vừa thêm); `p1455` hết giờ chờ tải xuống và `p133w` lỗi độ phản hồi, cả hai PASS khi chạy riêng; `run-hosted-runtime-acceptance` thiếu GLB fixture ở máy cục bộ.
- OPEN: GitHub CI cho nhánh P238, thiết bị thật, trình đọc màn hình, AI cục bộ/Gemini thật.

## P249 và ghép P238 — Kết quả kiểm thử (2026-11-28, máy cloud, Chrome headless)
- `tests/p249/run-p249-browser.py`: 16/16 PASS. `tests/p238/run-p238-browser.py`: 81/81 PASS trên main mới. `tests/p239/run-p239-248-browser.py`: 25/25 PASS.
- OPEN: thiết bị thật, trình đọc màn hình, AI cục bộ/Gemini thật; GitHub CI xem ở PR.


## P250 — Kết quả kiểm thử (2026-11-28, máy cloud, Chrome headless)
- `tests/p250/run-p250-browser.py`: 29/29 PASS (dữ liệu giả lập: WAV tổng hợp, Supabase giả).
- Toàn bộ suite và GitHub CI: xem PR.


## HR Content Pack candidate — 2026-11-29 (hosted run #1023; merged)
- Added tests/hr-content/run-hr-content-tests.cjs: Node VM tests for native PPTX package parts, document parsing/rules, six HR template families/palettes and local HR redaction rules.
- Added tests/hr-content/run-hr-content-browser.py: same-origin Chromium workflow covering panel mounting, local DOCX read, user approval into Brief Pack, six-slide HR starter, PPTX ZIP/XML/relationship checks, native notes/table/image parts, personal-data redaction and 390 px layout.
- Workflow now embeds four suffix-named lots, adds them to P143 parity and runs the Node/Chromium suites. This entry records test intent only. Initial pending note superseded by the final hosted evidence recorded in the `Mainline acceptance — PR #113` section below.
- Manual acceptance remains open: open PPTX in PowerPoint and LibreOffice and edit Vietnamese text; test customer DOCX/PDFs; validate PDF.js text extraction on real PDFs; test all six templates and three palettes; review redaction false positives/negatives and HR legal wording.
- P252/P253/P254 and P257–P283 are not covered by these suites. P70 remains independently blocked with fourteen real-world acceptance gates.


## P253/P254 hosted candidate tests — 2026-11-29 (hosted run #1023; merged)
- P253 adds source contract checks and a browser test verifying five user-approved scenes persist in the existing Video Studio Storyboard with voice/caption metadata. It explicitly checks that no TTS audio/render is claimed.
- P254 adds Node contract checks for aliases, hard 500-row cap, archive generation and per-row errors; Chromium generates a 50-person ZIP containing 50 independently editable PPTX files and opens the first nested package to verify Vietnamese names/department data.
- P119V's existing browser harness now opens the exact details ancestor containing its select and dispatches the Motion preset change, instead of clicking the first unrelated disclosure element. The prior exact-head failure was a Playwright visibility/detachment issue in that harness; no application page errors were reported before it.
- Hosted browser results are recorded in the `Mainline acceptance — PR #113` section below. P252 and the actual MP4/WebM video in P254 remain OPEN.


## Mainline acceptance — PR #113 — 2026-11-29

- PR [#113](https://github.com/tovannghia27223-png/CANVIO/pull/113) was merged into `main` at merge commit `3058cfdf11f38896aa928896b737d72d25827100`. The tested candidate head was `a3cb5a80d55defd26b988ac8881e2c51824d1be4`; hosted workflow run [#1023](https://github.com/tovannghia27223-png/CANVIO/actions/runs/46179218843) completed successfully across all 69 job steps.
- Hosted acceptance includes the generated canonical `index.html` candidate, extraction/syntax checks, the expanded P143 inventory (81 source/canonical pairs), existing regression suites, Node HR contracts and same-origin Chromium. Workflow step 53 (hosted GLB/P85/ONNX/worker browser acceptance) and step 64 (commit generated canonical candidate to the PR branch) both completed successfully.
- HR Chromium suite: **22/22 PASS**. It verified local DOCX to editable outline and explicit approval into Brief Pack, the six-slide template/PPTX package path (including XML/relationships/notes/table/image checks), HR privacy guard/redaction, 390 px layout, no external runtime requests and no uncaught page errors.
- P255 regression: the scanner reports sensitive fields and review suggestions; the test now compares the visible suggestion count against the structured scanner result instead of assuming a fixed maximum. The sensitive-data and review-suggestion assertion passed.
- P253: **5 editable scenes** and voiceover/caption metadata were saved to the existing Video Studio Storyboard. The browser check explicitly confirms that no audio or video render is claimed.
- P254: the browser run previewed **50 Vietnamese personnel rows**, generated **50 independent PPTX decks in one ZIP**, and verified Vietnamese name/department data in the first nested deck. This is a PPTX batch, not the requested 15-second MP4/WebM per employee.
- P249/P250/P251/P255 and the P253/P254 partial functions are therefore merged and covered by the hosted acceptance described above. This does **not** certify PowerPoint/LibreOffice compatibility: manual opening/editing with both Office applications, customer DOCX/PDF samples, and HR false-positive/legal-language review remain manual acceptance.
- P252 remains OPEN for durable captured speech audio and canonical Video Engine timeline integration. P253 remains PARTIAL (no real media acquisition, durable TTS audio, canonical timeline insertion or rendered video). P254 remains PARTIAL (individual PPTX only; no personalized video). P256 remains PARTIAL because the complete voiced-video workflow and physical-device time/RAM measurement were not completed.
- P257–P283 Asset Library work remains OPEN. P70 remains fail-closed: 14/14 real-world acceptance gates are still pending. This report does not declare CANVIO 1.0 Stable or production-certified.
- A bot-triggered follow-up run #1025 on the generated candidate head returned `action_required` without starting a job. It is not counted as a test pass or test failure; the completed evidence in this section comes from successful run #1023 that generated and committed that exact candidate after its acceptance steps.


## P252.HR1 narrated lesson with an on-device Vietnamese voice — 2026-11-29 (candidate, awaiting review)
- Owner `canvio-p252-narrated-deck.js` / lot `canvio-lot252hr` / `window.CVNarratedDeckP252`; worker `assets/canvio-vi-tts-worker.js`; runtime `assets/tts/` provisioned by `scripts/vendor-p252-tts.sh` with SHA-256 manifest.
- The model (about 60 MB) is downloaded from a pinned Hugging Face revision only after the user presses the download button; progress, cancel, hash check and delete are provided. Runtime files (about 29 MB, same origin) load only when speech is generated.
- Each scene becomes a slide image, a WAV voice clip and timed subtitles on the existing Video Engine timeline, appended after existing clips; one Video Engine undo removes the lesson. Limit 20 scenes, 900 characters per narration, 16:9 slides.
- Automated acceptance: `tests/p252/run-p252-voice-browser.py` (real synthesis, 8 scenes, undo/redo, reload, WebM export with sound, 1440/1280/390).
- Still open: listening review of pronunciation by the user, measurement on the target laptop and a physical phone, 9:16 slides, narrated P254 welcome videos, user music/asset matching for P253.
- Licence review needed before commercial use: eSpeak NG inside the phonemizer is GPL-3.0-or-later; the CC BY 4.0 voice was fine-tuned from a base voice whose data is published for research use (see AI-MODEL-NOTICES.md).


## P253.2 candidate — reviewed HR script to narrated timeline (2026-11-29)
- **Implementation under review:** P253.2 validates the user-edited HR script and forwards its scenes to P252.2. P252.2 retains ownership of Vietnamese TTS; the existing Video Engine retains ownership of imported media, clip timing, captions, undo/restore and movie export.
- **New path:** portrait/landscape generated slides; optional user-selected local images/videos in scene order; optional local music; narration WAV and timed captions. Video input duration is checked locally before timeline mutation, source-video audio is muted, and music is mixed at 14% only after checking it is long enough for the narration. Selected files have explicit size/type limits and no automatic external media/AI request is added.
- **Regression coverage added:** tests/hr-content/run-hr-content-tests.cjs checks P253-to-P252 forwarding. tests/hr-content/run-hr-content-browser.py checks the new Studio controls. tests/p252/run-p252-voice-browser.py adds real TTS, portrait canvas dimensions, selected local still, WAV soundtrack, voice/music levels and single-undo coverage.
- **Status at candidate authoring:** source and test files are committed on feat/p253-hr-video-timeline; exact-head hosted workflow has not yet completed. Do not report these new checks as PASS until their run finishes. The browser tests use a generated local PNG and WAV; acceptance of real customer MP4/WebM source clips and physical-device performance remains manual.
- **Scope boundary:** P254 still generates PPTX per person, not individualized 15-second MP4/WebM. P256 remains PARTIAL pending that full path and time/RAM verification on the target laptop/phone.
- **History correction:** earlier lines in this report describe P252 as OPEN before PR #120. P252's narrated lesson module was subsequently merged to main in PR #120; the new P253.2 work extends that existing path but does not erase the older acceptance history. Voice/phonemizer licence and user pronunciation review remain open.
- P70 remains fail-closed with 14/14 manual real-world acceptance gates pending; no CANVIO 1.0 Stable or production certification is implied.

## P254.2 — Kiểm thử candidate video cá nhân (2026-11-29)
- Đã thêm đường triển khai CVHrWelcomeBatchP254.buildVideoBatch: CSV HR → ba cảnh cá nhân hóa → TTS cục bộ P252 → timeline CV.engines.video → WebM → ZIP.
- Có giới hạn 10 video/lượt, 15 giây mục tiêu, ≤20 MiB/video, ≤120 MiB/ZIP; lưu manifest và lỗi từng dòng. Module snapshot và phục hồi clip/timeline cùng Undo/Redo gốc trong finally.
- Node contract mới kiểm tra 10 video mô phỏng, giới hạn lô, yêu cầu mô hình giọng đọc và khôi phục timeline. P252 Chromium suite được thêm một phép dựng WebM thật và kiểm tra duration/zip/restoration.
- Trạng thái: CANDIDATE — CHƯA PASS. Chưa có kết quả exact-head hosted CI cho commit P254.2; không coi kiểm thử mô phỏng là bằng chứng video thật.
- Còn mở: kiểm tra codec/độ phân giải trên Chrome thực tế, đọc duyệt phát âm, đo RAM và thời gian trên laptop/điện thoại mục tiêu, review licence TTS. P256 vẫn PARTIAL; P70 giữ 14/14 manual gates OPEN.

### P254.2.1 — QA bổ sung bảo toàn kho media
- Thêm overlay khóa thao tác, trạng thái tiến độ và nút hủy; tự đóng overlay và quay về trang trước sau khi phục hồi dự án.
- Thêm dọn media tạm theo chênh lệch danh sách key của CANVIO_81_MEDIA; ưu tiên CVMediaOPFSP133.remove() để xóa cả OPFS sidecar, fallback IDB nếu cần. Giữ lại media có trước batch.
- Node coverage mô phỏng 10 nhân viên/60 media mới và yêu cầu giữ media gốc. Chromium coverage đo key-set trước/sau và xác nhận overlay/snapshot.
- Trạng thái: CANDIDATE — chưa PASS cho đến khi hosted browser job chạy trên đúng head P254.2.1. P256 vẫn PARTIAL và P70 vẫn giữ 14 manual gates OPEN.

### P254.2.2 — Fail-closed kho media
- Bắt buộc đọc được key media trước/sau từng nhân viên; không tiếp tục nếu DB không khả dụng hoặc không xác định được media mới.
- Khi có CVMediaOPFSP133, chỉ dùng remove() để xóa đúng record và OPFS sidecar. Không xóa riêng metadata nếu sidecar remove lỗi; chỉ fallback IDB khi module sidecar không tồn tại.
- Bất kỳ lỗi cleanup nào đều dừng batch và phục hồi snapshot; không trả ZIP thành công một cách âm thầm.

## P254.2 mainline result and P257.1 candidate QA (2026-11-29)

### P254.2 — PASS in hosted CI; merged
- PR #123 merged at `b095d7c35c62875b2fa4064bef9486df3945eae2`.
- Hosted workflow #1118 / run `46287755517` completed successfully with **70/70 steps** on the pre-promotion integrated candidate commit. The workflow generated the canonical `index.html`, source inventories, manifest and QA update. Follow-up run #1120 `action_required` is not treated as a failed test.
- Automated coverage includes P254 Node batch contracts and Chromium rendering through canonical P252/Video Engine, ZIP/duration metadata, temporary media key cleanup and original project/Undo/Redo restoration.
- Manual/open: Vietnamese pronunciation, physical target laptop/phone performance and RAM, cross-browser codec playback, commercial TTS licensing. P256 PARTIAL; P70 14/14 manual gates OPEN.

### P257.1 — CANDIDATE, not yet PASS
- Added `canvio-p257-pack-manager.js` and canonical embed step `canvio-lot257`; registered in P143 map as module 83. P115 Service Worker now refreshes same-origin `/packs/` on explicit install/update before using its offline cache fallback.
- Starter pack has five original CC0 SVG files with per-file byte counts and SHA-256. Manager enforces same-origin user-triggered fetch, SPDX allowlist, SHA integrity, SVG safety checks, quota reserve, bounded pack size, rollback and uninstall through the existing `CV.assets` owner.
- Added Node contract coverage and hosted Chromium test for install → verify → preview → uninstall. These are candidate tests until the exact-head workflow completes. Do not mark P257 as PASS based on source creation alone.
- Hash integrity is not publisher authentication. No stock archive, background download, CDN or second local database is introduced.

## Video dọc 9:16 · 2026-11-30
- Video Engine có khung 16:9 hoặc 9:16 (ô «Khung hình» cạnh xem trước): ảnh/video được cắt vừa khung, không kéo méo; xuất WebM/MP4 đúng chiều; hoàn tác và tải lại giữ khung. Timeline cũ không có trường `ratio` vẫn là 16:9.
- Trước đó P253 tạo video dọc nhưng hình bị ép về 16:9 và không xuất được 720×1280.
- Sửa bước CI «Integrate P257» (biểu thức chính quy thiếu dấu thoát làm main fail).
- Kiểm thử: tests/video-frame/run-video-frame-browser.py và tests/p252. Chưa kiểm trên máy thật.

## P258–P261 · ghép vào main (2026-11-30)
- P258: 16 biểu tượng SVG gốc có tìm kiếm tiếng Việt. Chưa đạt mục tiêu ≥ 5.000 (chưa đóng gói Lucide/Tabler/Phosphor).
- P259: 31 họ phông Việt (OFL-1.1) cài qua trình quản lý gói P257, nạp và xuất CSS offline. Mục tiêu 60–100 họ; chưa nhúng phông vào PDF/PPTX.
- P260: 17 dạng biểu đồ, 6+ mẫu dữ liệu HR, xuất SVG/shape PPTX (đã sửa 2 lỗi cú pháp khiến module không chạy).
- P261: Brand Kit nhiều thương hiệu, trích màu logo (đã sửa trộn màu và lỗi với logo 1–2 màu), kiểm tương phản WCAG.
- Thêm thanh «Kho tài nguyên» ở đầu trang Thư viện.
- Chưa kiểm trên máy thật.

## Kho hình Việt Nam (bổ sung P258)

- Chromium: kho chỉ tải khi mở; đủ 568 mục; mọi tệp khớp SHA-256; thêm SVG và PNG vào Asset Library kèm giấy phép MIT; giữ giới hạn 200 mục; không tràn ngang ở 390px.
- Chưa thử trên máy/điện thoại thật.



## P262 — Premium Design Language (2026-11-30 · candidate QA)
- Scope: global design-token and component-surface refinement layered over P230 theme variables and P231–P236 editor shells.
- Static intent: no external dependencies, no new storage namespace, no project/timeline mutations, and no new network calls. Primary controls inherit the current accent; secondary controls remain neutral.
- Node contract is defined at \`tests/p262/run-p262-tests.cjs\` (18 assertions). It covers mounting/idempotence, theme-token inheritance, focus styling, responsive rules and reduced-motion CSS.
- Hosted validation has not yet been established for this candidate. Exact-head CI, P143 parity, retained regressions, full inline syntax/ID audit and browser visual review remain OPEN.
- This visual layer does not close CANVIO's existing P70 real-world acceptance gates.


### P262 hosted verification follow-up (2026-11-30)
- Run #1144 exposed an invalid JavaScript string in the first P262 CSS payload. The P262 source was corrected to serialize its CSS safely; the subsequent run passed P262 index integration, module extraction/syntax, P143 source parity, P143 complete inventories and the complete inline HTML/JavaScript audit.
- Run #1145 then stopped in the retained P55 regression because its title assertions still expected the prior P239–P248 23.3.112 title. This was a compatibility-test expectation, not a failed P262 contract or source-parity check.
- Updated P55 assertions now expect 23.3.113-p262-premium-design-system / Premium Design System while retaining the P62 lineage condition. The correction uses properly escaped regular expressions.
- Latest exact-head verification run #1147 is queued for commit fec063f86f2b4d94042b08ab1fb4c8be194fd089. Do not mark the candidate PASS or merge PR #125 until the hosted regression, integrated contracts and browser acceptance complete successfully.
- P70's pre-existing manual acceptance gates remain OPEN; this PR does not claim production certification.

- Hash integrity is not publisher authentication. No stock archive, background download, CDN or second local database is introduced.

## P268 — Local folder library candidate (2026-11-30)
- Added standalone candidate source canvio-p268-local-library.js and worker assets/canvio-p268-index-worker.js. It uses the existing Asset Library and P145 metadata ledger; does not create a new IndexedDB database or upload files.
- Folder selection is user-triggered. It indexes local image/SVG/font/GLB/glTF/video/audio metadata, optional bounded SHA-256, Vietnamese search and per-page listing. Small image/SVG thumbnails are local object URLs revoked after image load.
- Insert is an explicit per-item action with a 25 MiB cap. P131 sanitizes SVG; P145 records license/source sidecar metadata; failed metadata write attempts to roll back the newly inserted asset. Directory index is written to the selected folder only after an explicit click.
- ZIP fallback is stored-only and validates CRC32 and local/central path/header agreement; deflate/encryption/data descriptors are rejected.
- Added Node and Chromium candidate harnesses. No hosted exact-head result is claimed yet. The Chromium test uses a mock 2,000-file directory; actual user permissions, a physical directory and low-memory device performance remain manual.
- Known limits: no video-frame/3D thumbnails, no P268.1 encrypted lock, no cloud or cross-device sync, no general-purpose ZIP decompressor. P70 stays fail-closed with 14 manual release gates open.

## Gộp PR cũ #105 và #104

- Test P170 dùng Supabase giả lập; chưa thử xoá trên tài khoản Supabase thật.


## P264 / P264G — Kho tổng hợp và Tạo đồ họa (2026-11-30)
- Node `tests/p264/run-p264-tests.cjs`: 14.485 mục, 19.882 thân SVG qua bộ lọc an toàn, SHA-256 của mọi shard và 2.163 tệp hình khớp chỉ mục; tìm theo 20 chủ đề; chặn script/thuộc tính lạ; mọi mẫu × khổ × bảng màu; escape chữ nhập; giới hạn 200 mục.
- Chromium `tests/p264/run-p264-browser.py`: chỉ tải kho khi người dùng tìm; xem trước, đổi màu/nền, tải SVG/PNG, thêm/chèn kèm giấy phép; 26 mẫu hiển thị được; 390px không tràn ngang; không lỗi trang; không request ra ngoài.
- Chưa kiểm: thiết bị thật, Safari/Firefox, tốc độ trên mạng chậm.

## P264K — Nhân vật, cảnh, bố cục, chuyển động (2026-11-30)
- Node: mọi mẫu × mọi lựa chọn dựng không lỗi; lựa chọn lạ bị bỏ qua; không trùng mã mẫu.
- Chromium: chọn vai trò/tư thế; lịch mở đúng tháng hiện tại; 4 hiệu ứng xuất WebM, khung hình thay đổi theo thời gian; clip vào Video Engine.
- Chưa kiểm: máy thật, Safari/Firefox, ghi video khi tab bị ẩn lâu.

- 2026-11-30: Chromium kiểm tab đồ họa/biểu đồ không tải kho, xuất PNG và lưu biểu đồ, mở mẫu để chỉnh, thêm ảnh của người dùng.


## P280 — Ảnh chụp thật và Asset Hub thống nhất (candidate · 2026-11-30)
- Thêm canvio-p280-photo-library.js / canvio-lot280 vào sau P264, P264G và P264K; thêm P143 source/inline registration trong workflow.
- Openverse search chỉ chạy khi người dùng bấm; mặc định whitelist CC0 / CC BY / CC BY-SA, có tùy chọn CC0. Mỗi result cần HTTPS file URL, HTTPS tác phẩm gốc và HTTPS license URL; bỏ kết quả thiếu giấy phép hoặc không thuộc allowlist.
- Import ảnh dùng HTTPS/CORS, giới hạn tệp 20 MiB, thử original trước rồi thumbnail catalog, dùng P264 importPhoto (giữ giới hạn 1600 px và 200 assets) và ghi provenance vào P145 canvio145:meta. Không tạo store thứ hai.
- Thêm tab Phông chữ vào P264 Asset Hub, gọi P259/P257 API và ẩn thẻ P259 cũ. Thêm local image similarity dùng dHash 64-bit, tối đa 300 ảnh raster trong CV.assets; không upload hình mẫu.
- Test harness mới: Node tests/p280/run-p280-tests.cjs; Chromium tests/p280/run-p280-browser.py. Ở thời điểm ghi mục này, chưa có kết quả exact-head hosted CI; không coi việc tạo test source là bằng chứng PASS.
- Chưa được xác minh: Openverse và các host ảnh ngoài trong mạng sản xuất, ảnh có CORS lỗi, Safari/Firefox, thiết bị thật, quyền thực tế trên từng ảnh, hiệu năng với thư viện gần giới hạn 200 mục. dHash chỉ tìm ảnh gần giống trong kho cục bộ, không phải AI reverse-search.
- Không đóng các mục xuất MP4/H.264, logo thương hiệu, hay 14 cổng nghiệm thu P70.


## P280.1 — IconPark trong Asset Hub (candidate · 2026-11-30)
- Đã thêm 66 icon chọn lọc của IconPark, không lấy danh mục Brand/logo. Source pin 8dc132da4c85671ba6a5962c87aa2bdafbf158e9; giấy phép Apache-2.0 và tệp đầy đủ packs/library/licenses/iconpark-apache-2.0.txt.
- Index packs/library/index.json tăng từ 14.485 lên 14.551 tài nguyên; 9 shard SVG SHA-256; item rows giữ tác giả gốc. Icon được chuẩn hóa màu currentColor và kiểm tra cùng allowlist SVG của P264.
- P264 lưu per-icon author và license vào P145. ISC vẫn normalize thành mit; IconPark lưu apache-2.0. Node/browser tests mở rộng cho tìm icon, preview, insert và provenance.
- Chưa được xác minh: exact-head CI của thay đổi này, máy thật, Safari/Firefox và quyền/điều khoản của từng dự án con ngoài license Apache chung của package.


## P280.2 — Dự phòng Wikimedia Commons (candidate · 2026-11-30)
- P280 nay chạy Openverse trước; nếu lỗi hoặc không trả ảnh hợp lệ thì fallback tuần tự sang MediaWiki Action API của Wikimedia Commons. Không gọi đồng thời và không tự crawl trang hàng loạt.
- Commons chỉ nhận ảnh JPG/PNG/WebP có extmetadata và whitelist CC0/PDM/CC BY/CC BY-SA; lưu creator, credit, URL trang File, URL giấy phép. Loại NC/ND/unknown.
- Node test thêm license mapping và Commons normalization/fallback; Chromium mô phỏng Openverse 503 rồi Commons trả CC BY, kiểm provenance.
- Còn chờ exact-head CI, live provider/network/CORS acceptance, rate limit trên môi trường sản xuất, thiết bị thật/Safari/Firefox và xác minh điều khoản trang File gốc.


## P280.3 — UX ảnh hợp nhất và PDM (candidate · 2026-11-30)
- Photo tab hiện một bề mặt duy nhất: ẩn search/filter/grid icon cũ khi vào tab ảnh; gộp kho ảnh trực tuyến, ảnh tải từ máy, attribution và local similarity vào chung pane. refreshMine() cập nhật ngay sau khi thêm ảnh từ nguồn mở hoặc máy.
- Fonts tab ẩn grid/search cũ và chỉ hiện Typography trong Asset Hub. P264 import vẫn là owner, không thêm store.
- P145 đã nhận mã pdm (Public Domain Mark, commercial-use allowed); P257 nhận SPDX PDM-1.0; P268 map sidecar PDM. Node tests bổ sung cho P145/P257/P268. Chromium kiểm ảnh riêng, tab không trùng thanh tìm.
- Cần exact-head full CI và kiểm thử thủ công Safari/Firefox/máy thật; Openverse/Commons live CORS/rate limits cũng cần nghiệm thu.


## P280.4 — P280 source repair and license/provenance guards (candidate · 2026-11-30)

- Fixed the malformed JavaScript string concatenation in the P280 photo-pane HTML so the source parses; no test was disabled or skipped.
- Hardened Wikimedia Commons license mapping to reject CC BY-NC, CC BY-ND and combined NC/ND labels before recognizing CC BY or CC BY-SA.
- Added a source-aware P145 provenance builder so Wikimedia Commons imports are no longer recorded as Openverse. Source tags follow the actual provider.
- Bumped the P280 module API to 280.1.1. Node tests now cover CC BY/SA acceptance, NC/ND rejection and accurate Commons provenance.
- Previous exact-head run #1246 failed at the P280 syntax check. Source/test commits: 20669e6, 3d5168c, 1169746. Exact-head hosted verification is pending on the documentation-updated head; no Safari, Firefox or physical-device pass is claimed.


## P280.5 — Preserve CC BY-SA when indexing local-folder assets (candidate · 2026-11-30)

- P268 local folder sidecars accepted CC0/PDM/Apache but did not map SPDX `CC-BY-SA-4.0` to the existing P145 `cc-by-sa` license ID, which could mislabel a valid asset as unknown.
- Added SPDX and normalized aliases for CC BY-SA in P268 and extended `CVLocalLibraryP268.tests().licenseSPDXMapped`. P145's share-alike warning remains intact for public derivatives.
- Commit: `c0d0d82`. Exact-head full CI/P143 is required; no Safari, Firefox or physical-device pass is claimed.


## P280.6 — Close the final photo-pane HTML literal (candidate · 2026-11-30)

- Workflow #1250 found a second syntax defect at the end of `photoPane.innerHTML`: the “My Photos” segment did not close its final single-quoted string before the semicolon. The final literal is now closed.
- This is separate from the earlier missing concatenation operator recorded in P280.4. No checks were disabled; the exact-head Node VM and full-index syntax audit must verify it.
- Fix commit: `ad1104f`. Run #1250 failed on the earlier head because the final quote was missing. A new exact-head run after this documentation update is required before merge.


## P280.7 — Never guess Wikimedia Commons licence URLs (candidate · 2026-11-30)

- P280 previously synthesized a Creative Commons 4.0 URL when Commons omitted `LicenseUrl`, which could misstate an older work's actual licence version.
- `normalizeCommons()` now requires an HTTPS provider-supplied licence URL alongside the original file and File-page URLs. Missing or unsafe licence URLs reject the image; no legal URL is invented.
- P280 Node tests cover missing `LicenseUrl` and a `javascript:` licence URL. The CC0/PDM/BY/BY-SA allowlist and NC/ND exclusions remain.
- Source fix: `8e13393`; regression: `a2d1739`. A full exact-head hosted run is required before merge.


## P280.8 — Chromium end-to-end Commons provenance test (candidate · 2026-11-30)

- Extended `tests/p280/run-p280-browser.py`: after the Wikimedia Commons CC BY-SA fallback fixture is displayed, Chromium imports it into the canonical Asset Library and waits for exactly one new CV.assets item.
- The test asserts P145 metadata stores the actual provider/source, normalized `cc-by-sa` licence, original Commons File-page URL and `wikimedia-commons` tag.
- This is a mocked provider fixture, not live Commons/CORS acceptance. Full exact-head hosted CI is still required.
- Test commit: `35b29ad`.


## P280.9 — Require attribution data for CC BY / CC BY-SA photos (candidate · 2026-11-30)

- Openverse and Wikimedia Commons normalizers now reject CC BY / CC BY-SA results without a real creator, Artist or Credit field. They no longer assign “unknown author” to an attribution-required work.
- CC0/PDM may still display an unknown creator when source metadata is absent; provenance and original links remain preserved.
- P280 Node tests cover Openverse BY without creator and Commons BY-SA without Artist/Credit.
- Source commit `f4ab500`; tests commit `963ca5c`. Exact-head hosted workflow and Chromium remain required; fixtures are not live-provider acceptance.


## P280.10 — Align Commons Chromium fixture with CC BY-SA assertion (candidate · 2026-11-30)

- The P280 browser fixture previously declared CC BY 4.0 while the new P145 end-to-end assertion expected `cc-by-sa`. Updated the fixture to CC BY-SA 4.0 and its exact versioned licence URL.
- The test still verifies provider, author, original File-page URL and Wikimedia Commons tag. It now exercises the intended share-alike metadata path.
- Test commit: `eaa4b72`. A full exact-head hosted run is still required.


## P280.11 — Preserve full Typography features in the unified Asset Hub (candidate · 2026-11-30)

- Workflow #1264 reached P259 Chromium and failed because the legacy browser test still interacted with `#cv259-category` in the intentionally hidden standalone card. P280 Node and earlier P264/P257/P258 browser suites passed; this was an outdated test path.
- Kept the duplicate P259 card hidden. Rewrote `tests/p259/run-p259-browser.py` to exercise the single visible P280 Typography pane: four monospace entries, installation of all 62 local WOFF2 variants through P257, P145 OFL metadata, CSS export, Vietnamese glyph rendering, font pairings and offline font loading.
- Restored all nine P259 preset pairings inside P280 with live heading/body preview, so consolidating the card does not drop existing typography features.
- Commits: P280 UI `f5db02b`; P259 Chromium harness `9631cfe`. Require exact-head full workflow/P143/Chromium before merge. Live source CORS, Safari, Firefox and physical-device checks remain separate.


## P280.12 — Fix Python membership assertion in Chromium photo acceptance (candidate · 2026-11-30)

- Workflow #1267 passed P259 Typography through the unified Asset Hub (20/20 checks): 31 families/62 WOFF2, OFL P145 metadata, SHA verification, Vietnamese glyphs, CSS export, nine pairings, mobile and offline.
- P280 Chromium reached photo selection and failed on a test-harness typo: Python called JavaScript `.includes()` on a Python string. Replaced it with Python membership syntax; runtime source is unchanged.
- Test commit: `79e0f27`. Require a new exact-head full workflow, including P280 browser and packaging/evidence steps, before merge.


## P280.13 — Hosted acceptance sau khi hợp nhất Asset Library (merged · 2026-12-01)

- PR #130 merged vào `main` tại `a3fb7879115b7b7491f75e5f013638ebfbaf9550`; canonical `index.html` và P143 inventory đã được build/audit trong workflow #1284 trước khi generated commit được merge.
- Workflow #1284: job `verify` SUCCESS. Node pass: P257 19/19; P259, P264 và P280 contracts; P264 inventory 14.551 assets / 20.444 vector bodies / 1.667 images / 56 generators. Chromium pass: Typography 20/20; P260 đủ 13 assertions / 17 chart types; P261, P268, P264 Graphic Maker nested mount, P280 photo workflow; browser reports không có failed checks/page errors.
- P280: Openverse → Commons fallback, whitelist CC0/PDM/BY/BY-SA, chặn NC/ND, yêu cầu creator/credit với BY/BY-SA, HTTPS safe URLs, P145 provenance, dHash cục bộ; chỉ fetch sau thao tác người dùng.
- Run #1286 trên generated head `action_required`, không có job; không tính là pass hay fail. Kết quả test chính ghi theo run #1284, nơi candidate được build và audit trước commit d6f6209.
- Manual gates vẫn mở: live provider/CORS, xác minh license trên trang tác phẩm, Safari/Firefox, máy thật và 14 cổng P70. Không có chứng nhận MP4/H.264, cloud sync, reverse-image web search hay stable release.


## P284 — Brand Palette Studio (candidate · 2026-12-01)
- Đã chuẩn bị kiểm thử Node cho 40 palette, 8 nhóm, sáu mã màu, cặp tương phản theo WCAG và bridge apply/save tới P261.
- Đã thêm Chromium acceptance cho tab Brand Kit hợp nhất, lọc/tìm tiếng Việt, áp dụng màu vào brand/theme owner hiện có, lưu project-scoped kit và mobile overflow.
- Chưa chạy workflow exact-head tại thời điểm tạo candidate; không ghi nhận PASS/merge cho tới khi GitHub Actions trả kết quả. Safari/Firefox và máy thật chưa chạy.


## P284/P285 mainline QA status — 2026-12-02

- In-memory module assertions: P284 10/10; P285.1 8/8; P285.2 10/10. No failed assertions in these isolated source/API checks.
- Mainline index-sync workflow runs node --check, P284 Node tests, P285.1 Node tests and P285.2 Node tests before committing index.html and P143 registry changes.
- Hosted Chromium end-to-end is not certified by the in-memory assertions. The prior hosted runs stalled during Ubuntu package/browser setup or the long same-origin runtime suite; rerun and record exact-head results before claiming full acceptance.
- Remaining manual gates: Safari, Firefox, physical mobile devices, production GLB visual quality, exported-site assets/three deployment, and real published-page review.

## P285.1 Scroll-driven 3D Story QA — candidate
- Node contract validates five effects, shared P119 easing, CSS view-timeline export, 3D perspective transforms, idempotent export injection, reduced-motion fallback, no external runtime and P143 source parity.
- Hosted Chromium validates panel mounting, selected-component metadata/style writes, existing Website Engine save path, exported stylesheet, reduced-motion rule, no external dependencies, clear action and zero page errors.
- Do not mark accepted until exact-head workflow results are green. Headless Chromium does not prove Safari/Firefox compatibility, real device performance, live publishing, or a complete WebGL/GLB scene composer.

## P285.2 GLB Camera Scroll QA — candidate
- Node checks local Three.js imports, GLTFLoader, camera scroll progress, GLB animation scrubbing, viewport lifecycle, reduced motion, 10 MiB bound, no CDN and export injection idempotency.
- Chromium checks panel mounting, shared Asset Library selection, embedded GLB payload + camera endpoints written to the selected component, Website Engine save, exported module runtime, no external runtime and clear action.
- Acceptance does not prove visual quality with arbitrary production GLBs, exported-site asset-folder deployment, Safari/Firefox behavior, physical GPU frame rate or mobile thermals. Keep candidate-only until exact-head CI and manual review.

## P283 — Classic shell typography, workspace label and PIN theme sync (2026-12-04)

- Added a page-aware title to the P109 top-bar switcher. Labels are resolved from the existing CVWS registry; heading and breadcrumb are fallbacks.
- Added CSS-only layout fixes for classic sidebar / Spatial Workspace / Workspace HR card, preserving P281 typography as the shared type owner.
- Restyled the P35 PIN dialog using active Spatial CSS variables. Theme changes flow through inherited tokens; no standalone theme setting was introduced.
- PIN logic and storage owners were not modified.
- Source contract: tests/p283/run-p283-source.cjs. Browser/device acceptance remains outstanding until this exact source is exercised in hosted Chromium and physical browsers.


## 2026-12-04 — P283.1 typography scale correction

- The P283 mainline integration introduced three source-level type sizes outside the P281 scale. Initial hosted verification run 1403 stopped at P287 with exactly those three declarations.
- Applied the existing P287 normalizer to canonical index.html. It changed exactly 3 declarations: sidebar icon 17→16px, PIN lock icon 30→32px, mobile PIN heading 23→24px.
- Added three P283 source assertions. Hosted correction run 47169530870: P287 PASS; P283 source contract PASS; commit 62a867b1b123b63f926f9579ee913e952923da91.
- This is source-level verification only. No claim of physical-browser, Safari/Firefox, assistive-tech or production acceptance. The correction is on a review branch pending merge; the manifest/production deployment must be refreshed by the canonical hosted workflow after merge.


## P130/P131 session storage hardening — candidate 2026-12-06

- P131 v131.5.0 explicitly recognizes `canvio.p130.session` as a credential key, so migration/reporting does not depend only on JWT pattern matching. P131 source is synchronized to `canvio-lot131`; tests cover P130 session detection and migration.
- Updated standalone P130 source to v130.2.0: sessionStorage-first session reads/writes, verified legacy migration, cleanup on sign-out and refresh rejection.
- Added four regression assertions to `tests/p130/run-p130-tests.cjs` and `tests/p145/run-p130-browser.py` for legacy migration, write/read verification, tab-only new session storage and sign-out cleanup.
- Added P130 source/inline-lot synchronization (`canvio-lot130c`) to canonical index sync and P143 source map; canonical sync also runs P130 and P131 unit suites before committing generated index.
- No production data, Supabase schema, endpoint, publishable key, cloud documents or user projects changed. The standalone source and test updates are on a candidate branch; canonical `index.html` is updated by the single-writer sync only after merge.
- Not yet accepted: exact-head CI, generated index parity after canonical sync, hosted browser reload/expiry tests, real Supabase RLS verification and user-device backup/recovery review. Do not call this Stable yet.

- P131 v131.5.0 also redacts opaque JSON `access_token`/`refresh_token` fields in diagnostic/export text; regression tests verify both values are removed without exposing token contents.

### 2026-12-21 — P245.3 Beat Sync apply candidate
- Added an explicit preview → apply flow to the existing local P245 beat analyzer. The user can set the music timeline offset; the default maximum movement is 2 seconds per clip.
- Application uses the existing Video Engine snapshot/restore, `_pro.pushUndo()` and `commit()` paths. Locked clips, missing/non-video clips, stale previews, out-of-bound targets and near-aligned clips are skipped; successful application is grouped into one Undo step.
- Expanded `tests/p239/run-p239-248-tests.cjs` and `tests/p239/run-p239-248-browser.py` to cover apply, locked-clip skip, one undo checkpoint, stale-preview rejection and dedicated Undo fingerprint guard (playhead/selection changes are ignored; later clip edits block the dedicated Undo button).
- **Status: candidate only.** Do not mark merged or accepted until exact-head hosted Node/Chromium, P143 source parity, canonical index sync and real project/music review complete.
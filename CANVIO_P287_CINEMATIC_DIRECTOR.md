# CANVIO P287 — Cinematic Video Director

**Delivery branch:** `feat/p287-cinematic-video-director`  
**Base:** `main` at `cb2878d99074cb7a6183fd92085e8336bcfe291a`  
**Status:** isolated feature candidate; not merged and not embedded in `index.html`.

## Visual direction from the supplied reference

The supplied clip and reference board point to a polished product-explainer style:

- Warm white / light-grey editorial backgrounds with clean navy typography and restrained violet, mint and lime accents.
- Real product screenshots, product photos and transparent cut-out objects layered at different depths.
- Floating smartphone mockups, compact UI cards, map/data panels and simple explanatory graphics.
- Short headline-led scenes, animated labels, soft shadows, slow object drift, parallax and deliberate transitions.
- A strong closing frame and consistent brand treatment.

P287 implements a first local production lane for that visual language. Transparent PNG/WebP assets work best for the floating cut-out treatment; JPEGs remain rectangular photos and are not automatically background-removed.

## What P287 does

1. Builds an editable six-scene storyboard from a product, service or business brief: hook, problem, reveal, features, proof and CTA.
2. Supports 16:9 and 9:16, with a 15–60 second target duration.
3. Renders a 30 fps Canvas2D composition locally with a product-phone mockup, animated interface panels, floating local images, layered cards, chart-style illustration, captions and motion accents. Scene boundaries can be quantized to a user-selected 60–180 BPM beat grid (default 120 BPM).
4. Accepts up to 10 local PNG/JPEG/WebP images (8 MiB each, 30 MiB total), optional local voice and music, and up to six scene-ordered SFX files.
5. Can reuse the existing P252 on-device Vietnamese TTS when its model is installed. It synthesizes each scene separately, checks that narration fits its scene, schedules voice clips on the audio track, and ducks the music bed during narration with a short recovery ramp. It does not create a second TTS engine.
6. Records a WebM via the browser's `MediaRecorder`, then hands the resulting file to the existing `CV.assets.addBlob()` and `CV.engines.video.importFiles()` owners.

## Ownership and safety boundaries

- **Timeline:** `CV.engines.video` remains the only canonical Video Engine timeline.
- **Assets:** `CV.assets` remains the existing Asset Library owner.
- **Voice:** P252 is reused for local Vietnamese TTS. First-time model acquisition is a user-initiated download in P252; it is not a paid API call.
- **Project state:** P287 does not create a project database, media store, IndexedDB schema, localStorage namespace, second timeline or cloud sync.
- **Network:** P287 itself makes no network request. P252 may read its same-origin manifest and only downloads its optional voice model after the user explicitly requests it.
- **Claims:** numeric proof is not invented. The chart visual is marked as illustrative unless the user supplies verified proof. The user must review scripts, product claims, photos, voices and music before export or publication.

## Known limitations — do not describe these as finished capabilities

- P287 is a local motion-graphics renderer, **not** a generative text-to-video model and not a live AgentKit runtime.
- Depth is a 2.5D illusion built from Canvas2D transforms, shadows and parallax; it is not a true 3D scene editor or physically based 3D renderer.
- The output is WebM. This candidate does not claim MP4-with-audio export; audio MP4 muxing remains a separate engineering task.
- Beat sync is a deterministic BPM grid for scene boundaries, not automatic beat detection or bar-splicing of the uploaded song. SFX files are assigned in scene order; no waveform editor or per-frame sound placement is provided.
- Music ducking is a fixed local gain envelope around the known narration clip durations, not a loudness-measured broadcast mix.
- Captions are scene-level overlays, not word-level forced-aligned captions.
- Transparent cut-out quality depends on the user's source PNG/WebP; P287 does not run AI background removal itself.
- Actual quality depends on the user's image/video assets and art direction. The six-scene draft still requires human editorial review.
- Video Project Vault save/reopen remains governed by the existing CANVIO owner and its separately documented gaps; P287 does not repair that persistence issue.
- Browser compatibility, real media export, Safari/Firefox, physical-device performance, voice intelligibility and complete Video Engine save/reopen have not been accepted by this candidate.

## Verification performed for this candidate

- `node --check canvio-p287-cinematic-director.js`
- `node tests/p287/run-p287-tests.cjs` — **17/17 PASS** on GitHub Actions run #6 using Node.js 24.22.3. The workflow completed successfully with no warning annotations. The test harness mocks `MediaRecorder`, `AudioContext`, and the P252 TTS boundary; it is not proof of a real browser export.
- A local browser preview was attempted, but Chromium navigation was blocked by the execution environment (`ERR_BLOCKED_BY_ADMINISTRATOR`). No browser/hosted acceptance is claimed.

## Required before any later integration

1. Rebase/compare only after the other active `main` work is complete and the user authorizes it.
2. Add `canvio-p287-cinematic-director.js` to the P143 source-module map and add a canonical inline lot through the repository's existing index-sync workflow.
3. Add the module and test to the canonical runtime workflow, then run P143 parity, full source/ID regression and hosted same-origin Chromium acceptance.
4. Test one real 16:9 and one real 9:16 render with selected transparent PNG, real P252 voice model, soundtrack, cancel/retry, timeline import, and save/reopen.
5. Test Safari/Firefox and a physical laptop/phone before calling the feature production-ready.

**No `main`, `index.html`, PR target or production deployment was changed by P287.**


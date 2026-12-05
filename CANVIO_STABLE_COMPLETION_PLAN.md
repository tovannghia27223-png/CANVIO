# CANVIO — Stable Completion & Security Plan
**Audit date:** 2026-12-06  
**Source of truth:** `main` at `c93d20aaf0386056fff69ecc9054cf6a58dde195`  
**Baseline:** manifest candidate `23.3.112-p239-p248-studio-pro`; `index.html` 7,260,148 bytes; manifest `releaseCertified=false`, `releaseStatus=BLOCKED_PENDING_REAL_WORLD_ACCEPTANCE`.  
**Scope:** all existing workspaces, modules, assets, data, export/import, sync, security, accessibility, performance, documentation and release operations.  
**Priority:** stability first; security included; free/open-source-first; no duplicate feature development; preserve all existing data and behavior.

## 1. Executive decision

CANVIO is feature-rich, but it is **not yet certified as Stable**. The repository already contains owners for the major systems (Shared Core, Asset Library/Asset Hub, Video Engine, Website Engine, Project Vault, P130 cloud sync, P131 security hub, P170 storage hub, P143 source parity and P70 release gate). Work must improve these owners in place. Do not create a second asset store, project store, timeline, theme manager, editor, authentication layer or sync engine.

No new product feature is authorized by this plan until the audit proves an existing user need is not already covered. First complete the reliability, security, data recovery, compatibility and release gates.

## 2. Verified baseline and important corrections

- The audit is based on the exact `main` SHA above, not an older branch or a candidate PR.
- Root contains the canonical `index.html`, `CANVIO_AI_GUIDE.md`, `CANVIO_ROADMAP.md`, `CANVIO_ALL_P_COMPLETION_TRACKER.md`, `CANVIO_QA_REPORT.md`, `CANVIO_MANIFEST.json`, and `CANVIO_FINAL_ACCEPTANCE_MATRIX.md`.
- The current manifest explicitly blocks release certification. The P70 matrix still has fourteen real-world acceptance gates; automated CI is not a substitute for those gates.
- The current Roadmap and Completion Tracker lag the actual mainline: Roadmap's latest recorded P is P283.1; Tracker's latest recorded P is P285.2, while main contains later P296/P297/P298 tests/modules. Update the historical records additively; do not rewrite or erase them.
- Main has no open PRs at audit time. PR #144 (P297/P298) is merged; the current main SHA is newer than the PR merge SHA.
- Latest observed hosted runtime run #1420 has one failed step: `Commit complete verified candidate to the working branch`. The other verification steps completed successfully, including E1 browser safety 45/45. The failure is in the auto-commit/promotion path, not evidence that the app runtime itself failed. Re-run on exact current HEAD after resolving workflow write contention.
- GitHub Pages deployment for current main SHA completed successfully (run #545). Deployment success alone does not certify runtime, security or P70 acceptance.
- Existing modules include P130 Supabase end-to-end encrypted sync (PBKDF2-SHA256/AES-GCM, RLS), P131 local security audit/sanitizers/export redaction, P170 local+cloud asset backup, and P35 PIN lock. These are existing owners, not invitations to create duplicate security features.

## 3. Highest-priority risks / audit findings

### R0 — CI promotion race and reproducibility
The candidate runtime workflow and canonical index sync workflow both have write-capable permissions and can promote generated content to `main`. Run #1420's failed step is the final automatic commit/promotion. Review workflow triggers, concurrency groups, checkout SHA, generated index source and branch target. Make one canonical writer for `index.html`/manifest/P143 registry, or serialize all writers with a single shared concurrency group and explicit stale-HEAD check. Candidate workflows should be read-only unless explicitly authorized to publish. Never force-push or silently overwrite a newer main commit.

**Acceptance:** two concurrent main pushes/PR merges cannot lose a commit; workflow exits nonzero on stale base rather than committing stale generated files; exact HEAD and resulting tree SHA are recorded; no auto-commit to main occurs from a noncanonical workflow.

### R0 — Credential and session storage boundary
P130 stores Supabase auth session data (including access/refresh token) under a localStorage key and stores endpoint/public publishable configuration there. P131 scans/migrates some local storage secrets to sessionStorage, but the P130 session key must be explicitly checked against that audit and logout/expiry behavior. Session tokens are not equivalent to the user's encrypted project payload; E2E encryption of documents does not automatically protect auth tokens at rest. The public Supabase publishable key is not a service-role secret, but RLS and least privilege must be verified.

**Acceptance:** inventory all keys and owners; ensure auth access/refresh tokens are not persisted indefinitely in localStorage; prefer sessionStorage or in-memory refresh strategy with documented trade-offs; no service_role key in client code, local storage, exports, logs or repository; sign-out clears local session and in-memory crypto key; expiry/revocation fails closed; no token values in reports. Preserve backward-compatible migration and never delete user data during migration.

### R0 — Backup/restore and data-loss prevention
P130 currently describes additive/update-only sync (does not sync deletes) and keeps overwritten local versions; P170 provides local + cloud storage. Test local-only, cloud-only, dual save, restore, quota, partial failures, duplicate assets, large files, offline recovery and two-device restore. Confirm user-facing backup behavior and what is not synchronized. No destructive migration, reset or delete propagation without explicit confirmation and tested rollback.

**Acceptance:** restore to a clean browser/device using documented recovery material; verify project, assets, media, fonts, Brand Kit, settings and supported history; checksums match; interrupted sync does not corrupt local source; conflicts preserve recoverable versions.

### R1 — Security and import/export hardening
Exercise P131 sanitizer and redaction across SVG, HTML, CSS, URLs, pasted content, asset imports, project bundles, exports, logs and error reports. Review external resource loads, SRI/CSP and production security headers. Treat all user-imported and downloaded assets as untrusted. Keep security checks local and user-triggered where currently designed; no background network polling.

### R1 — Canonical owner/source parity
Use P143 and the existing module registry to detect embedded/source drift, duplicate IDs, duplicate owners, stale copies and missing test coverage. Every source module change must update its canonical embedded copy through the existing workflow. Do not create a parallel source registry.

### R1 — Browser and accessibility compatibility
Test deployed HTTPS origin on Chromium, Firefox and Safari/WebKit where available; desktop and physical Android/iOS. Validate keyboard-only navigation, visible focus, dialog focus return, screen readers, 200% zoom, Vietnamese accents, reduced motion, touch targets, overflow and responsive layout. Automated accessibility scans are screening, not WCAG certification.

### R1 — Media/export and performance reliability
Verify real media recording/export A/V sync, audio tracks, codecs, captions, project round-trip, undo/redo, memory limits, large asset import, WebGL/worker fallbacks, offline behavior and mobile performance. Synthetic fixtures do not prove real-world quality. Avoid broad refactors of the 7.26 MB canonical index before isolated module-level evidence and rollback are ready.

## 4. Workstreams and order

| Order | Workstream | Existing owners to reuse | Required result |
|---|---|---|---|
| 0 | Baseline freeze and CI writer serialization | canonical sync workflow, runtime workflow, P143, manifest | deterministic build/test for exact main SHA; no competing writer |
| 1 | Auth/session and secrets hardening | P130, P131, P35 | safe session lifecycle; no client service-role secret; redacted diagnostics |
| 2 | Backup/restore and data integrity | P8, P57, P130, P170, P242 | tested backup and restore with rollback; no loss on conflicts |
| 3 | Import/export security | P131, P242, P243, P257 | hostile input rejected/sanitized; export redaction and integrity |
| 4 | Core workflow regression | Shared Core, P143, existing workspace owners | existing features still work end-to-end; no duplicate modules |
| 5 | Browser/accessibility/device matrix | P60/P61/P169/P247 + P70 | compatibility and accessibility evidence with limitations |
| 6 | Media, graphics, AI-provider and performance validation | Video Engine, Website Engine, P80/P85/P102/P105/P119/P125/P133/P145/P248 | real input quality/performance evidence; local/free fallback |
| 7 | Docs, manifest, release and rollback | Guide, Roadmap, Tracker, QA, Manifest, P70 matrix | synchronized docs, exact hashes, release decision and rollback plan |

## 5. Detailed phase gates

### Phase 0 — Freeze and reproduce
1. Record main SHA, manifest fields, Pages deployment SHA, active workflows and test environment.
2. Reproduce all required Node/source/browser suites against that exact SHA.
3. Inspect failed run #1420 logs and workflow permissions/triggers.
4. Change workflow orchestration only on a branch; no main writes or deployment changes.
5. Require source parity, deterministic generated index, no uncommitted output and a stale-base guard.
6. Merge only after exact-head CI passes and the canonical Pages deployment matches the merge SHA.

### Phase 1 — Security hardening
1. Build a key inventory: key name, owner module, storage type, sensitivity, export behavior, migration and cleanup.
2. Specifically test P130 session key against P131 scanning/migration; fix token persistence without breaking auth.
3. Audit PIN/P35 recovery and rate-limit/backoff; do not weaken or bypass PIN verification.
4. Verify P130 cryptography parameters, random IV/salt, authenticated additional data, key export/import, password reset implications and no plaintext server payload.
5. Verify Supabase RLS policies with two separate accounts and anonymous access; ensure only publishable client key is present.
6. Run P131 SVG/HTML/CSS sanitizer adversarial fixtures and export redaction; add tests only to existing P131 owner.
7. Verify CSP/SRI/headers on deployed origin. Do not add a CSP meta tag blindly if it conflicts with existing inline runtime; test server headers first.

### Phase 2 — Data safety
1. Map each persisted object to its canonical owner and storage backend.
2. Define supported backup coverage and exclusions in UI/docs.
3. Test local export/import, P170 folder save/restore, P130 cloud sync and P242 bundle separately and in combination.
4. Test no-network/offline, quota full, interrupted write, expired auth, wrong encryption passphrase, corrupted file, duplicate file and conflict.
5. Verify restore is non-destructive and offers preview/confirmation; test clean-profile restore.
6. Verify project/assets/media/font/Brand Kit/settings/history recovery; do not claim full backup for unsupported items.

### Phase 3 — Existing product workflow acceptance
- Home/Spatial/theme/PIN: active theme tokens remain one source of truth across shell, buttons, controls, login/PIN and all workspaces.
- Asset Library: one unified asset search/use flow; existing free providers and user-provided keys only; source/license attribution and offline assets behave as documented.
- Video Engine: timeline, clips, transitions, text, audio, captions, proxy, preview, export, save/reopen, undo/redo and A/V sync.
- Website Engine: import/sanitize, responsive editing, motion, component save, export, static fallback and reduced-motion.
- Design/Photo/Pixel/3D: existing tools load, edit, preserve source assets and export/reopen without corrupting projects.
- HR/business content: existing templates and document/slide routes retain Vietnamese typography, styles and export.
- Project Vault: local/cloud backups, duplicate detection, restore and error handling.
- AI/provider bridges: do not claim AI inference unless the selected provider/model actually runs; local/mock/template output must be labelled accurately.

### Phase 4 — Release readiness
Run the fourteen existing P70 manual gates exactly as defined in `CANVIO_FINAL_ACCEPTANCE_MATRIX.md`. Attach evidence for each gate. A gate is not passed by source grep, unit tests, a synthetic fixture or a successful Pages deployment alone. Keep `releaseCertified=false` until all gates have reviewed evidence.

## 6. Required test matrix

| Layer | Tests | Pass criteria |
|---|---|---|
| Static/source | node --check, duplicate ID/global/owner scan, P143 parity, manifest hash | zero unexplained mismatch |
| Unit/contract | all existing tests from P47 onward and focused P130/P131/P170/P242/P296–P298 | all required assertions pass |
| Browser | hosted Chromium same-origin tests, console/page errors, interaction paths | zero unexpected page errors; workflows complete |
| Security | secret scan, hostile SVG/HTML/CSS, RLS account isolation, auth expiry, export redaction | fail-closed; no secret disclosure |
| Data | backup/restore, interrupted sync, conflict, quota, corrupted bundle | no silent loss; recovery verified |
| Compatibility | Chrome/Edge, Firefox, Safari/WebKit, Android/iOS | no blocker; known limitations documented |
| Accessibility | keyboard, focus, screen reader, 200% zoom, contrast, reduced motion | no release-blocking issue; human review recorded |
| Performance | load, memory, large assets, timeline, export, mobile thermals | thresholds agreed and measured on target hardware |
| Release | Pages exact SHA, manifest, rollback rehearsal, P70 manual gates | release evidence complete |

Do not invent numeric performance thresholds. Establish baselines on supported devices first, then agree limits before acceptance.

## 7. Stable merge policy

- Work in small, single-purpose branches from the latest main.
- Keep the canonical index and its module source in sync; never hand-edit a generated embedded copy if a source owner exists.
- No force-push, direct main write, production overwrite, DNS change, automatic upload or destructive data migration.
- No paid API/dependency unless the owner explicitly approves; default to native browser APIs, free/open-source dependencies already vendored and optional user-supplied keys.
- PR body must list scope, existing owners reused, files changed, data impact, security impact, tests run, test limitations, rollback and documentation changes.
- Require exact-head CI success. Rebase/re-run if main moves; never merge on stale test evidence.
- Merge one PR at a time where canonical generated files are touched.
- After merge, verify Pages deployment commit SHA and update manifest/QA/Guide/Roadmap/Tracker. Keep release certification blocked until P70 gates close.

## 8. Definition of Done

CANVIO may be labelled **Stable** only when:
1. Current main is reproducibly buildable and all required CI checks pass on exact HEAD.
2. No unresolved critical/high security findings remain; auth/session, RLS, secret redaction and import sanitization are verified.
3. Backup and restore are proven on a clean device/profile without data loss.
4. All existing core workspaces pass their acceptance paths; no regressions or duplicate owners.
5. Browser/accessibility/device matrix is recorded with remaining limitations.
6. Media/export and performance are verified with representative real inputs and target hardware.
7. The fourteen P70 gates are closed with evidence.
8. Guide, Roadmap, Tracker, QA, Manifest and acceptance matrix agree on the same commit/version.
9. Rollback is rehearsed and deployment SHA is confirmed.
10. `CANVIO_MANIFEST.json` reports release certification only after all gates pass.

Until then, use **“feature-rich candidate / stability hardening in progress”**, not “Stable” or “production-certified”.

## 9. Immediate next implementation ticket

**S0.1 — Serialize canonical CI promotion and make candidate runtime workflow read-only.**  
Scope: `.github/workflows/canvio-candidate-runtime.yml`, `.github/workflows/canvio-canonical-index-sync.yml`, related workflow tests/docs.  
Do not change product UI or user data. First add a deterministic regression reproducing two simultaneous main events; then implement a single-writer/concurrency strategy and stale-HEAD check. Validate by running the two workflows concurrently on a disposable branch and confirm only the canonical writer can commit generated files. Follow with exact-main full CI.  
Next ticket after S0.1: **S1.1 — P130 auth-session storage compatibility with P131 security audit**, with migration and rollback tests.


## Implementation status — 2026-12-06 (candidate PR #147)

- **S0.1 CI single-writer guard:** candidate runtime workflow now skips its auto-commit step on `refs/heads/main`; canonical index sync remains the single mainline writer. Candidate branch tests verify source reconstruction and P143 parity. Post-merge main workflow/deployment verification remains required.
- **S1.1 P130/P131 session boundary:** P130 v130.2.0 writes auth sessions to tab sessionStorage, migrates legacy localStorage only after write/read-back verification, clears stale/invalid sessions and uses volatile memory if tab storage is blocked. P131 v131.5.0 explicitly detects P130 session keys and redacts access/refresh-token JSON fields. Unit and browser regression suites are included; real Supabase RLS, physical-device recovery and external acceptance remain open.
- These are implemented candidates, not yet merged or release-certified. Keep `releaseCertified=false` until exact-head CI, post-merge canonical sync, deployment SHA and all fourteen P70 manual gates have evidence.

# CANVIO Design System — Spatial Edition

**Status:** implementation contract for CANVIO 23.3.113
**Visual source of truth:** Spatial Appearance theme selected in CANVIO
**Reference skill:** UI/UX Pro Max (https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), MIT License. Principles are adapted for CANVIO; datasets and skill runtime are not copied.

## Product direction

Hybrid creative-production and business workspace: SaaS productivity, multi-editor design, photo, motion and video. Use calm spatial Glassmorphism + Flat Design: translucency only where it improves hierarchy, crisp flat controls for precision, neutral editor canvas, restrained shadows and theme-derived accents.

Spatial Appearance exposes Glass Titanium, Midnight Studio, Aurora Light, Cyber Neon, Neon Graffiti and Neon Light. The existing Spatial/Theme manager owns all six palette definitions. Do not duplicate them or pin a hue globally.

## Color ownership

- CV229 owns the active theme and palette.
- P230 maps semantic UI roles to the current --brand, --brand-ink, --brand-soft and --brand-line tokens; it does not set --brand to a fixed color.
- Semantic success, warning, danger, chart-series and illustration colors keep their own meaning; they are not forced to the main accent.
- P262 consumes these tokens and owns no second theme state or storage namespace.
- Primary actions and selected navigation follow the current theme. Secondary controls remain neutral at rest and use soft accent on hover/focus.
- Sticky application chrome uses the active theme's `--surface` token with the active accent as a restrained edge indicator; no fixed purple/black gradient is allowed to override Spatial palettes.
- Project Brand Kit palettes are design content; they must not unpredictably recolor the application shell.

## Typography

Use Inter with system fallbacks for application chrome. Preserve P259 font pairings for artwork and brand output.

| Role | Size | Weight / use |
|---|---:|---|
| Body / controls | 14px desktop; 16px mobile form/body | 400–500 |
| Helper / metadata | 12px minimum | 400–500 |
| Navigation / field labels | 12–13px | 600–700 |
| Card title | 16px | 650–750 |
| Section heading | 20px | 700 |
| Page heading | clamp(24px, 2vw, 30px) | 750–800 |

Body line-height 1.5; headings 1.2–1.3. Use tabular numerals for timecodes and numeric columns. Avoid tiny text and placeholder-only labels.

## Spacing, shape and elevation

Use 4/8 rhythm: 4, 8, 12, 16, 24, 32px. Radii: 8px compact, 10–12px controls, 15–16px cards, 20px hero. Thin theme-aware borders and soft elevation; do not glow every card or gradient every button.

## Controls and accessibility

- Primary button uses active theme accent and readable foreground; 40px desktop minimum.
- Secondary button uses neutral surface/border; soft accent only on hover/focus.
- Icon button: 40px desktop, 44px on touch viewports, always accessible name.
- Touch viewports: controls at least 44px high; keep at least 8px between adjacent targets.
- Persistent labels, inline field errors/help, semantic input types and announced async status.
- Hover, focus-visible, pressed, disabled and loading states must be distinguishable; never rely on color alone.
- Keyboard order matches visual order; drag actions have keyboard/button alternatives.
- Preserve 2–4px visible focus rings and sufficient text/non-text contrast.

## Motion and responsive layout

Use shared 120/180/240ms motion tokens with a decelerating easing curve only for meaningful state changes. Avoid layout-shifting animation. Respect prefers-reduced-motion. Support narrow viewports, orientation and zoom without horizontal overflow or obscured primary actions.

## Video workspace

Video uses the existing P231/P233 shell and canonical Video Engine timeline/media/project owners. Keep timeline, preview, inspector, asset rail and actions grouped; preserve native handlers and data contracts. Use current Spatial accent for selection/focus and neutral dark preview for footage evaluation; normalize toolbar actions to 40px desktop / 44px touch targets with 13px control labels, and keep timecode readable. Do not add another timeline, project store, database or fake cloud sync.

## Acceptance

Check all six themes and design/site/media/projects/AI workspaces on desktop and mobile: accent follows current theme; sticky chrome inherits the active Spatial surface; secondary controls remain neutral at rest; no stale/pink colors after switching; consistent type/control sizes; visible focus; touch sizes; no horizontal overflow; reduced-motion; no uncaught browser errors; existing timeline and save/restore still work.

Hosted Node/Chromium checks cover the routes and fixtures they exercise. They do not certify Safari/Firefox, physical devices, every project, cloud sync or production media export.

---
name: Ve3dy Profile: Minimalist Markdown, Kinetic Banner & Live Presence
description: Native GitHub Markdown profile with a seamless 3D dot-matrix/armillary GIF header, live commit-cadence & language chart, and borderless Discord presence
colors:
  dark-canvas: "#0d1117"
  dark-ink: "#e6edf3"
  dark-ink-muted: "#8b949e"
  dark-ink-subtle: "#6e7681"
  dark-accent: "#1fe8d2"
  light-canvas: "#ffffff"
  light-ink: "#1f2328"
  light-ink-muted: "#656d76"
  light-ink-subtle: "#8c959f"
  light-accent: "#008478"
---

# Design System: Minimalist GitHub Profile (`github.com/ve3dy`)

## Visual Direction

Native GitHub Markdown anchored by two intentional visual elements: a seamless, borderless 3D kinetic dot-matrix & armillary GIF header (`assets/banner-dark.gif`, `assets/banner-light.gif`) in signature cyan-teal (`#1fe8d2` / `#008478`), and live transparent SVG widgets for Discord presence and 16-week commit cadence + language distribution. No boxed SVG card walls, no badge spam, and no em-dashes.

## Typography

- **Body & UI copy:** GitHub native sans stack (`-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif`).
- **Handles, metrics & stack tags:** Native monospace (`ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, monospace`) used strictly for code, stack labels, quantization tags, and handles.

## Components

- **Kinetic Banner (`scripts/generate-banner-gif.py` -> `assets/banner-{dark,light}.gif`):** Seamless `840x152` looping GIF rendered in Python (NumPy + Pillow + FFmpeg) with edges matched cleanly to `#0d1117` and `#ffffff` via `<picture>`.
- **Live Discord Status Strip (`worker/index.mjs` -> `/discord.svg`):** Transparent, borderless `height="24"` inline SVG from Lanyard REST API (`337585778140119041`).
- **Live Telemetry Chart (`worker/index.mjs` -> `/telemetry.svg`):** Transparent, borderless `380x104` 16-week commit-cadence bar chart + stacked language ratio bar seated inside the Activity & stack column.
- **Selected Work Table & `<details>` Drawer:** 5 flagship repos in a compact Markdown table, with 3 secondary Linux/Android/desktop projects inside `<details>`.
- **Auto-Updated 2-Column Live Table:** Side-by-side Hugging Face releases (`<!-- hf_models:start/end -->`) and Activity & stack (`<!-- activity:start/end -->`), refreshed every 6 hours by `.github/workflows/update-stats.yml`.

## Build & Verification

- Regenerate GIF headers: `python3 scripts/generate-banner-gif.py`
- Refresh README live blocks: `node scripts/update-readme.mjs`
- Bundle Worker: `node scripts/bundle-worker.mjs`
- Render local GitHub Dark/Light preview: `node scripts/generate-assets.mjs`

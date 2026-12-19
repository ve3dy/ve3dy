---
name: Ve3dy Profile: Minimalist Markdown, Kinetic Banner & Live Telemetry Widgets
description: Native GitHub Markdown profile with a seamless 3D dot-matrix/armillary GIF header and cohesive real-time dual-theme SVG widgets for Discord presence, cross-platform signal, Hugging Face releases, and Activity & stack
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

Native GitHub Markdown anchored by a seamless, borderless 3D kinetic dot-matrix & armillary GIF header (`assets/banner-dark.gif`, `assets/banner-light.gif`) in signature cyan-teal (`#1fe8d2` / `#008478`) and a cohesive suite of real-time transparent SVG widgets served by the Cloudflare Worker (`ve3dy-profile.delulus.workers.dev`). No boxed SVG card walls inside bordered tables, no shields.io badge clutter, and no em-dashes.

## Typography

- **Body & UI copy:** GitHub native sans stack (`-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif`).
- **Handles, metrics & stack tags:** Native monospace (`ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, monospace`) used strictly for code, stack labels, quantization tags, tabular metrics, and handles.

## Components

- **Kinetic Banner (`scripts/generate-banner-gif.py` -> `assets/banner-{dark,light}.gif`):** Seamless `840x152` looping GIF rendered in Python (NumPy + Pillow + FFmpeg) with edges matched cleanly to `#0d1117` and `#ffffff` via `<picture>`.
- **Live Discord Presence Pill (`worker/index.mjs` -> `/discord.svg`):** Hairline `height="28"` capsule with live pulsing status dot or Spotify 3-bar EQ from Lanyard REST API (`337585778140119041`).
- **Live Cross-Platform Signal Strip (`worker/index.mjs` -> `/pulse.svg`):** Full-width `840x36` editorial hairline ticker surfacing the latest live timestamps across Hugging Face releases, GitLab pushes, and GitHub pushes.
- **Live Hugging Face Models Panel (`worker/index.mjs` -> `/huggingface.svg`):** Transparent `420x264` live panel fetching `huggingface.co/api/models?author=Veedy` with aggregate totals, fresh-release top pinning, quantization chips (`Sushi`, `STQ`, `2.7bpw`, `Dual-RTN`, `MLX`, `EXL3`, `TensorFold`), and download-share micro-bars. Paired with an auto-updated direct-links footer (`<!-- hf_links:start/end -->`).
- **Live Activity & Stack Panel (`worker/index.mjs` -> `/activity.svg`):** Height-matched `386x264` live panel combining 3 KPI metrics (GitHub contributions, GitHub+GitLab public repos, Hugging Face downloads/models/likes), 16-week commit cadence bars with peak reference, and a 6-language distribution bar + 2x3 aligned legend.
- **Backward-Compatible Telemetry Endpoint (`worker/index.mjs` -> `/telemetry.svg`):** Compact `380x104` cadence + language strip preserved for existing links.
- **Selected Work Table & `<details>` Drawer:** 5 flagship repos in a compact Markdown table, with 3 secondary Linux/Android/desktop projects inside `<details>`.

## Build & Verification

- Regenerate GIF headers: `python3 scripts/generate-banner-gif.py`
- Refresh README direct links: `node scripts/update-readme.mjs`
- Bundle Worker: `node scripts/bundle-worker.mjs`
- Render local GitHub Dark/Light preview: `node scripts/generate-assets.mjs`

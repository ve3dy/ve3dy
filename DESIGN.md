---
name: Ve3dy Profile — Minimalist Markdown & Live Presence
description: Native GitHub Markdown profile with auto-updated cross-forge tables and an ultra-quiet borderless live Discord presence strip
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
  light-accent: "#007a70"
---

# Design System: Minimalist GitHub Profile (`github.com/ve3dy`)

## Visual Direction

Native GitHub Markdown first — crisp typography, real selectable links, clean Markdown/HTML tables, and collapsible `<details>` inspired by standout minimalist profiles (`tw93`, `simonw`, `orhun`, `rednafi`). No boxed SVG card walls, no decorative framing, no badge spam.

## Typography

- **Body & UI copy:** GitHub native sans stack (`-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif`).
- **Handles, metrics & stack tags:** Native monospace (`ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, monospace`) used strictly for code, stack labels, quantization tags, and handles.

## Components

- **Live Discord Status Strip (`worker/index.mjs` -> `/discord.svg`):** Transparent-background, borderless `height="24"` inline SVG rendered by Cloudflare Workers from the Lanyard REST API (`337585778140119041`). Adapts to GitHub Dark/Light via `<picture>` `prefers-color-scheme`; subtle pulse animation respects `prefers-reduced-motion`.
- **Selected Work Table & `<details>` Drawer:** Flagship 6 projects in a compact 3-column Markdown table, with secondary Linux/Android/desktop projects tucked inside `<details>` so the profile stays tight (~1 viewport).
- **Auto-Updated 2-Column Live Table:** Side-by-side Hugging Face releases (`<!-- hf_models:start/end -->`) and cross-forge Activity & Stack (`<!-- activity:start/end -->`), refreshed every 6 hours by `.github/workflows/update-stats.yml` via `scripts/update-readme.mjs`.

## Build & Verification

- Refresh README live blocks: `node scripts/update-readme.mjs`
- Bundle Worker: `node scripts/bundle-worker.mjs`
- Render local GitHub Dark/Light preview: `node scripts/generate-assets.mjs`

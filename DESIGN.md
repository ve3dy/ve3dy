---
name: Ve3dy Profile — Hi-Fi Silicon Monograph
description: Machined hardware spec-sheet and live multi-platform telemetry deck for github.com/ve3dy
colors:
  dark-canvas: "#0d1117"
  dark-chassis: "#12171e"
  dark-recess: "#0b0f14"
  dark-header: "#161c25"
  dark-border: "#252e3a"
  dark-ink: "#eef3f8"
  dark-ink-muted: "#9aa7b8"
  dark-ink-dim: "#77869a"
  dark-accent: "#1fe8d2"
  light-canvas: "#ffffff"
  light-chassis: "#f6f8fa"
  light-recess: "#eaeff4"
  light-header: "#eef2f6"
  light-border: "#cfd8e3"
  light-ink: "#101720"
  light-ink-muted: "#425063"
  light-ink-dim: "#57667a"
  light-accent: "#007a70"
---

# Design System: Hi-Fi Silicon Monograph (`github.com/ve3dy`)

## Overview

**Creative North Star:** 1980s–90s flagship Japanese electronics spec monographs (Sony / Nakamichi) fused with Apple Silicon hardware documentation — machined dark anodized slate (`#12171e`) on GitHub Dark and satin technical paper (`#f6f8fa`) on GitHub Light, anchored by Ve3dy's geometric cyan-teal `V` emblem (`#1fe8d2` / `#007a70`).

Shared source of truth: `src/design-system.mjs` drives both static repository plates (`assets/*.svg`) and the real-time Cloudflare Worker (`worker/index.mjs` at `https://ve3dy-profile.delulus.workers.dev`).

## Surface Grammar

- **Chassis plates:** `10px` radius, `1.2px` machined border, subtle top highlight sheen, and `5px` inset corner registration ticks.
- **No eyebrows / no gradient text / no emoji icons:** Headings carry their own weight; platform tags sit inline as compact mono badges; all iconography is drawn with consistent geometric SVG paths (`ICONS` in `src/design-system.mjs`).
- **Dual-theme parity:** Every SVG is served via GitHub's `<picture>` `prefers-color-scheme` switcher with WCAG AA text contrast verified in both Dark and Light themes.
- **Motion discipline:** Pure CSS `@keyframes` gated by `@media (prefers-reduced-motion: reduce)` — UltraFusion memory bus pulse on the Mac Studio M5 Ultra plate, live Lanyard LED ring pulse on Discord, and latest-week bar breath on Commit Cadence.

## Architecture & Regeneration

- Static plates: `node scripts/generate-assets.mjs`
- Worker bundle: `node scripts/bundle-worker.mjs`
- Scheduled GitHub telemetry: `.github/workflows/update-stats.yml` refreshes `data/github-stats.json` every 6 hours.

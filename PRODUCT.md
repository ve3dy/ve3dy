# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated (GitHub Profile `ve3dy/ve3dy` native Markdown + custom dark/light kinetic GIF header + GitHub Actions auto-updating live Hugging Face/GitLab/GitHub sections + Cloudflare Worker serving borderless live Discord Lanyard and telemetry chart SVGs)

## Users

Primary: AI/systems engineers, technical founders, recruiters, local-LLM practitioners, and open-source developers landing on `https://github.com/ve3dy`.

Secondary: Community members from Discord, Hugging Face, GitLab, and modding circles looking for live status, quantized models, and direct links.

## Product Purpose

`github.com/ve3dy` is Ve3dy's concise engineering profile uniting GitHub, GitLab, Hugging Face, and live Discord presence into a scannable, human-voiced Markdown page with custom kinetic visuals and zero dashboard-card clutter.

## Positioning

Ve3dy is a software and interactive systems engineer working on local LLM inference on Apple silicon (**Mac Studio M5 Ultra, 256 GB**), agentic AI tooling, Linux/macOS/Android utilities, and interactive web builds across GitHub, GitLab, and Hugging Face.

## Operating Context

- GitHub special profile repository: `ve3dy/ve3dy` (`README.md` rendered directly on `https://github.com/ve3dy`).
- Live data sources:
  - **Discord (real-time):** Lanyard REST API (`https://api.lanyard.rest/v1/users/337585778140119041`) rendered via Cloudflare Worker (`https://ve3dy-profile.delulus.workers.dev/discord.svg`).
  - **Telemetry chart (real-time):** 16-week commit cadence + language ratio rendered via Cloudflare Worker (`https://ve3dy-profile.delulus.workers.dev/telemetry.svg`).
  - **Hugging Face (`Veedy`), GitLab (`ve3dy`), GitHub (`ve3dy`):** Auto-refreshed into native Markdown markers in `README.md` every 6 hours by `.github/workflows/update-stats.yml` (`scripts/update-github-stats.mjs` + `scripts/update-readme.mjs`).

## Capabilities and Constraints

- Minimalist native GitHub Markdown anchored by a seamless dark/light kinetic 3D GIF header and live transparent SVGs (zero boxed card walls, zero `shields.io` badge walls, zero em-dashes).
- Showcases **Mac Studio M5 Ultra (256 GB)** local inference identity, live Discord presence, live Hugging Face models (`Qwen3.8-Flash-Next-heretic-2-MLX-Serve-iQ-MLX-4.7bpw`, `Inkling-2-Small-Uncensored-EXL3-2.59bpw-TensorFold`), and featured/secondary repos across GitHub and GitLab (`Sculkwire/sculkwire`, `serve-mode`, `suoming`, `zenless-aod`, `mcbe-gdk-installer`, `driftlight-android`, `nothing-mono-kde`, `retrofetch`). Does not feature the DeepSeek Metal repo as selected work.
- Dual-theme parity across GitHub Dark (`#0d1117`) and GitHub Light (`#ffffff`).
- Every metric, download count, and link comes from verified live sources.

# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated (GitHub Profile `ve3dy/ve3dy` native Markdown + custom dark/light kinetic GIF header + Cloudflare Worker serving real-time dual-theme SVG widgets for Discord presence, cross-platform signal, Hugging Face releases, and Activity & stack + GitHub Actions 6-hour telemetry & direct-link sync)

## Users

Primary: AI/systems engineers, technical founders, recruiters, local-LLM practitioners, and open-source developers landing on `https://github.com/ve3dy`.

Secondary: Community members from Discord, Hugging Face, GitLab, and modding circles looking for live status, quantized models, and direct links.

## Product Purpose

`github.com/ve3dy` is Ve3dy's concise engineering profile uniting GitHub, GitLab, Hugging Face, and live Discord presence into a scannable, human-voiced Markdown page with custom kinetic visuals and live real-time telemetry widgets.

## Positioning

Ve3dy is a software and interactive systems engineer working on local LLM inference on Apple silicon (**Mac Studio M5 Ultra, 256 GB**), agentic AI tooling, Linux/macOS/Android utilities, and interactive web builds across GitHub, GitLab, and Hugging Face.

## Operating Context

- GitHub special profile repository: `ve3dy/ve3dy` (`README.md` rendered directly on `https://github.com/ve3dy`).
- Live data sources served via Cloudflare Worker (`https://ve3dy-profile.delulus.workers.dev`):
  - **Discord (`/discord.svg`, 30s cache):** Lanyard REST API (`https://api.lanyard.rest/v1/users/337585778140119041`).
  - **Cross-Platform Signal (`/pulse.svg`, 5m cache):** Latest live timestamps across Hugging Face (`Veedy`), GitLab (`ve3dy`), and GitHub (`ve3dy`).
  - **Hugging Face Releases (`/huggingface.svg`, 5m cache):** Real-time model list, quantization tags, downloads, likes, and fresh-release badges from `https://huggingface.co/api/models?author=Veedy`.
  - **Activity & Stack (`/activity.svg`, 5m cache; `/telemetry.svg` compact):** Real-time combined KPIs (GitHub contributions, GitHub + GitLab repos, Hugging Face totals), 16-week commit cadence, and 6-language breakdown.
- Background telemetry sync (`.github/workflows/update-stats.yml`, every 6 hours): refreshes `data/github-stats.json` (private+public GitHub contributions & language ratios) and `README.md` direct Hugging Face model links (`<!-- hf_links:start/end -->`).

## Capabilities and Constraints

- Minimalist native GitHub Markdown anchored by a seamless dark/light kinetic 3D GIF header and cohesive transparent/hairline live SVGs (zero boxed card walls inside tables, zero `shields.io` badge walls, zero em-dashes).
- Showcases **Mac Studio M5 Ultra (256 GB)** local inference identity, live Discord presence, live Hugging Face models (`DeepSeek-V4.1-Flash-1214-Sushi-STQ-2.7bpw-Uncensored`, `Qwen3.8-Flash-Next-heretic-2-MLX-Serve-iQ-MLX-4.7bpw`, `Inkling-2-Small-Uncensored-EXL3-2.59bpw-TensorFold`), and featured/secondary repos across GitHub and GitLab (`Sculkwire/sculkwire`, `serve-mode`, `suoming`, `zenless-aod`, `mcbe-gdk-installer`, `driftlight-android`, `nothing-mono-kde`, `retrofetch`). Does not feature the DeepSeek Metal repo as selected work.
- Dual-theme parity across GitHub Dark (`#0d1117`) and GitHub Light (`#ffffff`).
- Every metric, download count, and link comes from verified live sources.

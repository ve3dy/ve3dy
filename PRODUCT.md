# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated (GitHub Profile `ve3dy/ve3dy` README + custom theme-adaptive animated SVG widgets + Cloudflare Worker for real-time Discord/Hugging Face/GitLab/GitHub SVG rendering, with local HTML preview harness for visual verification)

## Users

Primary: AI/systems engineers, technical founders, recruiters, local-LLM practitioners, and open-source developers landing on `https://github.com/ve3dy` to evaluate engineering depth, hardware/inference work, and shipped projects across ecosystems.

Secondary: Community members from Discord, Hugging Face, GitLab, and gaming/modding circles looking for live status, model releases, and direct links.

## Product Purpose

`github.com/ve3dy` is Ve3dy's flagship engineering profile and live cross-platform control deck. In one scroll it proves range across Local LLM / Apple Silicon Metal infrastructure, Agentic AI tooling, Linux/Android/macOS systems work, and high-craft interactive web projects — unifying GitHub, GitLab, Hugging Face, and live Discord presence into one cohesive surface instead of hiding everything outside GitHub.

## Positioning

Ve3dy builds real systems across the full stack from Metal decode kernels and Apple Silicon inference orchestration to AI agent tooling, Linux/Android native utilities, and bespoke interactive web craft — running local LLM inference and quantization on a **Mac Studio M5 Ultra (256GB unified memory)** and shipping across GitHub, GitLab, and Hugging Face.

## Operating Context

- GitHub special profile repository: `ve3dy/ve3dy` (`README.md` rendered directly on `https://github.com/ve3dy`).
- GitHub README sandbox constraints: no client-side JavaScript, no external CSS stylesheets; pure SVG with inline `<style>` `@keyframes` animations and `<picture><source media="(prefers-color-scheme: dark|light)">` theme switching works natively via GitHub's Camo proxy.
- Live data sources:
  - **Discord (real-time):** Lanyard REST API (`https://api.lanyard.rest/v1/users/337585778140119041`) — online/dnd/idle status, desktop/mobile state, avatar, live activities & Spotify.
  - **Hugging Face (`Veedy`):** Public models API (`https://huggingface.co/api/models?author=Veedy`) — live download counts, likes, quantization tags (`MLX`, `EXL3`, `TensorFold`).
  - **GitHub (`ve3dy` + `Sculkwire`):** Contributions, commits, languages, public repositories.
  - **GitLab (`ve3dy`):** Public projects API (`https://gitlab.com/api/v4/users/ve3dy/projects`).
- Cloudflare account authenticated (`wrangler` / Cloudflare Workers) for serving real-time dynamic SVG widgets without third-party rate-limit breakage.

## Capabilities and Constraints

- Must showcase **Mac Studio M5 Ultra 256GB** hardware/local compute identity prominently.
- Must integrate live widgets for **Discord**, **Hugging Face**, **GitLab**, and **GitHub** in one cohesive custom visual system (no generic third-party Vercel card soup or rainbow `shields.io` walls).
- Explicitly requested showcase projects:
  - **GitHub:** `Sculkwire/sculkwire`, `ve3dy/suoming` (public, `suoming.pages.dev`), `ve3dy/deepseek-v4.1-flash-1017-m5-ultra-metal-speedup`, `ve3dy/serve-mode`
  - **GitLab:** `ve3dy/mcbe-gdk-installer`, `ve3dy/retrofetch`, `ve3dy/driftlight-android`, `ve3dy/zenless-aod` (`zenless-aod.delulus.workers.dev`), `ve3dy/nothing-mono-kde`
  - **Hugging Face:** `Veedy/Qwen3.8-Flash-Next-heretic-2-MLX-Serve-iQ-MLX-4.7bpw`, `Veedy/Inkling-2-Small-Uncensored-EXL3-2.59bpw-TensorFold`
- Must work cleanly in both GitHub Dark (`#0d1117`) and GitHub Light (`#ffffff`) modes.
- Every displayed number, download count, speedup, and link must come from real verified facts; never fabricate metrics.

## Brand Commitments

- Handle: `ve3dy` (GitHub & GitLab), `Veedy` (Hugging Face & Discord display name).
- User explicitly rejects boring/generic corporate templates and wants strong personality, visual richness, and real widget craft.
- Existing avatar mark: crisp geometric cyan-teal `V` emblem on dark charcoal (present on GitHub profile sidebar right next to the README).

## Evidence on Hand

- GitHub: 1,576 contributions in the last year (425 commits across 16 repos in Dec 2026); `deepseek-v4.1-flash-1017-m5-ultra-metal-speedup` (`15.6 → 14.6 ms/tok` bit-identical Metal decode speedup on Mac Studio M5 Ultra); `Sculkwire/sculkwire` (MCP + CLI + live game agent); `serve-mode` (macOS menu-bar app + CLI for local LLM servers & Metal limits); `suoming` (vanilla HTML/CSS/JS + WebGL Spine + GSAP at `suoming.pages.dev`).
- Hugging Face: `Qwen3.8-Flash-Next-heretic-2-MLX-Serve-iQ-MLX-4.7bpw` (951 downloads, 5 likes), `Inkling-2-Small-Uncensored-EXL3-2.59bpw-TensorFold` (199 downloads, 1 like).
- GitLab: `mcbe-gdk-installer` (Python/Shell), `retrofetch` (Python), `driftlight-android` (C/Java Moonlight fork), `zenless-aod` (HTML/CSS/JS + GSAP on Cloudflare Workers), `nothing-mono-kde` (QML/JS/C++ KDE Plasma 6 theme).
- Discord Lanyard: verified active for user `337585778140119041` (`veedy`).

## Product Principles

1. Show, don't merely list: every platform (Discord, Hugging Face, GitLab, GitHub) earns live, custom-designed visual presence.
2. Hardware and craft are the signature: Mac Studio M5 Ultra 256GB + Metal/MLX work anchors the profile alongside high-craft systems and interactive builds.
3. Zero third-party card slop: every SVG is custom-authored, animates smoothly with pure CSS, and matches GitHub Dark & Light seamlessly.
4. Every widget clicks through to real code, live sites, models, or Discord.

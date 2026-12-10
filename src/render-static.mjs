// Static Hi-Fi Silicon Monograph SVG plates:
// 1. Hero Nameplate + Mac Studio M5 Ultra 256GB Silicon Spec
// 2. Sculkwire Full-Width Flagship Plate
// 3. 8 Paired Showcase Spec Plates (GitHub + GitLab)
// 4. 4 Channel Footer Plates

import {
  FONT_MONO,
  FONT_SANS,
  ICONS,
  chassisFrame,
  esc,
  forgeBadge,
  getTheme,
  vEmblem,
} from "./design-system.mjs";

export function renderHeroSvg({ theme = "dark" } = {}) {
  const t = getTheme(theme);
  const W = 860;
  const H = 216;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Ve3dy — Software and Interactive Systems Engineer, Mac Studio M5 Ultra 256GB">
  <style>
    .bus-flow { stroke-dasharray: 6 10; animation: busMove 2.8s linear infinite; }
    .bus-flow-rev { stroke-dasharray: 6 10; animation: busMoveRev 2.8s linear infinite; }
    .led-ok { animation: gentlePulse 3.2s ease-in-out infinite alternate; }
    @keyframes busMove { to { stroke-dashoffset: -32; } }
    @keyframes busMoveRev { to { stroke-dashoffset: 32; } }
    @keyframes gentlePulse { 0% { opacity: 0.45; } 100% { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .bus-flow, .bus-flow-rev, .led-ok { animation: none; } }
  </style>
  ${chassisFrame(W, H, t)}

  <!-- Left Identity Bay -->
  ${vEmblem(28, 28, 56, t)}

  <text x="100" y="53" fill="${t.ink}" font-family="${FONT_SANS}" font-size="30" font-weight="750" letter-spacing="-0.028em">Ve3dy</text>
  <rect x="197" y="34" width="70" height="20" rx="4" fill="${t.recess}" stroke="${t.borderSubtle}" stroke-width="1"/>
  <text x="232" y="47.5" text-anchor="middle" fill="${t.accent}" font-family="${FONT_MONO}" font-size="10" font-weight="600" letter-spacing="0.04em">@ve3dy</text>

  <text x="100" y="76" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="13.5" font-weight="500">Software &amp; Interactive Systems Engineer</text>

  <line x1="28" y1="103" x2="474" y2="103" stroke="${t.borderSubtle}" stroke-width="1"/>

  <text x="28" y="127" fill="${t.ink}" font-family="${FONT_SANS}" font-size="13" font-weight="600">Agentic AI · Local LLM &amp; Metal Infra · Native &amp; Web Systems</text>
  <text x="28" y="147" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="12">Building local inference engines, Apple Silicon tooling, Linux/Android utilities,</text>
  <text x="28" y="164" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="12">and licensed interactive systems across GitHub, GitLab, and Hugging Face.</text>

  <!-- Inline forge channel strip -->
  <g transform="translate(28, 179)">
    ${ICONS.github(0, 1.5, 11.5, t.forgeGithub)}
    <text x="16" y="11" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="10">ve3dy</text>
    <text x="58" y="11" fill="${t.border}" font-family="${FONT_MONO}" font-size="10">/</text>
    ${ICONS.gitlab(70, 1.5, 11.5, t.forgeGitlab)}
    <text x="86" y="11" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="10">gitlab</text>
    <text x="132" y="11" fill="${t.border}" font-family="${FONT_MONO}" font-size="10">/</text>
    ${ICONS.huggingface(143, 1, 12.5, t.forgeHf)}
    <text x="160" y="11" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="10">Veedy</text>
    <text x="202" y="11" fill="${t.border}" font-family="${FONT_MONO}" font-size="10">/</text>
    ${ICONS.discord(214, 1.5, 11.5, t.forgeDiscord)}
    <text x="230" y="11" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="10">veedy</text>
  </g>

  <!-- Vertical machined separator -->
  <line x1="494" y1="20" x2="494" y2="${H - 20}" stroke="${t.border}" stroke-width="1"/>

  <!-- Right Hardware Spec Plate: Mac Studio M5 Ultra 256GB -->
  <rect x="514" y="20" width="322" height="176" rx="8" fill="${t.recess}" stroke="${t.border}" stroke-width="1.1"/>
  <rect x="515" y="21" width="320" height="32" rx="7" fill="${t.headerBg}"/>
  <line x1="514" y1="53" x2="836" y2="53" stroke="${t.borderSubtle}" stroke-width="1"/>

  ${ICONS.chip(526, 29, 16, t.accent)}
  <text x="548" y="41.5" fill="${t.ink}" font-family="${FONT_SANS}" font-size="13.5" font-weight="700" letter-spacing="-0.01em">Mac Studio · M5 Ultra</text>
  <rect x="756" y="27.5" width="68" height="19" rx="4" fill="${t.accentSoft}" stroke="${t.accentMid}" stroke-opacity="0.45" stroke-width="0.9"/>
  <text x="790" y="40.5" text-anchor="middle" fill="${t.accent}" font-family="${FONT_MONO}" font-size="10.5" font-weight="700">256 GB</text>

  <!-- Schematic UltraFusion Dual-Die + Unified Memory Bus -->
  <g transform="translate(530, 64)">
    <!-- Die A -->
    <rect x="0" y="0" width="118" height="44" rx="5" fill="${t.chassis}" stroke="${t.border}" stroke-width="1"/>
    <rect x="6" y="6" width="106" height="32" rx="3" fill="${t.recess}" stroke="${t.borderSubtle}" stroke-width="0.8"/>
    <text x="59" y="20" text-anchor="middle" fill="${t.ink}" font-family="${FONT_MONO}" font-size="10" font-weight="700">M5 DIE · A</text>
    <text x="59" y="32" text-anchor="middle" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="8.5">METAL / MLX</text>

    <!-- UltraFusion interconnect bridge -->
    <line x1="118" y1="15" x2="172" y2="15" stroke="${t.border}" stroke-width="1.4"/>
    <line class="bus-flow" x1="118" y1="15" x2="172" y2="15" stroke="${t.accent}" stroke-width="1.6"/>
    <line x1="118" y1="29" x2="172" y2="29" stroke="${t.border}" stroke-width="1.4"/>
    <line class="bus-flow-rev" x1="118" y1="29" x2="172" y2="29" stroke="${t.accentMid}" stroke-width="1.6"/>
    <text x="145" y="24.5" text-anchor="middle" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="7.5" font-weight="600">FUSION</text>

    <!-- Die B -->
    <rect x="172" y="0" width="118" height="44" rx="5" fill="${t.chassis}" stroke="${t.border}" stroke-width="1"/>
    <rect x="178" y="6" width="106" height="32" rx="3" fill="${t.recess}" stroke="${t.borderSubtle}" stroke-width="0.8"/>
    <text x="231" y="20" text-anchor="middle" fill="${t.ink}" font-family="${FONT_MONO}" font-size="10" font-weight="700">M5 DIE · B</text>
    <text x="231" y="32" text-anchor="middle" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="8.5">EXL3 / TENSORFOLD</text>

    <!-- Unified Memory pool bar -->
    <line x1="59" y1="44" x2="59" y2="54" stroke="${t.border}" stroke-width="1"/>
    <line x1="231" y1="44" x2="231" y2="54" stroke="${t.border}" stroke-width="1"/>
    <rect x="0" y="54" width="290" height="24" rx="4" fill="${t.chassis}" stroke="${t.border}" stroke-width="1"/>
    <rect x="4" y="58" width="206" height="16" rx="2.5" fill="${t.accentSoft}"/>
    <text x="12" y="69.5" fill="${t.accent}" font-family="${FONT_MONO}" font-size="9.8" font-weight="700">256 GB UNIFIED MEMORY</text>
    <circle class="led-ok" cx="277" cy="66" r="3" fill="${t.ledOnline}"/>
    <text x="268" y="69.5" text-anchor="end" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="8.8">LOCAL</text>
  </g>

  <!-- Verified benchmark strip -->
  <line x1="530" y1="154" x2="820" y2="154" stroke="${t.borderSubtle}" stroke-width="1"/>
  <text x="530" y="172" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="9.5">DEEPSEEK-V4.1-FLASH · BIT-IDENTICAL</text>
  <text x="530" y="187" fill="${t.ink}" font-family="${FONT_MONO}" font-size="12" font-weight="700">15.6 → <tspan fill="${t.accent}">14.6 ms/tok</tspan></text>
  <text x="820" y="187" text-anchor="end" fill="${t.inkMuted}" font-family="${FONT_MONO}" font-size="9.5">NATIVE METAL</text>
</svg>`;
}

export function renderSculkwireFlagshipSvg({ theme = "dark" } = {}) {
  const t = getTheme(theme);
  const W = 860;
  const H = 128;
  const badge = forgeBadge(24, 20, "GH · ORG", t);

  const stages = [
    { label: "DOCS", sub: "API + Molang" },
    { label: "VALIDATE", sub: "Line-level" },
    { label: "BDS", sub: "GameTests" },
    { label: "LIVE GAME", sub: "Play + Shot" },
  ];
  const nodesSvg = stages
    .map((s, i) => {
      const nx = 548 + i * 74;
      const isLast = i === stages.length - 1;
      const arrow = !isLast
        ? `<path d="M${nx + 64} 64 H${nx + 72} M${nx + 69.5} 61.5 L${nx + 72.5} 64 L${nx + 69.5} 66.5" fill="none" stroke="${t.accentMid}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>`
        : "";
      return `
        <rect x="${nx}" y="42" width="63" height="44" rx="5" fill="${t.chassis}" stroke="${isLast ? t.accentMid : t.border}" stroke-width="1"/>
        <text x="${nx + 31.5}" y="61" text-anchor="middle" fill="${isLast ? t.accent : t.ink}" font-family="${FONT_MONO}" font-size="9.2" font-weight="700">${s.label}</text>
        <text x="${nx + 31.5}" y="75" text-anchor="middle" fill="${t.inkDim}" font-family="${FONT_SANS}" font-size="8.6">${s.sub}</text>
        ${arrow}
      `;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sculkwire — MCP Server, CLI and Live Minecraft Bedrock Agent">
  ${chassisFrame(W, H, t)}

  ${badge.svg}
  <rect x="${24 + badge.width + 8}" y="20" width="96" height="20" rx="4" fill="${t.recess}" stroke="${t.borderSubtle}" stroke-width="0.9"/>
  <text x="${24 + badge.width + 56}" y="33.5" text-anchor="middle" fill="${t.inkMuted}" font-family="${FONT_MONO}" font-size="9.5" font-weight="600">TYPESCRIPT · MCP</text>

  ${ICONS.cube(24, 52, 22, t.accent)}
  <text x="54" y="69" fill="${t.ink}" font-family="${FONT_SANS}" font-size="20" font-weight="750" letter-spacing="-0.02em">Sculkwire</text>
  <text x="155" y="68.5" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="11.5">Sculkwire/sculkwire</text>

  <text x="24" y="94" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="12.5">MCP server, CLI, and live in-game agent that lets coding agents author,</text>
  <text x="24" y="111" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="12.5">validate, test on BDS, and play Minecraft Bedrock add-ons end to end.</text>

  <!-- Right Recessed Architecture Pipeline -->
  <rect x="536" y="16" width="302" height="96" rx="7" fill="${t.recess}" stroke="${t.borderSubtle}" stroke-width="1"/>
  <text x="548" y="32" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="9.2" font-weight="600" letter-spacing="0.05em">AGENT LOOP · WINDOWS &amp; LINUX</text>
  ${ICONS.arrowUpRight(816, 21, 13, t.accent)}
  ${nodesSvg}
  <text x="548" y="102" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="9">sculk CLI · GameTest · Live Client Agent</text>
</svg>`;
}

export const SHOWCASE_ITEMS = [
  {
    slug: "deepseek-metal",
    title: "DeepSeek-V4.1-Flash Metal",
    repo: "ve3dy/deepseek-v4.1-flash-1017-m5-ultra-metal-speedup",
    url: "https://github.com/ve3dy/deepseek-v4.1-flash-1017-m5-ultra-metal-speedup",
    forge: "GITHUB",
    stack: "METAL · M5 ULTRA",
    metric: "15.6 → 14.6 ms/tok",
    line1: "Bit-identical decode speedups for TensorFold's native Metal",
    line2: "engine on Mac Studio M5 Ultra, with profiling & exactness gate.",
  },
  {
    slug: "serve-mode",
    title: "serve-mode",
    repo: "ve3dy/serve-mode",
    url: "https://github.com/ve3dy/serve-mode",
    forge: "GITHUB",
    stack: "SWIFT · MACOS",
    metric: "APPLE SILICON · MLX",
    line1: "macOS menu-bar app and CLI for local LLM servers, unified",
    line2: "memory allocation, and Metal GPU limits on Apple silicon.",
  },
  {
    slug: "suoming",
    title: "Suoming · 鎖暝",
    repo: "ve3dy/suoming",
    url: "https://github.com/ve3dy/suoming",
    forge: "GITHUB",
    stack: "WEBGL SPINE · GSAP",
    metric: "suoming.pages.dev",
    line1: "Zero-framework interactive character site with lazy Spine WebGL,",
    line2: "GSAP armillary motion, and self-hosted subsetted CJK fonts.",
  },
  {
    slug: "zenless-aod",
    title: "zenless-aod",
    repo: "ve3dy/zenless-aod",
    url: "https://gitlab.com/ve3dy/zenless-aod",
    forge: "GITLAB",
    stack: "GSAP · CF WORKERS",
    metric: "delulus.workers.dev",
    line1: "Interactive landing experience for Angels of Delusion (ZZZ),",
    line2: "built with Vite + GSAP choreography on Cloudflare Workers.",
  },
  {
    slug: "mcbe-gdk",
    title: "mcbe-gdk-installer",
    repo: "ve3dy/mcbe-gdk-installer",
    url: "https://gitlab.com/ve3dy/mcbe-gdk-installer",
    forge: "GITLAB",
    stack: "PYTHON · LINUX",
    metric: "WINEGDK RUNTIME",
    line1: "Minecraft Bedrock GDK installer for Linux, paired with",
    line2: "reproducible WineGDK compatibility engine releases.",
  },
  {
    slug: "driftlight",
    title: "driftlight-android",
    repo: "ve3dy/driftlight-android",
    url: "https://gitlab.com/ve3dy/driftlight-android",
    forge: "GITLAB",
    stack: "C / JAVA · ANDROID",
    metric: "GAMESTREAM FORK",
    line1: "Moonlight Android fork over Nvidia GameStream with quick",
    line2: "overlay controls and a redesigned native streaming UI.",
  },
  {
    slug: "nothing-kde",
    title: "nothing-mono-kde",
    repo: "ve3dy/nothing-mono-kde",
    url: "https://gitlab.com/ve3dy/nothing-mono-kde",
    forge: "GITLAB",
    stack: "QML / C++ · PLASMA 6",
    metric: "OLED · ULTRAWIDE",
    line1: "Monochrome Nothing-inspired KDE Plasma 6 desktop suite",
    line2: "tailored for OLED, standard, and ultrawide Linux displays.",
  },
  {
    slug: "retrofetch",
    title: "retrofetch",
    repo: "ve3dy/retrofetch",
    url: "https://gitlab.com/ve3dy/retrofetch",
    forge: "GITLAB",
    stack: "PYTHON · DESKTOP",
    metric: "MULTI-PROVIDER",
    line1: "Unified desktop utility to search, browse, and download",
    line2: "retro games across multiple online providers in one app.",
  },
];

export function renderShowcaseCardSvg(item, { theme = "dark" } = {}) {
  const t = getTheme(theme);
  const W = 424;
  const H = 122;
  const badge = forgeBadge(18, 16, item.forge, t);
  const accentHighlight = item.forge === "GITHUB" ? t.accent : t.forgeGitlab;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(item.title)} on ${esc(item.forge)}">
  ${chassisFrame(W, H, t)}

  <!-- Top spec row -->
  ${badge.svg}
  <text x="${18 + badge.width + 10}" y="29.5" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" letter-spacing="0.04em">${esc(item.stack)}</text>
  ${ICONS.arrowUpRight(W - 31, 19.5, 13, t.inkDim)}

  <!-- Title -->
  <text x="18" y="57" fill="${t.ink}" font-family="${FONT_SANS}" font-size="16" font-weight="700" letter-spacing="-0.02em">${esc(item.title)}</text>

  <!-- Crisp 2-line description -->
  <text x="18" y="76" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="11.6">${esc(item.line1)}</text>
  <text x="18" y="92" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="11.6">${esc(item.line2)}</text>

  <!-- Bottom inline spec rail -->
  <line x1="18" y1="101" x2="${W - 18}" y2="101" stroke="${t.borderSubtle}" stroke-width="0.9"/>
  <text x="18" y="114" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="9.3">${esc(item.repo.length > 34 ? item.repo.slice(0, 33) + "…" : item.repo)}</text>
  <text x="${W - 18}" y="114" text-anchor="end" fill="${accentHighlight}" font-family="${FONT_MONO}" font-size="9.5" font-weight="700">${esc(item.metric)}</text>
</svg>`;
}

export const CHANNEL_LINKS = [
  {
    slug: "gitlab",
    label: "GitLab",
    handle: "ve3dy",
    icon: "gitlab",
    colorKey: "forgeGitlab",
    url: "https://gitlab.com/ve3dy",
  },
  {
    slug: "huggingface",
    label: "Hugging Face",
    handle: "Veedy",
    icon: "huggingface",
    colorKey: "forgeHf",
    url: "https://huggingface.co/Veedy",
  },
  {
    slug: "discord",
    label: "Discord",
    handle: "@veedy",
    icon: "discord",
    colorKey: "forgeDiscord",
    url: "https://discordapp.com/users/337585778140119041",
  },
  {
    slug: "sculkwire",
    label: "Sculkwire",
    handle: "Org",
    icon: "cube",
    colorKey: "accent",
    url: "https://github.com/Sculkwire/sculkwire",
  },
];

export function renderChannelLinkSvg(ch, { theme = "dark" } = {}) {
  const t = getTheme(theme);
  const W = 208;
  const H = 44;
  const color = t[ch.colorKey] || t.accent;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(ch.label)} — ${esc(ch.handle)}">
  ${chassisFrame(W, H, t, { rx: 8 })}
  <rect x="10" y="10" width="24" height="24" rx="5" fill="${t.recess}" stroke="${t.borderSubtle}" stroke-width="0.9"/>
  ${ICONS[ch.icon](15, 15, 14, color)}
  <text x="43" y="21" fill="${t.ink}" font-family="${FONT_SANS}" font-size="12" font-weight="650">${esc(ch.label)}</text>
  <text x="43" y="34" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="9.5">${esc(ch.handle)}</text>
  ${ICONS.arrowUpRight(W - 26, 15.5, 12.5, t.inkDim)}
</svg>`;
}

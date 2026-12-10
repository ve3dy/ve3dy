// Hi-Fi Silicon Monograph — Shared SVG Design System (GitHub Dark & Light)
// Used by both the static asset generator and the live Cloudflare Worker.

export const THEMES = {
  dark: {
    canvas: "#0d1117",
    chassis: "#12171e",
    recess: "#0b0f14",
    headerBg: "#161c25",
    border: "#252e3a",
    borderSubtle: "#1c242f",
    sheen: "#313d4d",
    ink: "#eef3f8",
    inkMuted: "#9aa7b8",
    inkDim: "#77869a",
    accent: "#1fe8d2",
    accentSoft: "#0f3a37",
    accentMid: "#13a89a",
    ledOnline: "#2ee58d",
    ledDnd: "#ff5c5c",
    ledIdle: "#f5b841",
    ledOffline: "#6e7c8f",
    forgeGithub: "#eef3f8",
    forgeGithubBg: "#1b232e",
    forgeGitlab: "#fc6d26",
    forgeGitlabBg: "#2a1912",
    forgeHf: "#ffd21e",
    forgeHfBg: "#2a230e",
    forgeDiscord: "#7c91ff",
    forgeDiscordBg: "#171c33",
    meterTrack: "#1b232e",
    langColors: {
      Python: "#3572A5",
      Rust: "#DEA584",
      TypeScript: "#3178C6",
      JavaScript: "#F1E05A",
      Shell: "#89E051",
      Swift: "#F05138",
      Metal: "#1fe8d2",
      C: "#8b9bb4",
      QML: "#41CD52",
    },
  },
  light: {
    canvas: "#ffffff",
    chassis: "#f6f8fa",
    recess: "#eaeff4",
    headerBg: "#eef2f6",
    border: "#cfd8e3",
    borderSubtle: "#dde4ec",
    sheen: "#ffffff",
    ink: "#101720",
    inkMuted: "#425063",
    inkDim: "#57667a",
    accent: "#007a70",
    accentSoft: "#d7f2ee",
    accentMid: "#0ca696",
    ledOnline: "#11854e",
    ledDnd: "#cf3030",
    ledIdle: "#a66c00",
    ledOffline: "#667486",
    forgeGithub: "#101720",
    forgeGithubBg: "#e3e9f0",
    forgeGitlab: "#c2440e",
    forgeGitlabBg: "#fbe7dd",
    forgeHf: "#8c6000",
    forgeHfBg: "#fcf1cf",
    forgeDiscord: "#4353c4",
    forgeDiscordBg: "#e4e7fb",
    meterTrack: "#dce3ec",
    langColors: {
      Python: "#2c618e",
      Rust: "#b0653a",
      TypeScript: "#2362a6",
      JavaScript: "#a68a00",
      Shell: "#3d8522",
      Swift: "#cc3a22",
      Metal: "#007a70",
      C: "#526278",
      QML: "#268c34",
    },
  },
};

export const FONT_SANS =
  "'SF Pro Display', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
export const FONT_MONO =
  "'SF Mono', 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export function getTheme(name) {
  return name === "light" ? THEMES.light : THEMES.dark;
}

export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function truncate(str, max) {
  const s = String(str ?? "").trim();
  if (s.length <= max) return s;
  return s.slice(0, Math.max(1, max - 1)).trimEnd() + "…";
}

export function formatNum(n) {
  const num = Number(n) || 0;
  return num.toLocaleString("en-US");
}

export function formatCompact(n) {
  const num = Number(n) || 0;
  if (num >= 10000) return `${(num / 1000).toFixed(1)}k`;
  return num.toLocaleString("en-US");
}

// Corner machined registration ticks (signature Sony/Nakamichi hardware detail)
export function chassisFrame(w, h, t, { rx = 10 } = {}) {
  const r = rx;
  return `
    <rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="${r}" fill="${t.chassis}" stroke="${t.border}" stroke-width="1.2"/>
    <line x1="${r + 2}" y1="1.8" x2="${w - r - 2}" y2="1.8" stroke="${t.sheen}" stroke-opacity="0.45" stroke-width="1"/>
    <g stroke="${t.inkDim}" stroke-opacity="0.4" stroke-width="1" stroke-linecap="square">
      <path d="M9 14 V9 H14"/>
      <path d="M${w - 14} 9 H${w - 9} V14"/>
      <path d="M9 ${h - 14} V${h - 9} H14"/>
      <path d="M${w - 14} ${h - 9} H${w - 9} V${h - 14}"/>
    </g>
  `;
}

// Crisp Ve3dy geometric V emblem (split prism chevron matching github.com/ve3dy avatar)
export function vEmblem(x, y, size, t) {
  const s = size / 64;
  return `
    <g transform="translate(${x}, ${y}) scale(${s})">
      <rect x="0" y="0" width="64" height="64" rx="12" fill="${t.recess}" stroke="${t.border}" stroke-width="1.5"/>
      <path d="M12 16 H23.5 L33.5 39 L27.5 51 L12 16 Z" fill="${t.accentMid}"/>
      <path d="M40.5 16 H52 L34.5 51 H27.5 L40.5 16 Z" fill="${t.accent}"/>
      <path d="M36 33 H50 L47 40 H33.5 Z" fill="${t.accent}" opacity="0.9"/>
    </g>
  `;
}

// Consistent-stroke vector icons (no Unicode emoji)
export const ICONS = {
  github: (x, y, s, color) =>
    `<g transform="translate(${x},${y}) scale(${s / 16})" fill="${color}"><path fill-rule="evenodd" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></g>`,

  gitlab: (x, y, s, color) =>
    `<g transform="translate(${x},${y}) scale(${s / 24})" fill="${color}"><path d="M22.65 14.39L12 22.13 1.35 14.39a.84.84 0 0 1-.3-.94l1.22-3.78 2.44-7.51A.42.42 0 0 1 4.82 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.49h8.1l2.44-7.51A.42.42 0 0 1 18.6 2a.43.43 0 0 1 .58 0 .42.42 0 0 1 .11.18l2.44 7.51L23 13.45a.84.84 0 0 1-.35.94z"/></g>`,

  discord: (x, y, s, color) =>
    `<g transform="translate(${x},${y}) scale(${s / 24})" fill="${color}"><path d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.45.87-.61 1.26a18.27 18.27 0 0 0-5.48 0 12.64 12.64 0 0 0-.62-1.26.08.08 0 0 0-.08-.04A19.74 19.74 0 0 0 3.68 4.37a.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.22-2a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1-.01-.13c.13-.09.25-.19.37-.29a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01c.12.1.24.2.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.9a.08.08 0 0 0-.04.11c.36.7.77 1.37 1.22 2a.08.08 0 0 0 .08.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03zM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42z"/></g>`,

  huggingface: (x, y, s, color) =>
    `<g transform="translate(${x},${y}) scale(${s / 24})" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><circle cx="9" cy="10" r="1" fill="${color}" stroke="none"/><circle cx="15" cy="10" r="1" fill="${color}" stroke="none"/><path d="M8.5 14.2c.9 1.3 2.1 1.9 3.5 1.9s2.6-.6 3.5-1.9"/><path d="M4.2 15.8c.9-.6 2-.6 2.7.2M19.8 15.8c-.9-.6-2-.6-2.7.2"/></g>`,

  chip: (x, y, s, color) =>
    `<g transform="translate(${x},${y}) scale(${s / 18})" fill="none" stroke="${color}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="10" height="10" rx="1.8"/><rect x="7" y="7" width="4" height="4" rx="0.6" fill="${color}" fill-opacity="0.22"/><path d="M6.5 1.5V4M11.5 1.5V4M6.5 14V16.5M11.5 14V16.5M1.5 6.5H4M1.5 11.5H4M14 6.5H16.5M14 11.5H16.5"/></g>`,

  heart: (x, y, s, color) =>
    `<g transform="translate(${x},${y}) scale(${s / 16})" fill="${color}"><path d="M8 13.6l-1-.9C3.4 9.5 1.2 7.5 1.2 5c0-2 1.5-3.5 3.5-3.5 1.2 0 2.3.6 3.3 1.6 1-1 2.1-1.6 3.3-1.6 2 0 3.5 1.5 3.5 3.5 0 2.5-2.2 4.5-5.8 7.7l-1 .9z"/></g>`,

  download: (x, y, s, color) =>
    `<g transform="translate(${x},${y}) scale(${s / 16})" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2.5v7.5M5 7.5L8 10.5l3-3M2.5 13h11"/></g>`,

  arrowUpRight: (x, y, s, color) =>
    `<g transform="translate(${x},${y}) scale(${s / 16})" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 11.5L11.5 4.5M6 4.5h5.5V10"/></g>`,

  terminal: (x, y, s, color) =>
    `<g transform="translate(${x},${y}) scale(${s / 16})" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1.5" y="2.5" width="13" height="11" rx="2"/><path d="M4.5 6.5L7 8.5L4.5 10.5M8.5 10.5H11.5"/></g>`,

  desktop: (x, y, s, color) =>
    `<g transform="translate(${x},${y}) scale(${s / 16})" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="1.5" y="2.5" width="13" height="9" rx="1.6"/><path d="M5.5 14h5M8 11.5V14"/></g>`,

  cube: (x, y, s, color) =>
    `<g transform="translate(${x},${y}) scale(${s / 20})" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2L17.5 6.2V13.8L10 18L2.5 13.8V6.2L10 2Z"/><path d="M10 10L17.5 6.2M10 10L2.5 6.2M10 10V18"/></g>`,
};

export function forgeBadge(x, y, forge, t) {
  const map = {
    GITHUB: { fg: t.forgeGithub, bg: t.forgeGithubBg, icon: "github", w: 66 },
    GITLAB: { fg: t.forgeGitlab, bg: t.forgeGitlabBg, icon: "gitlab", w: 64 },
    "GH · ORG": { fg: t.accent, bg: t.accentSoft, icon: "github", w: 78 },
  };
  const cfg = map[forge] || map.GITHUB;
  return {
    width: cfg.w,
    svg: `
      <g transform="translate(${x}, ${y})">
        <rect x="0" y="0" width="${cfg.w}" height="20" rx="4" fill="${cfg.bg}" stroke="${t.borderSubtle}" stroke-width="0.9"/>
        ${ICONS[cfg.icon](6, 4.5, 11, cfg.fg)}
        <text x="21" y="13.5" fill="${cfg.fg}" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" letter-spacing="0.04em">${esc(forge)}</text>
      </g>
    `,
  };
}

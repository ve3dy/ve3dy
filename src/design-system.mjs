// Minimalist GitHub-native SVG tokens & helpers (GitHub Dark & Light)
// Used by the live Cloudflare Worker and local preview renderer.

export const THEMES = {
  dark: {
    ink: "#e6edf3",
    inkMuted: "#8b949e",
    inkSubtle: "#6e7681",
    divider: "#30363d",
    track: "#21262d",
    accent: "#1fe8d2",
    accentSoft: "#164e52",
    statusOnline: "#3fb950",
    statusIdle: "#d29922",
    statusDnd: "#f85149",
    statusOffline: "#6e7681",
    spotify: "#1db954",
  },
  light: {
    ink: "#1f2328",
    inkMuted: "#656d76",
    inkSubtle: "#8c959f",
    divider: "#d0d7de",
    track: "#eaeef2",
    accent: "#008478",
    accentSoft: "#b9e4df",
    statusOnline: "#1a7f37",
    statusIdle: "#9a6700",
    statusDnd: "#cf222e",
    statusOffline: "#6e7781",
    spotify: "#1a7f37",
  },
};

export const LANG_COLORS = {
  Python: "#3572A5",
  Rust: "#dea584",
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Shell: "#89e051",
  Swift: "#F05138",
  C: "#555555",
  "C++": "#f34b7d",
  Go: "#00ADD8",
  HTML: "#e34c26",
  CSS: "#563d7c",
  QML: "#44a51c",
  Java: "#b07219",
};

export const FONT_SANS =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
export const FONT_MONO =
  "ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, Liberation Mono, monospace";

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
  return `${s.slice(0, Math.max(1, max - 1)).trimEnd()}...`;
}

export function formatNum(n) {
  return Number(n || 0).toLocaleString("en-US");
}

// Conservative proportional width estimator for system sans at given font size
export function measureText(str, fontSize = 13) {
  let units = 0;
  for (const ch of String(str ?? "")) {
    if ("ilI1.,:;'|! ".includes(ch)) units += 0.34;
    else if ("fjrt()-/·".includes(ch)) units += 0.42;
    else if ("mwMW@%&".includes(ch)) units += 0.88;
    else if (/[A-Z]/.test(ch)) units += 0.68;
    else if (/[0-9]/.test(ch)) units += 0.6;
    else units += 0.56;
  }
  return Math.ceil(units * fontSize);
}

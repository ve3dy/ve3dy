// Minimalist GitHub-native SVG tokens & helpers (GitHub Dark & Light)
// Used by the live Cloudflare Worker and local preview renderer.

export const THEMES = {
  dark: {
    ink: "#e6edf3",
    inkMuted: "#8b949e",
    inkSubtle: "#6e7681",
    divider: "#30363d",
    dividerSoft: "#21262d",
    track: "#21262d",
    surface: "#161b22",
    chipBg: "#161b22",
    chipStroke: "#30363d",
    accent: "#1fe8d2",
    accentSoft: "#164e52",
    accentTint: "rgba(31,232,210,0.12)",
    accentBorder: "rgba(31,232,210,0.34)",
    statusOnline: "#3fb950",
    statusIdle: "#d29922",
    statusDnd: "#f85149",
    statusOffline: "#6e7681",
    spotify: "#1db954",
    heart: "#f778ba",
  },
  light: {
    ink: "#1f2328",
    inkMuted: "#656d76",
    inkSubtle: "#8c959f",
    divider: "#d0d7de",
    dividerSoft: "#e5e9ee",
    track: "#eaeef2",
    surface: "#f6f8fa",
    chipBg: "#f6f8fa",
    chipStroke: "#d0d7de",
    accent: "#008478",
    accentSoft: "#b9e4df",
    accentTint: "rgba(0,132,120,0.09)",
    accentBorder: "rgba(0,132,120,0.28)",
    statusOnline: "#1a7f37",
    statusIdle: "#9a6700",
    statusDnd: "#cf222e",
    statusOffline: "#6e7781",
    spotify: "#1a7f37",
    heart: "#bf3989",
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
  Metal: "#8f14e9",
};

export const FONT_SANS =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif";
export const FONT_MONO =
  "ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, Liberation Mono, monospace";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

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

export function formatCompact(n) {
  const num = Number(n || 0);
  if (num >= 1000000) return `${(num / 1000000).toFixed(1).replace(/\.0$/, "")}M`;
  if (num >= 10000) return `${(num / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return num.toLocaleString("en-US");
}

export function formatShortDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

export function formatRelativeAge(iso, nowMs = Date.now()) {
  if (!iso) return "";
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "";
  const diffSec = Math.max(0, Math.floor((nowMs - t) / 1000));
  if (diffSec < 3600) {
    const mins = Math.max(1, Math.floor(diffSec / 60));
    return `${mins}m ago`;
  }
  if (diffSec < 86400) {
    const hrs = Math.floor(diffSec / 3600);
    return `${hrs}h ago`;
  }
  const days = Math.floor(diffSec / 86400);
  if (days === 1) return "1d ago";
  if (days < 30) return `${days}d ago`;
  return formatShortDate(iso);
}

export function isFreshRelease(iso, nowMs = Date.now(), days = 14) {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return false;
  return nowMs - t >= -86400000 && nowMs - t <= days * 86400000;
}

export function extractModelTags(modelId, tags = []) {
  const name = String(modelId || "");
  const lower = `${name} ${(Array.isArray(tags) ? tags : []).join(" ")}`.toLowerCase();
  const out = [];
  const push = (label) => {
    if (!out.includes(label)) out.push(label);
  };

  if (lower.includes("sushi")) push("Sushi");
  if (/\bstq\b/.test(lower) || lower.includes("-stq")) push("STQ");
  if (lower.includes("exl3")) push("EXL3");
  if (lower.includes("gguf")) push("GGUF");
  if (lower.includes("mlx") && !out.includes("Sushi")) push("MLX");

  const bpw = name.match(/(\d+(?:\.\d+)?bpw)/i) || lower.match(/(\d+(?:\.\d+)?bpw)/i);
  if (bpw) push(bpw[1].toLowerCase());

  if (lower.includes("dual-rtn")) push("Dual-RTN");
  if (lower.includes("tensorfold")) push("TensorFold");
  if (lower.includes("imatrix") || /\biq\b/.test(lower)) push("iMatrix");
  if (lower.includes("mlx") && out.length < 4 && !out.includes("MLX")) push("MLX");

  return out.slice(0, 4);
}

export function cleanModelTitle(modelId, author = "Veedy") {
  let s = String(modelId || "").replace(new RegExp(`^${author}/`, "i"), "");
  if (s.length > 36) {
    s = s
      .replace(/-MLX-Serve-iQ-MLX/gi, "")
      .replace(/-Sushi-STQ/gi, "")
      .replace(/-TensorFold/gi, "")
      .replace(/-EXL3/gi, "")
      .replace(/-\d+(?:\.\d+)?bpw/gi, "")
      .replace(/--+/g, "-")
      .replace(/^-|-$/g, "");
  }
  return truncate(s, 36);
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

// Monospace width estimator (safer for chips & tabular badges)
export function measureMono(str, fontSize = 10.5) {
  return Math.ceil(String(str ?? "").length * fontSize * 0.62);
}

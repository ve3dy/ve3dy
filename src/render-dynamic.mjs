// Ultra-quiet, borderless, transparent-background inline SVG renderers
// matched directly to GitHub Dark (#0d1117) and GitHub Light (#ffffff) typography.

import {
  FONT_MONO,
  FONT_SANS,
  esc,
  formatNum,
  getTheme,
  measureText,
  truncate,
} from "./design-system.mjs";

export function renderDiscordSvg(lanyardData, { theme = "dark" } = {}) {
  const t = getTheme(theme);
  const d = lanyardData?.data || null;
  const user = d?.discord_user || {};
  const username = user.username || "veedy";
  const rawStatus = d?.discord_status || "offline";

  const statusMeta = {
    online: { label: "Online", color: t.statusOnline, pulse: true },
    idle: { label: "Idle", color: t.statusIdle, pulse: false },
    dnd: { label: "Do Not Disturb", color: t.statusDnd, pulse: true },
    offline: { label: "Offline", color: t.statusOffline, pulse: false },
  };
  const st = statusMeta[rawStatus] || statusMeta.offline;

  const platforms = [];
  if (d?.active_on_discord_desktop) platforms.push("desktop");
  if (d?.active_on_discord_web) platforms.push("web");
  if (d?.active_on_discord_mobile) platforms.push("mobile");
  const where = platforms.length ? ` on ${platforms.join(" / ")}` : "";

  let mode = "status";
  let detail = `${st.label}${where}`;

  if (d?.listening_to_spotify && d?.spotify) {
    mode = "spotify";
    const song = truncate(d.spotify.song || "Spotify", 34);
    const artist = truncate(d.spotify.artist || "", 26);
    detail = artist ? `Listening to ${song} — ${artist}` : `Listening to ${song}`;
  } else if (Array.isArray(d?.activities)) {
    const app = d.activities.find((a) => a && a.type !== 4 && a.name);
    const custom = d.activities.find((a) => a && a.type === 4 && a.state);
    if (app) {
      mode = "app";
      const verb = app.type === 0 ? "Playing" : app.type === 2 ? "Listening to" : app.type === 3 ? "Watching" : "In";
      const sub = app.details ? ` — ${truncate(app.details, 28)}` : app.state ? ` — ${truncate(app.state, 28)}` : "";
      detail = `${verb} ${truncate(app.name, 26)}${sub}`;
    } else if (custom) {
      detail = `${st.label} · ${truncate(custom.state, 42)}`;
    }
  }

  const handleText = `@${username}`;
  const fullPlain = `Discord ${handleText} · ${detail}`;
  const xText = mode === "spotify" ? 24 : 18;
  // Generous width margin so DejaVu/Noto/SF/Segoe never clip on the right
  const W = Math.min(820, Math.max(240, xText + Math.ceil(measureText(fullPlain, 12.5) * 1.12) + 18));
  const H = 24;
  const dotColor = mode === "spotify" ? t.spotify : st.color;

  const indicatorMarkup =
    mode === "spotify"
      ? `
  <g transform="translate(2, 6)">
    <rect x="0" y="4" width="2.5" height="8" rx="1" fill="${t.spotify}" class="eq1"/>
    <rect x="4.2" y="1" width="2.5" height="11" rx="1" fill="${t.spotify}" class="eq2"/>
    <rect x="8.4" y="5" width="2.5" height="7" rx="1" fill="${t.spotify}" class="eq3"/>
  </g>`
      : `${st.pulse ? `\n  <circle cx="7" cy="12" r="4" fill="${dotColor}" opacity="0.35" class="pulse"/>` : ""}
  <circle cx="7" cy="12" r="3.8" fill="${dotColor}"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Discord ${esc(handleText)}: ${esc(detail)}">
  <style>
    .pulse { animation: pulse 2.8s ease-out infinite; transform-origin: 7px 12px; }
    .eq1 { animation: eq 1.1s ease-in-out infinite; transform-origin: 1.25px 12px; }
    .eq2 { animation: eq 0.85s ease-in-out 0.2s infinite; transform-origin: 5.45px 12px; }
    .eq3 { animation: eq 1.25s ease-in-out 0.1s infinite; transform-origin: 9.65px 12px; }
    @keyframes pulse {
      0% { opacity: 0.5; transform: scale(1); }
      75% { opacity: 0; transform: scale(2.1); }
      100% { opacity: 0; transform: scale(2.1); }
    }
    @keyframes eq {
      0%, 100% { transform: scaleY(0.42); }
      50% { transform: scaleY(1); }
    }
    @media (prefers-reduced-motion: reduce) {
      .pulse, .eq1, .eq2, .eq3 { animation: none; }
    }
  </style>${indicatorMarkup}
  <text x="${xText}" y="16" font-family="${FONT_SANS}" font-size="12.5"><tspan fill="${t.ink}" font-weight="600">Discord</tspan><tspan fill="${t.inkMuted}" font-family="${FONT_MONO}" font-size="12"> ${esc(handleText)}</tspan><tspan fill="${t.inkSubtle}"> · </tspan><tspan fill="${t.inkMuted}">${esc(detail)}</tspan></text>
</svg>`;
}

export function renderHuggingFaceSvg(models, { theme = "dark" } = {}) {
  const t = getTheme(theme);
  const list = Array.isArray(models) && models.length > 0 ? models : [];
  const totalDownloads = list.reduce((s, m) => s + (Number(m.downloads) || 0), 0);
  const totalLikes = list.reduce((s, m) => s + (Number(m.likes) || 0), 0);
  const summary = `${list.length} models · ${formatNum(totalDownloads)} downloads · ${formatNum(totalLikes)} likes`;

  const W = Math.min(580, Math.max(240, Math.ceil(measureText(`Hugging Face · ${summary}`, 12.5) * 1.12) + 20));
  const H = 24;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Hugging Face Veedy: ${esc(summary)}">
  <text x="0" y="16" font-family="${FONT_SANS}" font-size="12.5"><tspan fill="${t.ink}" font-weight="600">Hugging Face</tspan><tspan fill="${t.inkSubtle}"> · </tspan><tspan fill="${t.inkMuted}">${esc(summary)}</tspan></text>
</svg>`;
}

export function renderTelemetrySvg(
  { ghStats, gitlabRepoCount = 13, hfCount = 2, hfDownloads = 1113 },
  { theme = "dark" } = {}
) {
  const t = getTheme(theme);
  const total = Number(ghStats?.totalContributions || 1586);
  const last30 = Number(ghStats?.last30Days || 925);
  const ghRepos = Number(ghStats?.publicRepos || 8);
  const text = `${formatNum(total)} contributions/yr · ${formatNum(last30)} last 30d · ${ghRepos + gitlabRepoCount} repos (GH + GL) · ${formatNum(hfDownloads)} HF downloads (${hfCount} models)`;

  const W = Math.min(860, Math.max(340, Math.ceil(measureText(text, 12.5) * 1.12) + 20));
  const H = 24;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(text)}">
  <text x="0" y="16" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="12.5">${esc(text)}</text>
</svg>`;
}

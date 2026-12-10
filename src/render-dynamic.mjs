// Dynamic SVG renderers for Live Discord (Lanyard), Hugging Face, and Cross-Forge Telemetry.
// Pure functions taking fetched live data so both the Cloudflare Worker and local preview render identically.

import {
  FONT_MONO,
  FONT_SANS,
  ICONS,
  chassisFrame,
  esc,
  formatCompact,
  formatNum,
  getTheme,
  truncate,
} from "./design-system.mjs";

export function renderDiscordSvg(lanyardData, { theme = "dark", avatarDataUri = null } = {}) {
  const t = getTheme(theme);
  const W = 424;
  const H = 172;

  const d = lanyardData?.data || null;
  const user = d?.discord_user || {};
  const displayName = user.global_name || user.display_name || "Veedy";
  const username = user.username || "veedy";
  const rawStatus = d?.discord_status || "offline";

  const statusMeta = {
    online: { label: "ONLINE", color: t.ledOnline, pulse: true },
    dnd: { label: "DO NOT DISTURB", color: t.ledDnd, pulse: true },
    idle: { label: "IDLE", color: t.ledIdle, pulse: true },
    offline: { label: "OFFLINE", color: t.ledOffline, pulse: false },
  };
  const st = statusMeta[rawStatus] || statusMeta.offline;

  const clients = [];
  if (d?.active_on_discord_desktop) clients.push("DESKTOP");
  if (d?.active_on_discord_web) clients.push("WEB");
  if (d?.active_on_discord_mobile) clients.push("MOBILE");
  const clientLabel = clients.length > 0 ? clients.join(" · ") : rawStatus === "offline" ? "STANDBY" : "ACTIVE";
  const clientText = truncate(clientLabel, 22);
  const clientChipW = Math.max(82, Math.round(clientText.length * 6.3 + 22));

  // Pick richest live activity: Spotify -> non-custom app activity -> custom status -> clean desktop fallback
  let activityMode = "idle";
  let activityTitle = rawStatus === "offline" ? "Discord Standby · /root/tmp" : "Desktop Session · /root/tmp";
  let activitySub = rawStatus === "offline" ? "Offline" : "Ready for ping";

  if (d?.listening_to_spotify && d?.spotify) {
    activityMode = "spotify";
    activityTitle = `${d.spotify.song || "Listening"}`;
    activitySub = `${d.spotify.artist || "Spotify"}`;
  } else if (Array.isArray(d?.activities)) {
    const appAct = d.activities.find((a) => a.type !== 4 && a.name);
    const customAct = d.activities.find((a) => a.type === 4 && (a.state || a.name));
    if (appAct) {
      activityMode = "app";
      activityTitle = appAct.name;
      activitySub = appAct.details || appAct.state || "Active session";
    } else if (customAct && customAct.state) {
      activityMode = "custom";
      activityTitle = customAct.state;
      activitySub = "Custom status";
    }
  }

  const avatarBlock = avatarDataUri
    ? `
      <defs>
        <clipPath id="avClip"><rect x="20" y="54" width="54" height="54" rx="10"/></clipPath>
      </defs>
      <rect x="19" y="53" width="56" height="56" rx="11" fill="${t.recess}" stroke="${t.border}" stroke-width="1.2"/>
      <image href="${avatarDataUri}" x="20" y="54" width="54" height="54" clip-path="url(#avClip)" preserveAspectRatio="xMidYMid slice"/>
    `
    : `
      <rect x="20" y="54" width="54" height="54" rx="10" fill="${t.recess}" stroke="${t.border}" stroke-width="1.2"/>
      <path d="M31 67 H39.5 L47 84.5 L42.5 93 L31 67 Z" fill="${t.accentMid}"/>
      <path d="M51 67 H59 L47.5 93 H42.5 L51 67 Z" fill="${t.accent}"/>
    `;

  const eqBars =
    activityMode === "spotify"
      ? `
        <g transform="translate(30, 130)" fill="${t.ledOnline}">
          <rect class="eq1" x="0" y="3" width="2.6" height="11" rx="1"/>
          <rect class="eq2" x="4.5" y="0" width="2.6" height="14" rx="1"/>
          <rect class="eq3" x="9" y="5" width="2.6" height="9" rx="1"/>
        </g>
      `
      : activityMode === "app"
        ? ICONS.terminal(28, 129, 15, t.accent)
        : ICONS.desktop(28, 129, 15, t.inkMuted);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Live Discord Presence for ${esc(displayName)}">
  <style>
    .led-ring { transform-origin: center; transform-box: fill-box; animation: pulse 2.6s ease-out infinite; }
    .eq1 { transform-origin: bottom; transform-box: fill-box; animation: eq 1.1s ease-in-out infinite alternate; }
    .eq2 { transform-origin: bottom; transform-box: fill-box; animation: eq 0.85s ease-in-out 0.2s infinite alternate; }
    .eq3 { transform-origin: bottom; transform-box: fill-box; animation: eq 1.25s ease-in-out 0.4s infinite alternate; }
    @keyframes pulse { 0% { opacity: 0.7; transform: scale(1); } 75% { opacity: 0; transform: scale(2.4); } 100% { opacity: 0; transform: scale(2.4); } }
    @keyframes eq { 0% { transform: scaleY(0.35); } 100% { transform: scaleY(1); } }
    @media (prefers-reduced-motion: reduce) { .led-ring, .eq1, .eq2, .eq3 { animation: none; } }
  </style>
  ${chassisFrame(W, H, t)}
  <!-- Top machined header band -->
  <path d="M1.4 10.5 Q1.4 1.4 10.5 1.4 H${W - 10.5} Q${W - 1.4} 1.4 ${W - 1.4} 10.5 V40 H1.4 Z" fill="${t.headerBg}"/>
  <line x1="1.4" y1="40" x2="${W - 1.4}" y2="40" stroke="${t.border}" stroke-width="1"/>
  ${ICONS.discord(18, 13, 15, t.forgeDiscord)}
  <text x="40" y="25" fill="${t.ink}" font-family="${FONT_SANS}" font-size="13.5" font-weight="650" letter-spacing="-0.01em">Discord</text>

  <!-- Live LED status readout -->
  <g transform="translate(${W - 20}, 20.5)">
    <text x="-16" y="3.5" text-anchor="end" fill="${st.color}" font-family="${FONT_MONO}" font-size="10" font-weight="600" letter-spacing="0.06em">${esc(st.label)}</text>
    ${st.pulse ? `<circle class="led-ring" cx="-4" cy="0" r="3.6" fill="${st.color}"/>` : ""}
    <circle cx="-4" cy="0" r="3.6" fill="${st.color}"/>
  </g>

  <!-- Identity row -->
  ${avatarBlock}
  <text x="88" y="75" fill="${t.ink}" font-family="${FONT_SANS}" font-size="16.5" font-weight="700" letter-spacing="-0.02em">${esc(truncate(displayName, 20))}</text>
  <text x="88" y="94" fill="${t.inkMuted}" font-family="${FONT_MONO}" font-size="11.5">@${esc(username)}</text>

  <!-- Client chip -->
  <g transform="translate(${W - 20}, 62)">
    <rect x="${-clientChipW}" y="0" width="${clientChipW}" height="20" rx="4" fill="${t.recess}" stroke="${t.borderSubtle}" stroke-width="1"/>
    <text x="${-clientChipW / 2}" y="13.5" text-anchor="middle" fill="${t.inkMuted}" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" letter-spacing="0.05em">${esc(clientText)}</text>
  </g>
  <text x="${W - 20}" y="99" text-anchor="end" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="9.5" letter-spacing="0.04em">LANYARD · REAL-TIME</text>

  <!-- Bottom recessed activity bay -->
  <rect x="20" y="119" width="${W - 40}" height="35" rx="6" fill="${t.recess}" stroke="${t.borderSubtle}" stroke-width="1"/>
  ${eqBars}
  <text x="51" y="134" fill="${t.ink}" font-family="${FONT_SANS}" font-size="11.8" font-weight="600">${esc(truncate(activityTitle, 38))}</text>
  <text x="51" y="148" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="9.8">${esc(truncate(activitySub, 44))}</text>
  ${ICONS.arrowUpRight(W - 40, 129.5, 13, t.inkDim)}
</svg>`;
}

function parseModelLabel(id) {
  const short = String(id || "").split("/").pop() || id;
  let quant = "QUANT";
  const bpwMatch = short.match(/(\d+(?:\.\d+)?bpw)/i);
  const fmtMatch = short.match(/(MLX|EXL3|GGUF|FP8|AWQ)/i);
  if (fmtMatch && bpwMatch) {
    quant = `${fmtMatch[1].toUpperCase()} ${bpwMatch[1].toLowerCase()}`;
  } else if (fmtMatch) {
    quant = fmtMatch[1].toUpperCase();
  } else if (bpwMatch) {
    quant = bpwMatch[1].toLowerCase();
  }

  const base = short
    .replace(/-?(heretic-\d+|MLX-Serve-iQ-MLX|TensorFold|Uncensored|EXL3|MLX|GGUF|[\d.]+bpw).*$/i, "")
    .replace(/-+$/, "");

  return { base: base || short, quant };
}

export function renderHuggingFaceSvg(models, { theme = "dark" } = {}) {
  const t = getTheme(theme);
  const W = 424;
  const H = 172;

  const list = Array.isArray(models) && models.length > 0
    ? [...models].sort((a, b) => (b.downloads || 0) - (a.downloads || 0))
    : [
        { id: "Veedy/Qwen3.8-Flash-Next-heretic-2-MLX-Serve-iQ-MLX-4.7bpw", downloads: 951, likes: 5 },
        { id: "Veedy/Inkling-2-Small-Uncensored-EXL3-2.59bpw-TensorFold", downloads: 199, likes: 1 },
      ];

  const totalDl = list.reduce((s, m) => s + (Number(m.downloads) || 0), 0);
  const totalLikes = list.reduce((s, m) => s + (Number(m.likes) || 0), 0);
  const top2 = list.slice(0, 2);
  const maxDl = Math.max(1, ...top2.map((m) => Number(m.downloads) || 0));

  const rows = top2
    .map((m, idx) => {
      const y = 52 + idx * 54;
      const { base, quant } = parseModelLabel(m.id);
      const dl = Number(m.downloads) || 0;
      const barMaxW = W - 64;
      const barW = Math.max(24, Math.round((dl / maxDl) * barMaxW));
      const fillCol = idx === 0 ? t.accent : t.forgeHf;
      return `
        <g transform="translate(20, ${y})">
          <rect x="0" y="0" width="${W - 40}" height="46" rx="6" fill="${t.recess}" stroke="${t.borderSubtle}" stroke-width="1"/>
          <text x="12" y="19" fill="${t.ink}" font-family="${FONT_SANS}" font-size="12.5" font-weight="650" letter-spacing="-0.01em">${esc(truncate(base, 24))}</text>
          <rect x="12" y="24" width="${Math.max(58, quant.length * 6.4 + 12)}" height="14" rx="3" fill="${t.headerBg}" stroke="${t.borderSubtle}" stroke-width="0.8"/>
          <text x="18" y="34" fill="${t.inkMuted}" font-family="${FONT_MONO}" font-size="9" font-weight="600" letter-spacing="0.03em">${esc(quant)}</text>
          <text x="${W - 52}" y="20" text-anchor="end" fill="${t.ink}" font-family="${FONT_MONO}" font-size="12" font-weight="700">${esc(formatNum(dl))} <tspan fill="${t.inkDim}" font-size="9.5" font-weight="500">DL</tspan></text>
          <text x="${W - 52}" y="33.5" text-anchor="end" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="9.2">${esc(String(m.likes || 0))} likes</text>
          <!-- Precision VU level bar -->
          <rect x="12" y="40.5" width="${barMaxW}" height="2.6" rx="1.3" fill="${t.meterTrack}"/>
          <rect x="12" y="40.5" width="${barW}" height="2.6" rx="1.3" fill="${fillCol}"/>
        </g>
      `;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Live Hugging Face Model Rack for Veedy">
  ${chassisFrame(W, H, t)}
  <path d="M1.4 10.5 Q1.4 1.4 10.5 1.4 H${W - 10.5} Q${W - 1.4} 1.4 ${W - 1.4} 10.5 V40 H1.4 Z" fill="${t.headerBg}"/>
  <line x1="1.4" y1="40" x2="${W - 1.4}" y2="40" stroke="${t.border}" stroke-width="1"/>
  ${ICONS.huggingface(18, 12.5, 16, t.forgeHf)}
  <text x="40" y="25" fill="${t.ink}" font-family="${FONT_SANS}" font-size="13.5" font-weight="650" letter-spacing="-0.01em">Hugging Face</text>

  <!-- Live aggregate counter -->
  <g transform="translate(${W - 18}, 24.5)">
    <text x="-46" y="0" text-anchor="end" fill="${t.accent}" font-family="${FONT_MONO}" font-size="11.5" font-weight="700">${esc(formatNum(totalDl))} DL</text>
    ${ICONS.heart(-34, -9.5, 11, t.forgeHf)}
    <text x="-18" y="0" fill="${t.inkMuted}" font-family="${FONT_MONO}" font-size="11" font-weight="600">${esc(String(totalLikes))}</text>
  </g>

  ${rows}
</svg>`;
}

export function renderTelemetrySvg(
  { ghStats, gitlabRepoCount = 13, hfCount = 2, hfDownloads = 1150 },
  { theme = "dark" } = {}
) {
  const t = getTheme(theme);
  const W = 860;
  const H = 132;

  const totalContribs = ghStats?.totalContributions ?? 1586;
  const last30 = ghStats?.last30Days ?? 925;
  const weeks = Array.isArray(ghStats?.weekly16) && ghStats.weekly16.length >= 12
    ? ghStats.weekly16.slice(-12)
    : [0, 0, 0, 13, 17, 178, 236, 404, 8, 260, 236, 234];
  const maxWeek = Math.max(1, ...weeks);

  // 12-week hardware spectrum bars
  const barAreaX = 22;
  const barAreaY = 48;
  const barAreaH = 54;
  const barW = 18;
  const barGap = 7;

  const barsSvg = weeks
    .map((val, i) => {
      const x = barAreaX + i * (barW + barGap);
      const h = val === 0 ? 3 : Math.max(6, Math.round((val / maxWeek) * barAreaH));
      const y = barAreaY + barAreaH - h;
      const isLatest = i === weeks.length - 1;
      const isPeak = val === maxWeek && val > 0;
      const fill = val === 0 ? t.meterTrack : isLatest ? t.accent : isPeak ? t.accentMid : t.inkDim;
      const opacity = val === 0 ? 0.65 : isLatest || isPeak ? 1 : 0.72;
      return `
        <rect x="${x}" y="${barAreaY}" width="${barW}" height="${barAreaH}" rx="2" fill="${t.recess}" opacity="0.65"/>
        <rect class="${isLatest ? "live-bar" : ""}" x="${x}" y="${y}" width="${barW}" height="${h}" rx="2" fill="${fill}" opacity="${opacity}"/>
      `;
    })
    .join("");

  // Language composition bar (top 6 from real GH stats)
  const rawLangs =
    Array.isArray(ghStats?.topLanguages) && ghStats.topLanguages.length > 0
      ? ghStats.topLanguages.slice(0, 6)
      : [
          { name: "Python", pct: 53.5 },
          { name: "Rust", pct: 15.1 },
          { name: "TypeScript", pct: 8.1 },
          { name: "JavaScript", pct: 7.5 },
          { name: "Shell", pct: 5.8 },
          { name: "Swift", pct: 3.7 },
        ];
  const sumPct = rawLangs.reduce((s, l) => s + l.pct, 0) || 100;
  const segTotalW = 250;
  let curX = 362;
  const segSvg = rawLangs
    .map((l, idx) => {
      const segW = idx === rawLangs.length - 1 ? 362 + segTotalW - curX : Math.max(6, Math.round((l.pct / sumPct) * segTotalW));
      const col = t.langColors[l.name] || t.accentMid;
      const rx = idx === 0 || idx === rawLangs.length - 1 ? 2 : 0;
      const out = `<rect x="${curX}" y="48" width="${Math.max(2, segW - 1.5)}" height="8" rx="${rx}" fill="${col}"/>`;
      curX += segW;
      return out;
    })
    .join("");

  const legendSvg = rawLangs
    .map((l, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const lx = 362 + col * 85;
      const ly = 75 + row * 20;
      const dotCol = t.langColors[l.name] || t.accentMid;
      const shortName = l.name === "TypeScript" ? "TS" : l.name === "JavaScript" ? "JS" : l.name;
      return `
        <circle cx="${lx + 4}" cy="${ly - 3.5}" r="3.2" fill="${dotCol}"/>
        <text x="${lx + 11}" y="${ly}" fill="${t.ink}" font-family="${FONT_SANS}" font-size="10.8" font-weight="600">${esc(shortName)}</text>
        <text x="${lx + 79}" y="${ly}" text-anchor="end" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="9.8">${l.pct.toFixed(0)}%</text>
      `;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cross-Forge GitHub and GitLab Activity Telemetry">
  <style>
    .live-bar { animation: barBreath 2.8s ease-in-out infinite alternate; }
    @keyframes barBreath { 0% { opacity: 0.72; } 100% { opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .live-bar { animation: none; } }
  </style>
  ${chassisFrame(W, H, t)}

  <!-- Left Bay: 12-week Commit Spectrum -->
  <text x="22" y="29" fill="${t.ink}" font-family="${FONT_SANS}" font-size="13.5" font-weight="650" letter-spacing="-0.01em">Commit Cadence</text>
  <text x="315" y="29" text-anchor="end" fill="${t.accent}" font-family="${FONT_MONO}" font-size="11" font-weight="700">${esc(formatNum(totalContribs))} <tspan fill="${t.inkDim}" font-weight="500">/ 12M</tspan></text>
  <line x1="22" y1="38" x2="315" y2="38" stroke="${t.borderSubtle}" stroke-width="1"/>
  ${barsSvg}
  <line x1="22" y1="103" x2="315" y2="103" stroke="${t.border}" stroke-width="1"/>
  <text x="22" y="117" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="9.5">12W SPECTRUM · PEAK ${esc(String(maxWeek))}/WK</text>
  <text x="315" y="117" text-anchor="end" fill="${t.inkMuted}" font-family="${FONT_MONO}" font-size="9.5">${esc(formatNum(last30))} IN 30D</text>

  <line x1="339" y1="18" x2="339" y2="${H - 18}" stroke="${t.border}" stroke-width="1"/>

  <!-- Center Bay: Language Composition -->
  <text x="362" y="29" fill="${t.ink}" font-family="${FONT_SANS}" font-size="13.5" font-weight="650" letter-spacing="-0.01em">Stack Mix</text>
  <text x="612" y="29" text-anchor="end" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="10">METAL · C · QML</text>
  <line x1="362" y1="38" x2="612" y2="38" stroke="${t.borderSubtle}" stroke-width="1"/>
  ${segSvg}
  ${legendSvg}
  <text x="362" y="117" fill="${t.inkDim}" font-family="${FONT_MONO}" font-size="9.5">CROSS-FORGE CODEBASE FOOTPRINT</text>

  <line x1="631" y1="18" x2="631" y2="${H - 18}" stroke="${t.border}" stroke-width="1"/>

  <!-- Right Bay: Unified Forge Inventory -->
  <text x="650" y="29" fill="${t.ink}" font-family="${FONT_SANS}" font-size="13.5" font-weight="650" letter-spacing="-0.01em">Active Forges</text>
  <line x1="650" y1="38" x2="838" y2="38" stroke="${t.borderSubtle}" stroke-width="1"/>

  <g transform="translate(650, 48)">
    <rect x="0" y="0" width="188" height="21" rx="4" fill="${t.recess}" stroke="${t.borderSubtle}" stroke-width="0.9"/>
    ${ICONS.github(7, 4.5, 11.5, t.forgeGithub)}
    <text x="24" y="14" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="11" font-weight="600">GitHub</text>
    <text x="180" y="14" text-anchor="end" fill="${t.ink}" font-family="${FONT_MONO}" font-size="10.2" font-weight="600">${esc(formatNum(totalContribs))} / yr</text>
  </g>
  <g transform="translate(650, 74)">
    <rect x="0" y="0" width="188" height="21" rx="4" fill="${t.recess}" stroke="${t.borderSubtle}" stroke-width="0.9"/>
    ${ICONS.gitlab(7, 4.5, 11.5, t.forgeGitlab)}
    <text x="24" y="14" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="11" font-weight="600">GitLab</text>
    <text x="180" y="14" text-anchor="end" fill="${t.ink}" font-family="${FONT_MONO}" font-size="10.2" font-weight="600">${esc(String(gitlabRepoCount))} public</text>
  </g>
  <g transform="translate(650, 100)">
    <rect x="0" y="0" width="188" height="21" rx="4" fill="${t.recess}" stroke="${t.borderSubtle}" stroke-width="0.9"/>
    ${ICONS.huggingface(6.5, 4, 12.5, t.forgeHf)}
    <text x="24" y="14" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="11" font-weight="600">Hugging Face</text>
    <text x="180" y="14" text-anchor="end" fill="${t.accent}" font-family="${FONT_MONO}" font-size="10.2" font-weight="700">${esc(formatCompact(hfDownloads))} DL</text>
  </g>
</svg>`;
}

// Borderless, transparent-background inline SVG renderers
// matched directly to GitHub Dark (#0d1117) and GitHub Light (#ffffff) typography.

import {
  FONT_MONO,
  FONT_SANS,
  LANG_COLORS,
  cleanModelTitle,
  esc,
  extractModelTags,
  formatCompact,
  formatNum,
  formatRelativeAge,
  formatShortDate,
  getTheme,
  isFreshRelease,
  measureMono,
  measureText,
  truncate,
} from "./design-system.mjs";

// ---------------------------------------------------------------------------
// 1. Live Discord Presence Strip (/discord.svg)
// ---------------------------------------------------------------------------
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
    detail = artist ? `Listening to ${song} by ${artist}` : `Listening to ${song}`;
  } else if (Array.isArray(d?.activities)) {
    const app = d.activities.find((a) => a && a.type !== 4 && a.name);
    const custom = d.activities.find((a) => a && a.type === 4 && a.state);
    if (app) {
      mode = "app";
      const verb = app.type === 0 ? "Playing" : app.type === 2 ? "Listening to" : app.type === 3 ? "Watching" : "In";
      const sub = app.details ? `: ${truncate(app.details, 28)}` : app.state ? `: ${truncate(app.state, 28)}` : "";
      detail = `${verb} ${truncate(app.name, 26)}${sub}`;
    } else if (custom) {
      detail = `${st.label} · ${truncate(custom.state, 42)}`;
    }
  }

  const handleText = `@${username}`;
  const fullPlain = `Discord ${handleText} · ${detail}`;
  const xText = mode === "spotify" ? 32 : 26;
  const W = Math.min(820, Math.max(220, xText + Math.ceil(measureText(fullPlain, 12.2) * 0.98) + 18));
  const H = 28;
  const dotColor = mode === "spotify" ? t.spotify : st.color;

  const indicatorMarkup =
    mode === "spotify"
      ? `
  <g transform="translate(11, 8)">
    <rect x="0" y="4" width="2.4" height="8" rx="1" fill="${t.spotify}" class="eq1"/>
    <rect x="4" y="1" width="2.4" height="11" rx="1" fill="${t.spotify}" class="eq2"/>
    <rect x="8" y="5" width="2.4" height="7" rx="1" fill="${t.spotify}" class="eq3"/>
  </g>`
      : `${st.pulse ? `\n  <circle cx="14" cy="14" r="4" fill="${dotColor}" opacity="0.35" class="pulse"/>` : ""}
  <circle cx="14" cy="14" r="3.6" fill="${dotColor}"/>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Discord ${esc(handleText)}: ${esc(detail)}">
  <style>
    .pulse { animation: pulse 2.8s ease-out infinite; transform-origin: 14px 14px; }
    .eq1 { animation: eq 1.1s ease-in-out infinite; transform-origin: 1.2px 12px; }
    .eq2 { animation: eq 0.85s ease-in-out 0.2s infinite; transform-origin: 5.2px 12px; }
    .eq3 { animation: eq 1.25s ease-in-out 0.1s infinite; transform-origin: 9.2px 12px; }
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
  </style>
  <rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="${t.surface}" stroke="${t.divider}" stroke-width="1"/>${indicatorMarkup}
  <text x="${xText}" y="18" font-family="${FONT_SANS}" font-size="12.2"><tspan fill="${t.ink}" font-weight="600">Discord</tspan><tspan fill="${t.accent}" font-family="${FONT_MONO}" font-size="11.5"> ${esc(handleText)}</tspan><tspan fill="${t.inkSubtle}"> · </tspan><tspan fill="${t.inkMuted}">${esc(detail)}</tspan></text>
</svg>`;
}

// ---------------------------------------------------------------------------
// 2. Live Cross-Platform Signal Strip (/pulse.svg)
//    Full-width hairline telemetry bar: HF release · GitLab push · GitHub push
// ---------------------------------------------------------------------------
export function renderPulseSvg(
  { hfModels = [], glProjects = [], ghStats = null, ghEvents = null },
  { theme = "dark", nowMs = Date.now() } = {}
) {
  const t = getTheme(theme);
  const W = 840;
  const H = 36;

  // Latest Hugging Face release
  const hfSorted = Array.isArray(hfModels)
    ? [...hfModels].sort((a, b) =>
        String(b.createdAt || b.lastModified || "").localeCompare(String(a.createdAt || a.lastModified || ""))
      )
    : [];
  const latestHf = hfSorted[0] || null;
  const hfName = latestHf
    ? truncate(cleanModelTitle(latestHf.id, "Veedy").replace(/-Uncensored$/i, ""), 24)
    : "DeepSeek-V4.1-Flash-1214";
  const hfAge = formatRelativeAge(latestHf?.createdAt || latestHf?.lastModified, nowMs) || "recent";

  // Latest GitLab push
  const glSorted = Array.isArray(glProjects)
    ? [...glProjects].sort((a, b) =>
        String(b.last_activity_at || "").localeCompare(String(a.last_activity_at || ""))
      )
    : [];
  const latestGl = glSorted[0] || null;
  const glName = latestGl ? truncate(latestGl.name, 15) : "serve-mode";
  const glAge = formatRelativeAge(latestGl?.last_activity_at, nowMs) || "recent";

  // Latest GitHub push (prefer live events, fall back to github-stats.json latestPublicPush)
  let ghRepo = ghStats?.latestPublicPush?.repo || "ve3dy/serve-mode";
  let ghAt = ghStats?.latestPublicPush?.pushedAt || ghStats?.updatedAt || "";
  if (Array.isArray(ghEvents)) {
    const pushEv = ghEvents.find((e) => e && (e.type === "PushEvent" || e.type === "CreateEvent") && e.repo?.name);
    if (pushEv) {
      const evTime = new Date(pushEv.created_at).getTime();
      const statTime = ghAt ? new Date(ghAt).getTime() : 0;
      if (!Number.isNaN(evTime) && evTime >= statTime) {
        ghRepo = pushEv.repo.name;
        ghAt = pushEv.created_at;
      }
    }
  }
  const ghShort = truncate(String(ghRepo).replace(/^ve3dy\//i, ""), 15);
  const ghAge = formatRelativeAge(ghAt, nowMs) || "recent";

  const items = [
    { tag: "HF", value: hfName, age: hfAge, accent: true, x0: 76, x1: 416 },
    { tag: "GITLAB", value: glName, age: glAge, accent: false, x0: 416, x1: 628 },
    { tag: "GITHUB", value: ghShort, age: ghAge, accent: false, x0: 628, x1: W },
  ];

  const colsMarkup = items
    .map((item, idx) => {
      const xRight = item.x1 - (idx < 2 ? 12 : 2);
      const sep = `<line x1="${item.x0}" y1="9" x2="${item.x0}" y2="27" stroke="${t.divider}" stroke-width="1"/>`;
      const tx = item.x0 + 12;
      const tagW = measureMono(item.tag, 9.5) + 9;
      return `${sep}
    <text x="${tx}" y="21.5" fill="${item.accent ? t.accent : t.inkSubtle}" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" letter-spacing="0.4">${esc(item.tag)}</text>
    <text x="${tx + tagW}" y="21.5" fill="${t.ink}" font-family="${FONT_MONO}" font-size="11" font-weight="500">${esc(item.value)}</text>
    <text x="${xRight}" y="21.5" text-anchor="end" fill="${t.inkSubtle}" font-family="${FONT_MONO}" font-size="10">${esc(item.age)}</text>`;
    })
    .join("\n    ");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Live cross-platform activity: HF ${esc(hfName)} (${esc(hfAge)}), GitLab ${esc(glName)} (${esc(glAge)}), GitHub ${esc(ghShort)} (${esc(ghAge)})">
  <style>
    .sig-ring { animation: sig 3s ease-out infinite; transform-origin: 9px 18px; }
    @keyframes sig {
      0% { opacity: 0.55; transform: scale(1); }
      70% { opacity: 0; transform: scale(2.3); }
      100% { opacity: 0; transform: scale(2.3); }
    }
    @media (prefers-reduced-motion: reduce) {
      .sig-ring { animation: none; }
    }
  </style>
  <line x1="0" y1="0.5" x2="${W}" y2="0.5" stroke="${t.divider}" stroke-width="1"/>
  <line x1="0" y1="${H - 0.5}" x2="${W}" y2="${H - 0.5}" stroke="${t.divider}" stroke-width="1"/>
  <circle cx="9" cy="18" r="3.5" fill="${t.accent}" opacity="0.4" class="sig-ring"/>
  <circle cx="9" cy="18" r="3" fill="${t.accent}"/>
  <text x="19" y="21.5" fill="${t.inkMuted}" font-family="${FONT_MONO}" font-size="10" font-weight="600" letter-spacing="0.8">SIGNAL</text>
  <g>
    ${colsMarkup}
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 3. Live Hugging Face Models Panel (/huggingface.svg)
//    Borderless transparent canvas matched to GitHub Dark/Light <td> cell.
//    Height-matched (268px for 3 models) to /activity.svg for crisp alignment.
// ---------------------------------------------------------------------------
export function renderHuggingFaceSvg(models, { theme = "dark", nowMs = Date.now() } = {}) {
  const t = getTheme(theme);
  const rawList = Array.isArray(models) && models.length > 0 ? models : [];

  // Pin fresh releases (<14d) first by newest, then remaining by downloads desc
  const sorted = [...rawList].sort((a, b) => {
    const aFresh = isFreshRelease(a.createdAt || a.lastModified, nowMs, 14);
    const bFresh = isFreshRelease(b.createdAt || b.lastModified, nowMs, 14);
    if (aFresh !== bFresh) return aFresh ? -1 : 1;
    if (aFresh && bFresh) {
      return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
    }
    const dlDiff = (Number(b.downloads) || 0) - (Number(a.downloads) || 0);
    if (dlDiff !== 0) return dlDiff;
    return (Number(b.likes) || 0) - (Number(a.likes) || 0);
  });

  const shown = sorted.slice(0, 4);
  const totalModels = rawList.length;
  const totalDownloads = rawList.reduce((s, m) => s + (Number(m.downloads) || 0), 0);
  const totalLikes = rawList.reduce((s, m) => s + (Number(m.likes) || 0), 0);
  const maxDownloads = Math.max(1, ...shown.map((m) => Number(m.downloads) || 0));

  const W = 420;
  const headerH = 34;
  const rowH = 68;
  const footerH = 26;
  const rowCount = Math.max(1, shown.length);
  const H = headerH + rowCount * rowH + footerH; // 34 + 3*68 + 26 = 264px

  const rowsMarkup = shown
    .map((m, idx) => {
      const yTop = headerH + idx * rowH;
      const dl = Number(m.downloads) || 0;
      const likes = Number(m.likes) || 0;
      const title = cleanModelTitle(m.id, "Veedy");
      const fresh = isFreshRelease(m.createdAt || m.lastModified, nowMs, 14);
      const chips = extractModelTags(m.id, m.tags);
      const dateStr = formatShortDate(m.createdAt || m.lastModified);

      // Right-aligned metrics: "757 dl · 5 ♥"
      const statDl = `${formatCompact(dl)} dl`;
      const statLikes = `${formatNum(likes)}`;
      const statTextY = yTop + 21;

      // Chips row
      let chipX = 0;
      const chipY = yTop + 31;
      const chipsSvg = [];
      for (const chip of chips) {
        const cw = Math.max(28, measureMono(chip, 9.8) + 12);
        if (chipX + cw > W - 58) break;
        const isQuant = chip.endsWith("bpw") || chip === "STQ" || chip === "MLX" || chip === "EXL3";
        chipsSvg.push(
          `<rect x="${chipX}" y="${chipY}" width="${cw}" height="17" rx="4" fill="${t.chipBg}" stroke="${t.chipStroke}" stroke-width="0.9"/>` +
            `<text x="${chipX + cw / 2}" y="${chipY + 11.8}" text-anchor="middle" fill="${isQuant ? t.ink : t.inkMuted}" font-family="${FONT_MONO}" font-size="9.8" font-weight="${isQuant ? "600" : "500"}">${esc(chip)}</text>`
        );
        chipX += cw + 5;
      }

      // Download share micro-bar at bottom of row
      const barY = yTop + 56;
      const shareW = dl > 0 ? Math.max(8, Math.round((dl / maxDownloads) * W)) : 0;
      const barFill =
        dl > 0
          ? `<rect x="0" y="${barY}" width="${shareW}" height="2.5" rx="1.25" fill="${t.accent}" opacity="${idx === 0 ? "0.95" : "0.78"}"/>`
          : fresh
            ? `<rect x="0" y="${barY}" width="24" height="2.5" rx="1.25" fill="${t.accent}" opacity="0.65" class="new-bar"/>`
            : "";

      const divider =
        idx > 0
          ? `<line x1="0" y1="${yTop}" x2="${W}" y2="${yTop}" stroke="${t.dividerSoft}" stroke-width="1"/>`
          : "";

      return `${divider}
    <text x="0" y="${statTextY}" fill="${t.ink}" font-family="${FONT_SANS}" font-size="12.2" font-weight="600">${esc(title)}</text>
    <text x="${W}" y="${statTextY}" text-anchor="end" font-family="${FONT_MONO}" font-size="10.8"><tspan fill="${dl > 0 ? t.ink : t.inkSubtle}" font-weight="600">${esc(statDl)}</tspan><tspan fill="${t.inkSubtle}"> · </tspan><tspan fill="${t.inkMuted}">${esc(statLikes)}</tspan><tspan fill="${t.heart}"> ♥</tspan></text>
    ${chipsSvg.join("\n    ")}
    ${dateStr ? `<text x="${W}" y="${chipY + 11.8}" text-anchor="end" fill="${t.inkSubtle}" font-family="${FONT_MONO}" font-size="10">${esc(dateStr)}</text>` : ""}
    <rect x="0" y="${barY}" width="${W}" height="2.5" rx="1.25" fill="${t.track}"/>
    ${barFill}`;
    })
    .join("\n    ");

  const summary = `${totalModels} ${totalModels === 1 ? "model" : "models"} · ${formatNum(totalDownloads)} downloads · ${formatNum(totalLikes)} likes`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Hugging Face @Veedy: ${esc(summary)}">
  <style>
    .live-dot { animation: livepulse 2.6s ease-in-out infinite; }
    .new-bar { animation: livepulse 2.4s ease-in-out infinite; }
    @keyframes livepulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }
    @media (prefers-reduced-motion: reduce) {
      .live-dot, .new-bar { animation: none; }
    }
  </style>
  <g>
    <circle cx="4.5" cy="11.5" r="3.5" fill="${t.accent}" class="live-dot"/>
    <text x="14" y="15" font-family="${FONT_MONO}" font-size="11"><tspan fill="${t.ink}" font-weight="600">${totalModels} models</tspan><tspan fill="${t.inkSubtle}"> · </tspan><tspan fill="${t.inkMuted}">${formatNum(totalDownloads)} dl</tspan><tspan fill="${t.inkSubtle}"> · </tspan><tspan fill="${t.inkMuted}">${formatNum(totalLikes)}</tspan><tspan fill="${t.heart}"> ♥</tspan></text>
    <text x="${W}" y="15" text-anchor="end" fill="${t.accent}" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" letter-spacing="0.6">LIVE · HF API</text>
    <line x1="0" y1="26" x2="${W}" y2="26" stroke="${t.divider}" stroke-width="1"/>
  </g>
  <g>
    ${rowsMarkup}
  </g>
  <g>
    <line x1="0" y1="${H - 20}" x2="${W}" y2="${H - 20}" stroke="${t.divider}" stroke-width="0.75" opacity="0.7"/>
    <text x="0" y="${H - 5}" fill="${t.inkSubtle}" font-family="${FONT_MONO}" font-size="10">huggingface.co/Veedy</text>
    <text x="${W}" y="${H - 5}" text-anchor="end" fill="${t.inkSubtle}" font-family="${FONT_MONO}" font-size="10">Apple Silicon · MLX / STQ / EXL3</text>
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 4. Live Activity & Stack Panel (/activity.svg)
//    Borderless transparent canvas matched to GitHub Dark/Light <td> cell.
//    Height-matched (264px) to /huggingface.svg.
// ---------------------------------------------------------------------------
export function renderActivitySvg(
  {
    ghStats,
    ghPublicRepos = null,
    gitlabRepoCount = 14,
    hfCount = 3,
    hfDownloads = 986,
    hfLikes = 7,
  },
  { theme = "dark" } = {}
) {
  const t = getTheme(theme);
  const W = 386;
  const H = 264;

  const totalContribs = Number(ghStats?.totalContributions || 1686);
  const last30 = Number(ghStats?.last30Days || 830);
  const ghRepos = typeof ghPublicRepos === "number" ? ghPublicRepos : Number(ghStats?.publicRepos || 9);
  const totalRepos = ghRepos + Number(gitlabRepoCount || 0);
  const syncedLabel = ghStats?.updatedAt ? `synced ${formatShortDate(ghStats.updatedAt)}` : "live";

  // Top 3 KPI columns (y: 0..56)
  const kpis = [
    {
      value: formatNum(totalContribs),
      label: "GH contribs (1y)",
      sub: `${formatNum(last30)} in 30d`,
      accent: true,
    },
    {
      value: formatNum(totalRepos),
      label: "Public repos",
      sub: `${ghRepos} GH · ${gitlabRepoCount} GL`,
      accent: false,
    },
    {
      value: formatCompact(hfDownloads),
      label: "HF downloads",
      sub: `${hfCount} models · ${hfLikes} ♥`,
      accent: false,
    },
  ];

  const kpiColW = W / 3;
  const kpiMarkup = kpis
    .map((k, idx) => {
      const x = Math.round(idx * kpiColW) + (idx === 0 ? 0 : 10);
      const sep =
        idx > 0
          ? `<line x1="${Math.round(idx * kpiColW)}" y1="4" x2="${Math.round(idx * kpiColW)}" y2="50" stroke="${t.divider}" stroke-width="1"/>`
          : "";
      return `${sep}
    <text x="${x}" y="20" fill="${k.accent ? t.accent : t.ink}" font-family="${FONT_MONO}" font-size="18" font-weight="700">${esc(k.value)}</text>
    <text x="${x}" y="35" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="10.5" font-weight="600">${esc(k.label)}</text>
    <text x="${x}" y="49" fill="${t.inkSubtle}" font-family="${FONT_MONO}" font-size="9.8">${esc(k.sub)}</text>`;
    })
    .join("\n    ");

  // Middle: 16-week commit cadence bars (y: 66..148)
  const weekly =
    Array.isArray(ghStats?.weekly16) && ghStats.weekly16.length > 0
      ? ghStats.weekly16.slice(-16).map((v) => Math.max(0, Number(v) || 0))
      : [0, 0, 0, 0, 0, 0, 13, 17, 178, 236, 404, 8, 260, 236, 247, 87];
  const maxVal = Math.max(1, ...weekly);
  const latestWk = weekly[weekly.length - 1] || 0;

  const chartY = 92;
  const chartH = 44;
  const count = weekly.length;
  const gap = 5;
  const barW = Math.floor((W - gap * (count - 1)) / count);
  const actualChartW = count * barW + (count - 1) * gap;
  const chartOffsetX = Math.floor((W - actualChartW) / 2);

  const barsMarkup = weekly
    .map((val, idx) => {
      const x = chartOffsetX + idx * (barW + gap);
      const isLatest = idx === count - 1;
      const isPeak = val === maxVal && val > 0;
      const ratio = val / maxVal;
      const h = val > 0 ? Math.max(4, Math.round(ratio * chartH)) : 2.5;
      const y = chartY + chartH - h;
      const fill = val === 0 ? t.track : isLatest || isPeak ? t.accent : ratio > 0.45 ? t.accent : t.accentSoft;
      const opacity = val === 0 ? "0.9" : isLatest ? "1" : isPeak ? "0.95" : ratio > 0.45 ? "0.72" : "0.95";
      const cls = isLatest ? ' class="bar-live"' : "";
      return `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="2.5" fill="${fill}" opacity="${opacity}"${cls}/>`;
    })
    .join("\n    ");

  // Bottom: Language stack bar + 2x3 aligned legend (y: 158..236)
  const langs =
    Array.isArray(ghStats?.topLanguages) && ghStats.topLanguages.length > 0
      ? ghStats.topLanguages.slice(0, 6)
      : [
          { name: "Python", pct: 46.3 },
          { name: "Rust", pct: 22.2 },
          { name: "JavaScript", pct: 9.6 },
          { name: "TypeScript", pct: 7.3 },
          { name: "Shell", pct: 5.3 },
          { name: "HTML", pct: 3.5 },
        ];
  const totalPct = langs.reduce((s, l) => s + (Number(l.pct) || 0), 0) || 100;
  const langBarY = 178;
  const langBarH = 7;
  const segGap = 2.5;
  const usableW = W - segGap * Math.max(0, langs.length - 1);

  let curX = 0;
  const segsMarkup = [];
  const legendMarkup = [];
  const legColW = Math.floor(W / 3);

  langs.forEach((l, idx) => {
    const share = (Number(l.pct) || 0) / totalPct;
    const sw =
      idx === langs.length - 1
        ? Math.max(5, W - curX)
        : Math.max(6, Math.round(usableW * share));
    const color = LANG_COLORS[l.name] || t.accent;
    segsMarkup.push(`<rect x="${curX}" y="${langBarY}" width="${sw}" height="${langBarH}" rx="3" fill="${color}"/>`);
    curX += sw + segGap;

    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const lx = col * legColW;
    const ly = 203 + row * 19;
    const shortName = l.name === "TypeScript" ? "TS" : l.name === "JavaScript" ? "JS" : l.name;
    const pctStr = `${Number(l.pct || 0).toFixed(1).replace(/\.0$/, "")}%`;
    legendMarkup.push(
      `<circle cx="${lx + 3.5}" cy="${ly - 3.5}" r="3.2" fill="${color}"/>` +
        `<text x="${lx + 11}" y="${ly}" font-family="${FONT_MONO}" font-size="10.5"><tspan fill="${t.ink}" font-weight="500">${esc(shortName)}</tspan><tspan fill="${t.inkMuted}"> ${esc(pctStr)}</tspan></text>`
    );
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Activity and stack: ${formatNum(totalContribs)} GitHub contributions, ${totalRepos} public repos, ${formatNum(hfDownloads)} Hugging Face downloads across ${hfCount} models">
  <style>
    .bar-live { animation: breath 2.6s ease-in-out infinite; }
    @keyframes breath {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }
    @media (prefers-reduced-motion: reduce) {
      .bar-live { animation: none; }
    }
  </style>
  <g>
    ${kpiMarkup}
  </g>
  <line x1="0" y1="62" x2="${W}" y2="62" stroke="${t.divider}" stroke-width="1"/>
  <g>
    <text x="0" y="80" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="11" font-weight="600">16-week commit cadence</text>
    <text x="${W}" y="80" text-anchor="end" fill="${t.inkSubtle}" font-family="${FONT_MONO}" font-size="10">peak ${formatNum(maxVal)}/wk · ${formatNum(latestWk)} this wk</text>
    <line x1="${chartOffsetX}" y1="${chartY + Math.round(chartH / 2)}" x2="${chartOffsetX + actualChartW}" y2="${chartY + Math.round(chartH / 2)}" stroke="${t.divider}" stroke-width="0.75" stroke-dasharray="2 3" opacity="0.55"/>
    ${barsMarkup}
  </g>
  <line x1="0" y1="150" x2="${W}" y2="150" stroke="${t.divider}" stroke-width="1"/>
  <g>
    <text x="0" y="168" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="11" font-weight="600">Language stack</text>
    <text x="${W}" y="168" text-anchor="end" fill="${t.inkSubtle}" font-family="${FONT_MONO}" font-size="10">top ${langs.length} · non-fork</text>
    ${segsMarkup.join("\n    ")}
    ${legendMarkup.join("\n    ")}
  </g>
  <g>
    <line x1="0" y1="${H - 20}" x2="${W}" y2="${H - 20}" stroke="${t.divider}" stroke-width="0.75" opacity="0.7"/>
    <text x="0" y="${H - 5}" fill="${t.inkSubtle}" font-family="${FONT_MONO}" font-size="10">GitHub · GitLab · @Sculkwire</text>
    <text x="${W}" y="${H - 5}" text-anchor="end" fill="${t.inkSubtle}" font-family="${FONT_MONO}" font-size="10">${esc(syncedLabel)}</text>
  </g>
</svg>`;
}

// ---------------------------------------------------------------------------
// 5. Compact Telemetry Strip (/telemetry.svg — backward-compatible endpoint)
// ---------------------------------------------------------------------------
export function renderTelemetrySvg(
  { ghStats, gitlabRepoCount = 14, hfCount = 3, hfDownloads = 986 },
  { theme = "dark" } = {}
) {
  const t = getTheme(theme);
  const W = 380;
  const H = 104;

  const weekly =
    Array.isArray(ghStats?.weekly16) && ghStats.weekly16.length > 0
      ? ghStats.weekly16.slice(-16).map((v) => Math.max(0, Number(v) || 0))
      : [0, 0, 0, 0, 0, 0, 13, 17, 178, 236, 404, 8, 260, 236, 247, 87];
  const maxVal = Math.max(1, ...weekly);
  const last30 = Number(ghStats?.last30Days || 830);

  const chartX = 0;
  const chartY = 20;
  const chartH = 30;
  const count = weekly.length;
  const gap = 5;
  const barW = Math.floor((W - gap * (count - 1)) / count);
  const actualChartW = count * barW + (count - 1) * gap;

  const barsMarkup = weekly
    .map((val, idx) => {
      const x = chartX + idx * (barW + gap);
      const isLatest = idx === count - 1;
      const ratio = val / maxVal;
      const h = val > 0 ? Math.max(4, Math.round(ratio * chartH)) : 2;
      const y = chartY + chartH - h;
      const fill = val === 0 ? t.track : isLatest ? t.accent : ratio > 0.5 ? t.accent : t.accentSoft;
      const opacity = val === 0 ? "0.9" : isLatest ? "1" : ratio > 0.5 ? "0.78" : "0.95";
      const cls = isLatest ? ' class="bar-live"' : "";
      return `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="2" fill="${fill}" opacity="${opacity}"${cls}/>`;
    })
    .join("\n    ");

  const langs =
    Array.isArray(ghStats?.topLanguages) && ghStats.topLanguages.length > 0
      ? ghStats.topLanguages.slice(0, 5)
      : [
          { name: "Python", pct: 46.3 },
          { name: "Rust", pct: 22.2 },
          { name: "JavaScript", pct: 9.6 },
          { name: "TypeScript", pct: 7.3 },
          { name: "Shell", pct: 5.3 },
        ];
  const totalPct = langs.reduce((s, l) => s + (Number(l.pct) || 0), 0) || 100;
  const langBarY = 72;
  const langBarH = 6;
  const segGap = 2;
  const usableW = actualChartW - segGap * Math.max(0, langs.length - 1);

  let curX = 0;
  const segsMarkup = [];
  const legendMarkup = [];
  let legX = 0;

  langs.forEach((l, idx) => {
    const share = (Number(l.pct) || 0) / totalPct;
    const sw =
      idx === langs.length - 1
        ? Math.max(4, actualChartW - curX)
        : Math.max(6, Math.round(usableW * share));
    const color = LANG_COLORS[l.name] || t.accent;
    segsMarkup.push(`<rect x="${curX}" y="${langBarY}" width="${sw}" height="${langBarH}" rx="2.5" fill="${color}"/>`);
    curX += sw + segGap;

    const shortName = l.name === "TypeScript" ? "TS" : l.name === "JavaScript" ? "JS" : l.name;
    const label = `${shortName} ${Math.round(Number(l.pct) || 0)}%`;
    const itemW = Math.ceil(measureText(label, 10.5) * 1.12);
    if (legX + 10 + itemW <= actualChartW) {
      legendMarkup.push(
        `<circle cx="${legX + 3.5}" cy="92.5" r="3" fill="${color}"/>` +
          `<text x="${legX + 10}" y="96" fill="${t.inkMuted}" font-family="${FONT_MONO}" font-size="10.5">${esc(label)}</text>`
      );
      legX += 10 + itemW + 12;
    }
  });

  const peak = Math.max(...weekly);
  const labelLeft = "16-week commit cadence";
  const labelRight = `${formatNum(last30)} / 30d · peak ${formatNum(peak)}/wk`;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${actualChartW}" height="${H}" viewBox="0 0 ${actualChartW} ${H}" role="img" aria-label="16-week commit cadence (${formatNum(last30)} in last 30 days) and top languages (${hfCount} HF models, ${formatNum(hfDownloads)} downloads, ${gitlabRepoCount} GitLab repos)">
  <style>
    .bar-live { animation: breath 2.6s ease-in-out infinite; }
    @keyframes breath {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.55; }
    }
    @media (prefers-reduced-motion: reduce) {
      .bar-live { animation: none; }
    }
  </style>
  <text x="0" y="12" fill="${t.inkMuted}" font-family="${FONT_SANS}" font-size="11" font-weight="600">${esc(labelLeft)}</text>
  <text x="${actualChartW}" y="12" text-anchor="end" fill="${t.inkSubtle}" font-family="${FONT_MONO}" font-size="10.5">${esc(labelRight)}</text>
  <g>
    ${barsMarkup}
  </g>
  <line x1="0" y1="62" x2="${actualChartW}" y2="62" stroke="${t.divider}" stroke-width="0.75" opacity="0.65"/>
  <g>
    ${segsMarkup.join("\n    ")}
  </g>
  <g>
    ${legendMarkup.join("\n    ")}
  </g>
</svg>`;
}

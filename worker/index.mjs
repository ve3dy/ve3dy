// Cloudflare Worker: Live Multi-Platform SVG Widgets for github.com/ve3dy
// Routes:
//   GET /discord.svg?theme=dark|light
//   GET /huggingface.svg?theme=dark|light
//   GET /telemetry.svg?theme=dark|light
//   GET /health

import {
  renderDiscordSvg,
  renderHuggingFaceSvg,
  renderTelemetrySvg,
} from "../src/render-dynamic.mjs";

const DISCORD_USER_ID = "337585778140119041";
const HF_AUTHOR = "Veedy";
const GITLAB_USER = "ve3dy";
const GH_STATS_URL = "https://raw.githubusercontent.com/ve3dy/ve3dy/main/data/github-stats.json";

const FALLBACK_GH_STATS = {
  updatedAt: "2026-12-10",
  totalContributions: 1586,
  last30Days: 925,
  weekly16: [0, 0, 0, 0, 0, 0, 0, 13, 17, 178, 236, 404, 8, 260, 236, 234],
  publicRepos: 6,
  topLanguages: [
    { name: "Python", pct: 53.5 },
    { name: "Rust", pct: 15.1 },
    { name: "TypeScript", pct: 8.1 },
    { name: "JavaScript", pct: 7.5 },
    { name: "Shell", pct: 5.8 },
    { name: "Swift", pct: 3.7 },
  ],
};

async function fetchJson(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "ve3dy-profile-worker/1.0" },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchAvatarDataUri(userId, avatarHash) {
  if (!avatarHash) return null;
  const url = `https://cdn.discordapp.com/avatars/${userId}/${avatarHash}.png?size=128`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cf: { cacheTtl: 3600, cacheEverything: true },
    });
    if (!res.ok) return null;
    const buf = new Uint8Array(await res.arrayBuffer());
    let bin = "";
    for (let i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]);
    const contentType = res.headers.get("content-type") || "image/png";
    return `data:${contentType};base64,${btoa(bin)}`;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function svgResponse(svg, maxAgeSec) {
  return new Response(svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": `public, max-age=${maxAgeSec}, s-maxage=${maxAgeSec}, stale-while-revalidate=${maxAgeSec * 2}`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const theme = url.searchParams.get("theme") === "light" ? "light" : "dark";

    if (url.pathname === "/health" || url.pathname === "/") {
      return new Response(
        JSON.stringify({
          ok: true,
          service: "ve3dy-profile",
          routes: ["/discord.svg", "/huggingface.svg", "/telemetry.svg"],
        }),
        { headers: { "Content-Type": "application/json; charset=utf-8" } }
      );
    }

    if (url.pathname === "/discord.svg") {
      const lanyard = await fetchJson(`https://api.lanyard.rest/v1/users/${DISCORD_USER_ID}`);
      const avatarHash = lanyard?.data?.discord_user?.avatar || null;
      const avatarDataUri = await fetchAvatarDataUri(DISCORD_USER_ID, avatarHash);
      const svg = renderDiscordSvg(lanyard, { theme, avatarDataUri });
      // Short cache so GitHub Camo picks up live status changes quickly
      return svgResponse(svg, 45);
    }

    if (url.pathname === "/huggingface.svg") {
      const models = await fetchJson(`https://huggingface.co/api/models?author=${HF_AUTHOR}&limit=20`);
      const svg = renderHuggingFaceSvg(models, { theme });
      return svgResponse(svg, 900);
    }

    if (url.pathname === "/telemetry.svg") {
      const [ghStats, glProjects, hfModels] = await Promise.all([
        fetchJson(GH_STATS_URL),
        fetchJson(`https://gitlab.com/api/v4/users/${GITLAB_USER}/projects?per_page=100`),
        fetchJson(`https://huggingface.co/api/models?author=${HF_AUTHOR}&limit=20`),
      ]);
      const gitlabRepoCount = Array.isArray(glProjects) ? glProjects.length : 13;
      const hfList = Array.isArray(hfModels) ? hfModels : [];
      const hfCount = hfList.length || 2;
      const hfDownloads =
        hfList.reduce((s, m) => s + (Number(m.downloads) || 0), 0) || 1150;

      const svg = renderTelemetrySvg(
        {
          ghStats: ghStats || FALLBACK_GH_STATS,
          gitlabRepoCount,
          hfCount,
          hfDownloads,
        },
        { theme }
      );
      return svgResponse(svg, 900);
    }

    return new Response("Not found", { status: 404 });
  },
};

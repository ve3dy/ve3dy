// Cloudflare Worker: Minimal Live SVG Endpoints for github.com/ve3dy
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
  publicRepos: 8,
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
      headers: { "User-Agent": "ve3dy-profile-worker/2.0", Accept: "application/json" },
    });
    if (!res.ok) return null;
    return await res.json();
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
      "Access-Control-Allow-Origin": "*",
    },
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const theme = url.searchParams.get("theme") === "light" ? "light" : "dark";
    const path = url.pathname.replace(/\/+$/, "") || "/";

    if (path === "/health" || path === "/") {
      return new Response(
        JSON.stringify({
          ok: true,
          service: "ve3dy-profile",
          routes: ["/discord.svg", "/huggingface.svg", "/telemetry.svg"],
          ts: new Date().toISOString(),
        }),
        { headers: { "Content-Type": "application/json; charset=utf-8" } }
      );
    }

    if (path === "/discord.svg") {
      const lanyard = await fetchJson(`https://api.lanyard.rest/v1/users/${DISCORD_USER_ID}`, 4000);
      return svgResponse(renderDiscordSvg(lanyard, { theme }), 30);
    }

    if (path === "/huggingface.svg") {
      const models = await fetchJson(`https://huggingface.co/api/models?author=${HF_AUTHOR}`, 4500);
      return svgResponse(renderHuggingFaceSvg(models, { theme }), 300);
    }

    if (path === "/telemetry.svg") {
      const [ghStats, glProjects, hfModels] = await Promise.all([
        fetchJson(GH_STATS_URL, 3500),
        fetchJson(`https://gitlab.com/api/v4/users/${GITLAB_USER}/projects?per_page=50`, 4000),
        fetchJson(`https://huggingface.co/api/models?author=${HF_AUTHOR}`, 4000),
      ]);

      const gitlabRepoCount = Array.isArray(glProjects) ? glProjects.length : 13;
      const hfList = Array.isArray(hfModels) ? hfModels : [];
      const hfCount = hfList.length || 2;
      const hfDownloads = hfList.reduce((s, m) => s + (Number(m.downloads) || 0), 0) || 1113;

      return svgResponse(
        renderTelemetrySvg(
          {
            ghStats: ghStats || FALLBACK_GH_STATS,
            gitlabRepoCount,
            hfCount,
            hfDownloads,
          },
          { theme }
        ),
        300
      );
    }

    return new Response("Not Found", { status: 404 });
  },
};

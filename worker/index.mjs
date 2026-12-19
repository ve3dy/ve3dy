// Cloudflare Worker: Live SVG Widget Endpoints for github.com/ve3dy
// Routes:
//   GET /discord.svg?theme=dark|light
//   GET /pulse.svg?theme=dark|light
//   GET /huggingface.svg?theme=dark|light
//   GET /activity.svg?theme=dark|light
//   GET /telemetry.svg?theme=dark|light
//   GET /health

import {
  renderActivitySvg,
  renderDiscordSvg,
  renderHuggingFaceSvg,
  renderPulseSvg,
  renderTelemetrySvg,
} from "../src/render-dynamic.mjs";

const DISCORD_USER_ID = "337585778140119041";
const HF_AUTHOR = "Veedy";
const GITLAB_USER = "ve3dy";
const GITHUB_USER = "ve3dy";
const GH_STATS_URL = "https://raw.githubusercontent.com/ve3dy/ve3dy/main/data/github-stats.json";

const FALLBACK_GH_STATS = {
  updatedAt: "2026-12-19",
  totalContributions: 1686,
  last30Days: 830,
  weekly16: [0, 0, 0, 0, 0, 0, 13, 17, 178, 236, 404, 8, 260, 236, 247, 87],
  publicRepos: 9,
  latestPublicPush: {
    repo: "ve3dy/serve-mode",
    pushedAt: "2026-12-19T09:06:05Z",
  },
  topLanguages: [
    { name: "Python", pct: 46.3 },
    { name: "Rust", pct: 22.2 },
    { name: "JavaScript", pct: 9.6 },
    { name: "TypeScript", pct: 7.3 },
    { name: "Shell", pct: 5.3 },
    { name: "HTML", pct: 3.5 },
  ],
};

const FALLBACK_HF_MODELS = [
  {
    id: "Veedy/DeepSeek-V4.1-Flash-1214-Sushi-STQ-2.7bpw-Uncensored",
    downloads: 0,
    likes: 1,
    createdAt: "2026-12-19T08:47:20.000Z",
    tags: ["mlx", "sushi", "stq", "dual-rtn", "2.7bpw", "uncensored"],
  },
  {
    id: "Veedy/Qwen3.8-Flash-Next-heretic-2-MLX-Serve-iQ-MLX-4.7bpw",
    downloads: 757,
    likes: 5,
    createdAt: "2026-10-28T12:09:59.000Z",
    tags: ["mlx", "imatrix", "4.7bpw"],
  },
  {
    id: "Veedy/Inkling-2-Small-Uncensored-EXL3-2.59bpw-TensorFold",
    downloads: 229,
    likes: 1,
    createdAt: "2026-12-03T12:11:52.000Z",
    tags: ["exl3", "tensorfold", "2.59bpw", "uncensored"],
  },
];

async function fetchJson(url, timeoutMs = 4500, cacheTtl = 180) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "ve3dy-profile-worker/3.0", Accept: "application/json" },
      cf: cacheTtl > 0 ? { cacheTtl, cacheEverything: true } : undefined,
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
          version: "3.0",
          routes: ["/discord.svg", "/pulse.svg", "/huggingface.svg", "/activity.svg", "/telemetry.svg"],
          ts: new Date().toISOString(),
        }),
        { headers: { "Content-Type": "application/json; charset=utf-8" } }
      );
    }

    if (path === "/discord.svg") {
      const lanyard = await fetchJson(`https://api.lanyard.rest/v1/users/${DISCORD_USER_ID}`, 4000, 20);
      return svgResponse(renderDiscordSvg(lanyard, { theme }), 30);
    }

    if (path === "/pulse.svg") {
      const [hfModels, glProjects, ghStats, ghEvents] = await Promise.all([
        fetchJson(`https://huggingface.co/api/models?author=${HF_AUTHOR}`, 4000),
        fetchJson(`https://gitlab.com/api/v4/users/${GITLAB_USER}/projects?per_page=10&order_by=last_activity_at`, 4000),
        fetchJson(GH_STATS_URL, 3500),
        fetchJson(`https://api.github.com/users/${GITHUB_USER}/events/public?per_page=10`, 3500),
      ]);

      return svgResponse(
        renderPulseSvg(
          {
            hfModels: Array.isArray(hfModels) && hfModels.length > 0 ? hfModels : FALLBACK_HF_MODELS,
            glProjects: Array.isArray(glProjects) ? glProjects : [],
            ghStats: ghStats || FALLBACK_GH_STATS,
            ghEvents: Array.isArray(ghEvents) ? ghEvents : null,
          },
          { theme }
        ),
        300
      );
    }

    if (path === "/huggingface.svg") {
      const models = await fetchJson(`https://huggingface.co/api/models?author=${HF_AUTHOR}`, 4500);
      const list = Array.isArray(models) && models.length > 0 ? models : FALLBACK_HF_MODELS;
      return svgResponse(renderHuggingFaceSvg(list, { theme }), 300);
    }

    if (path === "/activity.svg" || path === "/telemetry.svg") {
      const [ghStats, ghUser, glProjects, hfModels] = await Promise.all([
        fetchJson(GH_STATS_URL, 3500),
        fetchJson(`https://api.github.com/users/${GITHUB_USER}`, 3500),
        fetchJson(`https://gitlab.com/api/v4/users/${GITLAB_USER}/projects?per_page=100`, 4000),
        fetchJson(`https://huggingface.co/api/models?author=${HF_AUTHOR}`, 4000),
      ]);

      const stats = ghStats || FALLBACK_GH_STATS;
      const ghPublicRepos = typeof ghUser?.public_repos === "number" ? ghUser.public_repos : Number(stats.publicRepos || 9);
      const gitlabRepoCount = Array.isArray(glProjects) ? glProjects.length : 14;
      const hfList = Array.isArray(hfModels) && hfModels.length > 0 ? hfModels : FALLBACK_HF_MODELS;
      const hfCount = hfList.length;
      const hfDownloads = hfList.reduce((s, m) => s + (Number(m.downloads) || 0), 0);
      const hfLikes = hfList.reduce((s, m) => s + (Number(m.likes) || 0), 0);

      const renderer = path === "/activity.svg" ? renderActivitySvg : renderTelemetrySvg;
      return svgResponse(
        renderer(
          {
            ghStats: stats,
            ghPublicRepos,
            gitlabRepoCount,
            hfCount,
            hfDownloads,
            hfLikes,
          },
          { theme }
        ),
        300
      );
    }

    return new Response("Not Found", { status: 404 });
  },
};

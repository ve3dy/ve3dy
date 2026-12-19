// Cloudflare Worker: Live SVG Widget Endpoints for github.com/ve3dy
// Routes:
//   GET /discord.svg?theme=dark|light
//   GET /huggingface.svg?theme=dark|light
//   GET /activity.svg?theme=dark|light
//   GET /telemetry.svg?theme=dark|light
//   GET /health

import {
  renderActivitySvg,
  renderDiscordSvg,
  renderHuggingFaceSvg,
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

const MAX_URL_LENGTH = 256;
const MAX_UPSTREAM_BYTES = 131072; // 128 KiB hard ceiling per upstream response

const BASE_SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
};

const SVG_TTL_BY_PATH = {
  "/discord.svg": 30,
  "/huggingface.svg": 300,
  "/activity.svg": 300,
  "/telemetry.svg": 300,
};

// Bounded per-isolate cache (at most 4 routes x 2 themes = 8 entries) + single-flight dedupe
const MEMORY_CACHE = new Map();
const IN_FLIGHT = new Map();

async function readBoundedText(res, maxBytes) {
  const cl = Number(res.headers.get("content-length"));
  if (Number.isFinite(cl) && cl > maxBytes) {
    res.body?.cancel?.().catch(() => {});
    return null;
  }
  if (!res.body) return null;

  const reader = res.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(value);
    }
  } catch {
    return null;
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

async function fetchJson(url, timeoutMs = 4000, cacheTtl = 180) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: "error",
      headers: { "User-Agent": "ve3dy-profile-worker/3.2", Accept: "application/json" },
      cf: cacheTtl > 0 ? { cacheTtl, cacheEverything: true } : undefined,
    });
    if (!res.ok) return null;
    const text = await readBoundedText(res, MAX_UPSTREAM_BYTES);
    if (!text) return null;
    return JSON.parse(text);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function svgHeaders(maxAgeSec) {
  return {
    ...BASE_SECURITY_HEADERS,
    "Content-Type": "image/svg+xml; charset=utf-8",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    "Cross-Origin-Resource-Policy": "cross-origin",
    "Cache-Control": `public, max-age=${maxAgeSec}, s-maxage=${maxAgeSec}, stale-while-revalidate=${maxAgeSec * 2}`,
  };
}

function svgResponse(svg, maxAgeSec, isHead) {
  return new Response(isHead ? null : svg, {
    status: 200,
    headers: svgHeaders(maxAgeSec),
  });
}

function textError(status, message, extraHeaders = {}) {
  return new Response(message, {
    status,
    headers: {
      ...BASE_SECURITY_HEADERS,
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Security-Policy": "default-src 'none'",
      ...extraHeaders,
    },
  });
}

async function renderRouteSvg(path, theme) {
  if (path === "/discord.svg") {
    const lanyard = await fetchJson(`https://api.lanyard.rest/v1/users/${DISCORD_USER_ID}`, 3500, 20);
    return renderDiscordSvg(lanyard, { theme });
  }

  if (path === "/huggingface.svg") {
    const models = await fetchJson(`https://huggingface.co/api/models?author=${HF_AUTHOR}`, 4000, 180);
    const list = Array.isArray(models) && models.length > 0 ? models.slice(0, 50) : FALLBACK_HF_MODELS;
    return renderHuggingFaceSvg(list, { theme });
  }

  const [ghStats, ghUser, glProjects, hfModels] = await Promise.all([
    fetchJson(GH_STATS_URL, 3500, 180),
    fetchJson(`https://api.github.com/users/${GITHUB_USER}`, 3500, 180),
    fetchJson(`https://gitlab.com/api/v4/users/${GITLAB_USER}/projects?per_page=100`, 4000, 180),
    fetchJson(`https://huggingface.co/api/models?author=${HF_AUTHOR}`, 4000, 180),
  ]);

  const stats = ghStats && typeof ghStats === "object" ? ghStats : FALLBACK_GH_STATS;
  const ghPublicRepos =
    typeof ghUser?.public_repos === "number" && Number.isFinite(ghUser.public_repos)
      ? ghUser.public_repos
      : Number(stats.publicRepos || 9);
  const gitlabRepoCount = Array.isArray(glProjects) ? glProjects.length : 14;
  const hfList = Array.isArray(hfModels) && hfModels.length > 0 ? hfModels.slice(0, 50) : FALLBACK_HF_MODELS;
  const hfCount = hfList.length;
  const hfDownloads = hfList.reduce((s, m) => s + (Number(m?.downloads) || 0), 0);
  const hfLikes = hfList.reduce((s, m) => s + (Number(m?.likes) || 0), 0);

  const renderer = path === "/activity.svg" ? renderActivitySvg : renderTelemetrySvg;
  return renderer(
    {
      ghStats: stats,
      ghPublicRepos,
      gitlabRepoCount,
      hfCount,
      hfDownloads,
      hfLikes,
    },
    { theme }
  );
}

async function computeAndCache(cacheKey, path, theme, ttlSec, edgeKey) {
  let pending = IN_FLIGHT.get(cacheKey);
  if (!pending) {
    pending = (async () => {
      const svg = await renderRouteSvg(path, theme);
      const now = Date.now();
      MEMORY_CACHE.set(cacheKey, {
        svg,
        freshUntil: now + ttlSec * 1000,
        staleUntil: now + ttlSec * 3000,
      });
      if (edgeKey && typeof caches !== "undefined" && caches.default) {
        try {
          await caches.default.put(edgeKey, new Response(svg, { status: 200, headers: svgHeaders(ttlSec) }));
        } catch {
          // caches.default is a no-op on *.workers.dev; activates automatically on custom domains.
        }
      }
      return svg;
    })().finally(() => {
      IN_FLIGHT.delete(cacheKey);
    });
    IN_FLIGHT.set(cacheKey, pending);
  }
  return pending;
}

export default {
  async fetch(request, _env, ctx) {
    const method = request.method;
    if (method !== "GET" && method !== "HEAD") {
      return textError(405, "Method Not Allowed", {
        Allow: "GET, HEAD",
        "Cache-Control": "no-store",
      });
    }

    if (request.url.length > MAX_URL_LENGTH) {
      return textError(414, "URI Too Long", { "Cache-Control": "no-store" });
    }

    let url;
    try {
      url = new URL(request.url);
    } catch {
      return textError(400, "Bad Request", { "Cache-Control": "no-store" });
    }

    const path = url.pathname.replace(/\/+$/, "") || "/";
    const isHead = method === "HEAD";

    if (path === "/health") {
      return new Response(isHead ? null : '{"ok":true}', {
        status: 200,
        headers: {
          ...BASE_SECURITY_HEADERS,
          "Content-Type": "application/json; charset=utf-8",
          "Content-Security-Policy": "default-src 'none'",
          "Cache-Control": "public, max-age=60, s-maxage=60",
        },
      });
    }

    const ttlSec = Object.hasOwn(SVG_TTL_BY_PATH, path) ? SVG_TTL_BY_PATH[path] : 0;
    if (!ttlSec) {
      return textError(404, "Not Found", {
        "Cache-Control": "public, max-age=300, s-maxage=300",
      });
    }

    const theme = url.searchParams.get("theme") === "light" ? "light" : "dark";
    const cacheKey = `${path}:${theme}`;
    const edgeKey = new Request(`${url.origin}${path}?theme=${theme}`, { method: "GET" });
    const now = Date.now();

    // 1. Fast path: bounded in-isolate cache (<0.1ms CPU, zero upstream subrequests)
    const memHit = MEMORY_CACHE.get(cacheKey);
    if (memHit) {
      if (now < memHit.freshUntil) {
        return svgResponse(memHit.svg, ttlSec, isHead);
      }
      if (now < memHit.staleUntil) {
        ctx?.waitUntil?.(computeAndCache(cacheKey, path, theme, ttlSec, edgeKey).catch(() => {}));
        return svgResponse(memHit.svg, ttlSec, isHead);
      }
    }

    // 2. Edge Cache API (active on custom domains; harmless miss on *.workers.dev)
    if (typeof caches !== "undefined" && caches.default) {
      try {
        const edgeHit = await caches.default.match(edgeKey);
        if (edgeHit) {
          return isHead ? new Response(null, { status: edgeHit.status, headers: edgeHit.headers }) : edgeHit;
        }
      } catch {
        // Ignore cache API errors and fall through to render.
      }
    }

    // 3. Coalesced origin fetch + render
    const svg = await computeAndCache(cacheKey, path, theme, ttlSec, edgeKey);
    return svgResponse(svg, ttlSec, isHead);
  },
};

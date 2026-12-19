// Renders local realistic GitHub Dark & Light preview HTML pages from README.md
// plus live-fetched snapshots of the Cloudflare Worker SVGs for visual QA.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  renderActivitySvg,
  renderDiscordSvg,
  renderHuggingFaceSvg,
  renderPulseSvg,
  renderTelemetrySvg,
} from "../src/render-dynamic.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const previewDir = resolve(root, "preview");
mkdirSync(previewDir, { recursive: true });

async function safeJson(url) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": "ve3dy-profile-preview/3.0" } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

const ghStats = JSON.parse(readFileSync(resolve(root, "data/github-stats.json"), "utf8"));
const [lanyard, hfModels, glProjects, ghUser, ghEvents] = await Promise.all([
  safeJson("https://api.lanyard.rest/v1/users/337585778140119041"),
  safeJson("https://huggingface.co/api/models?author=Veedy"),
  safeJson("https://gitlab.com/api/v4/users/ve3dy/projects?per_page=100&order_by=last_activity_at"),
  safeJson("https://api.github.com/users/ve3dy"),
  safeJson("https://api.github.com/users/ve3dy/events/public?per_page=10"),
]);

const ghPublicRepos = typeof ghUser?.public_repos === "number" ? ghUser.public_repos : Number(ghStats.publicRepos || 9);
const gitlabRepoCount = Array.isArray(glProjects) ? glProjects.length : 14;
const hfList = Array.isArray(hfModels) ? hfModels : [];
const hfDownloads = hfList.reduce((s, m) => s + (Number(m.downloads) || 0), 0);
const hfLikes = hfList.reduce((s, m) => s + (Number(m.likes) || 0), 0);

for (const theme of ["dark", "light"]) {
  writeFileSync(resolve(previewDir, `live-discord-${theme}.svg`), renderDiscordSvg(lanyard, { theme }));
  writeFileSync(
    resolve(previewDir, `live-pulse-${theme}.svg`),
    renderPulseSvg({ hfModels: hfList, glProjects: glProjects || [], ghStats, ghEvents }, { theme })
  );
  writeFileSync(resolve(previewDir, `live-huggingface-${theme}.svg`), renderHuggingFaceSvg(hfList, { theme }));
  writeFileSync(
    resolve(previewDir, `live-activity-${theme}.svg`),
    renderActivitySvg(
      { ghStats, ghPublicRepos, gitlabRepoCount, hfCount: hfList.length || 3, hfDownloads, hfLikes },
      { theme }
    )
  );
  writeFileSync(
    resolve(previewDir, `live-telemetry-${theme}.svg`),
    renderTelemetrySvg(
      { ghStats, gitlabRepoCount, hfCount: hfList.length || 3, hfDownloads },
      { theme }
    )
  );
}

function inlineMd(text) {
  return text
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function renderMarkdown(md) {
  const lines = md.replace(/<!--[\s\S]*?-->/g, "").split("\n");
  const out = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    if (/^<\/?(?:a|picture|source|img|details|summary|table|tr|td|br|sub|p)\b/i.test(trimmed)) {
      out.push(inlineMd(line));
      i++;
      continue;
    }

    const hMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      out.push(`<h${level}>${inlineMd(hMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    if (trimmed.startsWith("|") && i + 1 < lines.length && /^\|[\s:|-]+\|$/.test(lines[i + 1].trim())) {
      const parseRow = (row) =>
        row
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim());
      const headers = parseRow(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      out.push("<table><thead><tr>" + headers.map((h) => `<th>${inlineMd(h)}</th>`).join("") + "</tr></thead><tbody>");
      for (const r of rows) {
        out.push("<tr>" + r.map((c) => `<td>${inlineMd(c)}</td>`).join("") + "</tr>");
      }
      out.push("</tbody></table>");
      continue;
    }

    if (trimmed.startsWith("- ")) {
      out.push("<ul>");
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        out.push(`<li>${inlineMd(lines[i].trim().slice(2))}</li>`);
        i++;
      }
      out.push("</ul>");
      continue;
    }

    const para = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{1,6}\s/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith("|") &&
      !lines[i].trim().startsWith("- ") &&
      !/^<\/?(?:a|picture|source|img|details|summary|table|tr|td|br|sub|p)\b/i.test(lines[i].trim())
    ) {
      para.push(lines[i].trim());
      i++;
    }
    out.push(`<p>${inlineMd(para.join(" "))}</p>`);
  }

  return out.join("\n");
}

function buildPreviewHtml(theme) {
  const isDark = theme === "dark";
  const readmeRaw = readFileSync(resolve(root, "README.md"), "utf8");
  const patched = readmeRaw.replace(/<picture>[\s\S]*?<\/picture>/g, (block) => {
    if (block.includes("banner-dark.gif")) {
      return `<img alt="Veedy kinetic wave and armillary banner" src="../assets/banner-${theme}.gif" width="100%" />`;
    }
    if (block.includes("discord.svg")) {
      return `<img alt="Live Discord status for Veedy" src="./live-discord-${theme}.svg" height="28" />`;
    }
    if (block.includes("pulse.svg")) {
      return `<img alt="Live cross-platform signal across Hugging Face, GitLab, and GitHub" src="./live-pulse-${theme}.svg" width="100%" />`;
    }
    if (block.includes("huggingface.svg")) {
      return `<img alt="Live Hugging Face models by Veedy" src="./live-huggingface-${theme}.svg" width="100%" />`;
    }
    if (block.includes("activity.svg")) {
      return `<img alt="Live activity, 16-week commit cadence, and language stack" src="./live-activity-${theme}.svg" width="100%" />`;
    }
    if (block.includes("telemetry.svg")) {
      return `<img alt="16-week commit cadence and language breakdown" src="./live-telemetry-${theme}.svg" width="100%" />`;
    }
    return block;
  });
  const bodyHtml = renderMarkdown(patched);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>github.com/ve3dy (${theme} preview)</title>
<style>
  :root {
    --bg: ${isDark ? "#0d1117" : "#ffffff"};
    --fg: ${isDark ? "#e6edf3" : "#1f2328"};
    --muted: ${isDark ? "#8b949e" : "#656d76"};
    --border: ${isDark ? "#30363d" : "#d0d7de"};
    --border-subtle: ${isDark ? "#21262d" : "#d8dee4"};
    --surface: ${isDark ? "#161b22" : "#f6f8fa"};
    --code-bg: ${isDark ? "rgba(110,118,129,0.22)" : "rgba(175,184,193,0.2)"};
    --link: ${isDark ? "#2f81f7" : "#0969da"};
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: var(--bg);
    color: var(--fg);
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif;
    font-size: 14px;
    line-height: 1.55;
  }
  .gh-page {
    max-width: 928px;
    margin: 24px auto 48px;
    padding: 0 16px;
  }
  .gh-box {
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 24px 32px;
    background: var(--bg);
  }
  .gh-crumb {
    font-family: ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, monospace;
    font-size: 12px;
    color: var(--muted);
    margin: 0 0 14px;
  }
  .markdown-body h3 {
    font-size: 20px;
    font-weight: 600;
    margin: 14px 0 10px;
    letter-spacing: -0.01em;
  }
  .markdown-body h4 {
    font-size: 14px;
    font-weight: 600;
    margin: 22px 0 10px;
  }
  .markdown-body p {
    margin: 0 0 14px;
    color: var(--fg);
  }
  .markdown-body sub {
    font-size: 12px;
    color: var(--muted);
    display: inline-block;
    margin-top: 8px;
  }
  .markdown-body a {
    color: var(--link);
    text-decoration: none;
  }
  .markdown-body a:hover { text-decoration: underline; }
  .markdown-body code {
    font-family: ui-monospace, SFMono-Regular, SF Mono, Menlo, Consolas, monospace;
    font-size: 85%;
    padding: 0.15em 0.4em;
    border-radius: 6px;
    background: var(--code-bg);
  }
  .markdown-body table {
    width: 100%;
    border-collapse: collapse;
    margin: 0 0 16px;
    font-size: 13.5px;
  }
  .markdown-body th, .markdown-body td {
    border: 1px solid var(--border);
    padding: 9px 14px;
    text-align: left;
  }
  .markdown-body th {
    font-weight: 600;
    background: var(--surface);
  }
  .markdown-body tbody tr:nth-child(2n) {
    background: ${isDark ? "rgba(22,27,34,0.45)" : "#f6f8fa"};
  }
  .markdown-body td > h4:first-child { margin-top: 2px; margin-bottom: 10px; }
  .markdown-body ul {
    margin: 0 0 12px;
    padding-left: 18px;
  }
  .markdown-body li {
    margin: 5px 0;
  }
  .markdown-body details {
    margin: 0 0 18px;
  }
  .markdown-body summary {
    cursor: pointer;
    color: var(--muted);
    font-size: 13.5px;
  }
  .markdown-body img {
    display: inline-block;
    vertical-align: middle;
    max-width: 100%;
  }
</style>
</head>
<body>
  <main class="gh-page">
    <section class="gh-box">
      <div class="gh-crumb">ve3dy / README.md</div>
      <article class="markdown-body">
        ${bodyHtml}
      </article>
    </section>
  </main>
</body>
</html>`;
}

writeFileSync(resolve(previewDir, "dark.html"), buildPreviewHtml("dark"));
writeFileSync(resolve(previewDir, "light.html"), buildPreviewHtml("light"));
console.log("Generated live dark/light GitHub previews in preview/.");

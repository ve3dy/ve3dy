// Generates all static dark & light SVG plates under assets/
// and renders a full dark + light GitHub README preview at preview/index.html.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CHANNEL_LINKS,
  SHOWCASE_ITEMS,
  renderChannelLinkSvg,
  renderHeroSvg,
  renderSculkwireFlagshipSvg,
  renderShowcaseCardSvg,
} from "../src/render-static.mjs";
import {
  renderDiscordSvg,
  renderHuggingFaceSvg,
  renderTelemetrySvg,
} from "../src/render-dynamic.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const assetsDir = resolve(root, "assets");
const previewDir = resolve(root, "preview");
mkdirSync(assetsDir, { recursive: true });
mkdirSync(previewDir, { recursive: true });

// 1. Write static plates (dark + light)
for (const theme of ["dark", "light"]) {
  writeFileSync(resolve(assetsDir, `hero-${theme}.svg`), renderHeroSvg({ theme }));
  writeFileSync(resolve(assetsDir, `proj-sculkwire-${theme}.svg`), renderSculkwireFlagshipSvg({ theme }));
  for (const item of SHOWCASE_ITEMS) {
    writeFileSync(resolve(assetsDir, `proj-${item.slug}-${theme}.svg`), renderShowcaseCardSvg(item, { theme }));
  }
  for (const ch of CHANNEL_LINKS) {
    writeFileSync(resolve(assetsDir, `link-${ch.slug}-${theme}.svg`), renderChannelLinkSvg(ch, { theme }));
  }
}

// 2. Fetch live data once for realistic local preview snapshots
async function safeJson(url) {
  try {
    const res = await fetch(url, { headers: { "User-Agent": "ve3dy-profile-preview/1.0" } });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

async function safeAvatarDataUri(userId, hash) {
  if (!hash) return null;
  try {
    const res = await fetch(`https://cdn.discordapp.com/avatars/${userId}/${hash}.png?size=128`);
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    return `data:${res.headers.get("content-type") || "image/png"};base64,${buf.toString("base64")}`;
  } catch {
    return null;
  }
}

const ghStats = JSON.parse(readFileSync(resolve(root, "data/github-stats.json"), "utf8"));
const [lanyard, hfModels, glProjects] = await Promise.all([
  safeJson("https://api.lanyard.rest/v1/users/337585778140119041"),
  safeJson("https://huggingface.co/api/models?author=Veedy&limit=20"),
  safeJson("https://gitlab.com/api/v4/users/ve3dy/projects?per_page=100"),
]);
const avatarDataUri = await safeAvatarDataUri("337585778140119041", lanyard?.data?.discord_user?.avatar);
const gitlabRepoCount = Array.isArray(glProjects) ? glProjects.length : 13;
const hfList = Array.isArray(hfModels) ? hfModels : [];
const hfDownloads = hfList.reduce((s, m) => s + (Number(m.downloads) || 0), 0) || 1150;

for (const theme of ["dark", "light"]) {
  writeFileSync(resolve(previewDir, `live-discord-${theme}.svg`), renderDiscordSvg(lanyard, { theme, avatarDataUri }));
  writeFileSync(resolve(previewDir, `live-huggingface-${theme}.svg`), renderHuggingFaceSvg(hfModels, { theme }));
  writeFileSync(
    resolve(previewDir, `live-telemetry-${theme}.svg`),
    renderTelemetrySvg(
      { ghStats, gitlabRepoCount, hfCount: hfList.length || 2, hfDownloads },
      { theme }
    )
  );
}

// 3. Build realistic GitHub Dark & Light preview pages (exact 896px README column)
function buildPreviewHtml(theme) {
  const isDark = theme === "dark";
  const bg = isDark ? "#0d1117" : "#ffffff";
  const border = isDark ? "#30363d" : "#d0d7de";
  const text = isDark ? "#e6edf3" : "#1f2328";
  const muted = isDark ? "#8b949e" : "#656d76";

  const pairs = [];
  for (let i = 0; i < SHOWCASE_ITEMS.length; i += 2) {
    const a = SHOWCASE_ITEMS[i];
    const b = SHOWCASE_ITEMS[i + 1];
    pairs.push(`
      <div class="row-2">
        <a href="${a.url}" target="_blank" rel="noreferrer"><img src="../assets/proj-${a.slug}-${theme}.svg" alt="${a.title}"/></a>
        <a href="${b.url}" target="_blank" rel="noreferrer"><img src="../assets/proj-${b.slug}-${theme}.svg" alt="${b.title}"/></a>
      </div>
    `);
  }

  const channels = CHANNEL_LINKS.map(
    (ch) => `<a href="${ch.url}" target="_blank" rel="noreferrer"><img src="../assets/link-${ch.slug}-${theme}.svg" alt="${ch.label}"/></a>`
  ).join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>github.com/ve3dy — ${theme.toUpperCase()} Preview</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 28px 20px 48px; background: ${bg}; color: ${text}; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; }
  .frame { max-width: 896px; margin: 0 auto; border: 1px solid ${border}; border-radius: 6px; padding: 20px 18px 22px; background: ${bg}; }
  .chrome { display: flex; justify-content: space-between; align-items: center; font-size: 12px; color: ${muted}; margin-bottom: 14px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
  .stack { display: flex; flex-direction: column; gap: 10px; }
  .stack img { display: block; width: 100%; height: auto; }
  .row-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .row-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  a { display: block; text-decoration: none; }
</style>
</head>
<body>
  <main class="frame">
    <div class="chrome"><span>ve3dy / README.md</span><span>GitHub ${isDark ? "Dark" : "Light"} Preview · 896px</span></div>
    <div class="stack">
      <img src="../assets/hero-${theme}.svg" alt="Ve3dy Hero"/>
      <div class="row-2">
        <a href="https://discordapp.com/users/337585778140119041"><img src="./live-discord-${theme}.svg" alt="Discord"/></a>
        <a href="https://huggingface.co/Veedy"><img src="./live-huggingface-${theme}.svg" alt="Hugging Face"/></a>
      </div>
      <a href="https://gitlab.com/ve3dy"><img src="./live-telemetry-${theme}.svg" alt="Telemetry"/></a>
      <a href="https://github.com/Sculkwire/sculkwire"><img src="../assets/proj-sculkwire-${theme}.svg" alt="Sculkwire"/></a>
      ${pairs.join("")}
      <div class="row-4">${channels}</div>
    </div>
  </main>
</body>
</html>`;
}

writeFileSync(resolve(previewDir, "dark.html"), buildPreviewHtml("dark"));
writeFileSync(resolve(previewDir, "light.html"), buildPreviewHtml("light"));
console.log("Generated static assets + live dark/light previews.");

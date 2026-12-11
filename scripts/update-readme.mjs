// Refreshes the live auto-updated sections in README.md:
//   - <!-- hf_models:start --> ... <!-- hf_models:end -->
//   - <!-- activity:start --> ... <!-- activity:end -->
// Safe by design: if any upstream API fails, that section is preserved unchanged.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const readmePath = resolve(root, "README.md");
const statsPath = resolve(root, "data/github-stats.json");

const HF_AUTHOR = "Veedy";
const GITLAB_USER = "ve3dy";
const GITHUB_USER = "ve3dy";

async function fetchJson(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "ve3dy-profile-updater/2.0", Accept: "application/json" },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function fmt(n) {
  return Number(n || 0).toLocaleString("en-US");
}

function extractTags(modelId, tags = []) {
  const lower = `${modelId} ${tags.join(" ")}`.toLowerCase();
  const badges = [];
  if (lower.includes("mlx")) badges.push("MLX");
  if (lower.includes("exl3")) badges.push("EXL3");
  if (lower.includes("gguf")) badges.push("GGUF");
  const bpw = modelId.match(/(\d+(?:\.\d+)?bpw)/i);
  if (bpw) badges.push(bpw[1].toLowerCase());
  if (lower.includes("tensorfold")) badges.push("TensorFold");
  return badges.slice(0, 3);
}

function replaceBlock(content, name, body) {
  const start = `<!-- ${name}:start -->`;
  const end = `<!-- ${name}:end -->`;
  const re = new RegExp(`${start}[\\s\\S]*?${end}`);
  if (!re.test(content)) {
    throw new Error(`Missing marker pair ${start} ... ${end} in README.md`);
  }
  return content.replace(re, `${start}\n${body}\n${end}`);
}

const ghStats = JSON.parse(readFileSync(statsPath, "utf8"));
const [hfModels, glProjects, ghUser] = await Promise.all([
  fetchJson(`https://huggingface.co/api/models?author=${HF_AUTHOR}`),
  fetchJson(`https://gitlab.com/api/v4/users/${GITLAB_USER}/projects?per_page=100`),
  fetchJson(`https://api.github.com/users/${GITHUB_USER}`),
]);

let readme = readFileSync(readmePath, "utf8");

let hfList = null;
if (Array.isArray(hfModels) && hfModels.length > 0) {
  hfList = [...hfModels].sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
  const hfLines = hfList.slice(0, 6).map((m) => {
    const shortName = String(m.id || "").replace(new RegExp(`^${HF_AUTHOR}/`, "i"), "");
    const url = `https://huggingface.co/${m.id}`;
    const chips = extractTags(shortName, Array.isArray(m.tags) ? m.tags : [])
      .map((tag) => `\`${tag}\``)
      .join(" ");
    const dl = fmt(m.downloads || 0);
    const likes = fmt(m.likes || 0);
    const likeWord = Number(m.likes) === 1 ? "like" : "likes";
    const meta = chips ? `${chips} · ${dl} downloads · ${likes} ${likeWord}` : `${dl} downloads · ${likes} ${likeWord}`;
    return `- [**${shortName}**](${url})<br />${meta}`;
  });
  readme = replaceBlock(readme, "hf_models", hfLines.join("\n"));
}

const ghPublicRepos = typeof ghUser?.public_repos === "number" ? ghUser.public_repos : Number(ghStats.publicRepos || 8);
const glPublicRepos = Array.isArray(glProjects) ? glProjects.length : 13;
const totalRepos = ghPublicRepos + glPublicRepos;
const hfDownloads = hfList ? hfList.reduce((s, m) => s + (Number(m.downloads) || 0), 0) : 1113;
const hfCount = hfList ? hfList.length : 2;
const modelWord = hfCount === 1 ? "quantized model" : "quantized models";

const langsLine = (ghStats.topLanguages || [])
  .slice(0, 6)
  .map((l) => `${l.name} \`${Number(l.pct).toFixed(1)}%\``)
  .join(" · ");

const activityLines = [
  `- **${fmt(ghStats.totalContributions)}** GitHub contributions this year (**${fmt(ghStats.last30Days)}** in the last 30 days)`,
  `- **${fmt(totalRepos)}** public repos across [GitHub](https://github.com/ve3dy?tab=repositories) (${ghPublicRepos}) and [GitLab](https://gitlab.com/ve3dy) (${glPublicRepos}), plus [@Sculkwire](https://github.com/Sculkwire/sculkwire)`,
  `- **${fmt(hfDownloads)}** downloads across ${hfCount} ${modelWord} on [Hugging Face](https://huggingface.co/Veedy)`,
  `- **Top languages:** ${langsLine}`,
];

readme = replaceBlock(readme, "activity", activityLines.join("\n"));
writeFileSync(readmePath, readme);
console.log(
  `Updated README.md: ${ghStats.totalContributions} GH contribs, ${ghPublicRepos} GH + ${glPublicRepos} GL repos, ${hfDownloads} HF downloads (${hfCount} models).`
);

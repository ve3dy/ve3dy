// Refreshes direct Hugging Face model links in README.md:
//   - <!-- hf_links:start --> ... <!-- hf_links:end -->
// Live counts, metrics, cadence bars, and language ratios are served in real time
// by the Cloudflare Worker (https://ve3dy-profile.delulus.workers.dev).
// Safe by design: if the upstream API fails, the existing block is preserved unchanged.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { cleanModelTitle, isFreshRelease } from "../src/design-system.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const readmePath = resolve(root, "README.md");

const HF_AUTHOR = "Veedy";

async function fetchJson(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "ve3dy-profile-updater/3.0", Accept: "application/json" },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function shortLinkLabel(modelId) {
  return cleanModelTitle(modelId, HF_AUTHOR)
    .replace(/-Uncensored$/i, "")
    .replace(/-heretic-2$/i, "")
    .replace(/-1214$/i, "");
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

const hfModels = await fetchJson(`https://huggingface.co/api/models?author=${HF_AUTHOR}`);
let readme = readFileSync(readmePath, "utf8");

if (Array.isArray(hfModels) && hfModels.length > 0) {
  const nowMs = Date.now();
  const sorted = [...hfModels].sort((a, b) => {
    const aFresh = isFreshRelease(a.createdAt || a.lastModified, nowMs, 14);
    const bFresh = isFreshRelease(b.createdAt || b.lastModified, nowMs, 14);
    if (aFresh !== bFresh) return aFresh ? -1 : 1;
    if (aFresh && bFresh) return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
    return (Number(b.downloads) || 0) - (Number(a.downloads) || 0);
  });

  const links = sorted.slice(0, 4).map((m) => `[${shortLinkLabel(m.id)}](https://huggingface.co/${m.id})`);
  const line = `<sub>Direct: ${links.join(" · ")} · [All on HF](https://huggingface.co/${HF_AUTHOR})</sub>`;
  readme = replaceBlock(readme, "hf_links", line);
  writeFileSync(readmePath, readme);
  console.log(`Updated README.md hf_links (${sorted.length} Hugging Face models).`);
} else {
  console.log("Hugging Face API unavailable; preserved existing README.md hf_links.");
}

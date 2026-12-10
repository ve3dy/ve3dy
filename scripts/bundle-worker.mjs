// Bundles src/design-system.mjs + src/render-dynamic.mjs + worker/index.mjs
// into a single zero-dependency ES module at dist/worker.mjs for Cloudflare Workers.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

function stripImportsExports(code) {
  return code
    .replace(/^import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm, "")
    .replace(/^export\s+(?=(?:const|let|var|function|async\s+function|class)\b)/gm, "");
}

const ds = stripImportsExports(readFileSync(resolve(root, "src/design-system.mjs"), "utf8"));
const rd = stripImportsExports(readFileSync(resolve(root, "src/render-dynamic.mjs"), "utf8"));
const wk = readFileSync(resolve(root, "worker/index.mjs"), "utf8").replace(
  /^import\s+[\s\S]*?from\s+["'][^"']+["'];?\s*$/gm,
  ""
);

const bundled = `// Auto-generated Cloudflare Worker bundle — do not edit directly.\n// Source: src/design-system.mjs, src/render-dynamic.mjs, worker/index.mjs\n\n${ds}\n\n${rd}\n\n${wk}\n`;

mkdirSync(resolve(root, "dist"), { recursive: true });
writeFileSync(resolve(root, "dist/worker.mjs"), bundled);
console.log("Bundled dist/worker.mjs:", bundled.length, "bytes");

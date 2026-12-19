// Refreshes data/github-stats.json in GitHub Actions (every 6 hours).
// Requires GH_STATS_TOKEN (PAT with read:user / repo scope) so private contributions
// and full language breakdowns are preserved instead of being overwritten with public-only counts.
import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const token = process.env.GH_STATS_TOKEN;
if (!token) {
  console.log("GH_STATS_TOKEN not set; skipping refresh to preserve existing data/github-stats.json.");
  process.exit(0);
}

const query = `{
  user(login: "ve3dy") {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays { contributionCount date }
        }
      }
    }
    allPublicRepos: repositories(privacy: PUBLIC, ownerAffiliations: OWNER) {
      totalCount
    }
    repositories(first: 50, ownerAffiliations: OWNER, isFork: false) {
      nodes {
        name
        isPrivate
        pushedAt
        languages(first: 6, orderBy: {field: SIZE, direction: DESC}) {
          edges { size node { name } }
        }
      }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    "User-Agent": "ve3dy-profile-stats/2.0",
  },
  body: JSON.stringify({ query }),
});

if (!res.ok) {
  console.error("GitHub GraphQL error:", res.status, await res.text());
  process.exit(1);
}

const payload = await res.json();
const user = payload?.data?.user;
if (!user) {
  console.error("Unexpected GraphQL response:", JSON.stringify(payload));
  process.exit(1);
}

const cal = user.contributionsCollection.contributionCalendar;
const weeks = cal.weeks.slice(-16).map((w) => w.contributionDays.reduce((s, d) => s + d.contributionCount, 0));
const days = cal.weeks.flatMap((w) => w.contributionDays);
const last30Days = days.slice(-30).reduce((s, d) => s + d.contributionCount, 0);

const langs = new Map();
for (const repo of user.repositories.nodes) {
  for (const edge of repo.languages.edges) {
    langs.set(edge.node.name, (langs.get(edge.node.name) || 0) + edge.size);
  }
}
const totalBytes = [...langs.values()].reduce((s, v) => s + v, 0) || 1;
const topLanguages = [...langs.entries()]
  .sort((a, b) => b[1] - a[1])
  .slice(0, 6)
  .map(([name, bytes]) => ({ name, pct: Math.round((bytes * 1000) / totalBytes) / 10 }));

const latestPublic = user.repositories.nodes
  .filter((r) => !r.isPrivate && r.pushedAt)
  .sort((a, b) => String(b.pushedAt).localeCompare(String(a.pushedAt)))[0];

const out = {
  updatedAt: days[days.length - 1]?.date || new Date().toISOString().slice(0, 10),
  totalContributions: cal.totalContributions,
  last30Days,
  weekly16: weeks,
  publicRepos:
    typeof user.allPublicRepos?.totalCount === "number"
      ? user.allPublicRepos.totalCount
      : user.repositories.nodes.filter((r) => !r.isPrivate).length,
  latestPublicPush: latestPublic
    ? { repo: `ve3dy/${latestPublic.name}`, pushedAt: latestPublic.pushedAt }
    : null,
  topLanguages,
};

const __dirname = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(__dirname, "../data/github-stats.json");
writeFileSync(outPath, JSON.stringify(out, null, 2) + "\n");
console.log("Updated", outPath, out.totalContributions, "contributions");

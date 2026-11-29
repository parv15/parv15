// Builds the banner and the two stat cards in assets/ for the profile README.
//
//   GITHUB_TOKEN=... node scripts/build.mjs

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "assets");
const USER = process.env.GH_USER || "parv15";
const NAME = "Parv Mittal";

const COLORS = {
  TypeScript: "#3178c6", JavaScript: "#f1e05a", Python: "#3572A5", HTML: "#e34c26", CSS: "#563d7c",
  "C++": "#f34b7d", Java: "#b07219", Rust: "#dea584", PLSQL: "#dad8d8", Shell: "#89e051", SCSS: "#c6538c",
  "Jupyter Notebook": "#DA5B0B", C: "#555555", Go: "#00ADD8", PHP: "#4F5D95", Dockerfile: "#384d54",
};

const STYLE = `<style>
text{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}
.title{fill:#58a6ff}.body{fill:#c9d1d9}.muted{fill:#8b949e}.line{stroke:#30363d}
@media (prefers-color-scheme:light){.title{fill:#0969da}.body{fill:#1f2328}.muted{fill:#656d76}.line{stroke:#d0d7de}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>`;

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const svg = (w, h, label, body, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}">${STYLE}${extra}${body}</svg>\n`;
const write = (name, s) => { writeFileSync(join(OUT, name), s); console.log("wrote", name); };

function banner() {
  const W = 1000, H = 260;
  const body = `
<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="${W / 2 - 210}" x2="${W / 2 + 210}" y1="0" y2="0"><stop offset="0" stop-color="#58a6ff"/><stop offset="0.5" stop-color="#a371f7"/><stop offset="1" stop-color="#3fb950"/></linearGradient></defs>
<style>.name{font-weight:300;font-size:92px;letter-spacing:-2px}.hello{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:20px}.cursor{animation:blink 1.1s steps(1) infinite}@keyframes blink{50%{opacity:0}}.bar{stroke-dasharray:420;stroke-dashoffset:420;animation:draw 1.6s ease-out .2s forwards}@keyframes draw{to{stroke-dashoffset:0}}</style>
<text class="hello muted" x="${W / 2}" y="62" text-anchor="middle">&gt; hello, world<tspan class="cursor title">_</tspan></text>
<text class="name body" x="${W / 2}" y="158" text-anchor="middle">${NAME}</text>
<line class="bar" x1="${W / 2 - 210}" y1="188" x2="${W / 2 + 210}" y2="188" stroke="url(#g)" stroke-width="3" stroke-linecap="round"/>
<text class="muted" x="${W / 2}" y="228" text-anchor="middle" font-size="19">Product developer  ·  Full stack  ·  AI agents and APIs</text>`;
  write("banner.svg", svg(W, H, `${NAME}: product developer, full stack and AI agents`, body));
}

const QUERY = `query($login:String!){user(login:$login){
pullRequests{totalCount} issues{totalCount}
repositoriesContributedTo(first:1,contributionTypes:[COMMIT,PULL_REQUEST,ISSUE,PULL_REQUEST_REVIEW]){totalCount}
repositories(ownerAffiliations:OWNER,isFork:false,first:100){nodes{stargazerCount languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}}
contributionsCollection{totalCommitContributions}}}`;

async function load() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("GITHUB_TOKEN is not set.");
  const r = await fetch("https://api.github.com/graphql", { method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json", "User-Agent": "profile-build" },
    body: JSON.stringify({ query: QUERY, variables: { login: USER } }) });
  const j = await r.json();
  if (!r.ok || j.errors || !j.data?.user) throw new Error(`GitHub API ${r.status}: ${JSON.stringify(j.errors || j.message || j)}`);
  return j.data.user;
}

const n = v => v.toLocaleString("en-US");

function statsCard(u) {
  const stars = u.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0);
  const rows = [
    ["Total stars earned", stars, "#e3b341"],
    ["Total commits (last year)", u.contributionsCollection.totalCommitContributions, "#58a6ff"],
    ["Total PRs", u.pullRequests.totalCount, "#a371f7"],
    ["Total issues", u.issues.totalCount, "#f85149"],
    ["Contributed to", u.repositoriesContributedTo.totalCount, "#3fb950"],
  ];
  let body = `<text class="title" x="25" y="35" font-size="18" font-weight="600">${NAME}'s GitHub Stats</text>`;
  rows.forEach(([label, v, color], i) => {
    const y = 72 + i * 26;
    body += `<circle cx="32" cy="${y - 5}" r="5" fill="${color}"/><text class="body" x="50" y="${y}" font-size="14" font-weight="600">${label}:</text><text class="body" x="262" y="${y}" font-size="14" font-weight="700">${n(v)}</text>`;
  });
  write("stats.svg", svg(320, 200, `${NAME}'s GitHub stats`, body));
}

function langsCard(u) {
  const lang = new Map();
  for (const r of u.repositories.nodes) for (const e of r.languages.edges) lang.set(e.node.name, (lang.get(e.node.name) || 0) + e.size);
  const top = [...lang].sort((a, b) => b[1] - a[1]).slice(0, 6);
  const total = top.reduce((a, [, v]) => a + v, 0) || 1;
  let body = `<text class="title" x="25" y="35" font-size="18" font-weight="600">Most Used Languages</text>`;
  let x = 25;
  const barW = 280;
  top.forEach(([name, v], i) => {
    const w = (v / total) * barW;
    body += `<rect x="${x.toFixed(1)}" y="52" width="${w.toFixed(1)}" height="8" fill="${COLORS[name] || "#8b949e"}" ${i === 0 ? 'rx="4"' : ""}/>`;
    x += w;
  });
  top.forEach(([name, v], i) => {
    const cx = 25 + (i % 2) * 145, y = 90 + Math.floor(i / 2) * 26;
    body += `<circle cx="${cx + 5}" cy="${y - 5}" r="5" fill="${COLORS[name] || "#8b949e"}"/><text class="body" x="${cx + 16}" y="${y}" font-size="12.5">${esc(name)}</text><text class="muted" x="${cx + 128}" y="${y}" font-size="12" text-anchor="end">${(v / total * 100).toFixed(1)}%</text>`;
  });
  write("top-langs.svg", svg(325, 200, "Most used languages", body));
}

mkdirSync(OUT, { recursive: true });
banner();
const user = await load();
statsCard(user);
langsCard(user);

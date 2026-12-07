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

// Hero banner: a clean wave header with a large name, a tagline, a few quiet code lines and drips that ripple on the water.
// Nothing in it is random, so the daily refresh never commits a change for it.
const TAGLINE = "Product developer · Full stack · AI agents and APIs";

function banner() {
  const W = 1000, H = 320, WATER = 236;

  // A wave path that is a whole number of wavelengths wide, so sliding it by one wavelength loops without a jump.
  const wave = (wl, amp, y) => {
    let d = `M0 ${y} Q${wl / 4} ${y - amp} ${wl / 2} ${y}`;
    for (let x = wl; x < W + 2 * wl; x += wl / 2) d += ` T${x} ${y}`;
    return `${d} V${H + 20} H0 Z`;
  };

  const drops = [[110, 4.6, -1.2], [215, 5.8, -3.4], [790, 5.2, -0.4], [895, 4.2, -2.6]].map(([x, dur, delay]) => {
    const t = `animation-duration:${dur}s;animation-delay:${delay}s`;
    return `<ellipse class="drop" cx="${x}" cy="0" rx="2.2" ry="3.6" fill="#a5e3ff" style="--d:${WATER + 6}px;${t}"/>`
      + `<ellipse class="ripple" cx="${x}" cy="${WATER + 8}" rx="26" ry="4.5" fill="none" stroke="#a5e3ff" stroke-width="1.2" style="${t}"/>`;
  }).join("");

  const code = (x, anchor, lines) => lines.map((l, i) => `<text class="mono code" x="${x}" y="${44 + i * 22}" text-anchor="${anchor}">${l}</text>`).join("");
  const body = `
<defs>
<clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath>
<linearGradient id="sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0d1117"/><stop offset="0.55" stop-color="#0b2545"/><stop offset="1" stop-color="#0b3a5f"/></linearGradient>
<linearGradient id="ink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#a5d8ff"/></linearGradient>
<linearGradient id="w1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#7c3aed"/></linearGradient>
<filter id="soft" x="-10%" y="-40%" width="120%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>
</defs>
<style>
.mono{font-family:ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace}
.code{font-size:14px;fill:#7dd3fc;fill-opacity:.55}
.drop{opacity:0;animation:drip cubic-bezier(.5,0,1,.6) infinite}
@keyframes drip{0%{transform:translateY(0);opacity:0}6%{opacity:.9}70%{transform:translateY(var(--d));opacity:.9}72%{transform:translateY(var(--d));opacity:0}100%{opacity:0}}
.ripple{opacity:0;transform-box:fill-box;transform-origin:center;animation:ripple ease-out infinite}
@keyframes ripple{0%,70%{opacity:0;transform:scale(.1)}72%{opacity:.9;transform:scale(.15)}100%{opacity:0;transform:scale(1)}}
.slideL{animation:slideL linear infinite}.slideR{animation:slideR linear infinite}
@keyframes slideL{to{transform:translateX(calc(var(--wl) * -1))}}
@keyframes slideR{from{transform:translateX(calc(var(--wl) * -1))}to{transform:translateX(0)}}
.blink{animation:blink 1.1s steps(1) infinite}@keyframes blink{50%{opacity:0}}
.rise{animation:rise 1s ease-out backwards}@keyframes rise{from{opacity:0;transform:translateY(10px)}}
</style>
<g clip-path="url(#card)">
<rect width="${W}" height="${H}" fill="url(#sky)"/>
<ellipse cx="500" cy="140" rx="330" ry="70" fill="#38bdf8" fill-opacity="0.16" filter="url(#soft)"/>
${code(40, "start", ['<tspan fill="#c4b5fd">const</tspan> agent = connect(tools);', '<tspan fill="#c4b5fd">await</tspan> sent.send(message);'])}
${code(W - 40, "end", ['{ "status": "shipped" }', '$ git push origin main'])}
${drops}
<text class="mono rise" x="500" y="86" text-anchor="middle" font-size="17" letter-spacing="2" fill="#7dd3fc">&gt; hello, world<tspan class="blink">_</tspan></text>
<text class="rise" x="500" y="162" text-anchor="middle" font-size="86" font-weight="800" letter-spacing="-1.5" fill="url(#ink)" style="animation-delay:.15s">${NAME}</text>
<text class="rise" x="500" y="200" text-anchor="middle" font-size="21" fill="#b6c9dd" style="animation-delay:.3s">${esc(TAGLINE)}</text>
<path class="slideL" d="${wave(500, 12, WATER)}" fill="url(#w1)" fill-opacity="0.42" style="--wl:500px;animation-duration:16s"/>
<path class="slideR" d="${wave(400, 9, WATER + 20)}" fill="#0ea5e9" fill-opacity="0.38" style="--wl:400px;animation-duration:11s"/>
<path class="slideL" d="${wave(250, 7, WATER + 40)}" fill="#22d3ee" fill-opacity="0.3" style="--wl:250px;animation-duration:7s"/>
</g>
<rect x="0.5" y="0.5" width="${W - 1}" height="${H - 1}" rx="14" fill="none" stroke="#30363d"/>`;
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

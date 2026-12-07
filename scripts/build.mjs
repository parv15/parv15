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

// Hero banner: a terminal window with falling code, an ASCII name, drips and a moving water line.
// It is fully deterministic (seeded random numbers) so the daily refresh never commits a change for it.
const ASCII_NAME = ["    ____  ___    ____ _    __   __  ______________________    __","   / __ \\/   |  / __ \\ |  / /  /  |/  /  _/_  __/_  __/   |  / /","  / /_/ / /| | / /_/ / | / /  / /|_/ // /  / /   / / / /| | / /"," / ____/ ___ |/ _, _/| |/ /  / /  / // /  / /   / / / ___ |/ /___","/_/   /_/  |_/_/ |_| |___/  /_/  /_/___/ /_/   /_/ /_/  |_/_____/"];
const TAGLINE = "Product developer · Full stack · AI agents and APIs";

function banner() {
  const W = 1000, H = 340, WATER = 292, DROP_FROM = 190;
  let seed = 15;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const f1 = n => Math.round(n * 10) / 10;

  // Falling code: one column of glyphs every 20px, brightest at the bottom (the head).
  const GLYPHS = "01{}[]()<>/=;$#&*+-_|\\~^%@";
  let rain = "";
  for (let i = 0; i < 50; i++) {
    const len = 6 + Math.floor(rnd() * 11), x = 10 + i * 20, y0 = Math.floor(rnd() * (H - len * 16));
    const dur = f1(6 + rnd() * 7), delay = f1(-rnd() * dur);
    let spans = "";
    for (let k = 0; k < len; k++) {
      const head = k === len - 1, op = head ? 0.95 : f1(0.06 + (k / len) * 0.45);
      spans += `<tspan x="${x}" dy="${k ? 16 : 0}" fill="${head ? "#e0f7ff" : "#38bdf8"}" fill-opacity="${op}">${esc(GLYPHS[Math.floor(rnd() * GLYPHS.length)])}</tspan>`;
    }
    rain += `<text class="fall" style="--a:${-(y0 + len * 16)}px;--b:${H - y0}px;animation-duration:${dur}s;animation-delay:${delay}s" y="${y0 + 12}">${spans}</text>`;
  }

  // Drips from under the name, each with a ripple on the water line.
  let drips = "";
  [160, 290, 420, 560, 690, 820].forEach(x => {
    const dur = f1(3.4 + rnd() * 2.4), delay = f1(-rnd() * dur);
    const t = `animation-duration:${dur}s;animation-delay:${delay}s`;
    drips += `<ellipse class="drop" cx="${x}" cy="${DROP_FROM}" rx="2.2" ry="3.6" fill="#7dd3fc" style="--d:${WATER + 4 - DROP_FROM}px;${t}"/>`
      + `<ellipse class="ripple" cx="${x}" cy="${WATER + 4}" rx="28" ry="5" fill="none" stroke="#7dd3fc" stroke-width="1.2" style="${t}"/>`;
  });

  // Two water layers; each path is a whole number of wavelengths wide and slides one wavelength per loop.
  const wave = (wl, amp, y) => {
    let d = `M0 ${y} Q${wl / 4} ${y - amp} ${wl / 2} ${y}`;
    for (let x = wl; x <= 1500; x += wl / 2) d += ` T${x} ${y}`;
    return d;
  };
  const crest = wave(250, 6, WATER), crest2 = wave(200, 4, WATER + 10);

  // ASCII name, laid out on a fixed grid so every font draws it at the same width.
  const CW = 10.8, COLS = Math.max(...ASCII_NAME.map(l => l.length)), x0 = (W - COLS * CW) / 2;
  const ascii = ASCII_NAME.map((l, i) => `<text class="mono" xml:space="preserve" x="${f1(x0)}" y="${98 + i * 21}" font-size="18" textLength="${f1(l.length * CW)}" lengthAdjust="spacing" fill="url(#ink)">${esc(l)}</text>`).join("");

  const tw = f1((TAGLINE.length + 2) * 10.2), tx = f1((W - tw) / 2);
  const body = `
<defs>
<clipPath id="panel"><rect width="${W}" height="${H}" rx="14"/></clipPath>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1220"/><stop offset="1" stop-color="#07101e"/></linearGradient>
<linearGradient id="ink" gradientUnits="userSpaceOnUse" x1="${f1(x0)}" y1="0" x2="${f1(x0 + 300)}" y2="0" spreadMethod="reflect"><stop offset="0" stop-color="#7dd3fc"/><stop offset="0.5" stop-color="#38bdf8"/><stop offset="1" stop-color="#a5b4fc"/><animateTransform attributeName="gradientTransform" type="translate" from="0 0" to="600 0" dur="9s" repeatCount="indefinite"/></linearGradient>
<linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0ea5e9" stop-opacity="0.22"/><stop offset="1" stop-color="#0369a1" stop-opacity="0.5"/></linearGradient>
<radialGradient id="calm" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#0b1220" stop-opacity="0.92"/><stop offset="0.7" stop-color="#0b1220" stop-opacity="0.7"/><stop offset="1" stop-color="#0b1220" stop-opacity="0"/></radialGradient>
<filter id="glow" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="typed"><rect class="typed" x="${tx}" y="200" width="${tw}" height="30" style="transform-origin:${tx}px 0"/></clipPath>
</defs>
<style>
.mono{font-family:ui-monospace,SFMono-Regular,"SF Mono",Menlo,Consolas,"Liberation Mono",monospace}
.fall{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:14px;animation:fall linear infinite}
@keyframes fall{from{transform:translateY(var(--a))}to{transform:translateY(var(--b))}}
.drop{opacity:0;animation:drip cubic-bezier(.5,0,1,.6) infinite}
@keyframes drip{0%{transform:translateY(0);opacity:0}8%{opacity:1}68%{transform:translateY(var(--d));opacity:1}70%{transform:translateY(var(--d));opacity:0}100%{opacity:0}}
.ripple{opacity:0;transform-box:fill-box;transform-origin:center;animation:ripple ease-out infinite}
@keyframes ripple{0%,68%{opacity:0;transform:scale(.1)}70%{opacity:.9;transform:scale(.15)}100%{opacity:0;transform:scale(1)}}
.w1{animation:flow1 7s linear infinite}.w2{animation:flow2 5s linear infinite}
@keyframes flow1{to{transform:translateX(-250px)}}
@keyframes flow2{from{transform:translateX(-200px)}to{transform:translateX(0)}}
.typed{animation:type 2.6s steps(53) .8s backwards}
@keyframes type{from{transform:scaleX(0)}}
.blink{animation:blink 1.1s steps(1) infinite}@keyframes blink{50%{opacity:0}}
.pulse{animation:pulse 2s ease-in-out infinite}@keyframes pulse{50%{opacity:.25}}
</style>
<g clip-path="url(#panel)">
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<g>${rain}</g>
<ellipse cx="${W / 2}" cy="150" rx="400" ry="120" fill="url(#calm)"/>
<rect width="${W}" height="34" fill="#111827" fill-opacity="0.85"/>
<line x1="0" y1="34" x2="${W}" y2="34" stroke="#1f2937"/>
<circle cx="22" cy="17" r="5" fill="#ff5f57"/><circle cx="42" cy="17" r="5" fill="#febc2e"/><circle cx="62" cy="17" r="5" fill="#28c840"/>
<text class="mono" x="${W / 2}" y="21" text-anchor="middle" font-size="12" fill="#8b949e">parv@dev: ~/parv15</text>
<circle class="pulse" cx="920" cy="17" r="3.5" fill="#3fb950"/><text class="mono" x="930" y="21" font-size="12" fill="#8b949e">online</text>
<text class="mono" x="36" y="64" font-size="14"><tspan fill="#3fb950">parv@dev</tspan><tspan fill="#8b949e">:</tspan><tspan fill="#58a6ff">~</tspan><tspan fill="#8b949e">$ </tspan><tspan fill="#e6edf3">whoami</tspan><tspan class="blink" fill="#7dd3fc">_</tspan></text>
<g filter="url(#glow)">${ascii}</g>
${drips}
<g clip-path="url(#typed)"><text class="mono" x="${W / 2}" y="222" text-anchor="middle" font-size="17" textLength="${tw}" lengthAdjust="spacing" fill="#c9d1d9"><tspan fill="#38bdf8">&gt; </tspan>${esc(TAGLINE)}</text></g>
<rect class="blink" x="${f1(tx + tw + 4)}" y="208" width="9" height="17" fill="#7dd3fc"/>
<rect x="0" y="${WATER}" width="${W}" height="${H - WATER}" fill="url(#deep)"/>
<path class="w1" d="${crest} V${H + 20} H0 Z" fill="#38bdf8" fill-opacity="0.2" stroke="#7dd3fc" stroke-opacity="0.55" stroke-width="1.2"/>
<path class="w2" d="${crest2} V${H + 20} H0 Z" fill="#0ea5e9" fill-opacity="0.18"/>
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

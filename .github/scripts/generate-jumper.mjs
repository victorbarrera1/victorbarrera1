// Draws the GitHub contribution graph as an animated SVG: a pixel robot hops
// across it week by week, landing on the busiest day of each week, and every
// cell it lands on flashes gold. Writes jumper.svg (light) and jumper-dark.svg.
//
// Usage: GITHUB_TOKEN=... GITHUB_USER=... node generate-jumper.mjs <out-dir>
// No dependencies; needs Node 18+ for fetch.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const outDir = process.argv[2] || "dist";
const user = process.env.GITHUB_USER;
const token = process.env.GITHUB_TOKEN;
if (!user || !token) {
  console.error("GITHUB_USER and GITHUB_TOKEN are required");
  process.exit(1);
}

// ---------- data ----------

const query = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date weekday contributionCount contributionLevel } }
      }
    }
  }
}`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query, variables: { login: user } }),
});
const json = await res.json();
if (!res.ok || json.errors) {
  console.error("GitHub API error:", JSON.stringify(json.errors || json));
  process.exit(1);
}
const calendar = json.data.user.contributionsCollection.contributionCalendar;
const weeks = calendar.weeks.map((w) => w.contributionDays);

const LEVEL = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };

// ---------- layout ----------

const CELL = 11;
const PITCH = 15;
const PAD_X = 16;
const TOP = 40; // room above the grid for the hops
const width = PAD_X * 2 + weeks.length * PITCH - (PITCH - CELL);
const height = TOP + 7 * PITCH + 12;

const cellX = (w) => PAD_X + w * PITCH;
const cellY = (d) => TOP + d * PITCH;

// One landing per week: the busiest day (ties go to the earliest weekday).
// Empty weeks land on their last day so the robot still walks the whole year.
const hops = weeks.map((days, w) => {
  let best = days[days.length - 1];
  for (const d of days) if (d.contributionCount > best.contributionCount) best = d;
  return { w, d: best.weekday, x: cellX(w) + CELL / 2, y: cellY(best.weekday) + 3 };
});

// ---------- timing ----------

const DWELL = 0.1; // seconds standing on a cell
const AIR = 0.26; // seconds in the air
const STEP = DWELL + AIR;
const END_STEPS = 5; // pause at the end, in whole steps so the squash stays in sync
const T = (hops.length + END_STEPS) * STEP; // full loop in seconds
const pct = (s) => ((s / T) * 100).toFixed(3) + "%";
const r = (n) => Math.round(n * 100) / 100;

// Robot path: stand, rise to an apex halfway, fall onto the next cell.
const UP = "cubic-bezier(.25,.6,.5,1)";
const DOWN = "cubic-bezier(.5,0,.75,.4)";
const HOLD = "linear";
let path = "";
hops.forEach((h, i) => {
  const t = i * STEP;
  path += `${pct(t)}{transform:translate(${r(h.x)}px,${r(h.y)}px);animation-timing-function:${HOLD}}`;
  const next = hops[i + 1];
  if (!next) return;
  path += `${pct(t + DWELL)}{transform:translate(${r(h.x)}px,${r(h.y)}px);animation-timing-function:${UP}}`;
  const apexY = Math.min(h.y, next.y) - 20;
  path += `${pct(t + DWELL + AIR / 2)}{transform:translate(${r((h.x + next.x) / 2)}px,${r(apexY)}px);animation-timing-function:${DOWN}}`;
});
const last = hops[hops.length - 1];
path += `100%{transform:translate(${r(last.x)}px,${r(last.y)}px)}`;

// Fade in at the start, fade out after the last landing.
const lastLand = (hops.length - 1) * STEP;
const fade = `0%{opacity:0}${pct(0.25)}{opacity:1}${pct(lastLand + 0.4)}{opacity:1}${pct(lastLand + 0.9)}{opacity:0}100%{opacity:0}`;

// ---------- sprite ----------

// 9x9 pixel robot. G antenna tip, K outline, P body, V visor, W eyes.
const SPRITE = [
  "....G....",
  "....K....",
  "..KKKKK..",
  ".KPPPPPK.",
  ".KVVVVVK.",
  ".KVWVWVK.",
  ".KPPPPPK.",
  "..KPPPK..",
  "..K...K..",
];
const PX = 2;
const SPRITE_COLORS = { G: "#f5c542", K: "#2d1b4e", P: "#9945ff", V: "#14f195", W: "#ffffff" };
let sprite = "";
SPRITE.forEach((row, y) =>
  [...row].forEach((c, x) => {
    if (c !== ".") sprite += `<rect x="${x * PX}" y="${y * PX}" width="${PX}" height="${PX}" fill="${SPRITE_COLORS[c]}"/>`;
  }),
);
const SW = SPRITE[0].length * PX;
const SH = SPRITE.length * PX;

// ---------- render ----------

const THEMES = {
  light: { file: "jumper.svg", cells: ["#ebedf0", "#9be9a8", "#40c463", "#30a14e", "#216e39"], flash: "#f5c542" },
  dark: { file: "jumper-dark.svg", cells: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"], flash: "#f5c542" },
};

function render(theme) {
  let cells = "";
  weeks.forEach((days, w) =>
    days.forEach((d) => {
      cells += `<rect x="${cellX(w)}" y="${cellY(d.weekday)}" width="${CELL}" height="${CELL}" rx="2" fill="${theme.cells[LEVEL[d.contributionLevel]]}"/>`;
    }),
  );

  // A gold overlay on each landing cell, flashing when the robot lands.
  let flashes = "";
  hops.forEach((h, i) => {
    flashes += `<rect class="f" style="animation-delay:${r(i * STEP)}s" x="${cellX(h.w)}" y="${cellY(h.d)}" width="${CELL}" height="${CELL}" rx="2"/>`;
  });
  const flashEnd = ((1.4 / T) * 100).toFixed(3);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${calendar.totalContributions} contributions in the last year, with a pixel robot hopping across the graph">
<style>
.f{fill:${theme.flash};opacity:0;animation:flash ${r(T)}s linear infinite}
@keyframes flash{0%{opacity:.95}${flashEnd}%{opacity:0}100%{opacity:0}}
.bot{animation:path ${r(T)}s infinite,fade ${r(T)}s linear infinite}
@keyframes path{${path}}
@keyframes fade{${fade}}
.body{transform-box:fill-box;transform-origin:50% 100%;animation:squash ${STEP}s linear infinite}
@keyframes squash{0%{transform:scale(1.15,.8)}${((DWELL / STEP) * 100).toFixed(1)}%{transform:scale(1,1)}55%{transform:scale(.92,1.08)}100%{transform:scale(1,1)}}
@media (prefers-reduced-motion:reduce){.bot,.body,.f{animation:none}.bot{transform:translate(${r(last.x)}px,${r(last.y)}px)}}
</style>
${cells}
${flashes}
<g class="bot"><g transform="translate(${-SW / 2},${-SH})"><g class="body">${sprite}</g></g></g>
</svg>`;
}

mkdirSync(outDir, { recursive: true });
for (const theme of Object.values(THEMES)) {
  writeFileSync(join(outDir, theme.file), render(theme));
  console.log(`wrote ${join(outDir, theme.file)}`);
}
console.log(`${calendar.totalContributions} contributions, ${weeks.length} weeks, loop ${r(T)}s`);

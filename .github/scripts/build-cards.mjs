// Builds the README cards as SVGs in assets/: a dark "spec sheet" look,
// monospace type and one accent colour. Edit the content below and run:
//   node .github/scripts/build-cards.mjs
// No dependencies. The activity card is built daily by generate-jumper.mjs.

import { mkdirSync, writeFileSync } from "node:fs";

const OUT = "assets";
const W = 840;
const ACC = "#f2b84b"; // accent (gold, for the 1st place)
const INK = "#e6e9ee";
const DIM = "rgba(230,233,238,.55)";
const BG = "#1d2024";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Greedy word wrap by character count (the type is monospace).
function wrap(text, max) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && (line + " " + word).length > max) {
      lines.push(line);
      line = word;
    } else line = line ? line + " " + word : word;
  }
  if (line) lines.push(line);
  return lines;
}

const BASE_STYLE = `
text{white-space:pre;font-family:'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;fill:${INK}}
.c{font-family:'IBM Plex Sans Condensed','Roboto Condensed','Arial Narrow',Arial,sans-serif;font-weight:700}
.d{fill:${DIM}}.a{fill:${ACC}}.k{fill:#14161a}
.h{font-size:9px;letter-spacing:1.6px}
.ln{fill:none;stroke:${INK};stroke-width:1.5}.al{fill:none;stroke:${ACC};stroke-width:1.5}
.dl{fill:none;stroke:${DIM};stroke-width:1}.dash{fill:none;stroke:${DIM};stroke-width:1;stroke-dasharray:3 4}
.cur{animation:bl 1.1s steps(1) infinite}@keyframes bl{50%{opacity:0}}`;

const REDUCED = `@media (prefers-reduced-motion:reduce){*{animation:none!important;opacity:1!important}}`;

function svg(h, label, body, extraStyle = "", reduced = REDUCED) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(label)}">
<style>${BASE_STYLE}${extraStyle}${reduced}</style>
<defs><pattern id="g" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M16 0H0V16" fill="none" stroke="rgba(230,233,238,.06)"/></pattern></defs>
<rect width="${W}" height="${h}" fill="${BG}"/><rect width="${W}" height="${h}" fill="url(#g)"/>
<rect class="ln" x="16" y="16" width="${W - 32}" height="${h - 32}"/>
${body}
</svg>
`;
}

// Section heading: accent label, dim note, dashed rule to the right edge.
function heading(y, label, note = "", end = W - 32) {
  const len = (label.length + (note ? note.length + 3 : 0)) * 6.9;
  return `<text class="a h" x="32" y="${y}">${esc(label)}${note ? `<tspan class="d"> · ${esc(note)}</tspan>` : ""}</text>
<line class="dash" x1="${32 + len + 12}" y1="${y - 3}" x2="${end}" y2="${y - 3}"/>`;
}

// A module box: id and status on top, big title, wrapped text, stack line.
function moduleBox(x, y, w, h, m) {
  const chars = Math.floor((w - 24) / 6.35);
  const lines = wrap(m.text, chars);
  const live = m.status.live;
  let s = `<rect class="ln" x="${x}" y="${y}" width="${w}" height="${h}"/>
<text class="d h" x="${x + 12}" y="${y + 18}" style="font-size:8.5px">${esc(m.id)}</text>
<text class="${live ? "a" : "d"} h" x="${x + w - 12}" y="${y + 18}" text-anchor="end" style="font-size:8.5px">${live ? "● " : "○ "}${esc(m.status.text)}</text>
<text class="c" x="${x + 12}" y="${y + 42}" style="font-size:18px;letter-spacing:.4px">${esc(m.title)}</text>`;
  lines.forEach((l, i) => (s += `<text x="${x + 12}" y="${y + 62 + i * 14}" style="font-size:10.5px">${esc(l)}</text>`));
  s += `<line class="dash" x1="${x + 12}" y1="${y + h - 28}" x2="${x + w - 12}" y2="${y + h - 28}"/>
<text class="d" x="${x + 12}" y="${y + h - 12}" style="font-size:10px">${esc(m.stack)}</text>`;
  return s;
}

function grid(cols, items, top, boxH) {
  const gap = 16;
  const w = (W - 64 - gap * (cols - 1)) / cols;
  return items.map((m, i) => moduleBox(32 + (i % cols) * (w + gap), top + Math.floor(i / cols) * (boxH + gap), w, boxH, m)).join("\n");
}

const cards = {};

// ---------- header ----------
{
  const chips = [
    ["IN", "linkedin.com/in/victorbarrera1"],
    ["GIT", "github.com/victorbarrera1"],
    ["WEB", "dokihardware.cl"],
  ];
  const facts = [
    ["FORMACIÓN", "Ing. Civil Inf. · UDP"],
    ["PAÍS", "Santiago, Chile"],
    ["AHORA", "DokiHardware · EIT"],
    ["LOGRO", "1° Chile · Dev3pack 2026"],
  ];
  let b = `<text class="d h" x="32" y="46">SPEC · VB-001</text>
<text class="c" x="32" y="104" style="font-size:46px;letter-spacing:.5px">VICTOR <tspan class="a">BARRERA</tspan></text>
<text class="c" x="32" y="136" style="font-size:19px;font-weight:600">Full stack + agentes de IA que la gente usa de verdad<tspan class="a cur"> ▌</tspan></text>`;
  chips.forEach(([k, v], i) => {
    const y = 34 + i * 22;
    b += `<rect x="568" y="${y}" width="40" height="15" fill="${ACC}"/><text class="k" x="588" y="${y + 11}" text-anchor="middle" style="font-weight:700;font-size:10px">${k}</text><text x="616" y="${y + 11}" style="font-size:10.5px">${esc(v)}</text>`;
  });
  const fw = 776 / facts.length;
  b += `<rect class="ln" x="32" y="160" width="776" height="44"/>`;
  facts.forEach(([k, v], i) => {
    const x = 32 + i * fw;
    if (i) b += `<line class="dl" x1="${x}" y1="160" x2="${x}" y2="204"/>`;
    b += `<text class="d h" x="${x + 12}" y="176" style="font-size:8.5px">${k}</text><text x="${x + 12}" y="194" style="font-size:11.5px">${esc(v)}</text>`;
  });
  b += `<rect class="tr" x="32" y="208" width="776" height="1.5" fill="${ACC}"/>`;
  cards.header = svg(
    232,
    "Victor Barrera. Full stack y agentes de IA. Estudiante de Ingeniería Civil en Informática y Telecomunicaciones en la UDP, Santiago, Chile. Fundador de DokiHardware. Primer lugar en Chile en la Dev3pack Global Hackathon 2026.",
    b,
    `.tr{transform-box:fill-box;transform-origin:left;animation:tr 1.6s cubic-bezier(.2,.8,.2,1) both}@keyframes tr{from{transform:scaleX(0)}}`,
  );
}

// ---------- hackathon (animated demo) ----------
{
  // Left: the voice call. Right: the Solana program checking the family's rules.
  const T = 14; // seconds per loop
  const at = {}; // class name → % when it appears
  const show = (cls, pct) => (at[cls] = pct);

  const L = { x: 32, y: 64, w: 456, h: 276 }; // voice panel
  const R = { x: 524, y: 64, w: 284, h: 276 }; // solana panel
  const lx = L.x + 16;
  const lr = L.x + L.w - 16;

  let b = `<text class="a h" x="32" y="46">HACKATÓN · 1ER LUGAR CHILE</text>
<text class="d h" x="${W - 32}" y="46" text-anchor="end">DEV3PACK GLOBAL HACKATHON · 27–29 NOV 2026</text>`;

  // voice panel
  b += `<rect class="ln" x="${L.x}" y="${L.y}" width="${L.w}" height="${L.h}"/>
<text class="d h" x="${lx}" y="${L.y + 22}">VOZ · AGENTE ELEVENLABS</text>
<text class="d h" x="${lr - 14}" y="${L.y + 22}" text-anchor="end">EN LLAMADA</text><circle class="live" cx="${lr - 4}" cy="${L.y + 19}" r="4" fill="${ACC}"/>`;

  const wave = (x, y) => {
    const hs = [10, 18, 24, 14, 20];
    return `<g>${hs.map((h, i) => `<rect class="w" x="${x + i * 6}" y="${y - h / 2}" width="3" height="${h}" fill="${ACC}"/>`).join("")}</g>`;
  };
  // The person speaks: a filled pill on the right with a voice wave.
  const person = (cls, y, text, w) => {
    const x = lr - w;
    return `<g class="s ${cls}">${wave(x - 38, y + 15)}<rect x="${x}" y="${y}" width="${w}" height="30" rx="15" fill="${ACC}"/><text class="k" x="${x + w / 2}" y="${y + 19.5}" text-anchor="middle" style="font-size:12.5px;font-weight:600">${esc(text)}</text></g>`;
  };
  // The agent answers: an outlined pill on the left.
  const agent = (cls, y, text, w) =>
    `<g class="s ${cls}"><rect class="ln" x="${lx}" y="${y}" width="${w}" height="30" rx="15"/><text x="${lx + 18}" y="${y + 19.5}" style="font-size:12px">${esc(text)}</text></g>`;

  b += person("p1", L.y + 36, "Necesito mi losartán", 196);
  show("p1", 4);
  b += agent("g1", L.y + 76, "Comparo precios con stock…", 236);
  show("g1", 12);
  b += `<g class="s o1"><rect class="al" x="${lx}" y="${L.y + 116}" width="${lr - lx}" height="30"/>
<text class="c" x="${lx + 14}" y="${L.y + 136}" style="font-size:14px">Cruz Verde</text>
<text class="a c" x="${lx + 250}" y="${L.y + 136}" text-anchor="end" style="font-size:14px">$1.890</text>
<text class="a" x="${lr - 14}" y="${L.y + 135}" text-anchor="end" style="font-size:11.5px">✓ con stock</text></g>
<g class="s o2"><text class="d" x="${lx + 14}" y="${L.y + 166}" style="font-size:12px">Salcobrand</text>
<text class="d" x="${lx + 250}" y="${L.y + 166}" text-anchor="end" style="font-size:12px">$2.287</text>
<text class="d" x="${lr - 14}" y="${L.y + 166}" text-anchor="end" style="font-size:11.5px">+21%</text></g>`;
  show("o1", 20);
  show("o2", 23);
  b += agent("g2", L.y + 182, "Cruz Verde, $1.890. ¿Lo compro?", 280);
  show("g2", 31);
  b += person("p2", L.y + 226, "Sí", 90);
  show("p2", 40);

  // arrow between the panels
  const ay = L.y + L.h / 2;
  b += `<g class="s ar"><line class="al" x1="${L.x + L.w + 6}" y1="${ay}" x2="${R.x - 6}" y2="${ay}"/><path class="al" d="M${R.x - 12} ${ay - 5}L${R.x - 6} ${ay}L${R.x - 12} ${ay + 5}"/></g>`;
  show("ar", 44);

  // solana panel: the 8 rules the program checks before every payment
  const rules = [
    "política no pausada",
    "agente autorizado",
    "farmacia permitida",
    "medicamento permitido",
    "monto mayor a cero",
    "bajo el tope por compra",
    "dentro del presupuesto",
    "saldo mínimo en el vault",
  ];
  const rx = R.x + 16;
  const rr = R.x + R.w - 16;
  b += `<rect class="ln" x="${R.x}" y="${R.y}" width="${R.w}" height="${R.h}"/>
<text class="d h" x="${rx}" y="${R.y + 22}">PROGRAMA SOLANA · 8 REGLAS</text>`;
  rules.forEach((rule, i) => {
    const y = R.y + 46 + i * 19;
    b += `<text class="d" x="${rx}" y="${y}" style="font-size:11px">${esc(rule)}</text><text class="a s r${i}" x="${rr}" y="${y}" text-anchor="end" style="font-size:12px">✓</text>`;
    show(`r${i}`, 48 + i * 2.6);
  });
  const by = R.y + 46 + rules.length * 19 + 6;
  b += `<text class="d h" x="${rx}" y="${by}">PRESUPUESTO DEL MES</text>
<rect x="${rx}" y="${by + 7}" width="${rr - rx}" height="7" fill="rgba(230,233,238,.12)"/>
<rect class="bud" x="${rx}" y="${by + 7}" width="${rr - rx}" height="7" fill="${ACC}"/>
<g class="s pay"><rect x="${rx}" y="${by + 22}" width="${rr - rx}" height="34" fill="${ACC}"/>
<text class="k" x="${rx + 10}" y="${by + 36}" style="font-size:11px;font-weight:700">PAGADO · devnet</text>
<text class="k" x="${rx + 10}" y="${by + 50}" style="font-size:10.5px">tx 5h2hEx…dWuA</text>
<text class="k" x="${rr - 10}" y="${by + 44}" text-anchor="end" style="font-size:14px">✓</text></g>`;
  show("pay", 74);

  // tagline + facts strip
  const fy = L.y + L.h + 34;
  b += `<text class="d h" x="32" y="${L.y + L.h + 20}">LA IA PROPONE · LA FAMILIA PONE LAS REGLAS · SOLANA LAS HACE CUMPLIR</text>`;
  const facts = [
    ["PREMIO", "US$500 + aceleradora"],
    ["EQUIPO", "Kizaso · 4 personas"],
    ["STACK", "Solana · ElevenLabs"],
    ["RED", "Solana devnet"],
  ];
  const fw = 776 / facts.length;
  b += `<rect class="ln" x="32" y="${fy}" width="776" height="44"/>`;
  facts.forEach(([k, v], i) => {
    const x = 32 + i * fw;
    if (i) b += `<line class="dl" x1="${x}" y1="${fy}" x2="${x}" y2="${fy + 44}"/>`;
    b += `<text class="d h" x="${x + 12}" y="${fy + 16}" style="font-size:8.5px">${k}</text><text x="${x + 12}" y="${fy + 34}" style="font-size:11.5px">${esc(v)}</text>`;
  });

  let style = `.s{opacity:0;animation:${T}s linear infinite}`;
  for (const [cls, p] of Object.entries(at)) {
    style += `.${cls}{animation-name:k${cls}}@keyframes k${cls}{0%,${p}%{opacity:0}${p + 1.5}%,93%{opacity:1}97%,100%{opacity:0}}`;
  }
  style += `.bud{transform-box:fill-box;transform-origin:left;animation:bud ${T}s linear infinite}
@keyframes bud{0%,73%{transform:scaleX(.58)}78%,100%{transform:scaleX(.7)}}
.w{transform-box:fill-box;transform-origin:center;animation:wv .5s ease-in-out infinite alternate}
.w:nth-child(2){animation-delay:-.2s}.w:nth-child(3){animation-delay:-.35s}.w:nth-child(4){animation-delay:-.1s}.w:nth-child(5){animation-delay:-.3s}
@keyframes wv{from{transform:scaleY(.35)}to{transform:scaleY(1)}}
.live{animation:lv 1.2s steps(1) infinite}@keyframes lv{50%{opacity:.25}}`;

  cards.hackathon = svg(
    fy + 44 + 32,
    "Demo de Remedio Seguro, primer lugar en Chile en la Dev3pack Global Hackathon 2026: la persona pide losartán por voz, el agente compara Cruz Verde (1.890 pesos, con stock) y Salcobrand (2.287), pregunta si comprar en Cruz Verde, recibe un sí, y el programa en Solana revisa sus 8 reglas antes de pagar en devnet. Premio: 500 dólares y aceleradora.",
    b,
    style,
  );
}

// ---------- in production ----------
{
  const items = [
    {
      id: "P-01",
      status: { live: true, text: "EN USO · UDP" },
      title: "ASISTENTE EIT UDP",
      text: "Chatbot que responde dudas de estudiantes sobre prácticas, titulación, reglamentos y bienestar. RAG 100% on-premise en el servidor GPU de la universidad: sin APIs externas ni fuga de datos.",
      stack: "Qwen 2.5 + BGE-M3 · Ollama · pgvector · React · Dokku",
    },
    {
      id: "P-02",
      status: { live: true, text: "PRODUCCIÓN" },
      title: "FARMACIA REAL",
      text: "Sitio full stack de farmacia: catálogo con stock por sucursal sincronizado con el ERP Lioren, panel admin, roles, cotización por WhatsApp y clasificación de consultas con IA.",
      stack: "React · TypeScript · Express · CF Workers · Supabase",
    },
    {
      id: "P-03",
      status: { live: true, text: "PRODUCCIÓN" },
      title: "ROAST COFFEE",
      text: "Sitio para una cafetería, entregado de punta a punta como proyecto de cliente. Rápido, orientado a SEO y a mostrar la carta.",
      stack: "Astro · JavaScript · CSS",
    },
    {
      id: "P-04",
      status: { live: true, text: "MI NEGOCIO" },
      title: "DOKIHARDWARE",
      text: "Sitios web para negocios locales (barberías, salones, restaurantes, farmacias, cafés) más diagnóstico y reparación de notebooks y PC.",
      stack: "Desarrollo web · SEO · Hardware",
    },
  ];
  const boxH = 140;
  cards.produccion = svg(
    64 + 2 * boxH + 16 + 32,
    "En producción: Asistente EIT UDP, chatbot con RAG on-premise; Farmacia Real, sitio full stack con stock por sucursal; Roast Coffee, sitio de cafetería en Astro; DokiHardware, mi negocio de desarrollo web y reparación de hardware.",
    heading(46, "EN PRODUCCIÓN", "4 SISTEMAS") + "\n" + grid(2, items, 60, boxH),
  );
}

// ---------- path (changelog) ----------
{
  const rows = [
    ["v2026.11", "nov 2026", "Dev3pack Global Hackathon · 1er lugar Chile", "Remedio Seguro: agente de voz + Solana. Premio US$500 + aceleradora.", true],
    ["v2026.07", "jul 2026", "Pitch · Seminario IA y Tecnologías Disruptivas", "Representé a Ingeniería UDP en el Reto de Pitch (Nodo Zero, MBA USACH)."],
    ["v2026.04", "abr 2026 – hoy", "Asistente virtual EIT UDP · creador", "RAG on-premise con Qwen 2.5 + BGE-M3, proyectado para 1.000+ estudiantes."],
    ["v2025", "2025 – hoy", "UDP · Ing. Civil en Informática y Telecomunicaciones", "Universidad Diego Portales, Santiago."],
    ["v2024.01", "ene 2024 – jul 2025", "Outlier · AI model trainer", "Fine-tuning y evaluación de LLMs multilingües (inglés y portugués → español)."],
    ["v2020", "2020 – hoy", "DokiHardware · fundador y desarrollador", "Sitios para negocios locales + diagnóstico y reparación de hardware."],
  ];
  const top = 60;
  const rh = 42;
  let b = heading(46, "CHANGELOG", "RECORRIDO") + `
<rect class="ln" x="32" y="${top}" width="776" height="${22 + rows.length * rh}"/>
<text class="d h" x="44" y="${top + 15}" style="font-size:8.5px">VERSIÓN</text><text class="d h" x="124" y="${top + 15}" style="font-size:8.5px">FECHA</text><text class="d h" x="262" y="${top + 15}" style="font-size:8.5px">CAMBIO</text>`;
  rows.forEach(([v, date, title, sub, hl], i) => {
    const y = top + 22 + i * rh;
    b += `<line class="dl" x1="32" y1="${y}" x2="808" y2="${y}"/>
<text class="a" x="44" y="${y + 18}" style="font-size:10.5px">${v}</text><text x="124" y="${y + 18}" style="font-size:10px">${esc(date)}</text>
<text class="c${hl ? " a" : ""}" x="262" y="${y + 18}" style="font-size:13.5px;font-weight:600">${esc(title)}</text>
<text class="d" x="262" y="${y + 33}" style="font-size:10px">${esc(sub)}</text>`;
  });
  cards.recorrido = svg(
    top + 22 + rows.length * rh + 32,
    "Recorrido: noviembre 2026, primer lugar Chile en Dev3pack; julio 2026, pitch en el Seminario IA y Tecnologías Disruptivas; desde abril 2026, creador del Asistente EIT UDP; desde 2025, Ingeniería Civil en Informática y Telecomunicaciones en la UDP; desde 2020, fundador de DokiHardware; 2024 a 2025, AI model trainer en Outlier.",
    b,
  );
}

// ---------- stack ----------
{
  const cols = [
    ["FRONT", ["React", "Next.js", "Astro", "TypeScript", "Vite", "Tailwind CSS", "TanStack"]],
    ["BACK + DATOS", ["Node.js", "Express", "Cloudflare Workers", "Supabase", "PostgreSQL · pgvector", "Prisma", "SQLite"]],
    ["IA + INFRA", ["RAG · Ollama · Qwen", "ElevenLabs (voz)", "Firecrawl · Puppeteer", "Solana · Anchor", "Docker · Dokku", "Vercel · GitLab CI", "ESP32 · Raspberry Pi"]],
  ];
  const top = 60;
  const gap = 16;
  const cw = (776 - gap * 2) / 3;
  const ch = 30 + 7 * 18 + 8;
  let b = heading(46, "DEPENDENCIAS", "USO DIARIO");
  cols.forEach(([name, items], c) => {
    const x = 32 + c * (cw + gap);
    b += `<rect class="ln" x="${x}" y="${top}" width="${cw}" height="${ch}"/>
<text class="h" x="${x + 12}" y="${top + 18}" style="font-size:9.5px">${esc(name)}</text><text class="a h" x="${x + cw - 12}" y="${top + 18}" text-anchor="end">0${c + 1}</text>
<line class="dl" x1="${x}" y1="${top + 26}" x2="${x + cw}" y2="${top + 26}"/>`;
    items.forEach((it, i) => {
      const y = top + 46 + i * 18;
      b += `<rect x="${x + 12}" y="${y - 7}" width="5" height="5" fill="${ACC}"/><text x="${x + 24}" y="${y}" style="font-size:11px">${esc(it)}</text>`;
    });
  });
  const ly = top + ch + 16;
  const langs = [
    ["LENGUAJES", "TypeScript · JavaScript · Python · Java · C++ · SQL"],
    ["IDIOMAS", "Español nativo · Inglés avanzado · Portugués básico"],
  ];
  b += `<rect class="ln" x="32" y="${ly}" width="776" height="${langs.length * 22 + 8}"/>`;
  langs.forEach(([k, v], i) => {
    const y = ly + 19 + i * 22;
    b += `<text class="d h" x="44" y="${y}" style="font-size:8.5px">${k}</text><text x="140" y="${y}" style="font-size:11px">${esc(v)}</text>`;
  });
  cards.stack = svg(
    ly + langs.length * 22 + 8 + 32,
    "Stack. Front: React, Next.js, Astro, TypeScript, Vite, Tailwind CSS, TanStack. Back y datos: Node.js, Express, Cloudflare Workers, Supabase, PostgreSQL con pgvector, Prisma, SQLite. IA e infraestructura: RAG con Ollama y Qwen, ElevenLabs, Firecrawl, Puppeteer, Solana con Anchor, Docker, Dokku, Vercel, GitLab CI, ESP32, Raspberry Pi. Lenguajes: TypeScript, JavaScript, Python, Java, C++, SQL. Idiomas: español nativo, inglés avanzado, portugués básico.",
    b,
  );
}

// ---------- navidad (ASCII tree with colour-cycling lights) ----------
{
  const H = 552;
  const cx = W / 2;
  const panel = { x: 32, y: 64, w: 776, h: 456 };

  // One row per tier of branches. n is the number of characters inside `/_..._\`.
  // A few of those characters are lights instead of needles.
  const lightPlan = new Map([
    [3, [[1, "o"]]],
    [4, [[2, "@"]]],
    [5, [[3, "+"]]],
    [6, [[2, "O"]]],
    [7, [[4, "o"]]],
    [8, [[2, "@"], [5, "+"]]],
    [9, [[6, "O"]]],
    [10, [[3, "+"], [7, "o"]]],
    [11, [[4, "@"], [8, "o"]]],
  ]);

  const lights = [];
  const tree = []; // each row: [{ ch, cls }]

  // Star at the top.
  tree.push([{ ch: "*", cls: "star" }]);

  for (let n = 0; n <= 11; n++) {
    const inner = Array.from({ length: n }, (_, i) => ({ ch: "*", cls: i % 2 ? "nd2" : "nd" }));
    for (const [at, ch] of lightPlan.get(n) || []) {
      const cls = `lt${lights.length}`;
      lights.push({ cls, ch });
      inner[at] = { ch, cls: `lt ${cls}` };
    }

    const row = [{ ch: "/", cls: "br" }, { ch: "_", cls: "br" }];
    if (n === 0) {
      row.push({ ch: "\\", cls: "br" });
    } else {
      inner.forEach((c, i) => {
        row.push(c);
        if (i < n - 1) row.push({ ch: "_", cls: "br" });
      });
      row.push({ ch: "_", cls: "br" }, { ch: "\\", cls: "br" });
    }
    tree.push(row);
  }

  // Trunk.
  tree.push(["|", "|", "|"].map((ch) => ({ ch, cls: "trunk" })));
  tree.push(["|", "|", "|"].map((ch) => ({ ch, cls: "trunk" })));

  const textLine = (chars, y, cls = "") => {
    let s = `<text x="${cx}" y="${y}" text-anchor="middle" class="tree${cls ? ` ${cls}` : ""}" xml:space="preserve">`;
    for (const { ch, cls: c } of chars) {
      if (!c) s += ch === "&" ? "&amp;" : ch;
      else s += `<tspan class="${c}">${ch === "&" ? "&amp;" : ch}</tspan>`;
    }
    return s + "</text>";
  };

  let b = `<text class="a h" x="32" y="46">NAVIDAD · VB-XMAS</text>
<text class="d h" x="${W - 32}" y="46" text-anchor="end">SANTIAGO, CL · 25 DIC 2026</text>
<rect class="ln" x="${panel.x}" y="${panel.y}" width="${panel.w}" height="${panel.h}"/>
<defs><radialGradient id="halo"><stop offset="0" stop-color="#f2b84b" stop-opacity=".1"/><stop offset="1" stop-color="#f2b84b" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="${cx}" cy="292" rx="252" ry="208" fill="url(#halo)"/>
<text class="d h" x="48" y="86">ÁRBOL.ASCII · UTF-8</text>
<text class="d h" x="776" y="86" text-anchor="end">LUCES · ON</text>
<circle class="live" cx="787" cy="83" r="3.5" fill="${ACC}"/>`;

  // Faint ASCII snow on both sides of the tree.
  const flakes = [
    [64, 132, ".", "sn"], [116, 178, "+", "snw"], [78, 238, "'", "sn"], [152, 286, ".", "sn"],
    [92, 352, "+", "snw"], [170, 408, ".", "sn"], [196, 152, ".", "sn"], [58, 424, "'", "sn"],
    [674, 140, ".", "sn"], [748, 186, "+", "snw"], [700, 242, "'", "sn"], [772, 300, ".", "sn"],
    [664, 346, "+", "snw"], [724, 404, ".", "sn"], [638, 186, ".", "sn"], [782, 438, "'", "sn"],
  ];
  flakes.forEach(([x, y, ch, cls], i) => {
    const tw = i % 3 === 0 ? " tw" : "";
    b += `<text class="${cls}${tw}" x="${x}" y="${y}" text-anchor="middle" style="font-size:${i % 2 ? 12 : 10}px;${i % 3 === 0 ? `animation-delay:-${(i * 0.7).toFixed(1)}s` : ""}">${ch}</text>`;
  });

  b += "\n" + tree.map((row, i) => textLine(row, 118 + i * 23)).join("\n");
  b += `
<text class="cap" x="${cx}" y="478" text-anchor="middle">* FELIZ NAVIDAD *</text>
<text class="d h" x="${cx}" y="500" text-anchor="middle">VICTOR BARRERA · SANTIAGO DE CHILE</text>`;

  const delays = [-0.3, -1.7, -3.1, -0.9, -2.5, -4.3, -1.2, -3.7, -5.2, -2.0, -4.8, -0.6];
  const durations = [6.4, 7.1, 6.8, 7.6, 6.2, 7.4, 6.6, 7.2, 6.9, 7.8, 6.5, 7.0];
  let lightStyle = `.tree{font-size:21px;letter-spacing:0}
.br{fill:#2a9d63}.nd{fill:#4ade80}.nd2{fill:#35b374}.trunk{fill:#9a6b3f}
.lt{fill:#ffd166;color:#ffd166;font-weight:700;filter:drop-shadow(0 0 4px currentColor);animation:xmas 7s linear infinite}
@keyframes xmas{0%,100%{fill:#ff4d4d;color:#ff4d4d}12.5%{fill:#ff8a3d;color:#ff8a3d}25%{fill:#ffd166;color:#ffd166}37.5%{fill:#7bf59a;color:#7bf59a}50%{fill:#4dd8ff;color:#4dd8ff}62.5%{fill:#5b8cff;color:#5b8cff}75%{fill:#b18cff;color:#b18cff}87.5%{fill:#ff7ad9;color:#ff7ad9}}
.star{fill:${ACC};font-size:26px;font-weight:700;filter:drop-shadow(0 0 8px rgba(242,184,75,.9));animation:starp 2.6s ease-in-out infinite alternate}
@keyframes starp{from{fill:${ACC}}to{fill:#fff2bf}}
.cap{fill:${ACC};font-size:18px;font-weight:600;letter-spacing:2.4px}
.sn{fill:rgba(230,233,238,.2)}.snw{fill:rgba(242,184,75,.32)}
.tw{animation:tw 5s ease-in-out infinite alternate}@keyframes tw{from{opacity:.2}to{opacity:.85}}
.live{animation:lv 1.2s steps(1) infinite}@keyframes lv{50%{opacity:.25}}`;
  lights.forEach((l, i) => {
    lightStyle += `.${l.cls}{animation-delay:${delays[i % delays.length]}s;animation-duration:${durations[i % durations.length]}s}`;
  });

  // With reduced motion the lights still change colour (slower, without twinkle or pulsing):
  // the colour cycle is the point of the card, so it is kept; blinking and pulsing are not.
  const REDUCED_XMAS = `@media (prefers-reduced-motion:reduce){.lt{animation-duration:14s!important}.star,.live,.tw{animation:none!important}.live,.tw{opacity:1!important}}`;

  cards.navidad = svg(
    H,
    "Árbol de Navidad en ASCII con luces que cambian de color, sobre un panel oscuro al estilo ficha técnica. Feliz Navidad de Victor Barrera, Santiago de Chile.",
    b,
    lightStyle,
    REDUCED_XMAS,
  );
}

mkdirSync(OUT, { recursive: true });
for (const [name, content] of Object.entries(cards)) {
  writeFileSync(`${OUT}/${name}.svg`, content);
  console.log(`wrote ${OUT}/${name}.svg`);
}

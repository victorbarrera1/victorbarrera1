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

function svg(h, label, body, extraStyle = "") {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(label)}">
<style>${BASE_STYLE}${extraStyle}${REDUCED}</style>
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

// ---------- hackathon (animated terminal) ----------
{
  // [prefix, text, class for text]; each line appears in turn, then the loop restarts.
  const LOG = [
    ["$", "remedio-seguro --politica invitado", "d"],
    ["voz", '"Necesito mi losartán"', ""],
    ["tool", 'search_prices("losartán 50 mg")', "d"],
    ["", "Cruz Verde      $1.890   ✓ con stock", "a"],
    ["", "Salcobrand      $2.287   +21%", "d"],
    ["tool", "propose_purchase → Cruz Verde · $1.890", "d"],
    ["voz", '"¿Lo compro?"  →  "Sí"', ""],
    ["solana", "agent_pay · 8/8 reglas de la familia ✓", ""],
    ["tx", "5h2hEx…dWuA · devnet · PAGADO", "a"],
  ];
  const T = 13; // seconds per loop
  const start = 6; // % before the first line
  const step = 7.5; // % between lines
  let style = `.s{opacity:0;animation:${T}s linear infinite}`;
  LOG.forEach((_, i) => {
    const on = start + i * step;
    style += `.l${i}{animation-name:l${i}}@keyframes l${i}{0%,${on}%{opacity:0}${on + 1.5}%,93%{opacity:1}97%,100%{opacity:0}}`;
  });
  const w = [32, 300];
  let b = heading(46, "HACKATÓN · 1ER LUGAR CHILE", "", W - 32 - 330) +
    `<text class="d h" x="${W - 32}" y="46" text-anchor="end">DEV3PACK GLOBAL HACKATHON · 27–29 NOV 2026</text>
<text class="c" x="32" y="86" style="font-size:30px;letter-spacing:.5px">REMEDIO <tspan class="a">SEGURO</tspan></text>`;
  wrap("Un agente de voz compra remedios para personas mayores, dentro de los límites que su familia fija en Solana. Si engañan a la IA, igual no puede pagar fuera de la política: las reglas viven on-chain.", 108).forEach(
    (l, i) => (b += `<text x="32" y="${110 + i * 15}" style="font-size:10.5px">${esc(l)}</text>`),
  );
  // terminal
  const ty = 146;
  const th = 44 + LOG.length * 17;
  b += `<rect class="ln" x="32" y="${ty}" width="776" height="${th}"/>
<rect x="32" y="${ty}" width="776" height="20" fill="rgba(230,233,238,.06)"/>
<circle cx="46" cy="${ty + 10}" r="3.5" fill="${ACC}"/><circle cx="58" cy="${ty + 10}" r="3.5" fill="${DIM}"/><circle cx="70" cy="${ty + 10}" r="3.5" fill="${DIM}"/>
<text class="d h" x="${W - 44}" y="${ty + 14}" text-anchor="end" style="font-size:8.5px">VOZ → PRECIOS → CONFIRMACIÓN → PAGO EN SOLANA</text>`;
  LOG.forEach(([p, t, c], i) => {
    const y = ty + 40 + i * 17;
    b += `<g class="s l${i}"><text class="a" x="48" y="${y}" style="font-size:11px">${esc(p)}</text><text class="${c}" x="${w[0] + 92}" y="${y}" style="font-size:11.5px">${esc(t)}</text></g>`;
  });
  b += `<text class="a cur" x="48" y="${ty + 40 + LOG.length * 17}" style="font-size:11px">▌</text>`;
  // facts strip
  const fy = ty + th + 14;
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
  cards.hackathon = svg(
    fy + 44 + 32,
    "Primer lugar en Chile en la Dev3pack Global Hackathon, 27 al 29 de noviembre de 2026, con Remedio Seguro: un agente de voz pide losartán, compara Cruz Verde (1.890 pesos) y Salcobrand (2.287), propone Cruz Verde, recibe un sí y paga en Solana devnet tras revisar las 8 reglas de la familia. Premio: 500 dólares y aceleradora.",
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

// ---------- more projects ----------
{
  const items = [
    {
      id: "M-01",
      status: { live: true, text: "DEMO" },
      title: "SAVIA",
      text: "PWA para gestionar un invernadero: cultivos, sensores, historial y gráficos. Sesiones revocables y tests.",
      stack: "React · Express 5 · SQLite",
    },
    {
      id: "M-02",
      status: { live: true, text: "DEMO" },
      title: "ACT-IA + PASSLINK",
      text: "Agentes de IA para la docencia (feedback en entregas) y asistencia anti-fraude, con CREA-UDP.",
      stack: "TypeScript · Python · Multi-agente",
    },
    {
      id: "M-03",
      status: { live: false, text: "REPO" },
      title: "TURNOSCHILE",
      text: "Vigila horas en Registro Civil, SII o SEREMI y te avisa por correo cuando se libera una.",
      stack: "Next.js · Prisma · Puppeteer",
    },
    {
      id: "M-04",
      status: { live: false, text: "REPO" },
      title: "MALDOPS",
      text: "Clientes, ventas y campañas de ads (Meta, Google, TikTok) con capa de datos lista para API real.",
      stack: "Vite · Tailwind · Alpine.js",
    },
    {
      id: "M-05",
      status: { live: false, text: "REPO" },
      title: "INVERNADERO IOT",
      text: "Telemetría y control de riego y ventilación con sensores y alertas fuera de rango.",
      stack: "ESP32 · Raspberry Pi · Arduino",
    },
    {
      id: "M-06",
      status: { live: false, text: "REPO" },
      title: "EDA EN JAVA",
      text: "Web crawler y análisis empírico vs. teórico de estructuras de datos y algoritmos.",
      stack: "Java",
    },
  ];
  const boxH = 146;
  cards.proyectos = svg(
    64 + 2 * boxH + 16 + 32,
    "Más proyectos: Savia, PWA de invernadero; Act-IA y PassLink, agentes de IA para docencia; TurnosChile, monitor de horas para trámites; MaldOps, gestión de campañas; Invernadero IoT; laboratorios de estructuras de datos en Java.",
    heading(46, "MÁS PROYECTOS", "M-01 → M-06") + "\n" + grid(3, items, 60, boxH),
  );
}

// ---------- path (changelog) ----------
{
  const rows = [
    ["v2026.11", "nov 2026", "Dev3pack Global Hackathon · 1er lugar Chile", "Remedio Seguro: agente de voz + Solana. Premio US$500 + aceleradora.", true],
    ["v2026.07", "jul 2026", "Pitch · Seminario IA y Tecnologías Disruptivas", "Representé a Ingeniería UDP en el Reto de Pitch (Nodo Zero, MBA USACH)."],
    ["v2026.04", "abr 2026 – hoy", "Asistente virtual EIT UDP · creador", "RAG on-premise con Qwen 2.5 + BGE-M3, proyectado para 1.000+ estudiantes."],
    ["v2025", "2025 – hoy", "UDP · Ing. Civil en Informática y Telecomunicaciones", "Universidad Diego Portales, Santiago."],
    ["v2024.06", "2024 – hoy", "DokiHardware · fundador y desarrollador", "Sitios para negocios locales + diagnóstico y reparación de hardware."],
    ["v2024.01", "ene 2024 – jul 2025", "Outlier · AI model trainer", "Fine-tuning y evaluación de LLMs multilingües (inglés y portugués → español)."],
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
    "Recorrido: noviembre 2026, primer lugar Chile en Dev3pack; julio 2026, pitch en el Seminario IA y Tecnologías Disruptivas; desde abril 2026, creador del Asistente EIT UDP; desde 2025, Ingeniería Civil en Informática y Telecomunicaciones en la UDP; desde 2024, fundador de DokiHardware; 2024 a 2025, AI model trainer en Outlier.",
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

mkdirSync(OUT, { recursive: true });
for (const [name, content] of Object.entries(cards)) {
  writeFileSync(`${OUT}/${name}.svg`, content);
  console.log(`wrote ${OUT}/${name}.svg`);
}

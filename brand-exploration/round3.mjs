// Round 3 — fresh territories. No geometry from rounds 1–2.  Run: bun round3.mjs -> round3.html + svg/r3-*
import { writeFileSync, mkdirSync, rmSync } from "node:fs";

const f = (n) => +n.toFixed(2);
let uid = 0;
const nid = (p = "k") => `${p}${++uid}`;
const svg = (vb, inner, a = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f).join(" ")}" ${a}>${inner}</svg>`;
const sized = (s, h) => s.replace("<svg ", `<svg style="height:${h}px;width:auto;display:block" `);
const place = (p, s, cx, cy, extra = "") => {
  const [x, y, w, h] = p.vb;
  return `<g transform="translate(${f(cx - (x + w / 2) * s)} ${f(cy - (y + h / 2) * s)}) scale(${f(s)})${extra}">${p.inner}</g>`;
};

/** Lay glyphs out left to right. Glyph: { w, el, notches?: [[x,y]...][] } */
function setGlyphs(word, G, gap, kern = {}) {
  let x = 0, prev = null, out = "", notches = [];
  for (const ch of word) {
    if (prev) x += gap + (kern[prev + ch] ?? 0);
    const g = G[ch];
    out += `<g transform="translate(${f(x)} 0)">${g.el}</g>`;
    for (const n of g.notches ?? []) notches.push(n.map(([px, py]) => [px + x, py]));
    x += g.w;
    prev = ch;
  }
  return { w: x, inner: out, notches };
}

/* =========================================================== 01 DIE-CUT */
// Fat round lowercase, letters allowed to touch so the outline fuses into one sticker.
function fatLetters(S = 28) {
  const h = S / 2, B = 100 - h, T = h, G = {};
  const W = 112, rx = W / 2 - h, ry = 50 - h;
  G.o = { w: W, el: `<ellipse cx="${W / 2}" cy="50" rx="${rx}" ry="${ry}"/>` };
  const a = (40 * Math.PI) / 180;
  G.e = { w: W, el: `<path d="M${h} 50 H${W - h} A${rx} ${ry} 0 1 0 ${f(W / 2 + rx * Math.cos(a))} ${f(50 + ry * Math.sin(a))}"/>` };
  const nW = 92, ra = (nW - S) / 2;
  G.n = { w: nW, el: `<path d="M${h} ${B} V${T + ra} A${ra} ${ra} 0 0 1 ${nW - h} ${T + ra} V${B}"/>` };
  const ma = 30, mW = 4 * ma + S;
  G.m = { w: mW, el: `<path d="M${h} ${B} V${T + ma} A${ma} ${ma} 0 0 1 ${h + 2 * ma} ${T + ma} V${B} M${h + 2 * ma} ${T + ma} A${ma} ${ma} 0 0 1 ${mW - h} ${T + ma} V${B}"/>` };
  G.r = { w: 62, el: `<path d="M${h} ${B} V${T + 30} A30 30 0 0 1 ${h + 30} ${T} H${62 - h}"/>` };
  return G;
}

const dieCut = {
  id: "01", slug: "r3-diecut", name: "Die-cut", line: "Sticker culture: helmets, shop glass, toolboxes.",
  theme: { brand: "#FF6B35", ink: "#0E3B47", paper: "#FFF4EC", accent: "#0E5266" },
  word({ ink, outline = "#FFFFFF", shadow = true }) {
    const S = 28, G = fatLetters(S);
    const { w, inner } = setGlyphs("meron", G, -2, { er: 2, ro: -4 });
    const O = 30; // die-cut margin
    const sh = shadow ? `<g transform="translate(3 6)" fill="none" stroke="rgba(0,0,0,.16)" stroke-width="${S + O}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>` : "";
    return {
      vb: [-O / 2 - 4, -O / 2 - 4, w + O + 8, 100 + O + 14],
      inner:
        sh +
        (outline ? `<g fill="none" stroke="${outline}" stroke-width="${S + O}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>` : "") +
        `<g fill="none" stroke="${ink}" stroke-width="${S}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`,
    };
  },
  mark({ ink, outline = "#FFFFFF" }) {
    const S = 28, G = fatLetters(S), O = 30;
    const m = G.m.el;
    return {
      vb: [-24, -40, G.m.w + 48, 180],
      inner: `<g transform="rotate(-7 ${G.m.w / 2} 50)"><g transform="translate(3 6)" fill="none" stroke="rgba(0,0,0,.16)" stroke-width="${S + O}" stroke-linecap="round" stroke-linejoin="round">${m}</g><g fill="none" stroke="${outline}" stroke-width="${S + O}" stroke-linecap="round" stroke-linejoin="round">${m}</g><g fill="none" stroke="${ink}" stroke-width="${S}" stroke-linecap="round" stroke-linejoin="round">${m}</g></g>`,
    };
  },
  icon(t) { return iconWith(t.brand, this.mark({ ink: t.ink }), 0.78); },
  notes: {
    idea: "The wordmark <i>is</i> a sticker: fat, touching letters inside one white die-cut edge. It borrows from something riders and shop owners already do — slap stickers on helmets, tanks, toolboxes and shop glass — without drawing a motorcycle.",
    strengths: "Instant personality and recall. Unmistakably consumer, unmistakably local-retail, nothing like a bank. The die-cut edge doubles as the brand’s graphic device for promos and partner-shop decals.",
    weaknesses: "Loud and youthful; it may feel less trustworthy to older shop owners and could date like a trend. The shadow and white edge need a flat version for print and tiny sizes. Tangerine sits close to some big marketplace brands in PH.",
  },
};

/* =========================================================== 02 PRECISION */
// Tight grotesk with ink traps at every arch/stem crotch. Butt terminals.
function groteskLetters(S = 22) {
  const h = S / 2, G = {};
  const trap = (x, y) => [[x - 1.5, y - 16], [x + 6, y + 4], [x - 1.5, y + 4]];
  // n
  G.n = {
    w: 84,
    el: `<path d="M${h} 100 V0"/><path d="M${h} 64 C${h} 24 22 ${h} 44 ${h} C66 ${h} 73 26 73 48 V100"/>`,
    notches: [trap(h + h, 44)],
  };
  // m
  G.m = {
    w: 142,
    el: `<path d="M${h} 100 V0"/><path d="M${h} 64 C${h} 24 20 ${h} 40 ${h} C60 ${h} 71 24 71 46 V100"/><path d="M71 64 C71 24 80 ${h} 100 ${h} C120 ${h} 131 24 131 46 V100"/>`,
    notches: [trap(h + h, 44), trap(71 + h, 44)],
  };
  // o
  G.o = { w: 96, el: `<ellipse cx="48" cy="50" rx="${48 - h}" ry="${50 - h}"/>` };
  // e
  G.e = {
    w: 92,
    el: `<path d="M${h - 1} 53 H${92 - h}"/><path d="M${92 - h} 53 C${92 - h} 25 72 ${h} 46 ${h} C22 ${h} ${h} 28 ${h} 51 C${h} 76 25 ${100 - h} 48 ${100 - h} C64 ${100 - h} 76 94 82 80"/>`,
  };
  // r
  G.r = { w: 54, el: `<path d="M${h} 100 V0"/><path d="M${h} 64 C${h} 26 22 ${h} 44 ${h} H54"/>`, notches: [trap(h + h, 44)] };
  return G;
}

function groteskWord(ink, S = 22, gap = 7) {
  const G = groteskLetters(S);
  const { w, inner, notches } = setGlyphs("meron", G, gap, { er: 1, ro: -2, on: 1 });
  const m = nid();
  const mask = `<mask id="${m}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="${w + 20}" height="120"><rect x="-10" y="-10" width="${w + 20}" height="120" fill="#fff"/>${notches.map((p) => `<polygon points="${p.map((q) => q.join(",")).join(" ")}" fill="#000"/>`).join("")}</mask>`;
  return { w, inner: `${mask}<g mask="url(#${m})" fill="none" stroke="${ink}" stroke-width="${S}" stroke-linecap="butt" stroke-linejoin="miter">${inner}</g>` };
}

const precision = {
  id: "02", slug: "r3-precision", name: "Precision", line: "A grotesk with ink traps. Calm, exact, established.",
  theme: { brand: "#0E5266", ink: "#FFFFFF", paper: "#F4F6F5", accent: "#C8F25C" },
  word({ ink }) { const g = groteskWord(ink); return { vb: [-2, -2, g.w + 4, 104], inner: g.inner }; },
  mark({ ink }) {
    const G = groteskLetters(22), m = nid();
    const notches = G.m.notches;
    return {
      vb: [-2, -2, G.m.w + 4, 104],
      inner: `<mask id="${m}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="170" height="120"><rect x="-10" y="-10" width="170" height="120" fill="#fff"/>${notches.map((p) => `<polygon points="${p.map((q) => q.join(",")).join(" ")}" fill="#000"/>`).join("")}</mask><g mask="url(#${m})" fill="none" stroke="${ink}" stroke-width="22" stroke-linecap="butt">${G.m.el}</g><rect x="${G.m.w - 24}" y="-30" width="22" height="22" fill="${this.theme.accent}" />`,
    };
  },
  icon(t) {
    const G = groteskLetters(22), m = nid();
    const p = { vb: [-2, -2, G.m.w + 4, 104], inner: `<mask id="${m}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="170" height="120"><rect x="-10" y="-10" width="170" height="120" fill="#fff"/>${G.m.notches.map((q) => `<polygon points="${q.map((z) => z.join(",")).join(" ")}" fill="#000"/>`).join("")}</mask><g mask="url(#${m})" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="butt">${G.m.el}</g>` };
    return iconWith(t.brand, p, 0.6, `<rect x="66" y="22" width="12" height="12" fill="${t.accent}"/>`);
  },
  notes: {
    idea: "No symbol, no story — a carefully drawn lowercase that looks like it has been around for years. Ink traps at every crotch of the <b>m</b>, <b>n</b> and <b>r</b> give it a precise, engineered texture that rewards a second look; a single lime square is the only flourish.",
    strengths: "The most “established tech company” of the five. Ages well, scales cleanly, carries any future category, and sits comfortably next to big apps on a home screen.",
    weaknesses: "Quiet. Its distinctiveness lives in details (ink traps, tight spacing) that vanish below ~14 px, so recall depends on colour and consistency. Risks being called “nice but generic” in a quick review.",
  },
};

/* =========================================================== 03 FOLD */
// Abstract mark: three skewed panels — reads as a folded sheet, never as a pictogram.
function foldMark({ a = "#0E5266", b = "#5FB8C2", c = "#13788A" } = {}) {
  const d = 14;
  return {
    vb: [0, 0, 132, 112],
    inner:
      `<path d="M0 ${d} L44 0 V${112 - d} L0 112Z" fill="${a}"/>` +
      `<path d="M44 0 L88 ${d} V112 L44 ${112 - d}Z" fill="${b}"/>` +
      `<path d="M88 ${d} L132 0 V${112 - d} L88 112Z" fill="${c}"/>`,
  };
}


// Alternative abstract: three modular tiles — a quarter, a square, a half-pill.
function tilesMark({ a = "#0E5266", b = "#7CC7CF", c = "#FF8A5B" } = {}) {
  return {
    vb: [0, 0, 104, 104],
    inner:
      `<path d="M48 48 H0 A48 48 0 0 1 48 0 Z" fill="${a}"/>` +
      `<rect x="56" y="0" width="48" height="48" rx="11" fill="${b}"/>` +
      `<path d="M0 56 H80 A24 24 0 0 1 80 104 H0 Z" fill="${c}"/>`,
  };
}

const abstractMark = tilesMark;

const fold = {
  id: "03", slug: "r3-fold", name: "Modules", line: "Three tiles. No story required.",
  theme: { brand: "#0E5266", ink: "#FFFFFF", paper: "#EEF6F6", accent: "#5FB8C2" },
  word({ ink }) { const g = groteskWord(ink, 15, 9); return { vb: [-2, -2, g.w + 4, 104], inner: g.inner }; },
  mark(t, mono) {
    if (mono) return abstractMark({ a: mono, b: mono, c: mono });
    return abstractMark();
  },
  icon(t, dark = true) {
    return dark
      ? iconWith(t.brand, abstractMark({ a: "#FFFFFF", b: "#7FD0D8", c: "#FF8A5B" }), 0.6)
      : iconWith("#FFFFFF", abstractMark(), 0.6);
  },
  notes: {
    idea: "A purely abstract mark built from three modules — a quarter, a square and a half-pill — in petrol, mint and coral. It does not depict anything; it is a recognisable arrangement, the way great consumer marks are. The modules become a kit: patterns, stickers, loading states, category colours.",
    strengths: "Strong, warm app icon that stays legible at 20 px and looks like nothing else on a home screen. Feels like a confident consumer-tech company and gives Meron a colour system, not just a colour.",
    weaknesses: "Abstract marks need repetition to build meaning, and modular-shape logos are a familiar contemporary style, so the exact proportions must be owned. The wordmark beside it is quiet. (A first attempt, three folded panels, was cut: on the home screen it read as a generic maps icon.)",
  },
};

/* =========================================================== 04 SIGNWRITER */
// One continuous monoline script stroke.
const SCRIPT =
  "M2 100 C6 80 6 56 8 44 C10 30 18 24 28 24 C40 24 44 34 44 48 L44 100 " +
  "M44 52 C46 34 54 24 66 24 C78 24 82 34 82 48 L82 84 C82 96 88 100 98 100 " +
  // e — small eye loop
  "C110 100 132 88 134 68 C135 54 128 46 120 46 C110 46 104 56 104 70 C104 90 116 100 134 100 " +
  // r — up-stroke, notch, shoulder
  "C146 100 152 92 154 76 L158 30 C162 42 168 46 176 42 C182 39 186 32 196 32 " +
  // o — loop from the top, then tie off to the right
  "C204 32 210 31 218 32 C204 36 198 50 198 66 C198 88 210 100 224 100 C240 100 250 86 250 66 C250 46 238 34 222 34 C236 34 248 38 260 36 " +
  // n
  "C266 36 268 42 268 54 L268 100 M268 56 C270 38 280 28 292 28 C304 28 310 38 310 52 L310 84 C310 96 316 100 328 100";

const signwriter = {
  id: "04", slug: "r3-signwriter", name: "Signwriter", line: "One stroke, painted on a shop board.",
  theme: { brand: "#0E5266", ink: "#FFFFFF", paper: "#FBF3E8", accent: "#FF8A6B" },
  word({ ink, accent }) {
    return {
      vb: [-12, -4, 356, 132],
      inner:
        `<g transform="skewX(-10) translate(18 0)"><path d="${SCRIPT}" fill="none" stroke="${ink}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></g>` +
        (accent ? `<path d="M40 122 C130 110 240 110 336 118" fill="none" stroke="${accent}" stroke-width="9" stroke-linecap="round"/>` : ""),
    };
  },
  mark({ ink }) {
    return { vb: [-8, 10, 122, 104], inner: `<g transform="skewX(-10) translate(18 0)"><path d="M2 100 C6 80 6 56 8 44 C10 30 18 24 28 24 C40 24 44 34 44 48 L44 100 M44 52 C46 34 54 24 66 24 C78 24 82 34 82 48 L82 84 C82 96 88 100 98 100" fill="none" stroke="${ink}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/></g>` };
  },
  icon(t) { return iconWith(t.accent, this.mark({ ink: "#0E3B47" }), 0.62); },
  notes: {
    idea: "A single unbroken line writes the whole name, with an underline swash like a painter’s flourish. It draws on Philippine sign-painting — tindahan boards, jeepney lettering — but in a cleaner, monoline modern form.",
    strengths: "The warmest and most human. Feels like a neighbourhood shop you trust, which is exactly the relationship Meron sits inside. Very distinct among PH tech brands, which are almost all geometric sans.",
    weaknesses: "Scripts are hard to own and harder to scale: below ~18 px it turns into a squiggle and the icon has to fall back to a fragment. This drawing is a first pass and needs a lettering artist; done badly, script looks cheap.",
  },
};

/* =========================================================== 05 BLOCK */
// Square heavy letters, name stacked so the full brand fits a tile.
function blockLetters(S = 30) {
  const h = S / 2, G = {}, R = 6;
  const sq = (x, y, w, hh) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${R}"/>`;
  G.o = { w: 92, el: `<rect x="${h}" y="${h}" width="${92 - S}" height="${100 - S}" rx="${R + 4}"/>` };
  G.e = { w: 90, el: `<path d="M${h} 50 H${90 - h} V${h + 6} Q${90 - h} ${h} ${90 - h - 6} ${h} H${h + 6} Q${h} ${h} ${h} ${h + 6} V${100 - h - 6} Q${h} ${100 - h} ${h + 6} ${100 - h} H${90 - 2}"/>` };
  G.n = { w: 86, el: `<path d="M${h} 100 V${h + 8} Q${h} ${h} ${h + 8} ${h} H${86 - h - 8} Q${86 - h} ${h} ${86 - h} ${h + 8} V100"/>` };
  G.m = { w: 136, el: `<path d="M${h} 100 V${h + 8} Q${h} ${h} ${h + 8} ${h} H${136 - h - 8} Q${136 - h} ${h} ${136 - h} ${h + 8} V100 M68 ${h} V100"/>` };
  G.r = { w: 58, el: `<path d="M${h} 100 V${h + 8} Q${h} ${h} ${h + 8} ${h} H58"/>` };
  return G;
}

function blockStack(ink, accent) {
  const S = 30, G = blockLetters(S), gap = 8, lead = 16;
  const top = setGlyphs("me", G, gap), bot = setGlyphs("ron", G, gap);
  const W = Math.max(top.w, bot.w);
  return {
    vb: [0, 0, W, 200 + lead],
    inner: `<g fill="none" stroke="${ink}" stroke-width="${S}" stroke-linejoin="round">${top.inner}<g transform="translate(${W - bot.w} ${100 + lead})">${bot.inner}</g></g>` +
      "",
  };
}

const block = {
  id: "05", slug: "r3-block", name: "Block", line: "The whole name, built like a stamp.",
  theme: { brand: "#D6F45B", ink: "#0B3540", paper: "#F3F6EA", accent: "#0E5266" },
  word({ ink }) {
    const S = 30, G = blockLetters(S);
    const { w, inner } = setGlyphs("meron", G, 8);
    return { vb: [0, 0, w, 100], inner: `<g fill="none" stroke="${ink}" stroke-width="${S}" stroke-linejoin="round">${inner}</g>` };
  },
  stack: blockStack,
  mark({ ink, accent }) { return blockStack(ink, accent); },
  icon(t) { return iconWith(t.brand, blockStack(t.ink, t.accent), 0.66); },
  notes: {
    idea: "Heavy, square-shouldered letters stacked as <b>me / ron</b>, so the complete name fits inside the app tile — no symbol needed. “me” and “ron” land at almost the same width, so the stack closes into a near-perfect block.",
    strengths: "The app icon spells the brand — strong for a new name that still needs to be learned. Bold, practical, signage-ready, and the lime/petrol pairing is fresh among PH apps.",
    weaknesses: "Splitting the word as “me / ron” can read as two words, and stacked type is less elegant inline. Heavy square type risks looking like streetwear or a hardware store; lime may be divisive.",
  },
};

/* =========================================================== icons & mockups */
function iconWith(bg, part, scale, extra = "") {
  const s = (100 * scale) / Math.max(part.vb[2], part.vb[3]);
  return svg([0, 0, 100, 100], `<rect width="100" height="100" rx="23" fill="${bg}"/>${place(part, s, 50, 50)}${extra}`);
}

const territories = [dieCut, precision, fold, signwriter, block];

// generic neighbour apps for the home-screen test (deliberately brand-less)
const NEIGHBOURS = [
  ["#34C759", "Phone", `<path d="M30 28c4 18 18 34 40 42l8-10-12-8-6 5c-8-5-13-11-17-18l5-6-8-12z" fill="#fff"/>`],
  ["#0A84FF", "Mail", `<rect x="24" y="32" width="52" height="36" rx="6" fill="#fff"/><path d="M26 36l24 18 24-18" stroke="#0A84FF" stroke-width="5" fill="none"/>`],
  ["#FFFFFF", "Photos", `<circle cx="50" cy="50" r="22" fill="#FFCC00"/><circle cx="50" cy="50" r="10" fill="#FF6B6B"/>`],
  ["#1C1C1E", "Camera", `<rect x="22" y="34" width="56" height="38" rx="8" fill="#8E8E93"/><circle cx="50" cy="53" r="12" fill="#1C1C1E"/>`],
  ["#FF9F0A", "Notes", `<rect x="28" y="26" width="44" height="50" rx="6" fill="#fff"/><path d="M36 42h28M36 52h28M36 62h18" stroke="#FF9F0A" stroke-width="4"/>`],
  ["#5E5CE6", "Music", `<path d="M44 30v32a8 8 0 1 1-6-7V36l26-6v26a8 8 0 1 1-6-7V30z" fill="#fff"/>`],
  ["#30B0C7", "Weather", `<circle cx="42" cy="44" r="12" fill="#FFD60A"/><rect x="34" y="50" width="40" height="18" rx="9" fill="#fff"/>`],
  ["#FF375F", "Video", `<path d="M40 32l30 18-30 18z" fill="#fff"/>`],
  ["#8E8E93", "Settings", `<circle cx="50" cy="50" r="18" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="6 4"/><circle cx="50" cy="50" r="6" fill="#fff"/>`],
  ["#32D74B", "Ride", `<path d="M26 60h48l-6-18H32z" fill="#fff"/><circle cx="36" cy="64" r="6" fill="#fff"/><circle cx="64" cy="64" r="6" fill="#fff"/>`],
  ["#BF5AF2", "Shop", `<path d="M30 40h40l-4 30H34z" fill="#fff"/><path d="M40 40a10 10 0 0 1 20 0" stroke="#fff" stroke-width="4" fill="none"/>`],
];
const tile = (bg, glyph) => svg([0, 0, 100, 100], `<rect width="100" height="100" rx="23" fill="${bg}"/>${glyph}`);

function homeScreen(t) {
  const apps = NEIGHBOURS.map(([bg, n, g]) => [tile(bg, g), n]);
  apps.splice(5, 0, [t.icon(t.theme), "Meron"]);
  const grid = apps.slice(0, 12).map(([s, n]) => `<div class="ap${n === "Meron" ? " me" : ""}">${sized(s, 52)}<span>${n}</span></div>`).join("");
  return `<div class="phone home"><div class="screen"><div class="sb"><b>9:41</b><span>▮▮▮ ◔</span></div><div class="grid4">${grid}</div><div class="dock">${apps.slice(0, 4).map(([s]) => sized(s, 48)).join("")}</div></div></div>`;
}

function splash(t, logoSvg, h, bg) {
  return `<div class="phone"><div class="screen splash" style="background:${bg}"><div class="sb light"><b>9:41</b><span>▮▮▮ ◔</span></div><div class="sp">${sized(logoSvg, h)}</div><p class="tl" style="color:${bg === "#FFFFFF" || bg === t.theme.paper || bg === t.theme.brand && t.slug === "r3-block" ? t.theme.ink : "rgba(255,255,255,.8)"}">Find the part. Find the shop.</p></div></div>`;
}

function appScreen(t, headerSvg, hh) {
  const th = t.theme;
  const dark = t.slug !== "r3-block" && t.slug !== "r3-diecut";
  const headBg = t.slug === "r3-diecut" ? th.brand : t.slug === "r3-block" ? th.brand : "#FFFFFF";
  const chipBg = t.slug === "r3-block" ? th.ink : th.brand === "#FF6B35" ? th.ink : th.brand;
  return `<div class="phone"><div class="screen feed" style="background:${th.paper}">
    <div class="head" style="background:${headBg}"><div class="sb ${t.slug === "r3-diecut" ? "light" : ""}"><b>9:41</b><span>▮▮▮ ◔</span></div>
      <div class="hrow">${sized(headerSvg, hh)}<span class="loc" style="color:${t.slug === "r3-diecut" ? "#fff" : th.ink === "#FFFFFF" ? "#0E5266" : th.ink}">📍 Marikina</span></div>
      <div class="search">Search parts, gear, shops…</div></div>
    <div class="chips">${["Brakes", "Helmets", "Tires", "Lights", "Oil"].map((c, i) => `<span style="${i === 0 ? `background:${chipBg};color:#fff;border-color:${chipBg}` : ""}">${c}</span>`).join("")}</div>
    <div class="lbl">Near you</div>
    ${[["Brake pad set · front", "3 shops nearby · 1.2 km"], ["Full-face helmet, M", "5 shops nearby · 0.8 km"], ["Tubeless tire 80/90-14", "2 shops nearby · 2.4 km"]].map(([a, b]) => `<div class="item"><div class="ph"></div><div><b>${a}</b><small>${b}</small><em style="color:${th.brand === "#D6F45B" ? th.ink : th.brand === "#FF6B35" ? "#C9461A" : "#0E5266"}">In stock</em></div></div>`).join("")}
    <div class="tabs"><span style="color:${th.brand === "#D6F45B" || th.brand === "#FF6B35" ? th.ink : th.brand}">●<br>Home</span><span>○<br>Search</span><span>○<br>Saved</span><span>○<br>Me</span></div>
  </div></div>`;
}

/* =========================================================== section */
function section(t) {
  const th = t.theme;
  const W = (o) => t.word(o);
  const ws = (o, h) => sized(svg(W(o).vb, W(o).inner), h);
  let hero, alt, header, splashLogo, splashBg, splashH;
  if (t.slug === "r3-diecut") {
    hero = `<div class="card c-xl" style="background:${th.brand}">${ws({ ink: th.ink }, 150)}</div>`;
    alt = [`<div class="card" style="background:#fff">${ws({ ink: th.ink, outline: th.brand, shadow: false }, 80)}<i>On white (orange edge)</i></div>`, `<div class="card" style="background:${th.ink}">${ws({ ink: th.brand }, 80)}<i>On dark</i></div>`, `<div class="card" style="background:#fff">${ws({ ink: "#111", outline: null, shadow: false }, 64)}<i>Flat / mono</i></div>`];
    header = svg(W({ ink: th.ink }).vb, W({ ink: th.ink }).inner); splashLogo = header; splashBg = th.brand; splashH = 96;
  } else if (t.slug === "r3-precision") {
    hero = `<div class="card c-xl" style="background:#fff">${ws({ ink: th.brand }, 120)}</div>`;
    alt = [`<div class="card" style="background:${th.brand}">${ws({ ink: "#fff" }, 64)}<i>Reversed</i></div>`, `<div class="card" style="background:#fff">${sized(svg(t.mark({ ink: th.brand }).vb, t.mark({ ink: th.brand }).inner), 90)}<i>Short form</i></div>`, `<div class="card" style="background:#fff">${ws({ ink: "#111" }, 64)}<i>Mono</i></div>`];
    header = svg(W({ ink: th.brand }).vb, W({ ink: th.brand }).inner); splashLogo = svg(W({ ink: "#fff" }).vb, W({ ink: "#fff" }).inner); splashBg = th.brand; splashH = 54;
  } else if (t.slug === "r3-fold") {
    const mk = t.mark(th);
    const lock = (ink, m) => { const w = t.word({ ink }); const s = 1.1; const mw = m.vb[2] * s; return svg([0, -10, mw + 34 + w.vb[2], 120], `<g transform="scale(${s})">${m.inner}</g><g transform="translate(${mw + 34} 0)">${w.inner}</g>`); };
    hero = `<div class="card c-xl" style="background:#fff">${sized(svg(mk.vb, mk.inner), 170)}</div>`;
    alt = [`<div class="card" style="background:#fff">${sized(lock(th.brand, mk), 70)}<i>Lockup</i></div>`, `<div class="card" style="background:${th.brand}">${sized(lock("#fff", abstractMark({ a: "#FFFFFF", b: "#7FD0D8", c: "#FF8A5B" })), 70)}<i>Reversed</i></div>`, `<div class="card" style="background:#fff">${sized(lock("#111", abstractMark({ a: "#111", b: "#888", c: "#111" })), 70)}<i>Mono</i></div>`];
    header = lock(th.brand, mk); splashLogo = svg(abstractMark({ a: "#FFFFFF", b: "#7FD0D8", c: "#FF8A5B" }).vb, abstractMark({ a: "#FFFFFF", b: "#7FD0D8", c: "#FF8A5B" }).inner); splashBg = th.brand; splashH = 110;
  } else if (t.slug === "r3-signwriter") {
    hero = `<div class="card c-xl" style="background:${th.brand}">${ws({ ink: "#fff", accent: th.accent }, 150)}</div>`;
    alt = [`<div class="card" style="background:${th.paper}">${ws({ ink: th.brand, accent: th.accent }, 80)}<i>On cream</i></div>`, `<div class="card" style="background:#fff">${ws({ ink: th.brand }, 80)}<i>No swash</i></div>`, `<div class="card" style="background:#fff">${ws({ ink: "#111" }, 80)}<i>Mono</i></div>`];
    header = svg(W({ ink: th.brand, accent: th.accent }).vb, W({ ink: th.brand, accent: th.accent }).inner); splashLogo = svg(W({ ink: "#fff", accent: th.accent }).vb, W({ ink: "#fff", accent: th.accent }).inner); splashBg = th.brand; splashH = 90;
  } else {
    const st = blockStack(th.ink, th.accent);
    hero = `<div class="card c-xl" style="background:${th.brand}">${sized(svg(st.vb, st.inner), 190)}</div>`;
    alt = [`<div class="card" style="background:#fff">${ws({ ink: th.ink }, 56)}<i>Inline wordmark</i></div>`, `<div class="card" style="background:${th.ink}">${sized(svg(blockStack(th.brand, "#5FB8C2").vb, blockStack(th.brand, "#5FB8C2").inner), 110)}<i>Reversed</i></div>`, `<div class="card" style="background:#fff">${sized(svg(blockStack("#111", "#111").vb, blockStack("#111", "#111").inner), 110)}<i>Mono</i></div>`];
    header = svg(W({ ink: th.ink }).vb, W({ ink: th.ink }).inner); splashLogo = svg(st.vb, st.inner); splashBg = th.brand; splashH = 150;
  }
  const iconBig = t.icon(th);
  const iconAlt = t.slug === "r3-fold" ? t.icon(th, false) : null;
  const smallIcons = [64, 40, 29, 20].map((s) => `<span class="sm">${sized(iconBig, s)}<i>${s}</i></span>`).join("");
  const smallWords = [12, 16, 24].map((s) => `<span class="sm">${sized(svg(W({ ink: t.slug === "r3-diecut" || t.slug === "r3-block" ? th.ink : th.brand, outline: t.slug === "r3-diecut" ? null : undefined, shadow: false }).vb, W({ ink: t.slug === "r3-diecut" || t.slug === "r3-block" ? th.ink : th.brand, outline: t.slug === "r3-diecut" ? null : undefined, shadow: false }).inner), s * (t.slug === "r3-signwriter" ? 1.3 : 1))}<i>x-ht ${s}</i></span>`).join("");
  return `<section class="terr" id="${t.slug}">
  <header class="th"><span class="num">${t.id}</span><div><h2>${t.name}</h2><p>${t.line}</p></div></header>
  <div class="row r-hero">${hero}<div class="card iconcard" style="background:#E9EDEF">${sized(iconBig, 150)}${iconAlt ? sized(iconAlt, 150) : ""}<i>App icon</i></div></div>
  <div class="row r3">${alt.join("")}</div>
  <div class="small"><div>${smallIcons}</div><b></b><div>${smallWords}</div></div>
  <div class="row mock">${splash(t, splashLogo, splashH, splashBg)}${appScreen(t, header, t.slug === "r3-block" ? 26 : t.slug === "r3-signwriter" ? 40 : t.slug === "r3-diecut" ? 40 : 28)}${homeScreen(t)}</div>
  <div class="notes"><div><h5>The idea</h5><p>${t.notes.idea}</p></div><div><h5>Strengths</h5><p>${t.notes.strengths}</p></div><div class="weak"><h5>Weaknesses</h5><p>${t.notes.weaknesses}</p></div></div>
</section>`;
}

/* =========================================================== page */
const css = `*{box-sizing:border-box}body{margin:0;background:#F5F7F7;color:#16313A;font:15px/1.55 Inter,system-ui,"Segoe UI",sans-serif}
.wrap{max-width:1200px;margin:0 auto;padding:0 28px}
nav{position:sticky;top:0;z-index:9;background:rgba(245,247,247,.95);border-bottom:1px solid #DDE4E6}nav .wrap{display:flex;gap:20px;height:48px;align-items:center;font-size:13px;overflow-x:auto;white-space:nowrap}nav a{color:#5B6E75;text-decoration:none;font-weight:500}nav b{color:#0E5266}
.intro{padding:56px 0 16px}.intro h1{font-size:44px;line-height:1.05;letter-spacing:-.03em;margin:0 0 14px;color:#0E5266}.intro p{max-width:720px;color:#5B6E75;margin:0 0 8px}
.terr{padding:56px 0 30px;border-top:1px solid #DDE4E6;margin-top:36px}
.th{display:flex;gap:18px;align-items:flex-end;margin-bottom:20px}.num{font:700 60px/0.9 Inter,sans-serif;color:transparent;-webkit-text-stroke:1.5px #0E5266}.th h2{margin:0;font-size:30px;letter-spacing:-.02em;color:#0E5266}.th p{margin:2px 0 0;color:#5B6E75}
.row{display:grid;gap:14px;margin-bottom:14px}.r-hero{grid-template-columns:2fr 1fr}.r3{grid-template-columns:repeat(3,1fr)}
.card{border-radius:16px;min-height:170px;display:flex;align-items:center;justify-content:center;gap:18px;position:relative;padding:36px 20px 24px;border:1px solid rgba(0,0,0,.05);overflow:hidden}.card svg{max-width:90%}
.card i{position:absolute;left:14px;top:10px;font:600 11px Inter,sans-serif;font-style:normal;letter-spacing:.04em;text-transform:uppercase;opacity:.5;color:#16313A}
.c-xl{min-height:320px}.iconcard{min-height:320px}
.small{display:flex;gap:22px;align-items:flex-end;background:#fff;border:1px solid #DDE4E6;border-radius:14px;padding:18px 22px;margin-bottom:14px;flex-wrap:wrap}.small>div{display:flex;gap:18px;align-items:flex-end}.small b{width:1px;align-self:stretch;background:#DDE4E6}
.sm{display:flex;flex-direction:column;align-items:center;gap:6px}.sm i{font:600 9px Inter,sans-serif;font-style:normal;opacity:.45}
.mock{grid-template-columns:repeat(3,1fr);justify-items:center;background:linear-gradient(180deg,#E9EEF0,#DCE4E7);border-radius:18px;padding:30px 10px}
.phone{width:280px;height:580px;border-radius:40px;background:#111;padding:9px;box-shadow:0 20px 40px rgba(10,40,50,.18)}
.screen{width:100%;height:100%;border-radius:32px;overflow:hidden;position:relative;display:flex;flex-direction:column}
.sb{display:flex;justify-content:space-between;padding:12px 22px 6px;font-size:12px;color:#111}.sb.light{color:#fff}
.splash .sp{flex:1;display:flex;align-items:center;justify-content:center;padding:0 26px}.splash .sp svg{max-width:100%}.tl{text-align:center;font-size:12px;letter-spacing:.04em;margin:0 0 50px}
.feed{font-size:12px}.head{padding-bottom:12px;border-bottom:1px solid rgba(0,0,0,.05)}.hrow{display:flex;align-items:center;justify-content:space-between;padding:6px 16px 10px}.hrow svg{max-width:58%}.loc{font-size:11px;font-weight:600}
.search{margin:0 14px;background:#fff;border:1px solid rgba(0,0,0,.1);border-radius:12px;padding:10px 12px;color:#8A979B;font-size:12px}
.chips{display:flex;gap:6px;padding:12px 14px 4px;overflow:hidden}.chips span{border:1px solid rgba(0,0,0,.12);border-radius:99px;padding:5px 10px;font-size:11px;font-weight:600;background:#fff;white-space:nowrap}
.lbl{padding:10px 16px 4px;font-weight:700;font-size:13px}
.item{padding:10px;margin:6px 14px;background:#fff;border-radius:12px;display:flex;gap:10px;align-items:center;border:1px solid rgba(0,0,0,.05)}
.item .ph{width:52px;height:52px;border-radius:9px;background:linear-gradient(135deg,#D9E0E2,#EEF1F2);flex:none}.item b{display:block;font-size:12px}.item small{display:block;color:#73858A;font-size:10.5px}.item em{font-style:normal;font-size:10px;font-weight:700}
.tabs{margin-top:auto;display:flex;justify-content:space-around;padding:8px 0 18px;background:#fff;border-top:1px solid rgba(0,0,0,.06);font-size:10px;text-align:center;color:#9AA6AA}
.home .screen{background:linear-gradient(160deg,#9DB7C0,#5E7F8C 55%,#3F5D69)}.grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:18px 6px;padding:22px 14px}.ap{display:flex;flex-direction:column;align-items:center;gap:5px}.home .ap span{font-size:10px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.4)}
.dock{margin:auto 12px 14px;background:rgba(255,255,255,.25);border-radius:26px;padding:12px;display:flex;justify-content:space-around}
.notes{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-top:16px}.notes div{background:#fff;border:1px solid #DDE4E6;border-radius:14px;padding:16px 18px}.notes h5{margin:0 0 6px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#0E5266}.notes p{margin:0;color:#2C4650}.notes .weak{background:#FFF8EE;border-color:#F1DFC0}.notes .weak h5{color:#9A6500}
.lineup{display:grid;grid-template-columns:repeat(5,1fr);gap:14px}.lineup .card{flex-direction:column;min-height:240px}
.crit{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:14px}.crit div{background:#fff;border:1px solid #DDE4E6;border-radius:14px;padding:18px 20px}.crit h5{margin:0 0 8px;color:#0E5266;font-size:15px}.crit p,.crit li{margin:0 0 6px;color:#2C4650}.crit ul{margin:0;padding-left:18px}
@media(max-width:900px){.r-hero,.r3,.mock,.notes,.lineup{grid-template-columns:1fr}}
footer{padding:40px 0 80px;color:#5B6E75;font-size:13px}`;

const lineup = territories
  .map((t) => `<div class="card" style="background:#fff">${sized(t.icon(t.theme), 96)}<div style="font-weight:700;color:#0E5266">${t.id} ${t.name}</div></div>`)
  .join("");

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Meron — Round 3</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"><style>${css}</style></head><body>
<nav><div class="wrap"><b>meron · round 3</b>${territories.map((t) => `<a href="#${t.slug}">${t.id} ${t.name}</a>`).join("")}<a href="#lineup">Line-up</a><a href="#critique">Critique</a></div></nav>
<main class="wrap">
<div class="intro"><h1>Five ways Meron could look</h1>
<p>A clean start. Nothing here illustrates “Meron ba? Meron!” or tries to draw a shop, a part or a search. Each territory is a different kind of brand: a sticker, a typeface, an abstract mark, a signature, a stamp.</p>
<p>Each is shown as a wordmark, an app icon, small sizes, a splash screen, a home feed and a phone home screen beside generic everyday apps. Phone content is sample copy for mockup purposes only.</p></div>
${territories.map(section).join("")}
<section class="terr" id="lineup"><header class="th"><div><h2>Line-up</h2><p>All five icons at the same size.</p></div></header><div class="lineup">${lineup}</div></section>
<section class="terr" id="critique"><header class="th"><div><h2>Critique</h2><p>No winner declared — these trade off against each other.</p></div></header>
<div class="crit">
<div><h5>Most recognisable at a glance</h5><p><b>01 Die-cut</b> and <b>05 Block</b>. Both would be spotted on a crowded home screen; Block also teaches the name. Both carry risk: Die-cut can feel young, Block can feel streetwear or hardware.</p></div>
<div><h5>Most “established tech brand”</h5><p><b>02 Precision</b> and <b>03 Modules</b>. Precision is the safest long-term wordmark; Modules has the best standalone icon. Their risk is the opposite: they could be <i>too</i> neutral to be remembered without investment.</p></div>
<div><h5>Most Filipino in feeling</h5><p><b>04 Signwriter</b> and <b>01 Die-cut</b> — sign-painting and sticker culture are both genuinely local without using flags, suns or jeepneys. Signwriter is the least production-ready drawing here.</p></div>
<div><h5>Small-size reality check</h5><ul><li>Holds at 20 px: Modules, Die-cut (the m), Block (just).</li><li>Needs a fallback: Signwriter (script collapses), Precision (ink traps disappear — fine, but becomes plain).</li></ul></div>
<div><h5>Combinations worth trying</h5><ul><li>Modules mark + Precision lettering at full weight (currently light).</li><li>Die-cut edge as a <i>graphic device</i> on top of Precision type — sticker energy without a sticker logo.</li><li>Block’s stacked icon with Precision letterforms instead of square ones.</li></ul></div>
</div></section>
<footer>Generated by <code>bun round3.mjs</code>. Vectors in <code>svg/r3-*</code>. Rounds 1–2 unchanged.</footer>
</main>
<script>const o=new URLSearchParams(location.search).get('only');if(o){document.querySelectorAll('.intro,section,footer').forEach(e=>{if(e.id!==o)e.style.display='none'})}</script>
</body></html>`;
writeFileSync(new URL("./round3.html", import.meta.url), html);

for (const t of territories) {
  const dir = new URL(`./svg/${t.slug}/`, import.meta.url);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const th = t.theme;
  const ink = t.slug === "r3-diecut" || t.slug === "r3-block" ? th.ink : th.brand;
  const w = t.word({ ink, accent: th.accent });
  writeFileSync(new URL("wordmark.svg", dir), svg(w.vb, w.inner));
  writeFileSync(new URL("icon.svg", dir), t.icon(th));
}
console.log("round3 built");

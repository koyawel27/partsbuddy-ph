// Meron — final brand assets and presentation.   Run: node final.mjs   ->  final/ (svg, README) + meron-final.html
// Then: node final-png.mjs  ->  final/png (needs Microsoft Edge). Exploration only; nothing is wired into the app.
//
// Selected direction: D = Round 3 Modules symbol (geometry untouched) + "Cut" lettering, Round 3 colours.
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { symbol, metrics, drawSymbol, f } from "./modules-lib.mjs";
import { wordOutline, GLYPH_W } from "./final-type.mjs";

/* ------------------------------------------------------------------ system */
const PETROL = "#0E5266", AQUA = "#7CC7CF", CORAL = "#FF8A5B", WHITE = "#FFFFFF", BLACK = "#000000", INK = "#102229";
const SYM = symbol({ qs: 48, sq: 48, g: 8, ph: 48, sqR: 11, W: 104 }); // Round 3 geometry, untouched
const M = metrics(SYM);
const GAPS = [8, 6, 4, 8]; // m|e  e|r  r|o  o|n. Area-measured, then tempered: fully equalised gaps made e|r touch
const WORD = wordOutline(GAPS);

const SETS = {
  color: { q: PETROL, s: AQUA, p: CORAL, ink: PETROL },
  "on-dark": { q: WHITE, s: AQUA, p: CORAL, ink: WHITE },
  petrol: { q: PETROL, s: PETROL, p: PETROL, ink: PETROL },
  black: { q: BLACK, s: BLACK, p: BLACK, ink: BLACK },
  white: { q: WHITE, s: WHITE, p: WHITE, ink: WHITE },
};

/* ------------------------------------------------------------------ artwork */
const TITLE = "Meron";
const svgOut = (vb, inner, extra = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f).join(" ")}" role="img" aria-label="${TITLE}" ${extra}><title>${TITLE}</title>${inner}</svg>`;
const symInner = (c) => drawSymbol(SYM, c);
const wordInner = (ink) => `<path fill="${ink}" fill-rule="evenodd" d="${WORD.d}"/>`;

const symbolSvg = (k) => svgOut([0, 0, 104, 104], symInner(SETS[k]));
const wordmarkSvg = (k) => svgOut([0, -1.5, WORD.w, 103], wordInner(SETS[k].ink));

// Horizontal: mark 1.2 x-heights tall, standing on the baseline; gap 0.36 x-height.
const MH = 120, GAP = 36, MS = MH / 104;
const H_W = 104 * MS + GAP + WORD.w, H_VB = [0, 100 - MH, f(H_W), f(MH + 1.5)];
const lockupHInner = (k) => `<g transform="translate(0 ${100 - MH}) scale(${+MS.toFixed(5)})">${symInner(SETS[k])}</g><g transform="translate(${f(104 * MS + GAP)} 0)">${wordInner(SETS[k].ink)}</g>`;
const lockupHSvg = (k) => svgOut(H_VB, lockupHInner(k));

// Stacked: mark 2 x-heights tall, centred above the word, 0.5 x-height between.
const SMH = 200, SGAP = 50, SS = SMH / 104, SW = Math.max(WORD.w, SMH);
const V_VB = [0, 0, f(SW), f(SMH + SGAP + 103)];
const lockupVInner = (k) => `<g transform="translate(${f((SW - SMH) / 2)} 0) scale(${+SS.toFixed(5)})">${symInner(SETS[k])}</g><g transform="translate(${f((SW - WORD.w) / 2)} ${f(SMH + SGAP + 1.5)})">${wordInner(SETS[k].ink)}</g>`;
const lockupVSvg = (k) => svgOut(V_VB, lockupVInner(k));

// App icon. Mark placed by centre of mass; `shape`: round (preview / web), square (store submission, OS applies the mask).
function iconSvg({ tile = "dark", shape = "round", scale = 0.58 }) {
  const [, , w, h] = SYM.vb, s = (100 * scale) / Math.max(w, h);
  const px = w / 2 + 0.6 * (M.cx - w / 2), py = h / 2 + 0.6 * (M.cy - h / 2);
  const dark = tile === "dark", c = SETS[dark ? "on-dark" : "color"];
  const rx = shape === "round" ? ` rx="22.5"` : "";
  const edge = !dark && shape === "round" ? `<rect x=".5" y=".5" width="99" height="99" rx="22" fill="none" stroke="rgba(16,34,41,.10)"/>` : "";
  return svgOut([0, 0, 100, 100], `<rect width="100" height="100"${rx} fill="${dark ? PETROL : WHITE}"/>${edge}<g transform="translate(${f(50 - px * s)} ${f(50 - py * s)}) scale(${f(s)})">${symInner(c)}</g>`);
}
const iconMono = () => {
  const [, , w, h] = SYM.vb, s = 52 / Math.max(w, h), px = w / 2 + 0.6 * (M.cx - w / 2), py = h / 2 + 0.6 * (M.cy - h / 2);
  return svgOut([0, 0, 100, 100], `<g transform="translate(${f(50 - px * s)} ${f(50 - py * s)}) scale(${f(s)})">${symInner(SETS.black)}</g>`);
};

const ASSETS = {};
for (const k of Object.keys(SETS)) {
  ASSETS[`symbol-${k}`] = symbolSvg(k);
  ASSETS[`lockup-horizontal-${k}`] = lockupHSvg(k);
  ASSETS[`lockup-stacked-${k}`] = lockupVSvg(k);
}
for (const k of ["petrol", "white", "black"]) ASSETS[`wordmark-${k}`] = wordmarkSvg(k);
ASSETS["icon-dark"] = iconSvg({ tile: "dark" });
ASSETS["icon-light"] = iconSvg({ tile: "light" });
ASSETS["icon-dark-square"] = iconSvg({ tile: "dark", shape: "square" });
ASSETS["icon-light-square"] = iconSvg({ tile: "light", shape: "square" });
ASSETS["icon-dark-maskable"] = iconSvg({ tile: "dark", shape: "square", scale: 0.5 });
ASSETS["icon-light-maskable"] = iconSvg({ tile: "light", shape: "square", scale: 0.5 });
ASSETS["icon-monochrome"] = iconMono();
ASSETS["favicon"] = iconSvg({ tile: "dark", shape: "round", scale: 0.7 });

/* ------------------------------------------------------------------ helpers for the presentation */
const sized = (s, h) => s.replace("<svg ", `<svg style="height:${h}px;width:auto;display:block" `);
const sizedW = (s, w) => s.replace("<svg ", `<svg style="width:${w}px;height:auto;display:block" `);
const px = (s, w, h) => s.replace("<svg ", `<svg width="${w}" height="${h}" `);
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const cr = (a, b) => { const x = lum(a), y = lum(b); return ((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)).toFixed(2); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)).join(", ");
const card = (inner, { bg = "#fff", cap = "", h = 200, dark = false, cls = "" } = {}) => `<div class="card ${cls}${dark ? " onD" : ""}" style="background:${bg};min-height:${h}px">${cap ? `<i>${cap}</i>` : ""}${inner}</div>`;
const AR = (k) => ASSETS[k];

/* ------------------------------------------------------------------ sections */
function hero() {
  return `<div class="hero"><div class="herol">${sized(AR("lockup-horizontal-color"), 118)}</div><div class="heror">${sized(AR("icon-dark"), 150)}${sized(AR("icon-light"), 150)}</div></div>`;
}

function symbolSection() {
  const g = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#C8102E" stroke-width=".5" stroke-dasharray="1.5 1.5"/>`;
  const t = (x, y, s, a = "middle") => `<text x="${x}" y="${y}" font-size="4.6" font-family="Inter,sans-serif" fill="#C8102E" text-anchor="${a}">${s}</text>`;
  const constr = svgOut([-24, -14, 142, 132], `${symInner(SETS.color)}${g(0, -8, 0, 112)}${g(48, -8, 48, 112)}${g(56, -8, 56, 112)}${g(104, -8, 104, 112)}${g(-8, 0, 112, 0)}${g(-8, 48, 112, 48)}${g(-8, 56, 112, 56)}${g(-8, 104, 112, 104)}${t(24, -5, "48")}${t(52, -5, "8")}${t(80, -5, "48")}${t(-10, 28, "48", "end")}${t(-10, 54, "8", "end")}${t(-10, 82, "48", "end")}<text x="80" y="29" font-size="4.2" font-family="Inter" fill="#0E5266" text-anchor="middle">r 11</text><text x="55" y="84" font-size="4.2" font-family="Inter" fill="#fff" text-anchor="middle">r 24</text>`);
  return `<div class="row r2">${card(sized(constr, 360), { cap: "Construction, 104 × 104 units" })}<div class="stack">
    ${card(`<div class="sizes">${sized(AR("symbol-color"), 120)}${sized(AR("symbol-petrol"), 120)}${sized(AR("symbol-black"), 120)}</div>`, { cap: "Colour, petrol only, black", h: 190 })}
    ${card(`<div class="sizes">${sized(AR("symbol-on-dark"), 120)}${sized(AR("symbol-white"), 120)}</div>`, { bg: PETROL, cap: "On petrol, white", dark: true, h: 190 })}</div></div>
  <p class="note">A quarter disc (48), a rounded square (48, radius 11) and a half-pill (104 × 48, end radius 24), separated by 8-unit gaps on a square 104-unit artboard. This is Round 3's geometry, unchanged. On petrol or ink the quarter turns white, as in Round 3's own app icon.</p>`;
}

function wordSection() {
  const gl = (y, label, c = "#C8102E") => `<line x1="-6" y1="${y}" x2="${WORD.w + 6}" y2="${y}" stroke="${c}" stroke-width=".6" ${label ? "" : 'stroke-dasharray="2 2"'}/>${label ? `<text x="${WORD.w + 10}" y="${y + 2.5}" font-size="7" font-family="Inter" fill="${c}">${label}</text>` : ""}`;
  const guide = svgOut([-8, -10, WORD.w + 70, 122], `${wordInner(PETROL)}${gl(-1.5, "")}${gl(101.5, "")}${gl(0, "x-height")}${gl(100, "baseline")}`);
  return `<div class="row r2">${card(sized(AR("wordmark-petrol"), 96), { cap: "Petrol", h: 220 })}${card(sized(AR("wordmark-white"), 96), { bg: PETROL, cap: "White", dark: true, h: 220 })}</div>
  <div class="row">${card(sized(guide, 150), { cap: "Alignment: round letters overshoot the x-height and baseline by 1.5 units", h: 230 })}</div>
  <p class="note">The Cut lettering, now outlined: one compound path, no strokes, no masks. Letter gaps (m|e ${GAPS[0]}, e|r ${GAPS[1]}, r|o ${GAPS[2]}, o|n ${GAPS[3]} units of the x-height) started from a measurement of the white area between neighbouring letters. Fully equalised, the e and r touched and the r and o tucked too far, so the values are a tempered compromise checked at display and small size.</p>`;
}

function lockupSection() {
  const unit = 55; // clear space = the quarter module of the mark at lockup scale
  const cs = svgOut([-unit, 100 - MH - unit, f(H_W + 2 * unit), f(MH + 1.5 + 2 * unit)], `<rect x="${-unit}" y="${100 - MH - unit}" width="${f(H_W + 2 * unit)}" height="${f(MH + 1.5 + 2 * unit)}" fill="#EEF6F7"/><rect x="0" y="${100 - MH}" width="${f(H_W)}" height="${f(MH + 1.5)}" fill="#fff" stroke="#C8102E" stroke-width="1" stroke-dasharray="4 3"/>${lockupHInner("color")}`);
  return `<div class="row r2">${card(sized(AR("lockup-horizontal-color"), 92), { cap: "Horizontal, on white", h: 240 })}${card(sized(AR("lockup-horizontal-on-dark"), 92), { bg: PETROL, cap: "Horizontal, on petrol", dark: true, h: 240 })}</div>
  <div class="row r3">${card(sized(AR("lockup-stacked-color"), 180), { cap: "Stacked, on white", h: 300 })}${card(sized(AR("lockup-stacked-on-dark"), 180), { bg: PETROL, cap: "Stacked, on petrol", dark: true, h: 300 })}${card(sized(AR("lockup-stacked-petrol"), 180), { bg: "#F1F2F3", cap: "Stacked, petrol on #F1F2F3", h: 300 })}</div>
  <div class="row r2">${card(sized(cs, 190), { cap: "Clear space: one quarter-module (about 46% of the mark) on every side", h: 280 })}<div class="stack"><div class="spec"><b>Minimum size</b><p>Symbol: 16 px. Horizontal lockup: 16 px tall (x-height 13 px). Stacked lockup: 48 px tall. Below those sizes use the symbol alone, or the app icon.</p></div><div class="spec"><b>Proportions</b><p>Horizontal: the mark stands on the baseline and is 1.2 x-heights tall, with a 0.36 x-height gap to the m. Stacked: the mark is 2 x-heights tall, centred, 0.5 x-height above the word.</p></div></div></div>`;
}

function colourSection() {
  const sw = (hex, name, role, light) => `<div class="sw" style="background:${hex};color:${light ? INK : "#fff"}"><b>${name}</b><span>${hex}</span><span>RGB ${rgb(hex)}</span><small>${role}</small></div>`;
  const rows = [["Petrol on white", PETROL, WHITE], ["White on petrol", WHITE, PETROL], ["Aqua on white", AQUA, WHITE], ["Coral on white", CORAL, WHITE], ["Aqua on petrol", AQUA, PETROL], ["Coral on petrol", CORAL, PETROL], ["Coral on ink #102229", CORAL, INK], ["Aqua on #F1F2F3", AQUA, "#F1F2F3"]];
  const chip = (bg, fg, t) => `<span class="chip" style="background:${bg};color:${fg}">${t}</span>`;
  return `<div class="sws">${sw(PETROL, "Petrol", "Anchor. Quarter, wordmark, tile, primary action.", false)}${sw(AQUA, "Aqua", "Square. Brand moments only.", true)}${sw(CORAL, "Coral", "Pill. Brand moments only.", true)}</div>
  <div class="row r2" style="margin-top:14px"><table class="vtable"><tr><th>Pair</th><th>Contrast</th></tr>${rows.map(([n, a, b]) => `<tr><td><span class="pair" style="background:${b};color:${a}">Aa</span> ${n}</td><td>${cr(a, b)}:1</td></tr>`).join("")}</table>
  <div class="card" style="background:#fff;display:block;padding:22px 24px"><b>Brand accents and stock status stay apart</b><div class="chips" style="margin:14px 0">${chip("#E5F3EA", "#17774B", "● In stock")}${chip("#FDF0D8", "#9C5400", "▲ Low stock")}${chip("#FBE9E9", "#B3261E", "✕ Out of stock")}</div><div class="chips"><span class="dot" style="background:${AQUA}"></span><span class="dot" style="background:${CORAL}"></span><span class="dot" style="background:${PETROL}"></span></div><p class="note">Aqua and coral live in the logo, the splash, illustration and empty states. They never colour a badge, an icon, a price or a stock word. Coral (hue 17°) is the accent nearest the app's amber and red tokens. Aqua and coral are below 3:1 on white, so they are never text or informational UI colour. App design tokens are unchanged.</p></div></div>`;
}

function versionsSection() {
  const rows = [["Full colour", "color", "#fff", false], ["On petrol", "on-dark", PETROL, true], ["Petrol only", "petrol", "#fff", false], ["Black", "black", "#fff", false], ["White on black", "white", "#111", true]];
  return rows.map(([n, k, bg, d]) => `<div class="vrow"><div class="wmhead"><b>${n}</b></div>${card(sized(AR(`symbol-${k}`), 90), { bg, h: 150, dark: d })}${card(sized(k === "color" || k === "on-dark" ? AR(`wordmark-${k === "color" ? "petrol" : "white"}`) : AR(`wordmark-${k}`), 52), { bg, h: 150, dark: d })}${card(sized(AR(`lockup-horizontal-${k}`), 62), { bg, h: 150, dark: d })}${card(sized(AR(`lockup-stacked-${k}`), 120), { bg, h: 150, dark: d })}</div>`).join("");
}

function iconSection() {
  const mask = (svg) => `<div class="maskwrap">${sized(svg, 150)}<div class="safe"></div></div>`;
  const walls = [["#E9EDEF", "Light grey"], ["#FFFFFF", "White"], ["#1C1C1E", "Near black"], ["linear-gradient(135deg,#FF9A5B,#E8456B)", "Warm wallpaper"], ["linear-gradient(135deg,#1E6F8C,#0A2E3B)", "Teal wallpaper"], ["#34C759", "Saturated green"]];
  return `<div class="row r2">${card(sized(AR("icon-light"), 190), { bg: "#E9EDEF", cap: "Light", h: 300 })}${card(sized(AR("icon-dark"), 190), { bg: "#E9EDEF", cap: "Dark (petrol)", h: 300 })}</div>
  <div class="row r4">${card(sized(AR("icon-dark-square"), 120), { bg: "#E9EDEF", cap: "Dark, square for store submission", h: 210 })}${card(sized(AR("icon-light-square"), 120), { bg: "#E9EDEF", cap: "Light, square for store submission", h: 210 })}${card(mask(AR("icon-dark-maskable")), { bg: "#E9EDEF", cap: "Maskable, safe zone shown", h: 210 })}${card(`<div class="sizes">${sized(AR("icon-monochrome"), 110)}<div style="background:#111;border-radius:50%;padding:12px">${sized(AR("icon-monochrome").replace(/#000000/g, "#fff"), 80)}</div></div>`, { bg: "#E9EDEF", cap: "Monochrome (themed icons)", h: 210 })}</div>
  <h4>On contrasting backgrounds</h4><div class="row r6">${walls.map(([bg, n]) => card(`${sized(AR("icon-dark"), 76)}${sized(AR("icon-light"), 76)}`, { bg, cap: n, h: 140, dark: /1C1C1E|1E6F8C|FF9A5B/.test(bg), cls: "ic" })).join("")}</div>
  <p class="note">The dark tile keeps the mark's petrol quarter white so all three modules read on petrol. On near-black and teal wallpapers the petrol tile loses edge definition; on those, the light icon is the safer choice. The favicon uses a larger mark (70% of the tile, not 58%) so it survives at 16 px.</p>`;
}

function smallSection() {
  const sz = [16, 20, 24, 32, 64];
  const symRow = (label, k) => `<div class="pxrow"><b>${label}</b>${sz.map((h) => `<span class="sm">${px(AR(`symbol-${k}`), h, h)}<i>${h}</i></span>`).join("")}</div>`;
  const icoRow = (label, k) => `<div class="pxrow"><b>${label}</b>${sz.map((h) => `<span class="sm">${px(AR(k), h, h)}<i>${h}</i></span>`).join("")}</div>`;
  const aspect = H_W / (MH + 1.5);
  const lockRow = (label, k, bg) => `<div class="pxrow" ${bg ? `style="background:${bg};border-radius:10px;padding:10px 12px"` : ""}><b ${bg ? 'style="color:#fff"' : ""}>${label}</b>${[12, 16, 20, 24, 32].map((h) => `<span class="sm">${px(AR(k), Math.round(h * aspect), h)}<i ${bg ? 'style="color:#fff"' : ""}>${h}</i></span>`).join("")}</div>`;
  const zoom = (label, svg, hs) => `<div class="card" style="background:#fff;display:block"><b class="zl">${label}</b><div class="zrow">${hs.map((h) => `<canvas class="px" data-svg="${encodeURIComponent(svg)}" data-ratio="1" data-h="${h}" data-zoom="${Math.max(2, Math.floor(88 / h))}"></canvas>`).join("")}</div></div>`;
  return `<div class="small"><h4>Symbol at real size</h4>${symRow("Colour", "color")}${symRow("Petrol only", "petrol")}${symRow("Black", "black")}<h4>App icon at real size</h4>${icoRow("Dark", "icon-dark")}${icoRow("Light", "icon-light")}${icoRow("Favicon (larger mark)", "favicon")}<h4>Horizontal lockup at real height</h4>${lockRow("Colour on white", "lockup-horizontal-color")}${lockRow("On petrol", "lockup-horizontal-on-dark", PETROL)}</div>
  <h4>Pixel view: rendered at true size, then enlarged without smoothing</h4><div class="zoomgrid">${zoom("Symbol 16 / 20 / 24", AR("symbol-color"), [16, 20, 24])}${zoom("Dark icon 16 / 24 / 32", AR("icon-dark"), [16, 24, 32])}${zoom("Favicon 16 / 24 / 32", AR("favicon"), [16, 24, 32])}</div>`;
}

/* ---- phones and product mocks ---- */
const NEIGHBOURS = [["#34C759", `<path d="M30 28c4 18 18 34 40 42l8-10-12-8-6 5c-8-5-13-11-17-18l5-6-8-12z" fill="#fff"/>`], ["#0A84FF", `<rect x="24" y="32" width="52" height="36" rx="6" fill="#fff"/><path d="M26 36l24 18 24-18" stroke="#0A84FF" stroke-width="5" fill="none"/>`], ["#FFFFFF", `<circle cx="50" cy="50" r="22" fill="#FFCC00"/><circle cx="50" cy="50" r="10" fill="#FF6B6B"/>`], ["#1C1C1E", `<rect x="22" y="34" width="56" height="38" rx="8" fill="#8E8E93"/><circle cx="50" cy="53" r="12" fill="#1C1C1E"/>`], ["#FF9F0A", `<rect x="28" y="26" width="44" height="50" rx="6" fill="#fff"/><path d="M36 42h28M36 52h28" stroke="#FF9F0A" stroke-width="4"/>`], ["#5E5CE6", `<path d="M44 30v32a8 8 0 1 1-6-7V36l26-6v26a8 8 0 1 1-6-7V30z" fill="#fff"/>`], ["#30B0C7", `<circle cx="42" cy="44" r="12" fill="#FFD60A"/><rect x="34" y="50" width="40" height="18" rx="9" fill="#fff"/>`], ["#FF375F", `<path d="M40 32l30 18-30 18z" fill="#fff"/>`], ["#8E8E93", `<circle cx="50" cy="50" r="18" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="6 4"/><circle cx="50" cy="50" r="6" fill="#fff"/>`], ["#BF5AF2", `<path d="M30 40h40l-4 30H34z" fill="#fff"/>`], ["#32D74B", `<path d="M26 60h48l-6-18H32z" fill="#fff"/>`]];
const tileSvg = (bg, g) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22.5" fill="${bg}"/>${g}</svg>`;
const SB = `<div class="sb"><b>9:41</b><span>▮▮▮ ◔</span></div>`, SBL = SB.replace('class="sb"', 'class="sb light"');

function phones() {
  const chip = (bg, fg, t) => `<em style="background:${bg};color:${fg}">${t}</em>`;
  const items = [["Brake pad set, front", "₱420", "Sample Moto Parts · 1.2 km", chip("#E5F3EA", "#17774B", "● In stock")], ["Full-face helmet, M", "₱2,350", "Sample Riders Hub · 0.8 km", chip("#FDF0D8", "#9C5400", "▲ Low stock")], ["Tubeless tire 80/90-14", "₱1,180", "Sample Tire Depot · 2.4 km", chip("#FBE9E9", "#B3261E", "✕ Out of stock")]];
  const splash = `<div class="phone"><div class="screen" style="background:${PETROL}">${SBL}<div class="sp">${sized(AR("lockup-stacked-on-dark"), 170)}</div><p class="tl">Find the part. Find the shop.</p></div></div>`;
  const home = `<div class="phone"><div class="screen feed"><div class="head">${SB}<div class="hrow">${sized(AR("lockup-horizontal-color"), 30)}<span class="loc">Marikina</span></div><div class="search">Search parts, gear, shops</div></div>
    <div class="chips">${["Brakes", "Helmets", "Tires", "Lights"].map((c, i) => `<span style="${i === 0 ? `background:${PETROL};color:#fff;border-color:${PETROL}` : ""}">${c}</span>`).join("")}</div>
    <div class="list"><div class="lbl">Near you <small>Sample content</small></div>${items.map(([n, p, s, st]) => `<div class="item"><div class="ph"></div><div><b>${n}</b><span class="pr">${p}</span><small>${s}</small>${st}</div></div>`).join("")}</div>
    <div class="tabs"><span style="color:${PETROL}">●<br>Home</span><span>○<br>Search</span><span>○<br>Saved</span><span>○<br>Me</span></div></div></div>`;
  const names = ["Phone", "Mail", "Photos", "Camera", "Notes", "Meron", "Music", "Weather", "Video", "Settings", "Shop", "Ride"];
  const apps = NEIGHBOURS.map(([bg, g]) => tileSvg(bg, g));
  apps.splice(5, 0, AR("icon-dark"));
  const grid = apps.slice(0, 12).map((s, i) => `<div class="ap">${sized(s, 52)}<span>${names[i]}</span></div>`).join("");
  const homescreen = `<div class="phone homescr"><div class="screen">${SBL}<div class="grid4">${grid}</div><div class="dock">${apps.slice(0, 4).map((s) => sized(s, 48)).join("")}</div></div></div>`;
  return `<div class="row mock">${splash}${home}${homescreen}</div>`;
}
function ownerMock() {
  const oc = (bg, fg, t) => `<span class="oc" style="background:${bg};color:${fg}">${t}</span>`;
  const rows = [["Brake pad set, front", "₱420", oc("#E5F3EA", "#17774B", "● In stock")], ["Chain and sprocket kit", "₱1,650", oc("#FDF0D8", "#9C5400", "▲ Low stock")], ["Rain jacket, L", "₱890", oc("#FBE9E9", "#B3261E", "✕ Out of stock")]];
  return `<div class="owner"><aside>${sized(AR("lockup-horizontal-color"), 34)}<nav><span class="on">Inventory</span><span>Shop profile</span><span>Reports</span></nav></aside><section><div class="otop"><b>Inventory</b><span class="obtn">Add item</span></div><div class="otbl"><div class="oth"><span>Item</span><span>Price</span><span>Stock</span></div>${rows.map(([n, p, c]) => `<div class="otr"><span>${n}</span><span>${p}</span>${c}</div>`).join("")}</div><small class="samp">Sample content</small></section></div>`;
}
function headers() {
  return `<div class="row r2"><div class="hbar">${sized(AR("lockup-horizontal-color"), 30)}<span class="hloc">Marikina</span></div><div class="hbar" style="background:${PETROL}">${sized(AR("lockup-horizontal-on-dark"), 30)}<span class="hloc" style="color:#fff">Marikina</span></div></div>`;
}

const FILES = Object.keys(ASSETS);
const css = `*{box-sizing:border-box}body{margin:0;background:#F5F7F7;color:#16313A;font:15px/1.55 Inter,system-ui,"Segoe UI",sans-serif}
.wrap{max-width:1180px;margin:0 auto;padding:0 28px}
nav.top{position:sticky;top:0;z-index:9;background:rgba(245,247,247,.96);border-bottom:1px solid #DDE4E6}nav.top .wrap{display:flex;gap:18px;height:48px;align-items:center;font-size:13px;overflow-x:auto;white-space:nowrap}nav.top a{color:#5B6E75;text-decoration:none;font-weight:500}nav.top b{color:#0E5266}
.intro{padding:48px 0 6px}.intro h1{font-size:40px;line-height:1.05;letter-spacing:-.03em;margin:0 0 12px;color:#0E5266}.intro p{max-width:760px;color:#4A5E65;margin:0 0 8px}
.hero{display:grid;grid-template-columns:2fr 1fr;gap:14px;margin:26px 0 8px}.herol,.heror{border-radius:20px;display:flex;align-items:center;justify-content:center;gap:20px;min-height:300px;padding:30px}.herol{background:#fff;border:1px solid #E3E9EC}.heror{background:#E9EDEF;flex-wrap:wrap}.herol svg{max-width:90%}
.sec{padding:44px 0 10px;border-top:1px solid #DDE4E6;margin-top:30px}.sec>h2{margin:0 0 4px;font-size:25px;letter-spacing:-.02em;color:#0E5266}.sec>p.lead{margin:0 0 18px;color:#5B6E75;max-width:780px}
h4{margin:22px 0 10px;font-size:13px;color:#47585F;font-weight:600}
.row{display:grid;gap:14px;margin-bottom:14px}.r2{grid-template-columns:1fr 1fr}.r3{grid-template-columns:repeat(3,1fr)}.r4{grid-template-columns:repeat(4,1fr)}.r6{grid-template-columns:repeat(6,1fr)}.stack{display:flex;flex-direction:column;gap:14px}.stack .card{flex:1}
.card{border-radius:16px;display:flex;align-items:center;justify-content:center;gap:22px;position:relative;padding:36px 18px 22px;border:1px solid rgba(0,0,0,.06);overflow:hidden}.card svg{max-width:92%}
.card i{position:absolute;left:12px;top:9px;font:600 11px Inter,sans-serif;font-style:normal;opacity:.6;color:#16313A}.card.onD i{color:#fff}
.sizes{display:flex;gap:26px;align-items:center}.note{font-size:13.5px;color:#47585F;max-width:860px;margin:12px 0 0}
.vrow{display:grid;grid-template-columns:1fr 1.2fr 1.6fr 1fr;gap:14px;margin-bottom:14px}.vrow .wmhead{grid-column:1/-1;margin-top:8px}
.spec{background:#fff;border:1px solid #E3E9EC;border-radius:16px;padding:18px 20px}.spec p{margin:6px 0 0;font-size:14px;color:#47585F}
.sws{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.sw{border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:2px;min-height:150px;border:1px solid rgba(0,0,0,.06);font-size:13px}.sw b{font-size:18px}.sw small{margin-top:auto;font-size:12px;opacity:.85}
.vtable{width:100%;border-collapse:collapse;background:#fff;border-radius:16px;overflow:hidden;font-size:13.5px;border:1px solid #E3E9EC}.vtable td,.vtable th{padding:9px 14px;border-bottom:1px solid #E7ECEE;text-align:left}.vtable th{background:#EEF3F4;color:#47585F;font-weight:600}.pair{display:inline-block;width:32px;text-align:center;border-radius:6px;font-weight:700;margin-right:6px;border:1px solid rgba(0,0,0,.08)}
.chips{display:flex;gap:10px;align-items:center}.chip{font:600 12px Inter;padding:5px 10px;border-radius:99px}.dot{width:28px;height:28px;border-radius:50%;display:inline-block}
.maskwrap{position:relative}.safe{position:absolute;inset:0;margin:auto;width:120px;height:120px;border:1.5px dashed #C8102E;border-radius:50%;left:0;right:0;top:0;bottom:0;pointer-events:none}
.small{background:#fff;border:1px solid #DDE4E6;border-radius:16px;padding:4px 22px 16px}.pxrow{display:flex;gap:22px;align-items:flex-end;padding:10px 0;border-bottom:1px solid #EEF2F3}.pxrow>b{width:190px;font-size:12px;color:#47585F;flex:none}.pxrow svg{display:block}.sm{display:flex;flex-direction:column;align-items:center;gap:5px}.sm i{position:static;font:600 9px Inter;font-style:normal;opacity:.5}
.zoomgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.zl{font-size:12px;color:#47585F}.zrow{display:flex;gap:16px;align-items:flex-end;margin-top:12px}canvas.px{image-rendering:pixelated;border:1px solid #E3E9EC;background:#fff}
.mock{grid-template-columns:repeat(3,1fr);justify-items:center;background:linear-gradient(180deg,#E9EEF0,#DCE4E7);border-radius:20px;padding:30px 10px}
.phone{width:280px;height:580px;border-radius:40px;background:#111;padding:9px;box-shadow:0 20px 40px rgba(10,40,50,.18)}.screen{width:100%;height:100%;border-radius:32px;overflow:hidden;position:relative;display:flex;flex-direction:column;background:#fff}
.sb{display:flex;justify-content:space-between;padding:12px 22px 6px;font-size:12px;color:#111}.sb.light{color:#fff}
.sp{flex:1;display:flex;align-items:center;justify-content:center;padding:0 40px}.tl{text-align:center;font-size:12px;letter-spacing:.02em;margin:0 0 50px;color:rgba(255,255,255,.8)}
.feed{font-size:12px;background:#fff;color:#102229}.feed>*{flex:none}.feed>.list{flex:1;overflow:hidden}.feed>.tabs{margin-top:auto}.head{padding-bottom:12px}.hrow{display:flex;align-items:center;justify-content:space-between;padding:8px 16px 12px}.hrow svg{max-width:62%}.loc{font-size:11px;font-weight:600;color:#47585F;background:#E5EDF0;border-radius:99px;padding:4px 9px}
.search{margin:0 14px;background:#fff;border:1px solid #768893;border-radius:12px;padding:10px 12px;color:#5C6C74;font-size:12px}
.feed .chips{display:flex;gap:6px;padding:12px 14px 4px;overflow:hidden}.feed .chips span{border:1px solid #D3DCE0;border-radius:99px;padding:5px 10px;font-size:11px;font-weight:600;background:#fff;white-space:nowrap}
.lbl{padding:10px 16px 4px;font-weight:700;font-size:13px;display:flex;justify-content:space-between;align-items:baseline}.lbl small{font:500 10px Inter;color:#5C6C74}
.item{padding:8px 10px;margin:5px 14px;background:#fff;border-radius:16px;display:flex;gap:10px;align-items:center;box-shadow:0 1px 2px rgba(16,34,41,.10),0 1px 8px rgba(16,34,41,.06)}.item .ph{width:46px;height:46px;border-radius:10px;background:#E5EDF0;flex:none}.item b{display:block;font-size:12px;font-weight:600}.item .pr{font-weight:700;font-size:12px}.item small{display:block;color:#47585F;font-size:10.5px}.item em{font-style:normal;font-size:10px;font-weight:600;padding:1px 7px;border-radius:99px;display:inline-block;margin-top:2px}
.tabs{display:flex;justify-content:space-around;padding:8px 0 18px;background:#fff;box-shadow:0 -1px 8px rgba(16,34,41,.08);font-size:10px;text-align:center;color:#5C6C74}
.homescr .screen{background:linear-gradient(160deg,#9DB7C0,#5E7F8C 55%,#3F5D69)}.grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:18px 6px;padding:22px 14px}.ap{display:flex;flex-direction:column;align-items:center;gap:5px}.homescr .ap span{font-size:10px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.4)}
.dock{margin:auto 12px 14px;background:rgba(255,255,255,.25);border-radius:26px;padding:12px;display:flex;justify-content:space-around}
.owner{display:flex;border-radius:16px;overflow:hidden;border:1px solid #DDE4E6;background:#F1F2F3;min-height:230px;max-width:780px}.owner aside{width:210px;background:#fff;padding:16px;display:flex;flex-direction:column;gap:18px}.owner nav{display:flex;flex-direction:column;gap:4px;font-size:13px;color:#47585F}.owner nav span{padding:7px 10px;border-radius:10px}.owner nav .on{background:#D9E8EE;color:#0E5266;font-weight:600}
.owner section{flex:1;padding:16px 20px}.otop{display:flex;justify-content:space-between;align-items:center;font-size:16px;color:#102229;margin-bottom:12px}.obtn{background:#0E5266;color:#fff;border-radius:10px;padding:6px 12px;font-size:12px;font-weight:600}.otbl{background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 1px 2px rgba(16,34,41,.10)}.oth,.otr{display:grid;grid-template-columns:2fr 1fr 1.2fr;padding:9px 14px;font-size:12px;align-items:center}.oth{color:#47585F;border-bottom:1px solid #D3DCE0;font-weight:600}.otr+.otr{border-top:1px solid #E3E9EC}.oc{font-weight:600;font-size:11px;padding:2px 8px;border-radius:99px;justify-self:start}.samp{display:block;margin-top:8px;color:#5C6C74;font-size:11px}
.hbar{background:#fff;border-radius:16px;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;gap:8px;border:1px solid #E3E9EC}.hloc{font-size:11px;font-weight:600;color:#47585F}
.cols2{display:grid;grid-template-columns:1fr 1fr;gap:14px}.panel{background:#fff;border:1px solid #E3E9EC;border-radius:16px;padding:18px 22px}.panel h5{margin:0 0 8px;font-size:15px;color:#0E5266}.panel ul{margin:0;padding-left:18px}.panel li{margin:0 0 6px;font-size:14px;color:#2C4650}.panel.warn{background:#FFF8EE;border-color:#F1DFC0}.panel.warn h5{color:#7A4300}
.files1 p{margin:0 0 12px;font-size:13.5px;color:#2C4650}
@media(max-width:1000px){.hero,.r2,.r3,.r4,.r6,.vrow,.sws,.zoomgrid,.mock,.cols2{grid-template-columns:1fr}.files{columns:1}}
footer{padding:40px 0 80px;color:#5B6E75;font-size:13px}`;

const script = `document.querySelectorAll('canvas.px').forEach(c=>{const h=+c.dataset.h,z=+c.dataset.zoom,ratio=+(c.dataset.ratio||1),w=Math.round(h*ratio);const img=new Image();img.onload=()=>{const t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d').drawImage(img,0,0,w,h);c.width=w*z;c.height=h*z;c.style.width=w*z+'px';c.style.height=h*z+'px';const cx=c.getContext('2d');cx.imageSmoothingEnabled=false;cx.drawImage(t,0,0,w*z,h*z)};img.src='data:image/svg+xml;charset=utf-8,'+c.dataset.svg})`;

const polishChanged = [
  "<b>Wordmark outlined.</b> The Cut lettering was live strokes. It is now one filled compound path with no strokes or masks, so it renders identically everywhere.",
  "<b>Optical overshoot.</b> Round letters and arches rise 1.5 units past the x-height and drop 1.5 below the baseline; without it they look shorter than the flat-footed stems beside them. The <b>o</b> and <b>e</b> are 100 wide (were 98) so they stay round once taller.",
  `<b>Measured spacing.</b> Letter gaps were previously set by eye. They are now ${GAPS.join(" / ")} units, starting from a measurement of the white area between letters and tempered where a fully equalised result made letters touch.`,
  "<b>The e rebuilt as exact geometry.</b> The crossbar now ends flush with the bowl; before, it stopped short and left a small step.",
  "<b>Lockup relationships fixed:</b> mark 1.2 x-heights tall on the baseline, 0.36 gap, clear space of one quarter-module, minimum sizes stated.",
  "<b>Icon set completed:</b> light and dark, square for stores, maskable with a safe zone, monochrome, and a favicon with a larger mark for 16 px.",
];

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Meron — final brand preview</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"><style>${css}</style></head><body>
<nav class="top"><div class="wrap"><b>meron · final</b>${[["symbol", "Symbol"], ["wordmark", "Wordmark"], ["lockups", "Lockups"], ["colour", "Colour"], ["versions", "Versions"], ["icons", "App icon"], ["small", "Small sizes"], ["product", "In the product"], ["handoff", "Handoff"]].map(([i, n]) => `<a href="#${i}">${n}</a>`).join("")}</div></nav>
<main class="wrap">
<div class="intro"><h1>Meron, final identity</h1><p>Round 3's Modules symbol with the Cut wordmark, in petrol, aqua and coral. This is the selected direction, technically polished and packaged. It is still a preview: nothing here is wired into the app and no production asset has been replaced.</p>${hero()}</div>

<section class="sec" id="symbol"><h2>Symbol</h2><p class="lead">Unchanged from Round 3.</p>${symbolSection()}</section>
<section class="sec" id="wordmark"><h2>Wordmark</h2><p class="lead">Cut lettering, outlined, with optical overshoot and measured spacing.</p>${wordSection()}</section>
<section class="sec" id="lockups"><h2>Lockups</h2><p class="lead">Horizontal for headers and documents, stacked for splash screens and narrow spaces.</p>${lockupSection()}</section>
<section class="sec" id="colour"><h2>Colour</h2><p class="lead">The three Round 3 values, exactly. Contrast figures are WCAG 2.x ratios.</p>${colourSection()}</section>
<section class="sec" id="versions"><h2>Light, dark and monochrome</h2><p class="lead">Every version below exists as an SVG file.</p>${versionsSection()}</section>
<section class="sec" id="icons"><h2>App icon</h2><p class="lead">Mark at 58% of the tile, placed by centre of mass so it looks centred, not just measured centred.</p>${iconSection()}</section>
<section class="sec" id="small"><h2>Small-size checks</h2><p class="lead">16, 20, 24, 32 and 64 px, drawn at true size, then enlarged to show the actual pixels.</p>${smallSection()}</section>
<section class="sec" id="product"><h2>In the existing product</h2><p class="lead">Splash, Rider home and phone home screen, then the Owner desktop. The app's real values are used (white ground, Inter, 16 px cards, petrol primary, status chips with words and icons). Only the logo is new. Phone and desktop content is labelled sample content.</p>${phones()}<h4>Header</h4>${headers()}<h4>Owner desktop on #F1F2F3</h4>${ownerMock()}</section>
<section class="sec" id="handoff"><h2>Handoff</h2>
<div class="cols2"><div class="panel"><h5>What the final polish changed</h5><ul>${polishChanged.map((x) => `<li>${x}</li>`).join("")}</ul></div>
<div class="panel"><h5>What did not change</h5><ul><li>The symbol's geometry: Round 3's, untouched.</li><li>The three colours: <code>${PETROL}</code>, <code>${AQUA}</code>, <code>${CORAL}</code>, exactly.</li><li>The Cut letterforms' character and stem weight. Only the o and e grew by 2 units in width, to stay round after overshoot.</li><li>The app, its design tokens and its production assets.</li></ul></div></div>
<div class="cols2" style="margin-top:14px"><div class="panel warn"><h5>Not yet production-ready</h5><ul><li>The wordmark has not been proofed by a type designer at very large or very small print sizes.</li><li>No CMYK or Pantone values, no print proofing, no PDF, EPS or Figma masters.</li><li>No Android adaptive-icon or macOS .icns files; the SVG and PNG sources are here for them.</li><li>Aqua and coral are below 3:1 on white, so they stay out of text and informational UI.</li><li>Trademark and name clearance for "Meron" is outside this exploration.</li><li>PNGs are rendered with a browser from the SVGs. They have not been checked on real devices or against App Store and Play validation.</li><li>Nothing is integrated: favicon, PWA icons and in-app logo still need a separate, approved implementation step.</li></ul></div>
<div class="panel"><h5>Files</h5><div class="files1"><p><b>final/svg/</b> (${FILES.length} files, outlined, no strokes)<br>symbol, lockup-horizontal, lockup-stacked: color, on-dark, petrol, black, white<br>wordmark: petrol, white, black<br>icon: dark, light, dark-square, light-square, dark-maskable, light-maskable, monochrome, favicon</p><p><b>final/png/</b> (14 PNGs and favicon.ico)<br>icon-dark-1024, icon-light-1024, apple-touch-icon-180, icon-192, icon-512, maskable-192, maskable-512, favicon-16, -32, -48, favicon.ico, symbol-color-512, lockup-horizontal-color-1600w, lockup-horizontal-on-dark-1600w, lockup-stacked-color-1200w</p><p><b>final/README.md</b> and the generators <code>final.mjs</code>, <code>final-type.mjs</code>, <code>final-png.mjs</code></p></div></div></div></section>
<footer>Generated by <code>node final.mjs</code> and <code>node final-png.mjs</code>. Earlier boards (round3, modules-refine, modules-final) are unchanged.</footer>
</main><script>${script}</script></body></html>`;

/* ------------------------------------------------------------------ write */
const root = new URL("./final/", import.meta.url), svgDir = new URL("./final/svg/", import.meta.url);
rmSync(svgDir, { recursive: true, force: true });
mkdirSync(svgDir, { recursive: true });
for (const [n, s] of Object.entries(ASSETS)) writeFileSync(new URL(`${n}.svg`, svgDir), s);
writeFileSync(new URL("./meron-final.html", import.meta.url), html);
writeFileSync(new URL("README.md", root), `# Meron final assets

Selected direction: Round 3 Modules symbol (unchanged geometry) with the Cut wordmark.
Colours: petrol ${PETROL}, aqua ${AQUA}, coral ${CORAL}.

Exploration only. Nothing here is wired into the app.

- \`svg/\` : clean, outlined, stroke-free vectors. symbol-, wordmark-, lockup-horizontal-, lockup-stacked- in color, on-dark, petrol, black, white (wordmarks: petrol, white, black); icon-light / icon-dark (rounded), -square (store submission), -maskable (80% safe zone), icon-monochrome, favicon.
- \`png/\` : generated by \`node final-png.mjs\` from \`brand-exploration/\` (needs Microsoft Edge). App icons, PWA and apple-touch sizes, favicon set and favicon.ico, plus symbol and lockup PNGs.
- Regenerate everything: \`node final.mjs && node final-png.mjs\` from \`brand-exploration/\`.

PNG notes: logo PNGs have transparent backgrounds (the on-dark lockup has a white wordmark, so view it on a dark background). Icon PNGs: icon-*-1024 and apple-touch-icon-180 are full-bleed squares, icon-192/512 are rounded, maskable-* keep the mark inside the 80% safe zone.

Wordmark letter gaps (x-height = 100): m|e ${GAPS[0]}, e|r ${GAPS[1]}, r|o ${GAPS[2]}, o|n ${GAPS[3]}.
Clear space: one quarter-module of the mark (about 46% of mark height). Minimum: symbol 16 px, horizontal lockup 16 px tall, stacked lockup 48 px tall.
`);
console.log("final built:", FILES.length, "svgs; wordmark width", WORD.w);

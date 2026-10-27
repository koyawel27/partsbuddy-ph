// Meron — final-selection preview: Candidate D (Round 3 symbol + Cut wordmark) in the Round 3 colours.
// Run: node modules-final.mjs  ->  modules-final.html + svg/m-final/   Exploration only; nothing is wired into the app.
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { symbol, metrics, drawSymbol, partSvg, symPart, svgDoc, WORDMARKS, lockupH, f } from "./modules-lib.mjs";

const PETROL = "#0E5266", AQUA = "#7CC7CF", CORAL = "#FF8A5B", WHITE = "#FFFFFF";
const sized = (s, h) => s.replace("<svg ", `<svg style="height:${h}px;width:auto;display:block" `);

// Round 3 symbol, geometry untouched.
const SYM = symbol({ qs: 48, sq: 48, g: 8, ph: 48, sqR: 11, W: 104 });
const WM = WORDMARKS.cut;
const COL = { q: PETROL, s: AQUA, p: CORAL };
const DARK = { q: WHITE, s: AQUA, p: CORAL }; // on petrol or ink the petrol quarter goes white, as in Round 3's icon

const symbolPart = (c) => symPart(SYM, c);
const lock = (c, ink) => lockupH(SYM, c, WM, ink, { mh: 1.2, gap: 0.36, align: "base" });

// App icon: mark at 58% of the tile, placed by centre of mass.
const m = metrics(SYM);
function icon(kind) {
  const [, , w, h] = SYM.vb, s = 58 / Math.max(w, h);
  const px = w / 2 + 0.6 * (m.cx - w / 2), py = h / 2 + 0.6 * (m.cy - h / 2);
  const dark = kind === "dark";
  const edge = dark ? "" : `<rect x=".5" y=".5" width="99" height="99" rx="22.5" fill="none" stroke="rgba(16,34,41,.10)"/>`;
  return svgDoc([0, 0, 100, 100], `<rect width="100" height="100" rx="22.5" fill="${dark ? PETROL : WHITE}"/>${edge}<g transform="translate(${f(50 - px * s)} ${f(50 - py * s)}) scale(${f(s)})">${drawSymbol(SYM, dark ? DARK : COL)}</g>`);
}

const assets = {
  "symbol-color": partSvg(symbolPart(COL)),
  "symbol-on-dark": partSvg(symbolPart(DARK)),
  "wordmark-petrol": partSvg(WM.word(PETROL)),
  "wordmark-white": partSvg(WM.word(WHITE)),
  "lockup-horizontal-color": partSvg(lock(COL, PETROL)),
  "lockup-horizontal-on-dark": partSvg(lock(DARK, WHITE)),
  "icon-light": icon("light"),
  "icon-dark": icon("dark"),
};

const card = (inner, { bg = "#fff", cap = "", dark = false, h = 300 } = {}) => `<div class="card${dark ? " onD" : ""}" style="background:${bg};min-height:${h}px"><i>${cap}</i>${inner}</div>`;
const sw = (hex, name, light) => `<span class="sw" style="background:${hex};color:${light ? "#102229" : "#fff"}"><b>${name}</b>${hex}</span>`;

const css = `*{box-sizing:border-box}body{margin:0;background:#F5F7F7;color:#16313A;font:15px/1.55 Inter,system-ui,"Segoe UI",sans-serif}
.wrap{max-width:1100px;margin:0 auto;padding:0 28px 80px}
h1{font-size:34px;letter-spacing:-.03em;margin:48px 0 6px;color:#0E5266}.lead{margin:0 0 28px;color:#4A5E65;max-width:680px}
h2{font-size:14px;margin:34px 0 10px;color:#47585F;font-weight:600}
.row{display:grid;gap:14px;margin-bottom:14px}.r2{grid-template-columns:1fr 1fr}.r3{grid-template-columns:repeat(3,1fr)}
.card{border-radius:16px;display:flex;align-items:center;justify-content:center;gap:28px;position:relative;padding:44px 24px 28px;border:1px solid rgba(0,0,0,.06);overflow:hidden}.card svg{max-width:92%}
.card i{position:absolute;left:14px;top:11px;font:600 11px Inter,sans-serif;font-style:normal;opacity:.55;color:#16313A}.card.onD i{color:#fff}
.sws{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.sw{border-radius:14px;padding:14px 16px;font-size:13px;display:flex;flex-direction:column;gap:2px;border:1px solid rgba(0,0,0,.06)}.sw b{font-size:14px}
.sizes{align-items:flex-end;gap:24px}.sm{display:flex;flex-direction:column;align-items:center;gap:6px}.sm span{font:600 10px Inter;opacity:.5}
footer{color:#5B6E75;font-size:13px;margin-top:40px}
@media(max-width:800px){.r2,.r3,.sws{grid-template-columns:1fr}}`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Meron — final selection preview</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"><style>${css}</style></head><body><main class="wrap">
<h1>Meron, final selection preview</h1>
<p class="lead">Round 3 Modules symbol, unchanged, with the Cut wordmark, in the Round 3 colours. For review only: not yet production-ready exports, and nothing here is wired into the app.</p>

<h2>Logo (symbol)</h2>
<div class="row r2">${card(sized(assets["symbol-color"], 190), { cap: "On white" })}${card(sized(assets["symbol-on-dark"], 190), { bg: PETROL, cap: "On petrol", dark: true })}</div>

<h2>Wordmark</h2>
<div class="row r2">${card(sized(assets["wordmark-petrol"], 84), { cap: "Petrol on white", h: 210 })}${card(sized(assets["wordmark-white"], 84), { bg: PETROL, cap: "White on petrol", dark: true, h: 210 })}</div>

<h2>Horizontal lockup</h2>
<div class="row r2">${card(sized(assets["lockup-horizontal-color"], 86), { cap: "On white", h: 230 })}${card(sized(assets["lockup-horizontal-on-dark"], 86), { bg: PETROL, cap: "On petrol", dark: true, h: 230 })}</div>
<div class="row r2">${card(sized(assets["lockup-horizontal-color"], 86), { bg: "#F1F2F3", cap: "On the Owner desktop neutral, #F1F2F3", h: 230 })}${card(`<div class="sizes" style="display:flex">${[48, 32, 24, 16].map((h) => `<span class="sm">${sized(assets["lockup-horizontal-color"], h)}<span>${h}px</span></span>`).join("")}</div>`, { cap: "Small sizes", h: 230 })}</div>

<h2>App icon, light and dark</h2>
<div class="row r2">${card(sized(assets["icon-light"], 190), { bg: "#E9EDEF", cap: "Light", h: 340 })}${card(sized(assets["icon-dark"], 190), { bg: "#E9EDEF", cap: "Dark (petrol)", h: 340 })}</div>
<div class="row r3">${card(`${sized(assets["icon-light"], 72)}${sized(assets["icon-dark"], 72)}`, { bg: "#FFFFFF", cap: "On white", h: 190 })}${card(`${sized(assets["icon-light"], 72)}${sized(assets["icon-dark"], 72)}`, { bg: "#1C1C1E", cap: "On near black", dark: true, h: 190 })}${card(`<div class="sizes" style="display:flex">${[64, 40, 29, 20].map((h) => `<span class="sm">${sized(assets["icon-dark"], h)}<span>${h}</span></span>`).join("")}</div>`, { bg: "#E9EDEF", cap: "Dark icon, small sizes", h: 190 })}</div>

<h2>Colours</h2>
<div class="sws">${sw(PETROL, "Petrol")}${sw(AQUA, "Aqua", true)}${sw(CORAL, "Coral", true)}</div>
<footer>Generated by <code>node modules-final.mjs</code>. Vectors in <code>svg/m-final/</code> (strokes are live, not outlined). Earlier boards unchanged.</footer>
</main></body></html>`;

writeFileSync(new URL("./modules-final.html", import.meta.url), html);
const dir = new URL("./svg/m-final/", import.meta.url);
rmSync(dir, { recursive: true, force: true });
mkdirSync(dir, { recursive: true });
for (const [n, s] of Object.entries(assets)) writeFileSync(new URL(`${n}.svg`, dir), s);
console.log("modules-final built:", Object.keys(assets).join(", "));

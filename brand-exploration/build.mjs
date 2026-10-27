// Builds index.html (presentation) and svg/ (standalone artwork).  Run: bun build.mjs
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { C, nid } from "./lib.mjs";
import { directions, hybridRound, hybridSquare } from "./directions.mjs";
import { notes, labItems, critique } from "./copy.mjs";

const f = (n) => +n.toFixed(2);
const OUT = new URL("./", import.meta.url);

/* ----------------------------------------------------------- colour sets */
const AMBER_ON_LIGHT = "#EDA21B";
const SETS = {
  color: { ink: C.petrol, accent: AMBER_ON_LIGHT },
  petrol: { ink: C.petrol, accent: C.petrol },
  reversed: { ink: "#FFFFFF", accent: C.amber },
  white: { ink: "#FFFFFF", accent: "#FFFFFF" },
  mono: { ink: "#111111", accent: "#111111" },
};

/* ----------------------------------------------------------- composition */
const svg = (vb, inner, attrs = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f).join(" ")}" ${attrs}>${inner}</svg>`;
const place = (part, s, cx, cy) => {
  const [x, y, w, h] = part.vb;
  return `<g transform="translate(${f(cx - (x + w / 2) * s)} ${f(cy - (y + h / 2) * s)}) scale(${f(s)})">${part.inner}</g>`;
};

const symbolSvg = (d, c, a = "") => svg(d.symbol(c).vb, d.symbol(c).inner, a);
const wordSvg = (d, c, a = "", o) => {
  const w = d.word(c, o);
  return svg(w.vb, w.inner, a);
};

function lockupH(d, c, o) {
  const sym = d.symbol(c), word = d.word(c, o);
  const s = d.symH / sym.vb[3];
  const symW = sym.vb[2] * s;
  const gap = d.gapH ?? 40;
  const total = symW + gap + word.vb[2];
  const inner =
    place(sym, s, symW / 2, 50) +
    `<g transform="translate(${f(symW + gap - word.vb[0])} 0)">${word.inner}</g>`;
  return svg([0, 50 - d.symH / 2, total, d.symH], inner);
}

function lockupV(d, c, o) {
  const sym = d.symbol(c), word = d.word(c, o);
  const s = d.symHv / sym.vb[3];
  const symW = sym.vb[2] * s;
  const W = Math.max(word.vb[2], symW);
  const gapV = 46;
  const inner =
    place(sym, s, W / 2, d.symHv / 2) +
    `<g transform="translate(${f((W - word.vb[2]) / 2 - word.vb[0])} ${f(d.symHv + gapV)})">${word.inner}</g>`;
  return svg([0, 0, W, d.symHv + gapV + 100], inner);
}

function icon(d, { tile, c, scale = 0.58, r = 23 }) {
  const sym = d.symbol(c);
  const s = (100 * (d.iconScale ?? scale)) / Math.max(sym.vb[2], sym.vb[3]);
  return svg([0, 0, 100, 100], `<rect width="100" height="100" rx="${r}" fill="${tile}"/>` + place(sym, s, 50, 50));
}

/* ----------------------------------------------------------- html helpers */
const fig = (cls, content, label = "") =>
  `<figure class="card ${cls}">${content}${label ? `<figcaption>${label}</figcaption>` : ""}</figure>`;
const sized = (s, h) => s.replace("<svg ", `<svg style="height:${h}px;width:auto" `);

const TAGLINE = "Find the part. Find the shop.";
function wordTag(d, c, o) {
  const w = d.word(c, o);
  const W = w.vb[2];
  const inner =
    `<g transform="translate(${f(-w.vb[0])} 0)">${w.inner}</g>` +
    `<text x="${f(W / 2)}" y="${f(100 + 62)}" text-anchor="middle" font-family="Inter, 'Segoe UI', system-ui, sans-serif" font-weight="500" font-size="25" letter-spacing="1.4" fill="${c.ink}" fill-opacity=".72">${TAGLINE}</text>`;
  return svg([0, -1, W, 176], inner);
}

function smallRows(d, extra = {}) {
  const word = extra.word ?? ((c, h) => sized(wordSvg(d, c), h));
  const mk = (cls, c, tile) => {
    const syms = d.wordOnly ? [] : [16, 24, 32, 48];
    const symsHtml = syms.map((h) => `<span class="sm">${sized(symbolSvg(d, c), h)}<i>${h}</i></span>`).join("");
    const words = [12, 16, 22].map((xh) => `<span class="sm">${word(c, xh)}<i>x-ht ${xh}</i></span>`).join("");
    const icons = [48, 32, 20, 16].map((h) => `<span class="sm">${sized(icon(d, { tile, c }), h)}<i>${h}</i></span>`).join("");
    const locks = d.wordOnly
      ? ""
      : [28, 40].map((h) => `<span class="sm">${sized(lockupH(d, c), h)}<i>${h}</i></span>`).join("");
    return `<div class="smallrow ${cls}">${symsHtml}${symsHtml ? "<b></b>" : ""}${words}<b></b>${icons}${locks ? "<b></b>" + locks : ""}</div>`;
  };
  return mk("onlight", SETS.color, C.petrol) + mk("onpetrol", SETS.reversed, "#FFFFFF");
}

function notesBlock(n) {
  return `<dl class="notes">
    <div><dt>Core idea</dt><dd>${n.idea}</dd></div>
    <div><dt>What makes it distinctive</dt><dd>${n.distinct}</dd></div>
    <div><dt>Why it fits Meron</dt><dd>${n.fit}</dd></div>
    <div><dt>Strongest application</dt><dd>${n.best}</dd></div>
    <div class="risk"><dt>Main weakness / risk</dt><dd>${n.risk}</dd></div>
  </dl>`;
}

function dirHead(d) {
  return `<header class="dirhead"><span class="num">${d.id}</span><div><h2>${d.name}</h2><p class="tag">${d.tagline}</p></div></header>`;
}

function iconRow(d) {
  const ic = (tile, c, h) => sized(icon(d, { tile, c }), h);
  return `<div class="grid g4 icons">
    ${fig("mist pad", ic(C.petrol, SETS.reversed, 112), "App icon · petrol")}
    ${fig("mist pad", ic("#FFFFFF", SETS.color, 112), "App icon · light")}
    ${fig("mist pad", ic(C.deep, SETS.reversed, 112), "App icon · deep")}
    ${fig("mist pad", ic("#111111", SETS.white, 112), "App icon · mono")}
  </div>`;
}

function directionSection(d) {
  const n = notes[d.slug];
  const lock = (c, h, o) => sized(lockupH(d, c, o), h);
  const lockV = (c, h, o) => sized(lockupV(d, c, o), h);
  const wm = (c, h, o) => sized(wordSvg(d, c, "", o), h);
  const wt = (c, h, o) => sized(wordTag(d, c, o), h);

  if (d.wordOnly) {
    const variants =
      d.slug === "soft-serif"
        ? `<div class="grid g3">
            ${fig("light pad", wm(SETS.color, 80, { period: true }), "Variant · the answer as a full stop")}
            ${fig("light pad", wm(SETS.color, 80, { dot: true }), "Variant · the answer inside the o")}
            ${fig("petrol pad", wm(SETS.reversed, 80, { period: true }), "Full stop, reversed")}
          </div>`
        : `<div class="grid g3">
            ${fig("light pad", sized(symbolSvg(d, SETS.color), 120), "Short-form · m monogram")}
            ${fig("petrol pad", sized(symbolSvg(d, SETS.reversed), 120), "Short-form · reversed")}
            ${fig("light pad", sized(symbolSvg(d, SETS.petrol), 120), "Short-form · petrol only")}
          </div>`;
    return `
<section class="dir" id="${d.slug}">
  ${dirHead(d)}
  <p class="wonote">Wordmark-led direction: no separate symbol. The <b>m</b> is a short form for tiles and avatars only — it is not meant to sit beside the wordmark (“m meron” repeats the letter).</p>
  <div class="grid g2">
    ${fig("light hero", wm(SETS.color, 120), "Lowercase wordmark")}
    ${fig("petrol hero", wm(SETS.reversed, 120), "Reversed on petrol")}
  </div>
  <div class="grid g3">
    ${fig("light pad", wt(SETS.color, 120), "Wordmark + promise")}
    ${fig("deep pad", wt(SETS.reversed, 120), "Reversed on deep petrol")}
    ${fig("light pad", wm(SETS.mono, 90), "Monochrome")}
  </div>
  ${iconRow(d)}
  ${variants}
  <h4>Small-size readability — wordmark · icon</h4>
  ${smallRows(d)}
  ${notesBlock(n)}
</section>`;
  }

  const plain = fig("light pad", wm(SETS.color, 70, { ball: false }), "Variant · plain r");
  return `
<section class="dir" id="${d.slug}">
  ${dirHead(d)}
  <div class="grid g2">
    ${fig("light hero", sized(symbolSvg(d, SETS.color), 210), "Symbol")}
    ${fig("light hero", wm(SETS.color, 110), "Lowercase wordmark")}
  </div>
  <div class="grid g3">
    ${fig("light pad", lock(SETS.color, 96), "Horizontal lockup")}
    ${fig("light pad", lockV(SETS.color, 150), "Stacked lockup")}
    ${fig("light pad", lock(SETS.petrol, 96, { ball: false }), "Petrol only — no extra colour")}
  </div>
  <div class="grid g3">
    ${fig("petrol pad", lock(SETS.reversed, 96), "Reversed on petrol")}
    ${fig("deep pad", lockV(SETS.reversed, 150), "Reversed on deep petrol")}
    ${fig("light pad", lock(SETS.mono, 96, { ball: false }), "Monochrome")}
  </div>
  ${iconRow(d)}
  <div class="grid g2">${plain}${fig("light pad", sized(symbolSvg(d, SETS.petrol), 110), "Symbol · petrol only")}</div>
  <h4>Small-size readability — symbol · wordmark · icon · lockup</h4>
  ${smallRows(d)}
  ${notesBlock(n)}
</section>`;
}

function hybridSection() {
  const row = (d, label) => {
    const l = (c, h) => sized(lockupH(d, c), h);
    const ic = (tile, c, h) => sized(icon(d, { tile, c }), h);
    return `
    <h4>${label}</h4>
    <div class="grid g3">
      ${fig("light pad", l(SETS.color, 100), "Horizontal lockup")}
      ${fig("petrol pad", l(SETS.reversed, 100), "Reversed on petrol")}
      ${fig("light pad", sized(lockupV(d, SETS.color), 160), "Stacked lockup")}
    </div>
    <div class="grid g4 icons">
      ${fig("mist pad", ic(C.petrol, SETS.reversed, 100), "App icon · petrol")}
      ${fig("mist pad", ic("#FFFFFF", SETS.color, 100), "App icon · light")}
      ${fig("light pad", sized(lockupH(d, SETS.mono), 56), "Monochrome")}
      ${fig("petrol pad", sized(lockupH(d, SETS.white), 56), "White")}
    </div>
    ${smallRows(d)}`;
  };
  return `
<section class="dir" id="hybrid">
  <header class="dirhead"><span class="num">04</span><div><h2>Hybrid test</h2><p class="tag">01’s symbol with 02’s wordmark — the pairing I would pressure-test next.</p></div></header>
  <p class="wonote">Not a new concept; a test of whether the best symbol and the best lettering are stronger together. Shown twice: the ring kept <b>round</b>, and the ring redrawn on the same <b>squircle</b> as the letters.</p>
  ${row(hybridRound, "A · Round ring + Signage lettering")}
  ${row(hybridSquare, "B · Squircle ring + Signage lettering")}
</section>`;
}


/* ----------------------------------------------------------- lab studies */
function labFig(item) {
  const P = C.petrol;
  return `<figure class="lab ${item.verdict}"><div class="labsvg">${item.svg(P, nid)}</div><figcaption><b>${item.name}</b><span>${item.note}</span></figcaption></figure>`;
}

/* ----------------------------------------------------------- comparison */
function comparison() {
  const all = [...directions, hybridRound, hybridSquare];
  const names = { socket: "01 Socket", signage: "02 Signage", "soft-serif": "03 Soft Serif", "hybrid-round": "04A Hybrid · round", "hybrid-squircle": "04B Hybrid · squircle" };
  const lk = (d, c, h) => sized(d.wordOnly ? wordSvg(d, c) : lockupH(d, c), h);
  return all
    .map((d) => {
      const ic = (tile, c, h) => sized(icon(d, { tile, c: c }), h);
      const small = d.wordOnly
        ? `${sized(wordSvg(d, SETS.color), 14)}<span style="width:18px"></span>${sized(wordSvg(d, SETS.color), 20)}`
        : `${sized(wordSvg(d, SETS.color), 14)}<span style="width:18px"></span>${sized(symbolSvg(d, SETS.color), 20)}<span style="width:18px"></span>${lk(d, SETS.color, 20)}`;
      return `
    <div class="cmplabel">${names[d.slug]}</div>
    <div class="cmp">
      <div class="card light pad">${lk(d, SETS.color, d.wordOnly ? 40 : 56)}</div>
      <div class="card petrol pad">${lk(d, SETS.reversed, d.wordOnly ? 40 : 56)}</div>
      <div class="card mist pad ic">${ic(C.petrol, SETS.reversed, 64)}${ic("#FFFFFF", SETS.color, 64)}${ic(C.petrol, SETS.reversed, 28)}${ic(C.petrol, SETS.reversed, 16)}</div>
      <div class="card light pad">${small}</div>
    </div>`;
    })
    .join("");
}

/* ----------------------------------------------------------- page */
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Meron — Logo &amp; Brand Exploration</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
:root{--petrol:#0E5266;--deep:#082F3C;--mist:#E6F0F3;--ink:#12303A;--muted:#5B6E75;--line:#D9E3E7;--bg:#F6F9FA;--amber:#EDA21B}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 Inter,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
.wrap{max-width:1180px;margin:0 auto;padding:0 28px}
nav{position:sticky;top:0;z-index:5;background:rgba(246,249,250,.92);backdrop-filter:blur(8px);border-bottom:1px solid var(--line)}
nav .wrap{display:flex;gap:22px;align-items:center;height:48px;font-size:13px;overflow-x:auto;white-space:nowrap}
nav a{color:var(--muted);text-decoration:none;font-weight:500}nav a:hover{color:var(--petrol)}
nav .brand{font-weight:700;color:var(--petrol);margin-right:8px}
.intro{padding:56px 0 24px}
.intro h1{font-size:40px;line-height:1.1;margin:0 0 14px;letter-spacing:-.02em;color:var(--petrol)}
.intro p{max-width:760px;color:var(--muted);margin:0 0 10px;font-size:16px}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
.chips span{font-size:12px;font-weight:600;padding:5px 11px;border-radius:99px;background:#fff;border:1px solid var(--line);color:var(--petrol)}
.dir{padding:56px 0 28px;border-top:1px solid var(--line);margin-top:40px}
.dirhead{display:flex;gap:18px;align-items:flex-end;margin-bottom:22px}
.num{font-size:64px;font-weight:700;line-height:.9;color:var(--mist);-webkit-text-stroke:1.5px var(--petrol);letter-spacing:-.04em}
.dirhead h2{margin:0;font-size:30px;letter-spacing:-.02em;color:var(--petrol)}
.tag{margin:2px 0 0;color:var(--muted);font-size:15px}
.grid{display:grid;gap:14px;margin-bottom:14px}
.g2{grid-template-columns:repeat(2,1fr)}.g3{grid-template-columns:repeat(3,1fr)}.g4{grid-template-columns:repeat(4,1fr)}
@media(max-width:900px){.g3,.g4{grid-template-columns:repeat(2,1fr)}}
@media(max-width:600px){.g2,.g3,.g4{grid-template-columns:1fr}}
.card{margin:0;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;position:relative;border:1px solid var(--line);overflow:hidden}
.card figcaption{position:absolute;left:14px;top:11px;font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;opacity:.55}
.card.light{background:#fff}.card.mist{background:var(--mist)}.card.petrol{background:var(--petrol);color:#fff;border-color:var(--petrol)}.card.deep{background:var(--deep);color:#fff;border-color:var(--deep)}
.hero{min-height:330px;padding:44px 20px 20px}
.pad{min-height:190px;padding:44px 20px 22px}
.card svg{max-width:88%;max-height:100%}
.icons .card{min-height:170px}
h4{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:30px 0 10px}
.smallrow{display:flex;align-items:flex-end;gap:18px;padding:18px 22px;border-radius:12px;margin-bottom:10px;flex-wrap:wrap;border:1px solid var(--line)}
.smallrow.onlight{background:#fff}.smallrow.onpetrol{background:var(--petrol);border-color:var(--petrol)}
.smallrow b{width:1px;align-self:stretch;background:currentColor;opacity:.12}
.onpetrol b{background:#fff}
.sm{display:flex;flex-direction:column;align-items:center;gap:6px}
.sm i{font:600 9px Inter,sans-serif;font-style:normal;opacity:.45;color:var(--ink)}.onpetrol .sm i{color:#fff}
.wonote{background:#fff;border:1px dashed var(--line);border-radius:10px;padding:10px 14px;color:var(--muted);font-size:13px;margin:0 0 14px}
.notes{display:grid;grid-template-columns:repeat(2,1fr);gap:12px 28px;margin:30px 0 0}
@media(max-width:800px){.notes{grid-template-columns:1fr}}
.notes div{background:#fff;border:1px solid var(--line);border-radius:12px;padding:16px 18px}
.notes dt{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--petrol);margin-bottom:5px}
.notes dd{margin:0;color:#2c4650}
.notes .risk{background:#FFF8EC;border-color:#F0DDB6}.notes .risk dt{color:#9A6500}
h3.sec{font-size:26px;letter-spacing:-.02em;color:var(--petrol);margin:0 0 6px}
.sechead{padding-top:56px;border-top:1px solid var(--line);margin-top:40px}
.sechead p{color:var(--muted);max-width:760px;margin:0 0 22px}
.labgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:14px}
.lab{margin:0;background:#fff;border:1px solid var(--line);border-radius:14px;overflow:hidden}
.labsvg{height:170px;display:flex;align-items:center;justify-content:center;padding:18px;background:#fff}
.labsvg svg{height:100%;width:auto;max-width:100%}
.lab figcaption{padding:12px 16px 14px;border-top:1px solid var(--line);font-size:13px;display:flex;flex-direction:column;gap:3px}
.lab figcaption b{color:var(--petrol)}.lab figcaption span{color:var(--muted)}
.lab.kept{border-color:var(--petrol);box-shadow:0 0 0 1px var(--petrol)}
.lab.kept figcaption b::after{content:" · carried forward";color:var(--amber);font-weight:600}
.lab.cut figcaption b::after{content:" · set aside";color:#a05;font-weight:600}
.cmplabel{font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--petrol);margin:18px 0 8px}
.cmp{display:grid;grid-template-columns:1.5fr 1.5fr 1.2fr 1.6fr;gap:12px;margin-bottom:12px}
@media(max-width:900px){.cmp{grid-template-columns:1fr 1fr}}
.cmp .card{min-height:120px;padding:22px 16px;flex-direction:row}
.cmp .ic{gap:12px;align-items:flex-end}
.crit{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(320px,1fr))}
.crit .box{background:#fff;border:1px solid var(--line);border-radius:14px;padding:20px 22px}
.crit h5{margin:0 0 8px;font-size:16px;color:var(--petrol)}
.crit p,.crit li{color:#2c4650;margin:0 0 8px}.crit ul{margin:0;padding-left:18px}
.score{display:inline-block;font-size:11px;font-weight:700;padding:2px 9px;border-radius:99px;margin-left:8px;vertical-align:2px;background:var(--mist);color:var(--petrol)}
.score.top{background:var(--petrol);color:#fff}
footer{padding:48px 0 80px;color:var(--muted);font-size:13px}
</style>
</head>
<body>
<nav><div class="wrap"><span class="brand">meron · brand exploration</span>
<a href="#lab">Oo lab</a>${directions.map((d) => `<a href="#${d.slug}">${d.id} ${d.name}</a>`).join("")}<a href="#hybrid">04 Hybrid</a><a href="#compare">Compare</a><a href="#critique">Critique</a></div></nav>

<main class="wrap">
  <div class="intro">
    <h1>Meron — logo &amp; identity exploration</h1>
    <p>Three directions that disagree on purpose — a geometric symbol built from <em>Oo</em>, a heavy shop-sign wordmark, and a warm soft-serif wordmark — plus a hybrid test pairing the strongest symbol with the strongest lettering. Preceded by the Oo lab: what I tried, kept and set aside.</p>
    <p>Exploration only. Nothing here touches the app, tokens, icons, or git. Petrol <b>#0E5266</b> is the anchor throughout; a single marigold accent is tested as an optional extra and every mark also ships <b>petrol-only</b> and <b>monochrome</b>.</p>
    <div class="chips"><span>Petrol #0E5266</span><span>Marigold accent (optional) #EDA21B / #F2B544</span><span>Deep petrol #082F3C</span><span>Mist #E6F0F3</span></div>
  </div>

  <section id="lab" class="sechead">
    <h3 class="sec">Oo lab</h3>
    <p>You flagged <em>Oo</em>. Before committing to two ordinary circles I tried a dozen ways of making the idea into a shape. Most were set aside because they looked like something else first — a chain link, a card network, a face, an egg, a status badge.</p>
    <div class="labgrid">${labItems.map(labFig).join("")}</div>
  </section>

  ${directions.map(directionSection).join("")}
  ${hybridSection()}

  <section id="compare" class="sechead">
    <h3 class="sec">Side by side</h3>
    <p>Same sizes, same backgrounds. Per row: lockup on white, lockup on petrol, app icons (64 / 64 / 28 / 16 px), and the small-size trio — wordmark at 14 px x-height, symbol at 20 px, lockup at 20 px.</p>
    ${comparison()}
  </section>

  <section id="critique" class="sechead">
    <h3 class="sec">Critique &amp; recommendation</h3>
    <p>Judged on how each mark looks, not on how good its story sounds.</p>
    <div class="crit">${critique}</div>
  </section>
  <footer>Exploration files live in <code>brand-exploration/</code> (untracked). Standalone vector artwork is in <code>svg/</code>. Regenerate with <code>bun build.mjs</code>.</footer>
</main>
<script>const o=new URLSearchParams(location.search).get('only');if(o){document.querySelectorAll('.intro,section,footer').forEach(e=>{if(e.id!==o)e.style.display='none'})}</script>
</body></html>`;

writeFileSync(new URL("./index.html", OUT), html);

/* ----------------------------------------------------------- svg exports */
rmSync(new URL("./svg/", OUT), { recursive: true, force: true });
for (const d of directions) {
  const dir = new URL(`./svg/${d.id}-${d.slug}/`, OUT);
  mkdirSync(dir, { recursive: true });
  const w = (name, s) => writeFileSync(new URL(name, dir), s);
  const pad = (s, p = 0) => s;
  w("symbol-color.svg", symbolSvg(d, SETS.color));
  w("symbol-petrol.svg", symbolSvg(d, SETS.petrol));
  w("symbol-mono.svg", symbolSvg(d, SETS.mono));
  w("symbol-white.svg", symbolSvg(d, SETS.white));
  w("wordmark-color.svg", wordSvg(d, SETS.color));
  w("wordmark-petrol.svg", wordSvg(d, SETS.petrol));
  w("wordmark-mono.svg", wordSvg(d, SETS.mono));
  w("wordmark-white.svg", wordSvg(d, SETS.white));
  if (!d.wordOnly) {
    w("lockup-horizontal-color.svg", lockupH(d, SETS.color));
    w("lockup-horizontal-petrol.svg", lockupH(d, SETS.petrol, { ball: false }));
    w("lockup-stacked-color.svg", lockupV(d, SETS.color));
  } else {
    w("wordmark-with-promise.svg", wordTag(d, SETS.color));
  }
  w("icon-petrol.svg", icon(d, { tile: C.petrol, c: SETS.reversed }));
  w("icon-light.svg", icon(d, { tile: "#FFFFFF", c: SETS.color }));
}
for (const d of [hybridRound, hybridSquare]) {
  const dir = new URL(`./svg/${d.id}-${d.slug}/`, OUT);
  mkdirSync(dir, { recursive: true });
  const w = (name, s) => writeFileSync(new URL(name, dir), s);
  w("symbol-color.svg", symbolSvg(d, SETS.color));
  w("lockup-horizontal-color.svg", lockupH(d, SETS.color));
  w("lockup-horizontal-petrol.svg", lockupH(d, SETS.petrol));
  w("lockup-horizontal-mono.svg", lockupH(d, SETS.mono));
  w("lockup-horizontal-white.svg", lockupH(d, SETS.white));
  w("lockup-stacked-color.svg", lockupV(d, SETS.color));
  w("icon-petrol.svg", icon(d, { tile: C.petrol, c: SETS.reversed }));
  w("icon-light.svg", icon(d, { tile: "#FFFFFF", c: SETS.color }));
}
console.log("built index.html + svg/");

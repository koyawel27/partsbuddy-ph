// Meron — Modules refinement board.  Run: node modules-refine.mjs  ->  modules-refine.html + svg/m-*
// Exploration only: nothing here is wired into the app. Round 3 is untouched.
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import * as L from "./modules-lib.mjs";

const { symbol, metrics, drawSymbol, symSvg, partSvg, symPart, svgDoc, WORDMARKS, lockupH, lockupV, f } = L;
const sized = (s, h) => s.replace("<svg ", `<svg style="height:${h}px;width:auto;display:block" `);
const pct = (n) => Math.round(n * 100);

/* ---------------------------------------------------------------- colour */
const PETROL = "#0E5266", INK = "#102229", MONO = "#111111";
const PAL = {
  orig: { name: "Round 3", petrol: PETROL, aqua: "#7CC7CF", coral: "#FF8A5B" },
  refined: { name: "Refined Modules", petrol: PETROL, aqua: "#62C1C9", coral: "#FF7B54" },
  tonal: { name: "Petrol-led tonal", petrol: PETROL, aqua: "#A5CBD6", coral: "#4F94A8", dark: { aqua: "#A5CBD6", coral: "#6FAABB" } },
  duo: { name: "Petrol + coral", petrol: PETROL, aqua: "#A9CDD7", coral: "#FF7B54" },
};

/* ---------------------------------------------------------------- symbols */
const SYM = {
  orig: symbol({ qs: 48, sq: 48, g: 8, ph: 48, sqR: 11, W: 104 }),
  tuned: symbol({ qs: 54, sq: 40, g: 6, ph: 40, sqR: 10, over: 1.2 }),
  soft: symbol({ qs: 52, sq: 42, g: 5, ph: 41, sqR: 14, rt: 6, over: 1.2 }),
  small: symbol({ qs: 54, sq: 40, g: 9, ph: 40, sqR: 8, over: 1.2 }), // deliberate ≤24px cut: wider gap, tighter radius
};
const M = Object.fromEntries(Object.entries(SYM).map(([k, s]) => [k, metrics(s)]));

/**
 * A bundle = symbol + wordmark + palette + which module carries petrol.
 * roles: q (quarter) s (square) p (pill). `swap` puts petrol on the pill and coral on the quarter.
 */
const BUNDLES = {
  orig: { id: "orig", slug: "m-orig", name: "Round 3 original", short: "Original", sym: "orig", wm: "round3", pal: "orig", swap: false, mh: 1.1, align: "mid" },
  a: { id: "A", slug: "m-a-tuned", name: "A · Tuned + Cut", short: "A Tuned", sym: "tuned", wm: "cut", pal: "refined", swap: false },
  b: { id: "B", slug: "m-b-soft", name: "B · Soft + Soft", short: "B Soft", sym: "soft", wm: "soft", pal: "refined", swap: false },
  d: { id: "D", slug: "m-d-original-cut", name: "D · Original symbol + Cut", short: "D Orig+Cut", sym: "orig", wm: "cut", pal: "refined", swap: false },
  c: { id: "C", slug: "m-c-anchor", name: "C · Anchor + Grotesk", short: "C Anchor", sym: "tuned", wm: "precision", pal: "duo", swap: true },
};
const bs = (b) => ({ ...b, S: SYM[b.sym], W: WORDMARKS[b.wm], P: PAL[b.pal] });

function cols(b, mode = "color", palOverride) {
  const P = palOverride ?? PAL[b.pal], d = P.dark ?? {};
  const base = { petrol: P.petrol, aqua: P.aqua, coral: P.coral };
  const roles = b.swap ? { q: "coral", s: "aqua", p: "petrol" } : { q: "petrol", s: "aqua", p: "coral" };
  const pick = (m) => ({ q: m[roles.q], s: m[roles.s], p: m[roles.p] });
  if (mode === "color") return pick(base);
  if (mode === "dark") return pick({ petrol: "#FFFFFF", aqua: d.aqua ?? P.aqua, coral: d.coral ?? P.coral }); // on petrol / ink: petrol-role goes white
  if (mode === "petrol") return { q: PETROL, s: PETROL, p: PETROL };
  if (mode === "mono") return { q: MONO, s: MONO, p: MONO };
  if (mode === "white") return { q: "#fff", s: "#fff", p: "#fff" };
}
const inkFor = (mode) => ({ color: PETROL, dark: "#FFFFFF", petrol: PETROL, mono: MONO, white: "#FFFFFF" })[mode];

const sym = (b, mode = "color", opts = {}) => symPart(opts.sym ?? SYM[b.sym], cols(b, mode, opts.pal));
const word = (b, mode = "color") => WORDMARKS[b.wm].word(inkFor(mode));
const lock = (b, mode = "color", o = {}) => lockupH(SYM[b.sym], cols(b, mode), WORDMARKS[b.wm], inkFor(mode), { mh: b.mh ?? 1.0, align: b.align ?? "base", ...o });
const stack = (b, mode = "color", o = {}) => lockupV(SYM[b.sym], cols(b, mode), WORDMARKS[b.wm], inkFor(mode), o);

// App icon: mark at 58% of the tile, nudged so the ink's centre of mass (not the bounding box) sits optically central.
function icon(b, kind = "petrol", { scale = 0.58, symKey } = {}) {
  const key = symKey ?? b.sym, S = SYM[key], m = M[key], [, , w, h] = S.vb;
  const s = (100 * scale) / Math.max(w, h);
  const px = w / 2 + 0.6 * (m.cx - w / 2), py = h / 2 + 0.6 * (m.cy - h / 2);
  const bg = kind === "petrol" ? PETROL : "#FFFFFF";
  const c = cols(b, kind === "petrol" ? "dark" : "color");
  const edge = kind === "light" ? `<rect x=".5" y=".5" width="99" height="99" rx="22.5" fill="none" stroke="rgba(16,34,41,.10)"/>` : "";
  return svgDoc([0, 0, 100, 100], `<rect width="100" height="100" rx="22.5" fill="${bg}"/>${edge}<g transform="translate(${f(50 - px * s)} ${f(50 - py * s)}) scale(${f(s)})">${drawSymbol(S, c)}</g>`);
}

/* ---------------------------------------------------------------- SVG export */
function exportAll() {
  for (const b0 of Object.values(BUNDLES)) {
    const b = bs(b0), dir = new URL(`./svg/${b.slug}/`, import.meta.url);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const w = (n, svg) => writeFileSync(new URL(n, dir), svg);
    for (const [mode, tag] of [["color", "color"], ["petrol", "petrol"], ["mono", "mono"], ["dark", "on-dark"]]) {
      w(`symbol-${tag}.svg`, partSvg(sym(b, mode)));
      w(`wordmark-${tag}.svg`, partSvg(word(b, mode)));
      w(`lockup-horizontal-${tag}.svg`, partSvg(lock(b, mode)));
    }
    w("lockup-stacked-color.svg", partSvg(stack(b, "color")));
    w("lockup-stacked-on-dark.svg", partSvg(stack(b, "dark")));
    w("icon-petrol.svg", icon(b, "petrol"));
    w("icon-light.svg", icon(b, "light"));
  }
  const dir = new URL("./svg/m-small-cut/", import.meta.url);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  writeFileSync(new URL("symbol-color.svg", dir), symSvg(SYM.small, cols(bs(BUNDLES.a), "color")));
}

/* ---------------------------------------------------------------- page bits */
const isDark = (bg) => /^#(0|1[0-9A-F])/i.test(bg) && !/^#F/i.test(bg);
const card = (inner, { bg = "#fff", cap = "", cls = "", style = "" } = {}) => `<div class="card ${cls}${isDark(bg) ? " onD" : ""}" style="background:${bg};${style}">${cap ? `<i>${cap}</i>` : ""}${inner}</div>`;
const tag = (kind, txt) => `<span class="tag ${kind}">${txt}</span>`;

function symbolSection() {
  const defs = [
    ["orig", "Round 3 original", "orig", false, tag("ctl", "Control")],
    ["tuned", "Tuned", "a", false, tag("keep", "Modest gain")],
    ["soft", "Soft corners", "b", false, tag("drop", "Reject")],
    ["tuned", "Anchor (roles swapped)", "c", true, tag("mix", "Option")],
  ];
  const cells = defs.map(([k, name, bk, swap, verdict]) => {
    const b = bs({ ...BUNDLES[bk] }), S = SYM[k], m = M[k], [, , w, h] = S.vb;
    const c = cols(b, "color", PAL.refined === undefined ? undefined : bk === "orig" ? PAL.orig : PAL.refined);
    const pc = bk === "c" ? cols(b, "color", PAL.refined) : c;
    const mk = `<line x1="${f(w / 2)}" y1="-6" x2="${f(w / 2)}" y2="${f(h + 6)}" stroke="#16313A" stroke-opacity=".25" stroke-dasharray="2 2" stroke-width=".6"/><line x1="-6" y1="${f(h / 2)}" x2="${f(w + 6)}" y2="${f(h / 2)}" stroke="#16313A" stroke-opacity=".25" stroke-dasharray="2 2" stroke-width=".6"/><circle cx="${f(m.cx)}" cy="${f(m.cy)}" r="2.4" fill="none" stroke="#C8102E" stroke-width="1"/><circle cx="${f(m.cx)}" cy="${f(m.cy)}" r=".8" fill="#C8102E"/>`;
    const big = svgDoc([-8, -8, w + 16, h + 16], drawSymbol(S, pc) + mk);
    const share = (x) => `${pct(x)}%`;
    return `<div class="symcell"><div class="card" style="background:#fff;min-height:270px">${sized(big, 210)}</div>
      <div class="symmeta"><b>${name}</b>${verdict}
      <div class="bars"><span style="flex:${m.share.q};background:${pc.q}"></span><span style="flex:${m.share.s};background:${pc.s}"></span><span style="flex:${m.share.p};background:${pc.p}"></span></div>
      <small>Quarter ${share(m.share.q)} · square ${share(m.share.s)} · pill ${share(m.share.p)} of the ink<br>Ink centre sits ${m.dy >= 0 ? "low" : "high"} by ${(Math.abs(m.dy) * 100).toFixed(1)}% of height, ${m.dx >= 0 ? "right" : "left"} by ${(Math.abs(m.dx) * 100).toFixed(1)}%</small></div></div>`;
  });
  return cells.join("");
}

function wordmarkSection() {
  const defs = [["round3", "Round 3 as drawn", tag("ctl", "Control"), "Light stroke, ink traps print as notches"], ["precision", "Grotesk", tag("mix", "Safe, not owned"), "Round 3 skeleton at working weight, traps removed"], ["soft", "Soft", tag("mix", "Friendly, generic"), "Fat round caps. The Die-cut attitude without the sticker"], ["cut", "Cut", tag("keep", "Strongest"), "Circle-built, flat-cut feet that echo the mark's flat edges"]];
  return defs.map(([k, name, verdict, note]) => {
    const wm = WORDMARKS[k];
    return `<div class="wmrow"><div class="wmhead"><b>${name}</b>${verdict}<small>${note}</small></div>
      <div class="card" style="background:#fff">${sized(partSvg(wm.word(PETROL)), 76)}</div>
      <div class="card" style="background:${PETROL}">${sized(partSvg(wm.word("#fff")), 76)}</div>
      <div class="card sizes" style="background:#fff">${[40, 24, 16, 12].map((h) => `<span class="sm">${sized(partSvg(wm.word(PETROL)), h)}<i>${h}px</i></span>`).join("")}</div></div>`;
  }).join("");
}

function lockupSection() {
  return Object.values(BUNDLES).map((b0) => {
    const b = bs(b0);
    return `<div class="lockrow"><div class="wmhead"><b>${b.name}</b></div>
      <div class="card" style="background:#fff">${sized(partSvg(lock(b, "color")), 64)}</div>
      <div class="card" style="background:${PETROL}">${sized(partSvg(lock(b, "dark")), 64)}</div>
      <div class="card" style="background:#fff">${sized(partSvg(stack(b, "color")), 150)}</div>
      <div class="card" style="background:#F1F2F3">${sized(partSvg(stack(b, "petrol")), 110)}</div></div>`;
  }).join("");
}

const SW = (hex, name, light) => `<span class="sw" style="background:${hex};color:${light ? "#102229" : "#fff"}"><b>${name}</b>${hex}</span>`;
function colourSection() {
  const defs = [
    ["orig", "a", "Round 3 palette", "The reference. Aqua is a touch pale on white, coral a touch pink-pastel."],
    ["refined", "a", "Refined Modules", "Aqua deepened so the square holds on white; coral nudged toward orange-red to sit apart from the pink end."],
    ["tonal", "a", "Petrol-led tonal", "No accent hue at all: three tones of one colour. Proves the mark works without coral and aqua."],
    ["duo", "a", "Petrol + coral", "One warm accent, aqua replaced by a petrol tint. Closest to the product's single-brand-colour rule."],
  ];
  return defs.map(([pk, bk, name, note]) => {
    const b = bs({ ...BUNDLES[bk], pal: pk });
    const P = PAL[pk];
    const o = (mode) => ({ pal: P });
    const light = sized(partSvg(lockupH(SYM.tuned, cols(b, "color", P), WORDMARKS.cut, PETROL, {})), 56);
    const dark = sized(partSvg(lockupH(SYM.tuned, cols(b, "dark", P), WORDMARKS.cut, "#fff", {})), 56);
    const ic = sized(icon({ ...b, pal: pk }, "petrol"), 88);
    return `<div class="colrow"><div class="wmhead"><b>${name}</b><small>${note}</small></div>
      <div class="card" style="background:#fff">${light}</div><div class="card" style="background:${PETROL}">${dark}</div>
      <div class="card" style="background:#F1F2F3">${sized(icon({ ...b, pal: pk }, "light"), 88)}${ic}</div>
      <div class="sws">${SW(P.petrol, "Petrol")}${SW(P.aqua, pk === "tonal" ? "Tint" : pk === "duo" ? "Petrol tint" : "Aqua", true)}${SW(P.coral, pk === "tonal" ? "Mid" : "Coral", pk === "tonal")}</div></div>`;
  }).join("");
}

function statusStrip() {
  const chip = (bg, fg, t) => `<span class="chip" style="background:${bg};color:${fg}">${t}</span>`;
  return `<div class="card" style="background:#fff;display:block;padding:22px 24px">
    <div class="strip"><div><small>Semantic status (app tokens, unchanged)</small><div class="chips">${chip("#E5F3EA", "#17774B", "● In stock")}${chip("#FDF0D8", "#9C5400", "▲ Low stock")}${chip("#FBE9E9", "#B3261E", "✕ Out of stock")}</div></div>
    <div><small>Brand accents (never used for state)</small><div class="chips"><span class="dot" style="background:#62C1C9"></span><span class="dot" style="background:#FF7B54"></span><span class="dot" style="background:#4F94A8"></span><span class="dot" style="background:${PETROL}"></span></div></div></div>
    <p class="note">Rule for implementation: aqua and coral live in the logo, splash, illustration and empty states only. They never colour a badge, an icon, a price or a stock word. Status stays word + icon + the existing green, amber and red tokens. Coral (hue ≈ 15°) is the one to watch: it is the nearest accent to the amber and red tokens, which is why it never appears as a text or fill colour inside a list.</p></div>`;
}

function monoSection() {
  const out = [];
  for (const k of ["a", "d", "c"]) {
    const b = bs(BUNDLES[k]);
    out.push(`<div class="lockrow"><div class="wmhead"><b>${b.name}</b></div>
      <div class="card" style="background:#fff">${sized(partSvg(lock(b, "petrol")), 56)}<i>Petrol only</i></div>
      <div class="card" style="background:#fff">${sized(partSvg(lock(b, "mono")), 56)}<i>True mono</i></div>
      <div class="card onD" style="background:#111">${sized(partSvg(lock(b, "white")), 56)}<i>White on black</i></div>
      <div class="card" style="background:#F1F2F3">${sized(partSvg(sym(b, "petrol")), 80)}${sized(partSvg(sym(b, "mono")), 80)}<i>Symbol</i></div></div>`);
  }
  return out.join("");
}

function lightDark() {
  const b = bs(BUNDLES.a), bgs = [["#FFFFFF", "color", "White"], ["#F1F2F3", "color", "Owner desktop neutral #F1F2F3"], [PETROL, "dark", "Petrol"], [INK, "dark", "App ink #102229"], ["#DFECF1", "color", "Soft petrol"], ["#FFE4D8", "color", "Warm tint"]];
  return bgs.map(([bg, m, n]) => card(`${sized(partSvg(lock(b, m)), 52)}`, { bg, cap: n, cls: bg === PETROL || bg === INK ? "onD" : "" })).join("");
}

function iconSection() {
  const b = bs(BUNDLES.a), walls = [["#E9EDEF", "Light grey"], ["#FFFFFF", "White"], ["#1C1C1E", "Near black"], ["linear-gradient(135deg,#FF9A5B,#E8456B)", "Warm wallpaper"], ["linear-gradient(135deg,#1E6F8C,#0A2E3B)", "Teal wallpaper"], ["#34C759", "Saturated green"]];
  const rows = Object.values(BUNDLES).map((b0) => { const x = bs(b0); return card(`${sized(icon(x, "petrol"), 120)}${sized(icon(x, "light"), 120)}`, { bg: "#E9EDEF", cap: x.short, cls: "ic" }); }).join("");
  const walls2 = walls.map(([bg, n]) => card(`${sized(icon(b, "petrol"), 84)}${sized(icon(b, "light"), 84)}`, { bg, cap: n, cls: "ic", style: "min-height:150px" })).join("");
  return `<div class="row r4">${rows}</div><h4>Candidate A on contrasting backgrounds</h4><div class="row r6">${walls2}</div>`;
}

function pixelRow(label, svgStr, sizes) {
  return `<div class="pxrow"><b>${label}</b>${sizes.map(([w, h, z]) => `<span class="sm"><canvas class="px" data-svg="${encodeURIComponent(svgStr)}" data-w="${w}" data-h="${h}" data-zoom="${z}"></canvas><i>${h}px</i></span>`).join("")}</div>`;
}
function smallSection() {
  const sz = [16, 20, 24, 32, 64];
  const rows = [];
  const mk = (b, kind, symKey) => { const x = bs(b); return icon(x, kind, symKey ? { symKey } : {}); };
  const symRow = (label, s, c) => `<div class="pxrow"><b>${label}</b>${sz.map((h) => { const [, , w, hh] = s.vb; const ww = Math.round((h * w) / hh); return `<span class="sm">${symSvg(s, c, `width="${ww}" height="${h}"`)}<i>${h}</i></span>`; }).join("")}</div>`;
  const cA = cols(bs(BUNDLES.a), "color", PAL.refined), cO = cols(bs(BUNDLES.orig), "color");
  const symRows = [symRow("Original", SYM.orig, cO), symRow("A Tuned", SYM.tuned, cA), symRow("B Soft", SYM.soft, cA), symRow("A small cut (wider gap)", SYM.small, cA), symRow("A petrol only", SYM.tuned, cols(bs(BUNDLES.a), "petrol")), symRow("A mono", SYM.tuned, cols(bs(BUNDLES.a), "mono"))].join("");
  const iconRows = Object.values(BUNDLES).map((b0) => { const x = bs(b0); return `<div class="pxrow"><b>${x.short} icon</b>${sz.map((h) => `<span class="sm">${icon(x, "petrol").replace("<svg ", `<svg width="${h}" height="${h}" `)}<i>${h}</i></span>`).join("")}</div>`; }).join("");
  const wmRows = Object.values(BUNDLES).map((b0) => { const x = bs(b0); return `<div class="pxrow"><b>${x.short} lockup</b>${[12, 16, 20, 24, 32].map((h) => { const l = lock(x, "color"); const ww = Math.round((h * l.vb[2]) / l.vb[3]); return `<span class="sm">${partSvg(l, `width="${ww}" height="${h}"`)}<i>${h}</i></span>`; }).join("")}</div>`; }).join("");
  const zoomSym = (label, s, c) => pixelRow(label, symSvg(s, c, ""), [[16, 16, 10], [20, 20, 8], [24, 24, 7]]).replace(/data-w="(\d+)" data-h="(\d+)"/g, 'data-w="$1" data-h="$2"');
  const z = `<div class="zoomgrid">${[["Original @ 16/20/24", SYM.orig, cO], ["A Tuned @ 16/20/24", SYM.tuned, cA], ["A small cut @ 16/20/24", SYM.small, cA]].map(([l, s, c]) => `<div class="card" style="background:#fff;display:block"><b class="zl">${l}</b><div class="zrow">${[16, 20, 24].map((h) => `<canvas class="px" data-svg="${encodeURIComponent(symSvg(s, c, ""))}" data-ratio="${s.vb[2] / s.vb[3]}" data-h="${h}" data-zoom="${Math.round(100 / h)}"></canvas>`).join("")}</div></div>`).join("")}</div>`;
  return `<div class="small"><h4>Symbol at real size</h4>${symRows}<h4>App icon at real size</h4>${iconRows}<h4>Horizontal lockup at real height</h4>${wmRows}</div><h4>Pixel view (rendered at true size, then enlarged without smoothing)</h4>${z}`;
}

/* ---- phones ---- */
const NEIGHBOURS = [["#34C759", `<path d="M30 28c4 18 18 34 40 42l8-10-12-8-6 5c-8-5-13-11-17-18l5-6-8-12z" fill="#fff"/>`], ["#0A84FF", `<rect x="24" y="32" width="52" height="36" rx="6" fill="#fff"/><path d="M26 36l24 18 24-18" stroke="#0A84FF" stroke-width="5" fill="none"/>`], ["#FFFFFF", `<circle cx="50" cy="50" r="22" fill="#FFCC00"/><circle cx="50" cy="50" r="10" fill="#FF6B6B"/>`], ["#1C1C1E", `<rect x="22" y="34" width="56" height="38" rx="8" fill="#8E8E93"/><circle cx="50" cy="53" r="12" fill="#1C1C1E"/>`], ["#FF9F0A", `<rect x="28" y="26" width="44" height="50" rx="6" fill="#fff"/><path d="M36 42h28M36 52h28" stroke="#FF9F0A" stroke-width="4"/>`], ["#5E5CE6", `<path d="M44 30v32a8 8 0 1 1-6-7V36l26-6v26a8 8 0 1 1-6-7V30z" fill="#fff"/>`], ["#30B0C7", `<circle cx="42" cy="44" r="12" fill="#FFD60A"/><rect x="34" y="50" width="40" height="18" rx="9" fill="#fff"/>`], ["#FF375F", `<path d="M40 32l30 18-30 18z" fill="#fff"/>`], ["#8E8E93", `<circle cx="50" cy="50" r="18" fill="none" stroke="#fff" stroke-width="8" stroke-dasharray="6 4"/><circle cx="50" cy="50" r="6" fill="#fff"/>`], ["#BF5AF2", `<path d="M30 40h40l-4 30H34z" fill="#fff"/>`], ["#32D74B", `<path d="M26 60h48l-6-18H32z" fill="#fff"/>`]];
const tile = (bg, g) => svgDoc([0, 0, 100, 100], `<rect width="100" height="100" rx="22.5" fill="${bg}"/>${g}`);

function splash(b, dark = true) {
  const h = lockupV(SYM[b.sym], cols(b, "dark"), WORDMARKS[b.wm], "#fff", { mh: 1.5, gap: 0.45 });
  return `<div class="phone"><div class="screen" style="background:${PETROL}"><div class="sb light"><b>9:41</b><span>▮▮▮ ◔</span></div><div class="sp">${sized(partSvg(h), 150)}</div><p class="tl">Find the part. Find the shop.</p></div></div>`;
}
function riderHome(b) {
  const l = lock(b, "color"), chip = (bg, fg, t) => `<em style="background:${bg};color:${fg}">${t}</em>`;
  const items = [["Brake pad set, front", "₱420", "Sample Moto Parts · 1.2 km", chip("#E5F3EA", "#17774B", "● In stock")], ["Full-face helmet, M", "₱2,350", "Sample Riders Hub · 0.8 km", chip("#FDF0D8", "#9C5400", "▲ Low stock")], ["Tubeless tire 80/90-14", "₱1,180", "Sample Tire Depot · 2.4 km", chip("#FBE9E9", "#B3261E", "✕ Out of stock")]];
  return `<div class="phone"><div class="screen feed"><div class="head"><div class="sb"><b>9:41</b><span>▮▮▮ ◔</span></div>
    <div class="hrow">${sized(partSvg(l), 26)}<span class="loc">Marikina</span></div><div class="search">Search parts, gear, shops</div></div>
    <div class="chips">${["Brakes", "Helmets", "Tires", "Lights"].map((c, i) => `<span style="${i === 0 ? `background:${PETROL};color:#fff;border-color:${PETROL}` : ""}">${c}</span>`).join("")}</div>
    <div class="list"><div class="lbl">Near you <small>Sample content</small></div>
    ${items.map(([n, p, s, st]) => `<div class="item"><div class="ph"></div><div><b>${n}</b><span class="pr">${p}</span><small>${s}</small>${st}</div></div>`).join("")}</div>
    <div class="tabs"><span style="color:${PETROL}">●<br>Home</span><span>○<br>Search</span><span>○<br>Saved</span><span>○<br>Me</span></div></div></div>`;
}
function homeScreen(b) {
  const apps = NEIGHBOURS.map(([bg, g]) => [tile(bg, g), ""]);
  apps.splice(5, 0, [icon(b, "petrol"), "Meron"]);
  const names = ["Phone", "Mail", "Photos", "Camera", "Notes", "Meron", "Music", "Weather", "Video", "Settings", "Shop", "Ride"];
  const grid = apps.slice(0, 12).map(([s], i) => `<div class="ap">${sized(s, 52)}<span>${names[i]}</span></div>`).join("");
  return `<div class="phone home"><div class="screen"><div class="sb light"><b>9:41</b><span>▮▮▮ ◔</span></div><div class="grid4">${grid}</div><div class="dock">${apps.slice(0, 4).map(([s]) => sized(s, 48)).join("")}</div></div></div>`;
}
function phones(b) { return `<div class="row mock">${splash(b)}${riderHome(b)}${homeScreen(b)}</div>`; }

function ownerMock(b) {
  const l = lock(b, "color"), chip = (bg, fg, t) => `<span class="oc" style="background:${bg};color:${fg}">${t}</span>`;
  const rows = [["Brake pad set, front", "₱420", chip("#E5F3EA", "#17774B", "● In stock")], ["Chain and sprocket kit", "₱1,650", chip("#FDF0D8", "#9C5400", "▲ Low stock")], ["Rain jacket, L", "₱890", chip("#FBE9E9", "#B3261E", "✕ Out of stock")]];
  return `<div class="owner"><aside>${sized(partSvg(l), 28)}<nav><span class="on">Inventory</span><span>Shop profile</span><span>Reports</span></nav></aside>
    <section><div class="otop"><b>Inventory</b><span class="obtn">Add item</span></div><div class="otbl"><div class="oth"><span>Item</span><span>Price</span><span>Stock</span></div>${rows.map(([n, p, c]) => `<div class="otr"><span>${n}</span><span>${p}</span>${c}</div>`).join("")}</div><small class="samp">Sample content</small></section></div>`;
}

function headerStrip() {
  return Object.values(BUNDLES).map((b0) => { const b = bs(b0); return `<div class="hdr"><div class="hbar">${sized(partSvg(lock(b, "color")), 22)}<span class="hloc">Marikina</span></div><div class="hbar" style="background:${PETROL}">${sized(partSvg(lock(b, "dark")), 22)}<span class="hloc" style="color:#fff">Marikina</span></div><small>${b.short}</small></div>`; }).join("");
}

function graphicsSection() {
  const S = SYM.tuned, ghost = "#CFE0E6", on = PETROL;
  const mini = (c, h) => sized(symSvg(S, c), h);
  const bleed = `<div class="gtile" style="background:${PETROL}"><svg viewBox="0 0 200 200" style="position:absolute;right:-34px;top:-30px;width:210px">${drawSymbol(S, { q: "#17667C", s: "#1D6F85", p: "#145A6E" })}</svg><div class="gtxt" style="color:#fff"><b>Splash edge</b><small>Tone-on-tone, cropped. No accent colour needed.</small></div></div>`;
  const empty = `<div class="gtile" style="background:#fff"><div style="margin:4px 0 14px">${mini({ q: ghost, s: ghost, p: ghost }, 64)}</div><div class="gtxt"><b>Empty state</b><small>No shops near Marikina list this part yet.</small></div></div>`;
  const load = `<div class="gtile" style="background:#F1F2F3"><div style="display:flex;gap:16px;margin:4px 0 14px;align-items:center">${[{ q: on, s: ghost, p: ghost }, { q: ghost, s: on, p: ghost }, { q: ghost, s: ghost, p: on }].map((c) => mini(c, 40)).join("")}</div><div class="gtxt"><b>Loading</b><small>One module lit at a time (three static frames).</small></div></div>`;
  return `<div class="row r3">${bleed}${empty}${load}</div>`;
}

/* ---------------------------------------------------------------- page */
const css = `*{box-sizing:border-box}body{margin:0;background:#F5F7F7;color:#16313A;font:15px/1.55 Inter,system-ui,"Segoe UI",sans-serif}
.wrap{max-width:1240px;margin:0 auto;padding:0 28px}
nav.top{position:sticky;top:0;z-index:9;background:rgba(245,247,247,.96);border-bottom:1px solid #DDE4E6}nav.top .wrap{display:flex;gap:18px;height:48px;align-items:center;font-size:13px;overflow-x:auto;white-space:nowrap}nav.top a{color:#5B6E75;text-decoration:none;font-weight:500}nav.top b{color:#0E5266}
.intro{padding:52px 0 8px}.intro h1{font-size:42px;line-height:1.05;letter-spacing:-.03em;margin:0 0 12px;color:#0E5266}.intro p{max-width:760px;color:#4A5E65;margin:0 0 8px}
.sec{padding:48px 0 14px;border-top:1px solid #DDE4E6;margin-top:30px}.sec>h2{margin:0 0 4px;font-size:26px;letter-spacing:-.02em;color:#0E5266}.sec>p.lead{margin:0 0 20px;color:#5B6E75;max-width:780px}
h4{margin:22px 0 10px;font-size:13px;color:#47585F;font-weight:600}
.row{display:grid;gap:14px;margin-bottom:14px}.r3{grid-template-columns:repeat(3,1fr)}.r4{grid-template-columns:repeat(5,1fr)}.r6{grid-template-columns:repeat(6,1fr)}
.card{border-radius:16px;min-height:130px;display:flex;align-items:center;justify-content:center;gap:18px;position:relative;padding:34px 18px 20px;border:1px solid rgba(0,0,0,.05);overflow:hidden}.card svg{max-width:92%}
.card i{position:absolute;left:12px;top:9px;font:600 11px Inter,sans-serif;font-style:normal;opacity:.55;color:#16313A}.card.onD i{color:#fff}.card.ic i{opacity:.7}
.symgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.symmeta{padding:10px 4px;display:flex;flex-direction:column;gap:6px}.symmeta small{color:#5B6E75;font-size:12px;line-height:1.45}
.bars{display:flex;height:8px;border-radius:5px;overflow:hidden;gap:2px}.bars span{display:block}
.tag{display:inline-block;margin-left:8px;font:600 11px Inter;padding:2px 8px;border-radius:99px;vertical-align:middle}.keep{background:#E5F3EA;color:#17774B}.mix{background:#FDF0D8;color:#7A4300}.ctl{background:#E5EDF0;color:#47585F}.drop{background:#FBE9E9;color:#B3261E}
.wmrow,.lockrow,.colrow{display:grid;grid-template-columns:1.2fr 1.4fr 1.4fr 1.2fr;gap:14px;margin-bottom:14px;align-items:stretch}.wmrow .wmhead,.lockrow .wmhead,.colrow .wmhead{grid-column:1/-1;display:flex;gap:10px;align-items:baseline;margin-top:10px}.wmhead small{color:#5B6E75}
.lockrow{grid-template-columns:1.5fr 1.5fr 1fr 1fr}.wmrow{grid-template-columns:1.4fr 1.4fr 1.2fr}.colrow{grid-template-columns:1.5fr 1.5fr 1fr}.sws{grid-column:1/-1;display:flex;gap:10px}
.sw{flex:1;border-radius:12px;padding:10px 12px;font-size:12px;display:flex;flex-direction:column;border:1px solid rgba(0,0,0,.06)}.sw b{font-size:13px}
.sizes{gap:26px;align-items:flex-end}.sm{display:flex;flex-direction:column;align-items:center;gap:5px}.sm i{position:static;font:600 9px Inter;opacity:.5}
.strip{display:flex;gap:40px;flex-wrap:wrap}.strip small{display:block;color:#5B6E75;margin-bottom:8px}.chips{display:flex;gap:10px;align-items:center}.chip{font:600 12px Inter;padding:5px 10px;border-radius:99px}.dot{width:30px;height:30px;border-radius:50%;display:inline-block}.note{font-size:13px;color:#47585F;max-width:900px;margin:16px 0 0}
.small{background:#fff;border:1px solid #DDE4E6;border-radius:14px;padding:6px 22px 18px}.pxrow{display:flex;gap:22px;align-items:flex-end;padding:10px 0;border-bottom:1px solid #EEF2F3}.pxrow>b{width:190px;font-size:12px;color:#47585F;flex:none}.pxrow svg{display:block}
.zoomgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}.zl{font-size:12px;color:#47585F}.zrow{display:flex;gap:18px;align-items:flex-end;margin-top:12px}canvas.px{image-rendering:pixelated;border:1px solid #E3E9EC;background:#fff}
.mock{grid-template-columns:repeat(3,1fr);justify-items:center;background:linear-gradient(180deg,#E9EEF0,#DCE4E7);border-radius:18px;padding:30px 10px}
.phone{width:280px;height:580px;border-radius:40px;background:#111;padding:9px;box-shadow:0 20px 40px rgba(10,40,50,.18)}.screen{width:100%;height:100%;border-radius:32px;overflow:hidden;position:relative;display:flex;flex-direction:column;background:#fff}
.sb{display:flex;justify-content:space-between;padding:12px 22px 6px;font-size:12px;color:#111}.sb.light{color:#fff}
.sp{flex:1;display:flex;align-items:center;justify-content:center;padding:0 40px}.tl{text-align:center;font-size:12px;letter-spacing:.02em;margin:0 0 50px;color:rgba(255,255,255,.8)}
.feed{font-size:12px;background:#fff;color:#102229}.feed>*{flex:none}.feed>.list{flex:1;overflow:hidden}.feed>.tabs{margin-top:auto}.head{padding-bottom:12px}.hrow{display:flex;align-items:center;justify-content:space-between;padding:8px 16px 12px}.hrow svg{max-width:62%}.loc{font-size:11px;font-weight:600;color:#47585F;background:#E5EDF0;border-radius:99px;padding:4px 9px}
.search{margin:0 14px;background:#fff;border:1px solid #768893;border-radius:12px;padding:10px 12px;color:#5C6C74;font-size:12px}
.chips2,.feed .chips{display:flex;gap:6px;padding:12px 14px 4px;overflow:hidden}.feed .chips span{border:1px solid #D3DCE0;border-radius:99px;padding:5px 10px;font-size:11px;font-weight:600;background:#fff;white-space:nowrap}
.lbl{padding:10px 16px 4px;font-weight:700;font-size:13px;display:flex;justify-content:space-between;align-items:baseline}.lbl small{font:500 10px Inter;color:#5C6C74}
.item{padding:8px 10px;margin:5px 14px;background:#fff;border-radius:16px;display:flex;gap:10px;align-items:center;box-shadow:0 1px 2px rgba(16,34,41,.10),0 1px 8px rgba(16,34,41,.06)}.item .ph{width:46px;height:46px;border-radius:10px;background:#E5EDF0;flex:none}.item b{display:block;font-size:12px;font-weight:600}.item .pr{font-weight:700;font-size:12px}.item small{display:block;color:#47585F;font-size:10.5px}.item em{font-style:normal;font-size:10px;font-weight:600;padding:1px 7px;border-radius:99px;display:inline-block;margin-top:2px}
.tabs{margin-top:auto;display:flex;justify-content:space-around;padding:8px 0 18px;background:#fff;box-shadow:0 -1px 8px rgba(16,34,41,.08);font-size:10px;text-align:center;color:#5C6C74}
.home .screen{background:linear-gradient(160deg,#9DB7C0,#5E7F8C 55%,#3F5D69)}.grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:18px 6px;padding:22px 14px}.ap{display:flex;flex-direction:column;align-items:center;gap:5px}.home .ap span{font-size:10px;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.4)}
.dock{margin:auto 12px 14px;background:rgba(255,255,255,.25);border-radius:26px;padding:12px;display:flex;justify-content:space-around}
.owner{display:flex;border-radius:14px;overflow:hidden;border:1px solid #DDE4E6;background:#F1F2F3;min-height:230px;max-width:760px}.owner aside{width:200px;background:#fff;padding:16px;display:flex;flex-direction:column;gap:18px}.owner nav{display:flex;flex-direction:column;gap:4px;font-size:13px;color:#47585F}.owner nav span{padding:7px 10px;border-radius:10px}.owner nav .on{background:#D9E8EE;color:#0E5266;font-weight:600}
.owner section{flex:1;padding:16px 20px}.otop{display:flex;justify-content:space-between;align-items:center;font-size:16px;color:#102229;margin-bottom:12px}.obtn{background:#0E5266;color:#fff;border-radius:10px;padding:6px 12px;font-size:12px;font-weight:600}.otbl{background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 1px 2px rgba(16,34,41,.10)}.oth,.otr{display:grid;grid-template-columns:2fr 1fr 1.2fr;padding:9px 14px;font-size:12px;align-items:center}.oth{color:#47585F;border-bottom:1px solid #D3DCE0;font-weight:600}.otr+.otr{border-top:1px solid #E3E9EC}.oc{font-weight:600;font-size:11px;padding:2px 8px;border-radius:99px;justify-self:start}.samp{display:block;margin-top:8px;color:#5C6C74;font-size:11px}
.hdrs{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}.hdr{display:flex;flex-direction:column;gap:6px}.hbar{background:#fff;border-radius:14px;padding:12px 12px;display:flex;justify-content:space-between;align-items:center;gap:8px;border:1px solid #E3E9EC}.hbar svg{min-width:0;max-width:72%}.hloc{font-size:11px;font-weight:600;color:#47585F}.hdr small{color:#5B6E75;font-size:12px}
.gtile{border-radius:16px;min-height:210px;padding:20px;position:relative;overflow:hidden;border:1px solid rgba(0,0,0,.05);display:flex;flex-direction:column;justify-content:flex-end}.gtxt b{display:block;font-size:14px}.gtxt small{font-size:12px;opacity:.75}
.crit{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:14px}.crit>div{background:#fff;border:1px solid #DDE4E6;border-radius:14px;padding:18px 20px}.crit h5{margin:0 0 8px;color:#0E5266;font-size:15px}.crit p,.crit li{margin:0 0 6px;color:#2C4650;font-size:14px}.crit ul{margin:0;padding-left:18px}
.vtable{width:100%;border-collapse:collapse;background:#fff;border-radius:14px;overflow:hidden;font-size:13.5px}.vtable td,.vtable th{padding:10px 14px;border-bottom:1px solid #E7ECEE;text-align:left;vertical-align:top}.vtable th{background:#EEF3F4;color:#47585F;font-weight:600}
@media(max-width:1000px){.symgrid,.r4,.r6,.r3,.wmrow,.lockrow,.colrow,.zoomgrid,.hdrs,.mock{grid-template-columns:1fr}}
footer{padding:40px 0 80px;color:#5B6E75;font-size:13px}`;

const script = `document.querySelectorAll('canvas.px').forEach(c=>{const h=+c.dataset.h,z=+c.dataset.zoom,ratio=+(c.dataset.ratio||1),w=Math.round(h*ratio);const img=new Image();img.onload=()=>{const t=document.createElement('canvas');t.width=w;t.height=h;t.getContext('2d').drawImage(img,0,0,w,h);c.width=w*z;c.height=h*z;c.style.width=w*z+'px';c.style.height=h*z+'px';const cx=c.getContext('2d');cx.imageSmoothingEnabled=false;cx.drawImage(t,0,0,w*z,h*z)};img.src='data:image/svg+xml;charset=utf-8,'+c.dataset.svg})`;

const critique = (await import("./modules-critique.mjs").catch(() => ({ default: "" }))).default;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Meron — Modules refinement</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"><style>${css}</style></head><body>
<nav class="top"><div class="wrap"><b>meron · modules refinement</b>${[["symbol", "Symbol"], ["wordmark", "Wordmark"], ["lockups", "Lockups"], ["colour", "Colour"], ["mono", "Mono"], ["lightdark", "Light and dark"], ["icons", "App icon"], ["small", "Small sizes"], ["apps", "Splash and header"], ["product", "In the product"], ["graphics", "Shapes as graphics"], ["verdict", "Verdict"]].map(([i, n]) => `<a href="#${i}">${n}</a>`).join("")}</div></nav>
<main class="wrap">
<div class="intro"><h1>Modules, refined</h1><p>Direction 03 from Round 3, kept as the foundation and tested rather than redrawn. Every variation is shown against the original. Where a change did not earn its place, the verdict says so.</p><p>Four candidates are assembled from the pieces: <b>A</b> (tuned geometry, Cut lettering), <b>B</b> (soft corners, Soft lettering), <b>C</b> (petrol on the pill, Grotesk lettering) and <b>D</b> (Round 3's original symbol with the Cut lettering, to test whether the symbol changes earn their place). The red ring on each symbol marks the ink's centre of mass; the dashed cross is the bounding-box centre. Phone and desktop content is labelled sample content.</p></div>

<section class="sec" id="symbol"><h2>1 · Symbol</h2><p class="lead">Same three modules, same grid logic. What changed is weight, gap, corner family and an optical overshoot on the pill's round end (1.2 units, so it reads as flush with the square).</p><div class="symgrid">${symbolSection()}</div></section>
<section class="sec" id="wordmark"><h2>2 · Wordmark</h2><p class="lead">Round 3's lettering was drawn at a light stroke. Three heavier treatments, each shown reversed and at 40, 24, 16 and 12 px height.</p>${wordmarkSection()}</section>
<section class="sec" id="lockups"><h2>3 · Lockups</h2><p class="lead">Horizontal: the mark stands on the baseline and rises 20% above the x-height. At exactly x-height (tried first) it looked small beside the heavier lettering; centred and oversized, as in Round 3, it hangs below the baseline. Stacked: mark centred over the word. Round 3's centred, oversized arrangement is the control.</p>${lockupSection()}</section>
<section class="sec" id="colour"><h2>4 · Colour systems</h2><p class="lead">Shown on Candidate A's geometry so colour is the only variable. App tokens are not touched; these are brand-layer values only.</p>${colourSection()}<h4>Keeping brand accents apart from stock status</h4>${statusStrip()}</section>
<section class="sec" id="mono"><h2>5 · Petrol-only and true monochrome</h2><p class="lead">With no colour to separate the modules, only the gaps do the work.</p>${monoSection()}</section>
<section class="sec" id="lightdark"><h2>6 · Light and dark applications</h2><p class="lead">Candidate A. On petrol and ink the petrol module goes white; aqua and coral carry over unchanged.</p><div class="row r3">${lightDark()}</div></section>
<section class="sec" id="icons"><h2>7 · App icon</h2><p class="lead">Mark at 58% of the tile, placed by centre of mass, not bounding box. Each candidate shown in petrol and light.</p>${iconSection()}</section>
<section class="sec" id="small"><h2>8 · Small-size tests</h2><p class="lead">16, 20, 24, 32 and 64 px, real size, then an unsmoothed enlargement of what the browser actually drew.</p>${smallSection()}</section>
<section class="sec" id="apps"><h2>9 · Splash and header</h2><p class="lead">Candidate A in the phone splash and the Rider home. The header strip compares all five lockups at app-header height, on white and on petrol.</p>${phones(bs(BUNDLES.a))}<h4>Header at app scale</h4><div class="hdrs">${headerStrip()}</div></section>
<section class="sec" id="product"><h2>10 · In the existing product</h2><p class="lead">The Rider screen above uses the app's real values: white ground, Inter, 16 px cards, the 12 px input with its visible edge, petrol primary, and the green, amber and red status chips with words and icons. Below, the Owner desktop on its #F1F2F3 ground. Only the logo is new.</p>${ownerMock(bs(BUNDLES.a))}</section>
<section class="sec" id="graphics"><h2>11 · Brand shapes as secondary graphics</h2><p class="lead">A restrained test, not a system: three places where the modules could appear without adding colour to the UI.</p>${graphicsSection()}</section>
<section class="sec" id="verdict"><h2>12 · Verdict</h2>${critique}</section>
<footer>Generated by <code>node modules-refine.mjs</code> from <code>modules-lib.mjs</code>. Vectors in <code>svg/m-*</code> (strokes are live, not outlined). Round 3 and earlier rounds unchanged.</footer>
</main><script>${script}</script></body></html>`;

writeFileSync(new URL("./modules-refine.html", import.meta.url), html);
exportAll();
console.log("modules-refine built", Object.fromEntries(Object.entries(M).map(([k, m]) => [k, `${pct(m.share.q)}/${pct(m.share.s)}/${pct(m.share.p)} dy ${(m.dy * 100).toFixed(1)}`])));

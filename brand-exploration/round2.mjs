// Round 2 — moving away from coin/wallet cues.  Run: bun round2.mjs  -> round2.html + svg/r2-*
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { C, nid, roundLetters, squareLetters, setWord } from "./lib.mjs";
import { socket, signage, serif, hybridRound } from "./directions.mjs";

const f = (n) => +n.toFixed(2);

// Accent changes from gold (money) to "stock mint" (availability / in-stock status).
const MINT = "#5ED1A6";
const MINT_DEEP = "#1F9E75"; // for small accents on white
const HL_LIGHT = "#C6F1DF"; // highlighter on white
const HL_DARK = "#1C7487"; // highlighter on petrol
const SETS = {
  color: { ink: C.petrol, accent: MINT_DEEP, hl: HL_LIGHT },
  petrol: { ink: C.petrol, accent: C.petrol, hl: "#D5E6EB" },
  reversed: { ink: "#FFFFFF", accent: MINT, hl: HL_DARK },
  white: { ink: "#FFFFFF", accent: "#FFFFFF", hl: "rgba(255,255,255,.22)" },
  mono: { ink: "#111111", accent: "#111111", hl: "#E2E2E2" },
};

/* ------------------------------------------------------------ helpers */
const svg = (vb, inner, a = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f).join(" ")}" ${a}>${inner}</svg>`;
const place = (p, s, cx, cy) => {
  const [x, y, w, h] = p.vb;
  return `<g transform="translate(${f(cx - (x + w / 2) * s)} ${f(cy - (y + h / 2) * s)}) scale(${f(s)})">${p.inner}</g>`;
};
const sized = (s, h) => s.replace("<svg ", `<svg style="height:${h}px;width:auto" `);

/** rounded rect path with per-corner radius [tl, tr, br, bl] */
function rr(x, y, w, h, [tl, tr, br, bl]) {
  return `M${f(x + tl)} ${f(y)} H${f(x + w - tr)} ${tr ? `A${tr} ${tr} 0 0 1 ${f(x + w)} ${f(y + tr)}` : ""} V${f(y + h - br)} ${br ? `A${br} ${br} 0 0 1 ${f(x + w - br)} ${f(y + h)}` : ""} H${f(x + bl)} ${bl ? `A${bl} ${bl} 0 0 1 ${f(x)} ${f(y + h - bl)}` : ""} V${f(y + tl)} ${tl ? `A${tl} ${tl} 0 0 1 ${f(x + tl)} ${f(y)}` : ""}Z`;
}

/* ------------------------------------------------------------ wordmarks */
// Signage lettering is the piece worth keeping from round 1.
const signageWord = (c) => signage.word(c);

// "Find-in-page" highlight behind the o of the Signage wordmark
function highlightWord(c) {
  const S = 26;
  const g = squareLetters(S);
  // highlight drawn in the o's own coordinates so it can never drift off the letter
  const hl = `<path d="${rr(-4, 48, 108, 64, [12, 12, 12, 12])}" fill="${c.hl}" stroke="none"/>`;
  const glyphs = { ...g, o: { ...g.o, el: hl + g.o.el } };
  const { w, inner } = setWord("meron", glyphs, { gap: 9, kern: { me: 1, er: 1, ro: -1, on: 0 } });
  return {
    vb: [0, -1, w, 115],
    inner: `<g fill="none" stroke="${c.ink}" stroke-width="${S}" stroke-linecap="butt" stroke-linejoin="round">${inner}</g>`,
  };
}

// Joined lettering: round monoline, flat-cut terminals, e crossbar runs into the r
function joinedWord({ ink }) {
  const S = 19, h = S / 2, gap = 10;
  const g = roundLetters(S);
  const { w, inner } = setWord("meron", g, { gap, kern: { ro: -15, on: -1 } });
  const m = g.m.w, e0 = m + gap; // e starts here
  const rStem = e0 + 100 + gap + h; // r stem centreline
  const bar = `<path d="M${f(e0 + 100 - h)} 50 H${f(rStem)}" stroke-linecap="butt"/>`;
  return {
    vb: [0, -1, w, 102],
    inner: `<g fill="none" stroke="${ink}" stroke-width="${S}" stroke-linecap="butt" stroke-linejoin="round">${inner}${bar}</g>`,
  };
}

/* ------------------------------------------------------------ symbols */
// A — Exchange: "Meron ba?" (outlined bubble) + "Meron!" (solid bubble). Squircles, not circles.
function exchangeSym({ ink, accent = ink }) {
  const sw = 22, h = sw / 2, m = nid();
  const big = rr(h, h, 150 - sw, 124 - sw, [34, 34, 34, 0]);
  const sx = 98, sy = 76, sW = 84, sH = 74;
  const small = rr(sx, sy, sW, sH, [24, 24, 0, 24]);
  const halo = rr(sx - 10, sy - 10, sW + 20, sH + 20, [32, 32, 0, 32]);
  return {
    vb: [0, 0, sx + sW, sy + sH],
    inner:
      `<mask id="${m}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="240" height="200"><rect x="-20" y="-20" width="240" height="200" fill="#fff"/><path d="${halo}" fill="#000"/></mask>` +
      `<path d="${big}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" mask="url(#${m})"/>` +
      `<path d="${small}" fill="${accent}"/>`,
  };
}

// B — Shelf m: Signage m with one boxed item resting in the right bay
function shelfSym({ ink, accent = ink }) {
  const S = 27, h = S / 2;
  const g = squareLetters(S);
  const x1 = h + 62, x2 = h + 124;
  const bayL = x1 + h, bayR = x2 - h, side = 21;
  const bx = (bayL + bayR) / 2 - side / 2;
  return {
    vb: [0, 0, g.m.w, 100],
    inner:
      `<g fill="none" stroke="${ink}" stroke-width="${S}" stroke-linejoin="round" stroke-linecap="butt">${g.m.el}</g>` +
      `<rect x="${f(bx)}" y="${100 - side}" width="${side}" height="${side}" rx="3.5" fill="${accent}"/>` +
      `<rect x="${f(bx)}" y="${100 - side * 2 - 4}" width="${side}" height="${side}" rx="3.5" fill="${accent}" fill-opacity=".45"/>`,
  };
}

// C — Highlight: the m sitting on a find-in-page highlight
function highlightSym({ ink, hl }) {
  const S = 27;
  const g = squareLetters(S);
  return {
    vb: [-12, -6, g.m.w + 24, 124],
    inner: `<path d="${rr(-12, 54, g.m.w + 24, 64, [12, 12, 12, 12])}" fill="${hl}"/><g fill="none" stroke="${ink}" stroke-width="${S}" stroke-linejoin="round" stroke-linecap="butt">${g.m.el}</g>`,
  };
}

// D — Joined: the "er" ligature as a short form
function joinedSym({ ink }) {
  const S = 19, h = S / 2, gap = 10;
  const g = roundLetters(S);
  const { w, inner } = setWord("er", g, { gap });
  const bar = `<path d="M${f(100 - h)} 50 H${f(100 + gap + h)}" stroke-linecap="butt"/>`;
  return {
    vb: [0, -1, w, 102],
    inner: `<g fill="none" stroke="${ink}" stroke-width="${S}" stroke-linecap="butt" stroke-linejoin="round">${inner}${bar}</g>`,
  };
}

/* ------------------------------------------------------------ directions */
const dirs = [
  {
    id: "A", slug: "r2-exchange", name: "Exchange", tag: "“Meron ba?” — “Meron!”", symbol: exchangeSym, word: signageWord, symH: 125,
    notes: {
      idea: "The Oo idea moved from geometry to <b>conversation</b>. The outlined bubble is the question, the small solid one is the answer — the exact exchange the name comes from. Corners are squircle, and each bubble has one square corner as its tail, so nothing in it is a circle.",
      distinct: "Two unequal, overlapping message shapes with mirrored tails. It describes an <i>action</i> (asking a shop, getting an answer) instead of an object, which is the opposite of how money marks work.",
      fit: "Riders already do this today: they message or call shops to ask “meron ba kayo?”. Meron makes the answer findable. Works for any category.",
      best: "App icon, notifications and the “contact seller” moment — the symbol and the core action are the same thing.",
      risk: "Speech bubbles belong to messaging apps; at a glance it could read as a chat product. The square tails and the outlined/solid pairing are what keep it from looking like Messenger or Viber — they must stay.",
      finance: "Low. No disc, no gold, no letter-in-a-ring.",
    },
  },
  {
    id: "B", slug: "r2-shelf", name: "Shelf", tag: "One bay is stocked.", symbol: shelfSym, word: signageWord, symH: 120,
    notes: {
      idea: "The Signage <b>m</b> read as two shelf bays. One bay holds stacked boxes — the part is in stock here. Replaces round 1’s dot (which read as “m.” or a coin) with <b>square</b> items, the visual language of inventory.",
      distinct: "A letter that is also a piece of shop furniture. Squares stacked on a baseline say goods, stock and storage; nothing else in the mark is round.",
      fit: "Literally inventory: which shelf has it. Category-neutral — boxes can hold brake pads or breakers.",
      best: "Shop Owner surfaces (stock management, listings), stickers on partner shops, app icon.",
      risk: "Stacked boxes can drift toward logistics/warehouse (delivery apps). The <b>m</b>-beside-“meron” repetition still means it should be a short form, not sit beside the wordmark.",
      finance: "Low. Squares and shelving read as goods, not money.",
    },
  },
  {
    id: "C", slug: "r2-highlight", name: "Highlight", tag: "Found it on the page.", symbol: highlightSym, word: highlightWord, wordInLockup: false, symH: 124,
    notes: {
      idea: "Borrowed from <b>find-in-page</b>: when you search, the match lights up. Meron’s brand gesture is that highlight — behind the <b>o</b> in the wordmark, behind the <b>m</b> in the icon, and, later, behind matching results in the product.",
      distinct: "The identity is a <i>behaviour</i>, not a shape. It turns into UI for free: search results, “in stock” labels and empty states can all use the same highlight, so the brand appears in use, not just as a logo.",
      fit: "Discovery, everyday and practical — the experience of looking for something and seeing it light up. Owns the moment Meron sells.",
      best: "Wordmark and in-product brand moments; the app icon is clear and warm.",
      risk: "Highlighter marks are common in edtech/notes apps. Highlighting only the <b>o</b> must look deliberate (aligned to the letter, not a sloppy marker), and the highlight colour on white is pale — it relies on the petrol lettering for contrast.",
      finance: "Very low. Reads as search/reading, not money.",
    },
  },
  {
    id: "D", slug: "r2-joined", name: "Joined", tag: "A more distinctive lowercase.", symbol: joinedSym, word: joinedWord, wordOnly: true, symH: 120,
    notes: {
      idea: "A wordmark-only answer: the crossbar of the <b>e</b> runs straight into the <b>r</b>, so the word holds hands in the middle. Flat-cut terminals replace round ones to make it mature rather than bubbly.",
      distinct: "One ligature is enough to make an otherwise calm lowercase recognisable; the <b>er</b> pair works as a short form for tiles and stickers.",
      fit: "Connection between rider and shop, without drawing it. Quiet, trustworthy, category-neutral.",
      best: "Wordmark everywhere; the <b>er</b> short form on a tile is unusual enough to be memorable.",
      risk: "Subtle — at small sizes the ligature disappears and it becomes a plain rounded sans. The <b>er</b> short form doesn’t contain the brand initial, which some people will find odd.",
      finance: "Very low. Pure lettering, no coin geometry.",
    },
  },
];

function lockupH(d, c) {
  const sym = d.symbol(c), word = d.wordInLockup === false ? signage.word(c) : d.word(c);
  const s = d.symH / sym.vb[3], symW = sym.vb[2] * s, gap = 40;
  return svg([0, 50 - d.symH / 2, symW + gap + word.vb[2], d.symH], place(sym, s, symW / 2, 50) + `<g transform="translate(${f(symW + gap - word.vb[0])} 0)">${word.inner}</g>`);
}
function icon(d, tile, c, scale = 0.6) {
  const sym = d.symbol(c), s = (100 * scale) / Math.max(sym.vb[2], sym.vb[3]);
  return svg([0, 0, 100, 100], `<rect width="100" height="100" rx="23" fill="${tile}"/>` + place(sym, s, 50, 50));
}
const symSvg = (d, c) => { const p = d.symbol(c); return svg(p.vb, p.inner); };
const wordSvg = (d, c) => { const p = d.word(c); return svg(p.vb, p.inner); };

const fig = (cls, content, label = "") => `<figure class="card ${cls}">${content}${label ? `<figcaption>${label}</figcaption>` : ""}</figure>`;

function section(d) {
  const n = d.notes;
  const main = d.wordOnly
    ? `${fig("light hero", sized(wordSvg(d, SETS.color), 110), "Wordmark")}${fig("petrol hero", sized(wordSvg(d, SETS.reversed), 110), "Reversed")}`
    : `${fig("light hero", sized(symSvg(d, SETS.color), 190), "Symbol")}${fig("light hero", sized(wordSvg(d, SETS.color), 104), "Wordmark")}`;
  const lockRow = d.wordOnly
    ? `${fig("light pad", sized(symSvg(d, SETS.color), 110), "Short form · er")}${fig("deep pad", sized(wordSvg(d, SETS.reversed), 80), "Deep petrol")}${fig("light pad", sized(wordSvg(d, SETS.mono), 80), "Monochrome")}`
    : `${fig("light pad", sized(lockupH(d, SETS.color), 92), "Lockup")}${fig("petrol pad", sized(lockupH(d, SETS.reversed), 92), "Reversed")}${fig("light pad", sized(lockupH(d, SETS.mono), 92), "Monochrome")}`;
  const ic = (t, c) => sized(icon(d, t, c), 108);
  const small = (cls, c, tile) =>
    `<div class="smallrow ${cls}">${d.wordOnly ? "" : [16, 24, 32].map((h) => `<span class="sm">${sized(symSvg(d, c), h)}<i>${h}</i></span>`).join("") + "<b></b>"}${[12, 16, 22].map((h) => `<span class="sm">${sized(wordSvg(d, c), h)}<i>x-ht ${h}</i></span>`).join("")}<b></b>${[48, 32, 20].map((h) => `<span class="sm">${sized(icon(d, tile, c), h)}<i>${h}</i></span>`).join("")}</div>`;
  return `<section class="dir" id="${d.slug}">
  <header class="dirhead"><span class="num">${d.id}</span><div><h2>${d.name}</h2><p class="tag">${d.tag}</p></div></header>
  <div class="grid g2">${main}</div>
  <div class="grid g3">${lockRow}</div>
  <div class="grid g4 icons">${fig("mist pad", ic(C.petrol, SETS.reversed), "Icon · petrol")}${fig("mist pad", ic("#FFFFFF", SETS.color), "Icon · light")}${fig("mist pad", ic(C.deep, SETS.reversed), "Icon · deep")}${fig("mist pad", ic("#111111", SETS.white), "Icon · mono")}</div>
  ${small("onlight", SETS.color, C.petrol)}${small("onpetrol", SETS.reversed, "#FFFFFF")}
  <dl class="notes">
    <div><dt>Core idea</dt><dd>${n.idea}</dd></div><div><dt>What makes it distinctive</dt><dd>${n.distinct}</dd></div>
    <div><dt>Why it fits Meron</dt><dd>${n.fit}</dd></div><div><dt>Strongest application</dt><dd>${n.best}</dd></div>
    <div class="risk"><dt>Main weakness / risk</dt><dd>${n.risk}</dd></div><div class="fin"><dt>Finance read without the name</dt><dd>${n.finance}</dd></div>
  </dl></section>`;
}

/* ------------------------------------------------------------ diagnosis board */
function diagnosis() {
  const r1 = { color: { ink: C.petrol, accent: "#EDA21B" }, rev: { ink: "#fff", accent: "#F2B544" } };
  const iconOf = (sym, c) => svg([0, 0, 100, 100], `<rect width="100" height="100" rx="23" fill="${C.petrol}"/>` + place(sym(c), 60 / 220, 50, 50));
  const tiles = [
    [iconOf(socket.symbol, r1.rev), "01 Socket icon"],
    [iconOf(hybridRound.symbol, r1.rev), "04A Hybrid icon"],
    [svg(socket.symbol(r1.color).vb, socket.symbol(r1.color).inner), "Socket symbol"],
  ].map(([s, l]) => `<figure class="card light pad">${sized(s, 110)}<figcaption>${l}</figcaption></figure>`).join("");
  return `<section id="diagnosis" class="sechead">
  <h3 class="sec">Why round 1 reads as finance</h3>
  <p>Shown without the word “meron”, as they would appear on a home screen.</p>
  <div class="grid g3">${tiles}</div>
  <div class="crit">
    <div class="box"><h5>Cues that point to money</h5><ul>
      <li><b>Circle + gold disc = coin.</b> The marigold plug is a gold coin next to a ring. Petrol + gold is also a classic banking palette.</li>
      <li><b>Ring with a gap reads as a C, and with the dot as a ¢ cent sign or ©.</b> A single C-like glyph in a round mark is exactly how coin and wallet brands present themselves.</li>
      <li><b>Centred round mark in a squircle tile</b> is the default fintech icon pattern on a Philippine home screen.</li>
      <li><b>Heavy, smooth rounded type beside a coin mark</b> is the GCash/Maya-era fintech register.</li>
      <li><b>Nothing says goods, shelf, search or availability.</b> The marks are abstract, so the viewer fills in the most common meaning for a round mark in an app grid, which is money.</li>
    </ul></div>
    <div class="box"><h5>Worth keeping</h5><ul>
      <li>Petrol as the anchor colour.</li>
      <li>The Signage lettering — heavy, flat-cut, shop-sign character. It never read as finance on its own.</li>
      <li>The meaning of “Meron ba?” / “Meron!”, expressed some other way than two circles.</li>
      <li>Asymmetry and a single gesture per mark.</li>
    </ul></div>
    <div class="box"><h5>Rules for round 2</h5><ul>
      <li>No circle as the main shape; squircles, squares and letters instead.</li>
      <li>Gold is gone. The optional accent becomes <b>stock mint</b> — the colour of “available” — and every mark also ships petrol-only.</li>
      <li>Each mark must point to an everyday action: asking, stocking, finding.</li>
    </ul></div>
  </div></section>`;
}

/* ------------------------------------------------------------ critique */
const critique = `
<div class="box"><h5>Strongest visual execution</h5><ul>
<li><b>C Highlight</b> — the clearest break from finance and the most useful as a system: the same gesture becomes search-result styling. The icon (m on a highlight) is warm and legible at 20 px.</li>
<li><b>A Exchange</b> — the best <i>symbol</i>. It is the only one that reads as a mark on its own, and the outlined/solid pairing keeps the Oo idea alive without a single circle.</li>
<li><b>B Shelf</b> — the most literal; good for shop-facing use, weakest as an app icon (boxes get tiny).</li>
<li><b>D Joined</b> — a calm, mature wordmark, but the ligature is subtle and vanishes small.</li>
</ul></div>
<div class="box"><h5>Recommendation</h5>
<p><b>Take C Highlight forward as the system and test A Exchange as its icon.</b> C gives the wordmark a reason to exist and a gesture the product can reuse; A gives the home screen a symbol that says “ask and get an answer”. Both share the Signage lettering, which stays.</p>
<p>The risk to watch: A can look like a chat app. If it does in a real home-screen test, fall back to C’s highlighted <b>m</b> icon, which reads as neither chat nor money.</p></div>
<div class="box"><h5>Not decided</h5><p>Whether mint stays as the accent or petrol-only is primary; whether the highlight sits behind the <b>o</b> or behind the whole word; final outlines. All of these need your eye.</p></div>`;

/* ------------------------------------------------------------ page */
const css = `:root{--petrol:#0E5266;--deep:#082F3C;--mist:#E6F0F3;--ink:#12303A;--muted:#5B6E75;--line:#D9E3E7;--bg:#F6F9FA}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 Inter,system-ui,"Segoe UI",sans-serif}
.wrap{max-width:1180px;margin:0 auto;padding:0 28px}
nav{position:sticky;top:0;z-index:5;background:rgba(246,249,250,.94);border-bottom:1px solid var(--line)}nav .wrap{display:flex;gap:20px;height:48px;align-items:center;font-size:13px;overflow-x:auto;white-space:nowrap}
nav a{color:var(--muted);text-decoration:none;font-weight:500}nav b{color:var(--petrol)}
.intro{padding:52px 0 10px}.intro h1{font-size:38px;line-height:1.1;margin:0 0 12px;color:var(--petrol);letter-spacing:-.02em}.intro p{max-width:760px;color:var(--muted);margin:0 0 8px}
.dir,.sechead{padding:52px 0 24px;border-top:1px solid var(--line);margin-top:36px}
.dirhead{display:flex;gap:18px;align-items:flex-end;margin-bottom:20px}.num{font-size:60px;font-weight:700;line-height:.9;color:var(--mist);-webkit-text-stroke:1.5px var(--petrol)}
.dirhead h2{margin:0;font-size:28px;color:var(--petrol)}.tag{margin:2px 0 0;color:var(--muted)}
.grid{display:grid;gap:14px;margin-bottom:14px}.g2{grid-template-columns:repeat(2,1fr)}.g3{grid-template-columns:repeat(3,1fr)}.g4{grid-template-columns:repeat(4,1fr)}
@media(max-width:900px){.g3,.g4{grid-template-columns:repeat(2,1fr)}}@media(max-width:600px){.g2,.g3,.g4{grid-template-columns:1fr}}
.card{margin:0;border-radius:14px;display:flex;align-items:center;justify-content:center;position:relative;border:1px solid var(--line);overflow:hidden}
.card figcaption{position:absolute;left:14px;top:11px;font-size:11px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;opacity:.55}
.light{background:#fff}.mist{background:var(--mist)}.petrol{background:var(--petrol);color:#fff;border-color:var(--petrol)}.deep{background:var(--deep);color:#fff;border-color:var(--deep)}
.hero{min-height:300px;padding:44px 20px 20px}.pad{min-height:180px;padding:44px 20px 20px}.card svg{max-width:88%}
.smallrow{display:flex;align-items:flex-end;gap:18px;padding:16px 22px;border-radius:12px;margin-bottom:10px;flex-wrap:wrap;border:1px solid var(--line)}
.onlight{background:#fff}.onpetrol{background:var(--petrol)}.smallrow b{width:1px;align-self:stretch;background:#000;opacity:.1}.onpetrol b{background:#fff;opacity:.2}
.sm{display:flex;flex-direction:column;align-items:center;gap:6px}.sm i{font:600 9px Inter,sans-serif;font-style:normal;opacity:.45}.onpetrol .sm i{color:#fff}
.notes{display:grid;grid-template-columns:repeat(2,1fr);gap:12px 24px;margin:26px 0 0}@media(max-width:800px){.notes{grid-template-columns:1fr}}
.notes div{background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px 18px}.notes dt{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--petrol);margin-bottom:4px}.notes dd{margin:0;color:#2c4650}
.notes .risk{background:#FFF8EC;border-color:#F0DDB6}.notes .risk dt{color:#9A6500}.notes .fin{background:#EEF9F4;border-color:#C7EBDB}.notes .fin dt{color:#1F7A5C}
h3.sec{font-size:26px;color:var(--petrol);margin:0 0 6px}.sechead>p{color:var(--muted);margin:0 0 20px}
.crit{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));margin-top:14px}.crit .box{background:#fff;border:1px solid var(--line);border-radius:14px;padding:18px 22px}
.crit h5{margin:0 0 8px;font-size:16px;color:var(--petrol)}.crit li,.crit p{color:#2c4650;margin:0 0 7px}.crit ul{margin:0;padding-left:18px}
.cmp{display:grid;grid-template-columns:1.6fr 1.6fr 1fr;gap:12px;margin-bottom:12px}.cmp .card{min-height:120px;padding:20px;gap:12px}
.cmplabel{font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--petrol);margin:16px 0 8px}
footer{padding:40px 0 80px;color:var(--muted);font-size:13px}`;

const compare = dirs
  .map((d) => {
    const lk = (c) => sized(d.wordOnly ? wordSvg(d, c) : lockupH(d, c), d.wordOnly ? 40 : 56);
    return `<div class="cmplabel">${d.id} · ${d.name}</div><div class="cmp"><div class="card light">${lk(SETS.color)}</div><div class="card petrol">${lk(SETS.reversed)}</div><div class="card mist">${sized(icon(d, C.petrol, SETS.reversed), 64)}${sized(icon(d, "#fff", SETS.color), 64)}${sized(icon(d, C.petrol, SETS.reversed), 24)}</div></div>`;
  })
  .join("");

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Meron — Identity Round 2</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"><style>${css}</style></head><body>
<nav><div class="wrap"><b>meron · round 2</b><a href="#diagnosis">Diagnosis</a>${dirs.map((d) => `<a href="#${d.slug}">${d.id} ${d.name}</a>`).join("")}<a href="#compare">Compare</a><a href="#critique">Critique</a><a href="index.html">← Round 1</a></div></nav>
<main class="wrap">
<div class="intro"><h1>Round 2 — everyday discovery, not a wallet</h1>
<p>Round 1’s symbols looked like money. This round starts by naming why, then explores four directions that drop circles and gold, keep petrol and the Signage lettering, and point at something people do: <b>ask, stock, find</b>.</p>
<p>Accent tested: <b>stock mint</b> ${MINT} (dark) / ${MINT_DEEP} (light) — the colour of “available”. Every mark also shown petrol-only/mono.</p></div>
${diagnosis()}
${dirs.map(section).join("")}
<section id="compare" class="sechead"><h3 class="sec">Side by side</h3><p>Lockup on white, on petrol, and icons at 64 / 64 / 24 px.</p>${compare}</section>
<section id="critique" class="sechead"><h3 class="sec">Critique &amp; recommendation</h3><div class="crit">${critique}</div></section>
<footer>Generated by <code>bun round2.mjs</code>. Vectors in <code>svg/r2-*</code>. Round 1 is unchanged in <code>index.html</code>.</footer>
</main>
<script>const o=new URLSearchParams(location.search).get('only');if(o){document.querySelectorAll('.intro,section,footer').forEach(e=>{if(e.id!==o)e.style.display='none'})}</script>
</body></html>`;
writeFileSync(new URL("./round2.html", import.meta.url), html);

for (const d of dirs) {
  const dir = new URL(`./svg/${d.slug}/`, import.meta.url);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const w = (n, s) => writeFileSync(new URL(n, dir), s);
  w("symbol-color.svg", symSvg(d, SETS.color));
  w("symbol-petrol.svg", symSvg(d, SETS.petrol));
  w("wordmark-color.svg", wordSvg(d, SETS.color));
  w("wordmark-mono.svg", wordSvg(d, SETS.mono));
  if (!d.wordOnly) w("lockup-color.svg", lockupH(d, SETS.color));
  w("icon-petrol.svg", icon(d, C.petrol, SETS.reversed));
  w("icon-light.svg", icon(d, "#FFFFFF", SETS.color));
}
console.log("round2 built");

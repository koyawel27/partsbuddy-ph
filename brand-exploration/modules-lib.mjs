// Modules refinement — geometry, metrics and lettering helpers. Exploration only.
export const f = (n) => +n.toFixed(2);
let uid = 0;
export const nid = (p = "m") => `${p}${++uid}`;

/* ------------------------------------------------------------------ symbol */
// Rounded rectangle with a radius per corner [tl, tr, br, bl].
export function rrect(x, y, w, h, [tl, tr, br, bl]) {
  return (
    `M${f(x + tl)} ${f(y)}H${f(x + w - tr)}` + (tr ? `A${f(tr)} ${f(tr)} 0 0 1 ${f(x + w)} ${f(y + tr)}` : "") +
    `V${f(y + h - br)}` + (br ? `A${f(br)} ${f(br)} 0 0 1 ${f(x + w - br)} ${f(y + h)}` : "") +
    `H${f(x + bl)}` + (bl ? `A${f(bl)} ${f(bl)} 0 0 1 ${f(x)} ${f(y + h - bl)}` : "") +
    `V${f(y + tl)}` + (tl ? `A${f(tl)} ${f(tl)} 0 0 1 ${f(x + tl)} ${f(y)}` : "") + "Z"
  );
}
// Point-in-rounded-rect, for the metrics sampler.
function rrIn(x, y, w, h, [tl, tr, br, bl]) {
  return (px, py) => {
    if (px < x || px > x + w || py < y || py > y + h) return false;
    const corner = (cx, cy, r) => (px - cx) ** 2 + (py - cy) ** 2 <= r * r;
    if (tl && px < x + tl && py < y + tl) return corner(x + tl, y + tl, tl);
    if (tr && px > x + w - tr && py < y + tr) return corner(x + w - tr, y + tr, tr);
    if (br && px > x + w - br && py > y + h - br) return corner(x + w - br, y + h - br, br);
    if (bl && px < x + bl && py > y + h - bl) return corner(x + bl, y + h - bl, bl);
    return true;
  };
}

// Quarter disc, curved corner top-left, pivot bottom-right. r softens the three vertices
// (drawn as an inset shape + round-joined stroke of the same colour, so the outer edge stays exact).
export function quarter(x, y, q, r = 0) {
  const Px = x + q, Py = y + q;
  const inside = (px, py) => px >= x && px <= Px && py >= y && py <= Py && (px - Px) ** 2 + (py - Py) ** 2 <= q * q;
  if (!r) return { d: `M${f(x)} ${f(Py)}H${f(Px)}V${f(y)}A${q} ${q} 0 0 0 ${f(x)} ${f(Py)}Z`, soft: 0, inside };
  const R = q - r, k = Math.sqrt(R * R - r * r);
  const A = [Px - k, Py - r], C = [Px - r, Py - r], B = [Px - r, Py - k];
  return { d: `M${f(A[0])} ${f(A[1])}L${f(C[0])} ${f(C[1])}L${f(B[0])} ${f(B[1])}A${f(R)} ${f(R)} 0 0 0 ${f(A[0])} ${f(A[1])}Z`, soft: r, inside };
}

/**
 * Three modules: a quarter disc, a square, and a half-pill that runs the full width.
 *  qs: quarter size   sq: square size   g: gap   ph: pill height
 *  rt: tip softening on the quarter and the pill's flat end   sqR: square radius
 *  over: the pill's round end overshoots the square's edge by this much, so it reads as flush
 */
export function symbol(p) {
  const { qs, sq, g, ph, rt = 0, sqR = 11, pillCap = ph / 2, pillFlat = rt, over = 0 } = p;
  const W0 = p.W ?? qs + g + sq, W = W0 + over;
  const row = Math.max(qs, sq);
  const py = row + g;
  const sx = W0 - sq;
  const pr = [pillFlat, pillCap, pillCap, pillFlat];
  return {
    vb: [0, 0, f(W), f(py + ph)],
    shapes: {
      q: quarter(0, 0, qs, rt),
      s: { d: rrect(sx, 0, sq, sq, [sqR, sqR, sqR, sqR]), soft: 0, inside: rrIn(sx, 0, sq, sq, [sqR, sqR, sqR, sqR]) },
      p: { d: rrect(0, py, W, ph, pr), soft: 0, inside: rrIn(0, py, W, ph, pr) },
    },
    p,
  };
}

export function drawSymbol(sym, c) {
  const one = (sh, col) => {
    if (!col) return "";
    if (sh.soft) return `<path d="${sh.d}" fill="${col}" stroke="${col}" stroke-width="${f(sh.soft * 2)}" stroke-linejoin="round"/>`;
    return `<path d="${sh.d}" fill="${col}"/>`;
  };
  return one(sym.shapes.q, c.q) + one(sym.shapes.s, c.s) + one(sym.shapes.p, c.p);
}

/** Area share of each module, and where the ink's centre of mass sits relative to the bounding box centre (in % of width/height). */
export function metrics(sym) {
  const [, , W, H] = sym.vb, st = 0.5, a = { q: 0, s: 0, p: 0 };
  let sx = 0, sy = 0, n = 0;
  for (let y = st / 2; y < H; y += st) for (let x = st / 2; x < W; x += st)
    for (const k of ["q", "s", "p"]) if (sym.shapes[k].inside(x, y)) { a[k]++; sx += x; sy += y; n++; break; }
  const tot = a.q + a.s + a.p;
  return {
    share: { q: a.q / tot, s: a.s / tot, p: a.p / tot },
    dx: (sx / n - W / 2) / W, dy: (sy / n - H / 2) / H, // + = ink sits right / low
    ratio: W / H,
    cx: sx / n, cy: sy / n,
  };
}

export const svgDoc = (vb, inner, attrs = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.map(f).join(" ")}" ${attrs}>${inner}</svg>`;
export const symPart = (sym, c) => ({ vb: sym.vb, inner: drawSymbol(sym, c) });
export const symSvg = (sym, c, attrs = "") => svgDoc(sym.vb, drawSymbol(sym, c), attrs);
export const partSvg = (p, attrs = "") => svgDoc(p.vb, p.inner, attrs);
export const place = (vb, inner, scale, cx, cy) => {
  const [x, y, w, h] = vb;
  return `<g transform="translate(${f(cx - (x + w / 2) * scale)} ${f(cy - (y + h / 2) * scale)}) scale(${f(scale)})">${inner}</g>`;
};

/* ---------------------------------------------------------------- lettering */
// Glyph: { w, el, notches? }. Letters are drawn as centre-line strokes on a 0..100 x-height.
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

// A. Precision — grotesk with ink traps (Round 3 lettering, at working weight).
function inkTrapLetters(S) {
  const h = S / 2, G = {};
  const trap = (x, y) => [[x - 1.5, y - 16], [x + 6, y + 4], [x - 1.5, y + 4]];
  G.n = { w: 82, el: `<path d="M${h} 100 V0"/><path d="M${h} 64 C${h} 24 22 ${h} 44 ${h} C64 ${h} ${82 - h} 26 ${82 - h} 48 V100"/>`, notches: [trap(S, 44)] };
  G.m = { w: 138, el: `<path d="M${h} 100 V0"/><path d="M${h} 64 C${h} 24 20 ${h} 40 ${h} C58 ${h} ${69 - 0} 24 69 46 V100"/><path d="M69 64 C69 24 78 ${h} 98 ${h} C116 ${h} ${138 - h} 24 ${138 - h} 46 V100"/>`, notches: [trap(S, 44), trap(69 + h, 44)] };
  G.o = { w: 96, el: `<ellipse cx="48" cy="50" rx="${48 - h}" ry="${50 - h}"/>` };
  G.e = { w: 92, el: `<path d="M${h - 1} 53 H${92 - h}"/><path d="M${92 - h} 53 C${92 - h} 25 72 ${h} 46 ${h} C22 ${h} ${h} 28 ${h} 51 C${h} 76 25 ${100 - h} 48 ${100 - h} C64 ${100 - h} 76 94 82 80"/>` };
  G.r = { w: 52, el: `<path d="M${h} 100 V0"/><path d="M${h} 64 C${h} 26 22 ${h} 44 ${h} H52"/>`, notches: [trap(S, 44)] };
  return G;
}

// B / C. Circle-built letters: stems + true circular arches, no traps. cap: 'round' | 'butt'.
function circLetters(S, cap, W = 100) {
  const h = S / 2, G = {}, round = cap === "round";
  const E = round ? 100 - h : 100; // stem foot (centre-line) so the visible foot lands on the baseline
  const nW = W - 8, ra = (nW - S) / 2;
  G.o = { w: W, el: `<ellipse cx="${W / 2}" cy="50" rx="${W / 2 - h}" ry="${50 - h}"/>` };
  const a = (42 * Math.PI) / 180, rx = W / 2 - h, ry = 50 - h;
  G.e = { w: W, el: `<path d="M${h} 50 H${W - h} A${rx} ${ry} 0 1 0 ${f(W / 2 + rx * Math.cos(a))} ${f(50 + ry * Math.sin(a))}"/>` };
  G.n = { w: nW, el: `<path d="M${h} ${E} V${h + ra} A${ra} ${ra} 0 0 1 ${nW - h} ${h + ra} V${E}"/>` };
  const ma = (round ? 29 : 28), mW = 4 * ma + S;
  G.m = { w: mW, el: `<path d="M${h} ${E} V${h + ma} A${ma} ${ma} 0 0 1 ${h + 2 * ma} ${h + ma} V${E} M${h + 2 * ma} ${h + ma} A${ma} ${ma} 0 0 1 ${mW - h} ${h + ma} V${E}"/>` };
  G.r = { w: 60, el: `<path d="M${h} ${E} V${h + 30} A30 30 0 0 1 ${h + 30} ${h} H${round ? 60 - h : 60}"/>` };
  return G;
}

/**
 * Wordmarks. Each returns { vb, inner } with x-height 100 (vb.y = -2 so the strokes' optical top/bottom are inside).
 * `ink` colours the strokes.
 */
export const WORDMARKS = {
  precision: {
    name: "Grotesk",
    word(ink) {
      const S = 19, G = inkTrapLetters(S);
      const { w, inner } = setGlyphs("meron", G, 8, { er: 1, ro: -2, on: 1 });
      return { vb: [0, 0, f(w), 100], inner: `<g fill="none" stroke="${ink}" stroke-width="${S}" stroke-linecap="butt" stroke-linejoin="miter">${inner}</g>` };
    },
  },
  soft: {
    name: "Soft",
    word(ink) {
      const S = 25, G = circLetters(S, "round", 104);
      const { w, inner } = setGlyphs("meron", G, 5, { er: 2, ro: -3, on: 1 });
      return { vb: [0, 0, f(w), 100], inner: `<g fill="none" stroke="${ink}" stroke-width="${S}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>` };
    },
  },
  cut: {
    name: "Cut",
    word(ink) {
      const S = 21, G = circLetters(S, "butt", 98);
      const { w, inner } = setGlyphs("meron", G, 9, { er: 1, ro: -2 });
      return { vb: [0, 0, f(w), 100], inner: `<g fill="none" stroke="${ink}" stroke-width="${S}" stroke-linecap="butt" stroke-linejoin="miter">${inner}</g>` };
    },
  },
  // The Round 3 lettering as shipped (control).
  round3: {
    name: "Round 3",
    word(ink) {
      const S = 15, h = S / 2, G = {};
      const trap = (x, y) => [[x - 1.5, y - 16], [x + 6, y + 4], [x - 1.5, y + 4]];
      G.n = { w: 84, el: `<path d="M${h} 100 V0"/><path d="M${h} 64 C${h} 24 22 ${h} 44 ${h} C66 ${h} 73 26 73 48 V100"/>`, notches: [trap(S, 44)] };
      G.m = { w: 142, el: `<path d="M${h} 100 V0"/><path d="M${h} 64 C${h} 24 20 ${h} 40 ${h} C60 ${h} 71 24 71 46 V100"/><path d="M71 64 C71 24 80 ${h} 100 ${h} C120 ${h} 131 24 131 46 V100"/>`, notches: [trap(S, 44), trap(71 + h, 44)] };
      G.o = { w: 96, el: `<ellipse cx="48" cy="50" rx="${48 - h}" ry="${50 - h}"/>` };
      G.e = { w: 92, el: `<path d="M${h - 1} 53 H${92 - h}"/><path d="M${92 - h} 53 C${92 - h} 25 72 ${h} 46 ${h} C22 ${h} ${h} 28 ${h} 51 C${h} 76 25 ${100 - h} 48 ${100 - h} C64 ${100 - h} 76 94 82 80"/>` };
      G.r = { w: 54, el: `<path d="M${h} 100 V0"/><path d="M${h} 64 C${h} 26 22 ${h} 44 ${h} H54"/>`, notches: [trap(S, 44)] };
      const { w, inner, notches } = setGlyphs("meron", G, 9, { er: 1, ro: -2, on: 1 });
      const id = nid();
      const mask = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="${f(w + 20)}" height="120"><rect x="-10" y="-10" width="${f(w + 20)}" height="120" fill="#fff"/>${notches.map((p) => `<polygon points="${p.map((q) => q.map(f).join(",")).join(" ")}" fill="#000"/>`).join("")}</mask>`;
      return { vb: [0, 0, f(w), 100], inner: `${mask}<g mask="url(#${id})" fill="none" stroke="${ink}" stroke-width="${S}" stroke-linecap="butt" stroke-linejoin="miter">${inner}</g>` };
    },
  },
};

/** Horizontal lockup: mark height = mh × x-height, bottoms on the baseline (or centred on the x-height when align='mid'). 1.2 keeps the mark from being swamped by the heavier lettering. */
export function lockupH(sym, cols, wm, ink, { mh = 1.2, gap = 0.36, align = "base" } = {}) {
  const w = wm.word(ink), [, , sw, sh] = sym.vb, s = (100 * mh) / sh, mw = sw * s;
  const top = align === "base" ? 100 - 100 * mh : 50 - 50 * mh;
  const x0 = mw + gap * 100;
  const y0 = Math.min(0, top), y1 = Math.max(100, top + 100 * mh);
  return { vb: [0, y0, f(x0 + w.vb[2]), f(y1 - y0)], inner: `<g transform="translate(0 ${f(top)}) scale(${f(s)})">${drawSymbol(sym, cols)}</g><g transform="translate(${f(x0)} 0)">${w.inner}</g>` };
}
/** Stacked lockup: mark centred above the wordmark. */
export function lockupV(sym, cols, wm, ink, { mh = 2.0, gap = 0.5 } = {}) {
  const w = wm.word(ink), [, , sw, sh] = sym.vb, s = (100 * mh) / sh, mw = sw * s;
  const W = Math.max(mw, w.vb[2]);
  return { vb: [0, 0, f(W), f(100 * mh + gap * 100 + 100)], inner: `<g transform="translate(${f((W - mw) / 2)} 0) scale(${f(s)})">${drawSymbol(sym, cols)}</g><g transform="translate(${f((W - w.vb[2]) / 2)} ${f(100 * mh + gap * 100)})">${w.inner}</g>` };
}

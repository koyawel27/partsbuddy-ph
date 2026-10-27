// Shared geometry for the Meron brand exploration.
// Every glyph is drawn in a coordinate system where the x-height spans y = 0..100
// (outer edge of the ink), so strokes are inset by half the stroke width.

export const C = {
  petrol: "#0E5266",
  deep: "#082F3C",
  mist: "#E6F0F3",
  white: "#FFFFFF",
  amber: "#F2B544",
  gray: "#6B7B82",
};

let uid = 0;
export const nid = (p = "m") => `${p}${++uid}`;

const f = (n) => +n.toFixed(2);

/* -------------------------------------------------------------------------- */
/* Round-cap monoline lettering (Direction 1)                                  */
/* -------------------------------------------------------------------------- */
export function roundLetters(S, { ballR = false, plug = "currentColor" } = {}) {
  const h = S / 2;
  const T = h;
  const B = 100 - h;
  const g = {};

  // o — ring
  g.o = { w: 100, el: `<circle cx="50" cy="50" r="${50 - h}"/>` };

  // o — "socket": ring open on the right with a plug dot, used by Direction 01
  {
    const R = 50 - h;
    const half = (33 * Math.PI) / 180;
    const x0 = 50 + R * Math.cos(-half), y0 = 50 + R * Math.sin(-half);
    const x1 = 50 + R * Math.cos(half), y1 = 50 + R * Math.sin(half);
    const dr = 13;
    g.so = {
      w: 100 + dr - h + 2,
      el:
        `<path d="M${f(x1)} ${f(y1)} A${f(R)} ${f(R)} 0 1 1 ${f(x0)} ${f(y0)}"/>` +
        `<circle cx="${f(50 + R)}" cy="50" r="${dr}" fill="${plug}" stroke="none"/>`,
    };
  }

  // e — circle with crossbar and open aperture
  {
    const r = 50 - h;
    const a = (38 * Math.PI) / 180;
    const ex = 50 + r * Math.cos(a);
    const ey = 50 + r * Math.sin(a);
    g.e = {
      w: 100,
      el: `<path d="M${f(h)} 50 H${f(100 - h)} A${f(r)} ${f(r)} 0 1 0 ${f(ex)} ${f(ey)}"/>`,
    };
  }

  // n — stem + arch
  {
    const W = 88;
    const ra = (W - S) / 2;
    g.n = {
      w: W,
      el: `<path d="M${f(h)} ${f(B)} V${f(T)} M${f(h)} ${f(T + ra)} A${f(ra)} ${f(ra)} 0 0 1 ${f(W - h)} ${f(T + ra)} V${f(B)}"/>`,
    };
  }

  // m — stem + two arches
  {
    const ra = 31 - S / 8;
    const W = 4 * ra + S;
    g.m = {
      w: W,
      el: `<path d="M${f(h)} ${f(B)} V${f(T)} M${f(h)} ${f(T + ra)} A${f(ra)} ${f(ra)} 0 0 1 ${f(h + 2 * ra)} ${f(T + ra)} V${f(B)} M${f(h + 2 * ra)} ${f(T + ra)} A${f(ra)} ${f(ra)} 0 0 1 ${f(W - h)} ${f(T + ra)} V${f(B)}"/>`,
    };
  }

  // r — stem + shoulder
  {
    const rr = 30;
    const W = h + rr + h + 6;
    g.r = {
      w: W - 4,
      el:
        `<path d="M${f(h)} ${f(B)} V${f(T)} M${f(h)} ${f(T + rr)} A${f(rr)} ${f(rr)} 0 0 1 ${f(h + rr)} ${f(T)}"/>` +
        (ballR ? `<circle cx="${f(h + rr + 1)}" cy="${f(T + 2)}" r="${f(S * 0.7)}" fill="${plug}" stroke="none"/>` : ""),
    };
  }
  return g;
}

/* -------------------------------------------------------------------------- */
/* Squircle butt-cap lettering (Direction 3)                                   */
/* -------------------------------------------------------------------------- */
export function squareLetters(S, k = 0.34) {
  const h = S / 2;
  const T = h;
  const B = 100 - h;
  const g = {};

  // o — rounded square ring
  {
    const w = 100 - S;
    g.o = {
      w: 100,
      el: `<rect x="${f(h)}" y="${f(h)}" width="${f(w)}" height="${f(w)}" rx="${f(w * k)}"/>`,
    };
  }

  // e — rounded square with bar and open aperture
  {
    const rr = (100 - S) * k;
    const R = 100 - h;
    const by = 46; // crossbar centre-line, lifted to keep the aperture open
    g.e = {
      w: 100,
      el:
        `<path d="M${f(h)} ${by} H${f(R)}" stroke-width="${f(S * 0.84)}" stroke-linecap="butt"/>` +
        `<path d="M${f(R)} ${by} V${f(T + rr)} A${f(rr)} ${f(rr)} 0 0 0 ${f(R - rr)} ${f(T)} H${f(h + rr)} A${f(rr)} ${f(rr)} 0 0 0 ${f(h)} ${f(T + rr)} V${f(B - rr)} A${f(rr)} ${f(rr)} 0 0 0 ${f(h + rr)} ${f(B)} H${f(R - 4)}" stroke-linecap="butt"/>`,
    };
  }

  // n
  {
    const W = 88;
    const rr = (W - S) * 0.5 * (k + 0.2);
    g.n = {
      w: W,
      el: `<path d="M${f(h)} ${f(B + h)} V${f(T + rr)} A${f(rr)} ${f(rr)} 0 0 1 ${f(h + rr)} ${f(T)} H${f(W - h - rr)} A${f(rr)} ${f(rr)} 0 0 1 ${f(W - h)} ${f(T + rr)} V${f(B + h)}"/>`,
    };
  }

  // m
  {
    const aw = 62; // arch pitch (stem to stem)
    const W = 2 * aw + S;
    const rr = aw * 0.5 * (k + 0.2) + 2;
    const x0 = h, x1 = h + aw, x2 = h + 2 * aw;
    g.m = {
      w: W,
      el: `<path d="M${f(x0)} ${f(B + h)} V${f(T + rr)} A${f(rr)} ${f(rr)} 0 0 1 ${f(x0 + rr)} ${f(T)} H${f(x1 - rr)} A${f(rr)} ${f(rr)} 0 0 1 ${f(x1)} ${f(T + rr)} V${f(B + h)} M${f(x1)} ${f(T + rr)} A${f(rr)} ${f(rr)} 0 0 1 ${f(x1 + rr)} ${f(T)} H${f(x2 - rr)} A${f(rr)} ${f(rr)} 0 0 1 ${f(x2)} ${f(T + rr)} V${f(B + h)}"/>`,
    };
  }

  // r
  {
    const rr = 26;
    const W = 52;
    g.r = {
      w: W - 6,
      el: `<path d="M${f(h)} ${f(B + h)} V${f(T + rr)} A${f(rr)} ${f(rr)} 0 0 1 ${f(h + rr)} ${f(T)} H${f(W - 6)}"/>`,
    };
  }
  return g;
}

/** Set a word from a glyph table. Returns {w, inner}. gaps: map of "ab" => extra gap. */
export function setWord(word, glyphs, { gap = 12, kern = {} } = {}) {
  let x = 0;
  let out = "";
  let prev = null;
  for (const ch of word) {
    const gl = glyphs[ch];
    if (prev) x += gap + (kern[prev + ch] ?? 0);
    out += `<g transform="translate(${f(x)} 0)">${gl.el}</g>`;
    x += gl.w;
    prev = ch;
  }
  return { w: x, inner: out };
}

export const svgDoc = (vb, inner, { w, h, extra = "" } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${w ? ` width="${w}"` : ""}${h ? ` height="${h}"` : ""}${extra ? " " + extra : ""}>${inner}</svg>`;

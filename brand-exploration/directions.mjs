// The three developed identity directions. Each exposes:
//   symbol(c)  -> { vb:[x,y,w,h], inner }
//   word(c)    -> { vb:[x,y,w,h], inner }   (x-height always spans y = 0..100)
//   c = { ink, accent }  accent falls back to ink for monochrome.
import { readFileSync } from "node:fs";
import { C, roundLetters, squareLetters, setWord } from "./lib.mjs";

const f = (n) => +n.toFixed(2);

/* Round socket: ring of outer radius 100 with an opening, plug seated in it.
   The opening angle is derived from the plug size and the halo so the gap
   stays optically even whatever weight is used. */
function socketSymbol({ ink, accent = ink }, { sw, plug, halo }) {
  const r = 100, R = r - sw / 2;
  const need = sw / 2 + plug + halo; // chord from plug centre to ring end
  const a = 2 * Math.asin(need / (2 * R)); // full angle from plug centre to end
  const x0 = R * Math.cos(-a), y0 = R * Math.sin(-a);
  const x1 = R * Math.cos(a), y1 = R * Math.sin(a);
  return {
    vb: [-100, -100, 100 + R + plug, 200],
    inner:
      `<path d="M${f(x1)} ${f(y1)} A${f(R)} ${f(R)} 0 1 1 ${f(x0)} ${f(y0)}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round"/>` +
      `<circle cx="${f(R)}" cy="0" r="${plug}" fill="${accent}"/>`,
  };
}

/* ------------------------------------------------------------------ 01 SOCKET */
export const socket = {
  id: "01",
  slug: "socket",
  name: "Socket",
  tagline: "The answer fits.",
  symH: 150, // symbol height in x-height units for the horizontal lockup
  symHv: 190,
  symbol: (c) => socketSymbol(c, { sw: 20, plug: 30, halo: 11 }),
  word({ ink, accent = ink }, { ball = true } = {}) {
    const S = 16;
    const g = roundLetters(S, { ballR: ball, plug: accent });
    const { w, inner } = setWord("meron", g, { gap: 11, kern: { ro: ball ? 2 : -2 } });
    return {
      vb: [0, -1, w, 102],
      inner: `<g fill="none" stroke="${ink}" stroke-width="${S}" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`,
    };
  },
};

/* ---------------------------------------------------------------- 02 SIGNAGE */
export const signage = {
  id: "02",
  slug: "signage",
  name: "Signage",
  tagline: "Built like a shop sign.",
  wordOnly: true,
  symH: 130,
  symHv: 150,
  symbol({ ink, accent = ink }) {
    const S = 27;
    const g = squareLetters(S);
    const h = S / 2;
    const m = g.m;
    // the "found" item sits in the right-hand bay
    const bayCx = m.w - h - 31;
    const bay = 62 - S;
    return {
      vb: [0, 0, m.w, 100],
      inner:
        `<g fill="none" stroke="${ink}" stroke-width="${S}" stroke-linejoin="round" stroke-linecap="butt">${m.el}</g>` +
        `<circle cx="${f(bayCx)}" cy="${f(100 - bay * 0.34 - 3)}" r="${f(bay * 0.34)}" fill="${accent}"/>`,
    };
  },
  word({ ink }) {
    const S = 26;
    const g = squareLetters(S);
    const { w, inner } = setWord("meron", g, { gap: 9, kern: { me: 1, er: 1, ro: -1, on: 0 } });
    return {
      vb: [0, 0, w, 100],
      inner: `<g fill="none" stroke="${ink}" stroke-width="${S}" stroke-linecap="butt" stroke-linejoin="round">${inner}</g>`,
    };
  },
};

/* ---------------------------------------------------------------- 03 SOFT SERIF */
const ys = JSON.parse(readFileSync(new URL("./vendor/youngserif-meron.json", import.meta.url), "utf8"));
const YS = 100 / 531; // scale so the flat x-height of m/n/r lands on 100

function serifSetting({ track = -6 } = {}) {
  let x = 0;
  const parts = [];
  let prev = null;
  for (const ch of "meron") {
    if (prev) x += (ys.kern[prev + ch] || 0) * YS + track * YS;
    parts.push({ ch, x });
    x += ys.glyphs[ch].adv * YS;
    prev = ch;
  }
  const last = parts[parts.length - 1];
  const w = last.x + ys.glyphs[last.ch].bb.x2 * YS;
  return { parts, w };
}

export const serif = {
  id: "03",
  slug: "soft-serif",
  name: "Soft Serif",
  tagline: "Warm, human, mature.",
  wordOnly: true,
  symH: 150,
  symHv: 170,
  symbol({ ink, accent = ink }) {
    // serif "m" monogram with the found dot as a full stop to its right
    const g = ys.glyphs.m;
    const mw = (g.bb.x2 - g.bb.x1) * YS;
    return {
      vb: [0, -1, mw, 102],
      inner: `<path transform="translate(${f(-g.bb.x1 * YS)} 100) scale(${f(YS)})" d="${g.d}" fill="${ink}"/>`,
    };
  },
  word({ ink, accent = ink }, { dot = false, period = false } = {}) {
    const { parts, w } = serifSetting();
    let inner = parts
      .map(({ ch, x }) => `<path transform="translate(${f(x)} 100) scale(${f(YS)})" d="${ys.glyphs[ch].d}" fill="${ink}"/>`)
      .join("");
    if (dot) {
      const o = parts.find((p) => p.ch === "o");
      const bb = ys.glyphs.o.bb;
      const cx = o.x + ((bb.x1 + bb.x2) / 2) * YS;
      const cy = 100 + ((bb.y1 + bb.y2) / 2) * YS;
      inner += `<circle cx="${f(cx)}" cy="${f(cy)}" r="9" fill="${accent}"/>`;
    }
    if (period) {
      inner += `<circle cx="${f(w + 14)}" cy="93" r="8.5" fill="${accent}"/>`;
      return { vb: [0, -1, w + 24, 102], inner };
    }
    return { vb: [0, -1, w, 102], inner };
  },
};

/* ------------------------------------------------ socket drawn on the squircle */
export const socketSq = {
  symH: 140,
  symHv: 170,
  symbol({ ink, accent = ink }) {
    const sw = 28, c = 100 - sw / 2, rr = 56, g = 54;
    const d = `M${c} ${g} V${c - rr} A${rr} ${rr} 0 0 1 ${c - rr} ${c} H${-c + rr} A${rr} ${rr} 0 0 1 ${-c} ${c - rr} V${-c + rr} A${rr} ${rr} 0 0 1 ${-c + rr} ${-c} H${c - rr} A${rr} ${rr} 0 0 1 ${c} ${-c + rr} V${-g}`;
    return {
      vb: [-100, -100, 226, 200],
      inner:
        `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<circle cx="${c}" cy="0" r="28" fill="${accent}"/>`,
    };
  },
};

export const hybridRound = { id: "04a", slug: "hybrid-round", symH: 150, symHv: 190, symbol: (c) => socketSymbol(c, { sw: 30, plug: 29, halo: 10 }), word: signage.word };
export const hybridSquare = { id: "04b", slug: "hybrid-squircle", symH: 130, symHv: 170, symbol: socketSq.symbol, word: signage.word };

export const directions = [socket, signage, serif];

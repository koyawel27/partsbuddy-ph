// Meron final wordmark: the "Cut" lettering as outlined, stroke-free paths.
// Every contour is analytic (stems, true circular/elliptical arcs), so nothing depends on stroke rendering.
// Letters are drawn on a 0..100 x-height with a 1.5 optical overshoot on round tops and bottoms.
const f = (n) => +(+n).toFixed(2);

export const S = 21;      // stem weight
const h = S / 2;
const OV = 1.5;           // overshoot of round shapes past the x-height and the baseline

export const GLYPH_W = { m: 133, e: 100, r: 60, o: 100, n: 90 };

/** Outline path (absolute coordinates, shifted right by ox) of one letter. Fill with fill-rule="evenodd". */
export function glyphD(ch, ox = 0) {
  const X = (x) => f(x + ox);
  switch (ch) {
    case "n": {
      const R = 45, r = R - S, c = h + (90 - S) / 2 - OV; // arch centre y
      return `M${X(0)} 100V${f(c)}A${R} ${R} 0 0 1 ${X(90)} ${f(c)}V100H${X(69)}V${f(c)}A${r} ${r} 0 0 0 ${X(21)} ${f(c)}V100Z`;
    }
    case "m": {
      const a = 28, R = a + h, r = a - h, c = h + a - OV, cx = h + 2 * a, cy = c - Math.sqrt(R * R - a * a);
      return `M${X(0)} 100V${f(c)}A${R} ${R} 0 0 1 ${X(cx)} ${f(cy)}A${R} ${R} 0 0 1 ${X(133)} ${f(c)}V100H${X(112)}V${f(c)}A${r} ${r} 0 0 0 ${X(77)} ${f(c)}V100H${X(56)}V${f(c)}A${r} ${r} 0 0 0 ${X(21)} ${f(c)}V100Z`;
    }
    case "r": {
      const a = 30, R = a + h, r = a - h, c = h + a - OV;
      return `M${X(0)} 100V${f(c)}A${R} ${R} 0 0 1 ${X(R)} ${-OV}H${X(60)}V${f(S - OV)}H${X(R)}A${r} ${r} 0 0 0 ${X(S)} ${f(c)}V100Z`;
    }
    case "o": {
      const rx = 50, ry = 50 + OV, ix = rx - S, iy = ry - S;
      return `M${X(0)} 50A${rx} ${ry} 0 1 1 ${X(100)} 50A${rx} ${ry} 0 1 1 ${X(0)} 50ZM${X(S)} 50A${ix} ${iy} 0 1 0 ${X(100 - S)} 50A${ix} ${iy} 0 1 0 ${X(S)} 50Z`;
    }
    case "e": {
      const rx = 50, ry = 50 + OV, ix = rx - S, iy = ry - S, t = (42 * Math.PI) / 180;
      const Ox = 50 + rx * Math.cos(t), Oy = 50 + ry * Math.sin(t), Ix = 50 + ix * Math.cos(t), Iy = 50 + iy * Math.sin(t);
      const bx = ix * Math.sqrt(1 - (h / iy) ** 2); // where the bar's edges meet the counter
      const barEnd = 100; // crossbar ends flush with the bowl's outer edge
      return (
        `M${X(100)} 50A${rx} ${ry} 0 1 0 ${X(Ox)} ${f(Oy)}L${X(Ix)} ${f(Iy)}A${ix} ${iy} 0 0 1 ${X(50 - bx)} ${f(50 + h)}H${X(barEnd)}V50Z` +
        `M${X(50 - bx)} ${f(50 - h)}A${ix} ${iy} 0 0 1 ${X(50 + bx)} ${f(50 - h)}Z`
      );
    }
  }
}

export const WORD = "meron";

/** gaps[i] = space between letter i and i+1 (units of the 100 x-height). */
export function wordOutline(gaps) {
  let x = 0, d = "";
  [...WORD].forEach((ch, i) => {
    d += glyphD(ch, x);
    x += GLYPH_W[ch] + (gaps[i] ?? 0);
  });
  return { d, w: f(x) };
}

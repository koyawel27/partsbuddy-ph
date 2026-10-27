import { C, roundLetters, setWord } from "./lib.mjs";

const f = (n) => +n.toFixed(2);
const A = "#EDA21B";

/* ------------------------------------------------------------------ notes */
export const notes = {
  socket: {
    idea:
      "A capital <b>O</b> is the question — <i>“Meron ba kayo nito?”</i> The small <b>o</b> is the answer — <i>“Meron!”</i> — and it slots into the opening like a part into its seat. Typographically it is a literal “Oo”; conceptually it is “the thing you need fits here.”",
    distinct:
      "One gesture: a ring with a single deliberate gap and an off-centre plug. It is asymmetric, so the silhouette is recognisable even blurred, and it has no pin, check, gear or motorcycle in it. In the wordmark, the <b>r</b> ends in a ball that repeats the plug, so name and symbol rhyme.",
    fit:
      "Meron is about finding what fits what you’re looking for. “Fit” is category-neutral — a brake lever, a PVC elbow and a breaker all fit somewhere — so the mark does not tie the brand to motorcycles.",
    best:
      "App icon, favicon-sized avatar, map-adjacent UI, and the loading/empty states — anywhere a single compact symbol has to carry the brand. Works especially well on petrol with the dot lit in marigold.",
    risk:
      "Family resemblance to “C with a dot” marks (power, status, loading). Below ~16 px the gap in the ring starts to fill in. The wordmark on its own is the weak part — friendly and correct, but close to many rounded sans logos; the ball on the <b>r</b> is a small rescue, not a signature. The marigold dot is a new brand colour; petrol-only works but is quieter.",
  },
  signage: {
    idea:
      "Meron lives on tindahan signage, hardware-store fascias and hand-lettered boards. This direction takes that seriously: heavy, flat-cut letterforms drawn on a single squircle geometry — the same rounded-square that already shapes the app’s radii and the icon tile.",
    distinct:
      "Almost every rounded-sans startup logo is built on circles. Squircle counters, flat baselines and the lifted <b>e</b> bar make this read as <i>printed and built</i>, not <i>generated</i>. The <b>m</b> short-form holds one lit item in a bay — a shelf with one stocked slot.",
    fit:
      "Practical, confident, not aggressive. It would sit comfortably beside a shop-window sticker, a receipt header or a hardware store’s own sign — the environments Meron is trying to show up in.",
    best:
      "The wordmark at large and medium sizes: stickers, window decals, shop-facing print and the splash/header. It is the strongest piece of lettering in the set — and it pairs well with Socket’s ring (see Hybrid).",
    risk:
      "Heavy weight can drift toward “industrial / brutalist” if not softened, and as a standalone short form the <b>m</b>+dot reads as “m.” rather than as an idea — it is a placeholder, not a solved symbol. The wordmark needs real optical refinement (overshoots, joins) before it is final.",
  },
  "soft-serif": {
    idea:
      "Every competitor in this space is a sans. A soft, slightly wedge-serifed lowercase says <i>“a neighbour who knows the shop”</i>, not <i>“a platform.”</i> Warm without being cute, mature without being corporate.",
    distinct:
      "It’s the only direction where the face itself carries the personality — fat soft curves, calm contrast, a friendly ‘r’. Pairs well with Inter in the UI because Inter stays quiet beside it. The variant with a marigold dot inside the <b>o</b> makes the answer literally live inside the name.",
    fit:
      "Closest to the Filipino ‘suki’ relationship — familiar, personal, trustworthy. Gives Meron room to grow into hardware, auto and electrical without sounding like a motorcycle brand.",
    best:
      "Brand moments and marketing: onboarding, store listing, shop onboarding materials, print. The wordmark carries on its own with no symbol.",
    risk:
      "The letterforms come from an existing open-licence typeface (Young Serif, OFL) — outlined here, not custom — so ownability would need real redrawing. Reads boutique/editorial next to a practical parts-finder, and thin serifs soften below ~14 px. The monogram is just a letter.",
  },
};

/* -------------------------------------------------------------------- lab */
const ring = (cx, cy, r, S, c) => `<circle cx="${cx}" cy="${cy}" r="${r - S / 2}" fill="none" stroke="${c}" stroke-width="${S}"/>`;
const wrap = (vb, inner) => `<svg viewBox="${vb}">${inner}</svg>`;

export const labItems = [
  {
    name: "Baseline pair",
    verdict: "cut",
    note: "Literal Oo — ring plus disc. Clean, but anyone could draw it. Nothing owns it.",
    svg: (P) => wrap("-5 -5 270 160", ring(75, 75, 70, 18, P) + `<circle cx="195" cy="95" r="50" fill="${P}"/>`),
  },
  {
    name: "Halo overlap",
    verdict: "cut",
    note: "Disc bites the ring. Handsome, but reads as a notification badge.",
    svg: (P, nid) => {
      const m = nid();
      return wrap(
        "-5 -5 270 160",
        `<mask id="${m}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="300" height="180"><rect x="-10" y="-10" width="300" height="180" fill="#fff"/><circle cx="170" cy="95" r="58" fill="#000"/></mask><g mask="url(#${m})">${ring(75, 75, 70, 18, P)}</g><circle cx="170" cy="95" r="50" fill="${P}"/>`,
      );
    },
  },
  {
    name: "Nested",
    verdict: "cut",
    note: "Small disc resting inside the ring. An eye, a yolk, a bowl — never “Oo”.",
    svg: (P) => wrap("-5 -5 160 160", ring(75, 75, 70, 18, P) + `<circle cx="95" cy="${75 + 52 - 32}" r="22" fill="${P}"/>`),
  },
  {
    name: "Interlock",
    verdict: "cut",
    note: "Rider ↔ Shop as linked rings. Strong, but it is the hyperlink icon.",
    svg: (P, nid) => {
      const m = nid();
      return wrap(
        "-5 -5 270 160",
        `${ring(75, 75, 70, 18, P)}<circle cx="168" cy="95" r="41" fill="none" stroke="${P}" stroke-width="18"/><mask id="${m}" maskUnits="userSpaceOnUse" x="0" y="0" width="260" height="150"><rect width="260" height="150" fill="#000"/><circle cx="75" cy="75" r="61" fill="none" stroke="#fff" stroke-width="30"/><rect width="260" height="75" fill="#000"/></mask><g mask="url(#${m})"><circle cx="168" cy="95" r="41" fill="none" stroke="${P}" stroke-width="18"/></g>`,
      );
    },
  },
  {
    name: "Solid overlap",
    verdict: "cut",
    note: "Two solid discs. Bold, but it is a card-network mark before it is anything else.",
    svg: (P) => wrap("-5 -5 250 160", `<circle cx="75" cy="75" r="70" fill="${P}"/><circle cx="165" cy="95" r="50" fill="${P}" stroke="#fff" stroke-width="6"/>`),
  },
  {
    name: "Socket",
    verdict: "kept",
    note: "Open O with the small o seated in the gap. Became Direction 01.",
    svg: (P) => {
      const R = 90, half = (33 * Math.PI) / 180;
      const x0 = R * Math.cos(-half), y0 = R * Math.sin(-half), x1 = R * Math.cos(half), y1 = R * Math.sin(half);
      return wrap(`-105 -105 230 210`, `<path d="M${f(x1)} ${f(y1)} A${R} ${R} 0 1 1 ${f(x0)} ${f(y0)}" fill="none" stroke="${P}" stroke-width="20" stroke-linecap="round"/><circle cx="${R}" cy="0" r="30" fill="${A}"/>`);
    },
  },
  {
    name: "Socket-o in the wordmark",
    verdict: "cut",
    note: "The ring-with-gap as the word’s own o. Reads “merc•n”. Great as a symbol, wrong as a letter.",
    svg: (P) => {
      const g = roundLetters(16, { plug: A });
      const { w, inner } = setWord("meron", { ...g, o: g.so }, { gap: 11, kern: { on: 3 } });
      return wrap(`-4 -6 ${w + 8} 112`, `<g fill="none" stroke="${P}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round">${inner}</g>`);
    },
  },
  {
    name: "Squircle socket",
    verdict: "cut",
    note: "Ring redrawn on the squircle to match the lettering. Loses the O — reads as a UI control.",
    svg: (P) => {
      const sw = 28, c = 100 - sw / 2, rr = 56, g = 54;
      const d = `M${c} ${g} V${c - rr} A${rr} ${rr} 0 0 1 ${c - rr} ${c} H${-c + rr} A${rr} ${rr} 0 0 1 ${-c} ${c - rr} V${-c + rr} A${rr} ${rr} 0 0 1 ${-c + rr} ${-c} H${c - rr} A${rr} ${rr} 0 0 1 ${c} ${-c + rr} V${-g}`;
      return wrap("-105 -105 235 210", `<path d="${d}" fill="none" stroke="${P}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${c}" cy="0" r="28" fill="${A}"/>`);
    },
  },
  {
    name: "Joined oo",
    verdict: "cut",
    note: "Two rings sharing a wall — m on top, mirror below. Heavy; reads as spectacles or ∞.",
    svg: (P) => {
      const S = 22, pitch = 62, h = S / 2, r = pitch / 2;
      const x0 = h, x1 = h + pitch, x2 = h + 2 * pitch, y = h + r;
      return wrap(`-6 -6 ${2 * pitch + S + 12} ${2 * r + S + 12}`, `<path d="M${x0} ${y} A${r} ${r} 0 0 1 ${x1} ${y} A${r} ${r} 0 0 1 ${x2} ${y} A${r} ${r} 0 0 1 ${x1} ${y} A${r} ${r} 0 0 1 ${x0} ${y}" fill="none" stroke="${P}" stroke-width="${S}"/><circle cx="${x1 + r}" cy="${y}" r="9" fill="${A}"/>`);
    },
  },
  {
    name: "Two-bay dots",
    verdict: "cut",
    note: "m with a dot in each bay. Two dots under two arches = a face. One dot is a shelf — that survived.",
    svg: (P) => {
      const S = 24, pitch = 66, h = S / 2, ra = pitch / 2, T = h, B = 100 - h;
      const d = `M${h} ${B + h} V${T + ra} A${ra} ${ra} 0 0 1 ${h + pitch} ${T + ra} V${B + h} M${h + pitch} ${T + ra} A${ra} ${ra} 0 0 1 ${h + 2 * pitch} ${T + ra} V${B + h}`;
      return wrap(`-6 -6 ${2 * pitch + S + 12} 112`, `<path d="${d}" fill="none" stroke="${P}" stroke-width="${S}"/><circle cx="${h + pitch * 0.5}" cy="64" r="12" fill="${A}"/><circle cx="${h + pitch * 1.5}" cy="68" r="8" fill="${A}"/>`);
    },
  },
  {
    name: "Split disc",
    verdict: "cut",
    note: "A disc sliced and offset — “reveal”. Reads as a planet or a toggle, not yes.",
    svg: (P) => {
      const off = 9, gap = 9, r = 50, cy = 50, cx = 50;
      const hw = (y) => Math.sqrt(r * r - (y - cy) ** 2);
      const yt = cy - gap / 2, yb = cy + gap / 2;
      return wrap("-20 -6 140 112", `<path d="M${cx - hw(yt) + off} ${yt} A${r} ${r} 0 0 1 ${cx + hw(yt) + off} ${yt}Z" fill="${P}"/><path d="M${cx - hw(yb) - off} ${yb} A${r} ${r} 0 0 0 ${cx + hw(yb) - off} ${yb}Z" fill="${P}"/>`);
    },
  },
];

/* --------------------------------------------------------------- critique */
export const critique = `
<div class="box"><h5>Visual execution, strongest first</h5>
<ul>
<li><b>04A Hybrid (round ring + Signage lettering)</b> — the best result in the set. The ring’s weight matches the letters’ stems, and it holds at app-icon and lockup sizes (the ring’s gap is marginal at 16 px — see risks). It is the only version that feels like <i>one</i> brand rather than a symbol next to a font.</li>
<li><b>02 Signage wordmark</b> — the most convincing lettering. Even colour, flat baselines, a lifted <b>e</b> bar that keeps its aperture open at 12 px.</li>
<li><b>01 Socket symbol</b> — one idea, no ornament, readable without the story. It does not need to be explained to be recognised.</li>
<li><b>03 Soft Serif wordmark</b> — the most <i>personality</i> per pixel, but borrowed from an existing typeface rather than drawn for Meron.</li>
</ul></div>

<div class="box"><h5>Where each one is weak</h5>
<ul>
<li><b>01</b> — its own wordmark. Friendly and correct, but close to many rounded sans logos. The ring carries the brand; the letters do not yet pull their weight.</li>
<li><b>02</b> — the <b>m</b>+dot short form is a placeholder (“m.”), and the lettering is still schematic: no overshoots, no optical joins.</li>
<li><b>03</b> — reads boutique/editorial beside a practical parts-finder; the monogram is just a letter; the “answer in the o” variant looks like a fried egg.</li>
<li><b>04B</b> — squaring the ring to match the lettering destroys the “O”. A useful negative result: the ring has to stay round.</li>
</ul></div>

<div class="box"><h5>Recommendation <span class="score top">carry forward</span></h5>
<p><b>04A — the round Socket ring with Signage lettering.</b> Socket gives Meron a mark that owns “Oo” without explaining it; Signage gives it a wordmark with real character that is not another rounded sans. The tension between a round ring and squircle letters turned out to be a strength once the weights matched.</p>
<p><b>Keep 03 Soft Serif alive as a secondary voice</b> (onboarding, shop-owner material, print) — not as the product mark. It is the one direction that feels like a person rather than a platform.</p></div>

<div class="box"><h5>What I would test next</h5>
<ul>
<li>Redraw the Signage letters as filled outlines with overshoots, and tune the <b>m</b>/<b>n</b> shoulders so they relate to the ring’s curvature.</li>
<li>Whether the marigold plug earns its place, or petrol-only is the primary and marigold becomes an occasional highlight (shop-open states, found-it moments).</li>
<li>Ring gap and plug size at 16 px and on a notification badge; there may need to be a simplified small-size cut.</li>
<li>A custom serif <b>e</b>/<b>r</b> for 03 so it is no longer an off-the-shelf face.</li>
</ul></div>

<div class="box"><h5>What I deliberately did not decide</h5>
<p>The final wordmark, the accent colour, and whether the symbol should be called “Oo”, “socket”, or nothing at all. A strong wordmark alone is a legitimate answer — Signage and Soft Serif both work with no symbol.</p></div>
`;

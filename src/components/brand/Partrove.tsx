import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * The Partrove identity, drawn from the approved package (`partrove-final-brand`, brand guide v1.0).
 *
 * - Symbol: the Round 3 Bolt Pin (hex head with a round bore, two thread cuts, tapered point) on a
 *   100-unit square. The geometry is locked: never redraw, re-proportion or rotate it.
 *   At 24px and below the approved small drawing is used (no thread cuts, slightly larger bore).
 * - Wordmark: the Round 8 Candidate B mixed-case machined lettering with the final spacing, as
 *   stroked artwork (x-height 100, cap height 136). Never retype the name in a font.
 * - Lockups: horizontal (the default on light pages), compact (yellow tile, for headers and the
 *   Owner sidebar) and stacked (square formats, splash).
 *
 * Colours come from the `--brand-*` tokens in `src/styles.css`, so they never shift with
 * `--primary`. Signal Yellow is a fill only (logo tile, app icon, active map marker); on light
 * grounds the symbol is Primary Black because yellow measures 1.8:1 on white.
 */

const BLACK = "var(--brand-black)";
const YELLOW = "var(--brand-yellow)";
const WHITE = "#FFFFFF";

/* Round 3 Bolt Pin, full drawing (above 24px). */
const HEAD_PATH =
  "M78 33.46L67 52.52C65.8 54.6 63.4 55.98 61 55.98L39 55.98C36.6 55.98 34.2 54.6 33 52.52L22 33.46C20.8 31.39 20.8 28.61 22 26.54L33 7.48C34.2 5.4 36.6 4.02 39 4.02L61 4.02C63.4 4.02 65.8 5.4 67 7.48L78 26.54C79.2 28.61 79.2 31.39 78 33.46ZM40.5 30a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0 -19 0Z";
const SHANK_PATH = "M37 60H63V71L50 98L37 71Z";
const THREAD_CUTS = "M34 70L66 64.5M37 80.5L63 76";

/* Round 3 Bolt Pin, small drawing (24px and below): no thread cuts, slightly larger bore. */
const SMALL_HEAD_PATH =
  "M79.75 34.9L68.25 54.82C66.9 57.15 64.2 58.71 61.5 58.71L38.5 58.71C35.8 58.71 33.1 57.15 31.75 54.82L20.25 34.9C18.9 32.56 18.9 29.44 20.25 27.1L31.75 7.18C33.1 4.85 35.8 3.29 38.5 3.29L61.5 3.29C64.2 3.29 66.9 4.85 68.25 7.18L79.75 27.1C81.1 29.44 81.1 32.56 79.75 34.9ZM39.5 31a10.5 10.5 0 1 0 21 0a10.5 10.5 0 1 0 -21 0Z";
const SMALL_SHANK_PATH = "M35 59H65V72L50 98L35 72Z";

/* Wordmark letters with the finalized spacing: [x offset, stroked paths, filled paths]. */
const WORDMARK: ReadonlyArray<readonly [number, readonly string[], readonly string[]]> = [
  [
    0,
    [
      "M11 -36V100",
      "M11 -25L49.2 -25C74.83 -25 79 -20.83 79 4.8L79 4.8C79 30.43 74.83 34.6 49.2 34.6L11 34.6",
    ],
    [],
  ],
  [
    96,
    [
      "M16.92 11L57.8 11C81.19 11 85 14.81 85 38.2L85 100",
      "M85 47L29.7 47C13.62 47 11 49.62 11 65.7L11 70.3C11 86.38 13.62 89 29.7 89L85 89",
    ],
    [],
  ],
  [205, ["M11 0V100", "M11 66L11 28.1C11 13.39 13.39 11 28.1 11L58 11"], []],
  [277, ["M21.6 -34V100", "M0 11H54"], []],
  [344, ["M11 0V100", "M11 66L11 28.1C11 13.39 13.39 11 28.1 11L58 11"], []],
  [
    409,
    [
      "M45 11L55 11C84.24 11 89 15.76 89 45L89 55C89 84.24 84.24 89 55 89L45 89C15.76 89 11 84.24 11 55L11 45C11 15.76 15.76 11 45 11Z",
    ],
    [],
  ],
  [518, [], ["M0 0H25.08L48 61.04L70.92 0H96L58.45 100H37.55Z"]],
  [
    623,
    [
      "M11 50L83 50L83 45C83 15.76 78.24 11 49 11L45 11C15.76 11 11 15.76 11 45L11 55C11 84.24 15.76 89 45 89L72.92 89",
    ],
    [],
  ],
];

type SvgProps = {
  className?: string;
  /** Accessible name. Defaults to "Partrove". Ignored when `decorative`. */
  title?: string;
  /** Hide from assistive tech, for when the brand name is already in the text beside it. */
  decorative?: boolean;
};

function a11y({ title = "Partrove", decorative }: Pick<SvgProps, "title" | "decorative">) {
  return decorative
    ? ({ "aria-hidden": true } as const)
    : ({ role: "img", "aria-label": title } as const);
}

/** The full Bolt Pin in the 100-unit box, with true transparent thread cuts. */
function BoltPin({ fill }: { fill: string }) {
  const maskId = useId();
  return (
    <>
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <rect width="100" height="100" fill="#fff" />
          <path d={THREAD_CUTS} stroke="#000" strokeWidth="3.4" />
        </mask>
      </defs>
      <path d={HEAD_PATH} fill={fill} fillRule="evenodd" />
      <g mask={`url(#${maskId})`}>
        <path d={SHANK_PATH} fill={fill} stroke={fill} strokeWidth="2" strokeLinejoin="round" />
      </g>
    </>
  );
}

/** The small-size Bolt Pin in the 100-unit box. */
function SmallBoltPin({ fill }: { fill: string }) {
  return (
    <>
      <path d={SMALL_HEAD_PATH} fill={fill} fillRule="evenodd" />
      <path d={SMALL_SHANK_PATH} fill={fill} stroke={fill} strokeWidth="2" strokeLinejoin="round" />
    </>
  );
}

function WordmarkPaths({ ink }: { ink: string }) {
  return (
    <>
      {WORDMARK.map(([x, strokes, fills]) => (
        <g key={x} transform={`translate(${x} 0)`}>
          {strokes.map((d) => (
            <path
              key={d}
              d={d}
              fill="none"
              stroke={ink}
              strokeWidth="22"
              strokeLinecap="butt"
              strokeLinejoin="miter"
              strokeMiterlimit="8"
            />
          ))}
          {fills.map((d) => (
            <path key={d} d={d} fill={ink} />
          ))}
        </g>
      ))}
    </>
  );
}

export type BoltPinTone = "black" | "yellow" | "white" | "current";

function symbolFill(tone: BoltPinTone) {
  return tone === "black"
    ? BLACK
    : tone === "yellow"
      ? YELLOW
      : tone === "white"
        ? WHITE
        : "currentColor";
}

/**
 * The Bolt Pin alone. `black` on light grounds, `yellow` or `white` on dark grounds. Pass `small`
 * when it renders at 24px or below. Minimum 16px.
 */
export function PartroveMark({
  tone = "black",
  small = false,
  className,
  title,
  decorative,
}: SvgProps & { tone?: BoltPinTone; small?: boolean }) {
  const fill = symbolFill(tone);
  return (
    <svg
      viewBox="0 0 100 100"
      focusable="false"
      className={cn("shrink-0", className)}
      {...a11y({ title, decorative })}
    >
      {small ? (
        <SmallBoltPin fill={fill} />
      ) : (
        <g transform="translate(3.68 2.29) scale(0.93)">
          <BoltPin fill={fill} />
        </g>
      )}
    </svg>
  );
}

/** The Signal Yellow tile with a Primary Black Bolt Pin: app icon artwork, compact uses. */
export function PartroveTile({
  small = false,
  className,
  title,
  decorative,
}: SvgProps & { small?: boolean }) {
  return (
    <svg
      viewBox="0 0 100 100"
      focusable="false"
      className={cn("shrink-0", className)}
      {...a11y({ title, decorative })}
    >
      <rect width="100" height="100" rx="22.5" fill={YELLOW} />
      {small ? (
        <g transform="translate(8.94 7.72) scale(0.8125)">
          <SmallBoltPin fill={BLACK} />
        </g>
      ) : (
        <g transform="translate(15.26 14.22) scale(0.69)">
          <BoltPin fill={BLACK} />
        </g>
      )}
    </svg>
  );
}

/** The wordmark alone. `light` is Primary Black for light grounds, `dark` is white. */
export function PartroveWordmark({
  tone = "light",
  className,
  title,
  decorative,
}: SvgProps & { tone?: "light" | "dark" }) {
  return (
    <svg
      viewBox="-5.44 -41.44 727.88 146.88"
      focusable="false"
      className={cn("shrink-0", className)}
      {...a11y({ title, decorative })}
    >
      <WordmarkPaths ink={tone === "dark" ? WHITE : BLACK} />
    </svg>
  );
}

export type PartroveLogoTone = "light" | "dark" | "mono-black" | "mono-white";

/** Wordmark units (cap height 136) the horizontal lockup's symbol sits above the package position. */
const HORIZONTAL_SYMBOL_RAISE = 21;

/**
 * Symbol and wordmark together. Size it by height (`h-8 w-auto`).
 *
 * - `horizontal` (default): light pages and documents. Minimum 20px tall.
 * - `compact`: yellow tile plus wordmark, for app headers and the Owner sidebar. Minimum 22px.
 * - `stacked`: square formats and splash. Minimum 64px.
 *
 * Tones: `light` (black on light grounds), `dark` (yellow symbol, white name, on dark grounds),
 * and the one-colour `mono-black` / `mono-white`. A compact logo's tile is always yellow with a
 * black symbol; only its name follows the tone.
 */
export function PartroveLogo({
  layout = "horizontal",
  tone = "light",
  className,
  title,
  decorative,
}: SvgProps & { layout?: "horizontal" | "compact" | "stacked"; tone?: PartroveLogoTone }) {
  const ink = tone === "dark" || tone === "mono-white" ? WHITE : BLACK;
  const symbol = tone === "dark" ? YELLOW : ink;

  if (layout === "compact") {
    return (
      <svg
        viewBox="-5.44 -95.84 1040.68 255.68"
        focusable="false"
        className={cn("shrink-0", className)}
        {...a11y({ title, decorative })}
      >
        <rect x="0" y="-90.4" width="244.8" height="244.8" rx="55.08" fill={YELLOW} />
        <g transform="translate(37.36 -55.59) scale(1.7)">
          <BoltPin fill={BLACK} />
        </g>
        <g transform="translate(312.8 0)">
          <WordmarkPaths ink={ink} />
        </g>
      </svg>
    );
  }

  if (layout === "stacked") {
    return (
      <svg
        viewBox="-5.44 -5.44 727.88 557.6"
        focusable="false"
        className={cn("shrink-0", className)}
        {...a11y({ title, decorative })}
      >
        <g transform="translate(172.39 -14.89) scale(3.72)">
          <BoltPin fill={symbol} />
        </g>
        <g transform="translate(0 446.72)">
          <WordmarkPaths ink={ink} />
        </g>
      </svg>
    );
  }

  // Horizontal lockup, optically corrected (2026-11-01). The package file places the symbol's top
  // on the cap line, so the pin hangs 0.45 cap-heights below the baseline and the name reads as
  // sitting high. Here the symbol is raised by HORIZONTAL_SYMBOL_RAISE units (0.15 cap-heights),
  // centring it between the name's cap-height and x-height centres; its size, the gap and both
  // drawings are unchanged. The viewBox is tightened to the artwork plus the package's 5.44 margin,
  // so the lockup also centres correctly against text when a parent uses `items-center`.
  return (
    <svg
      viewBox="-5.44 -62.38 904.11 208.44"
      focusable="false"
      className={cn("shrink-0", className)}
      {...a11y({ title, decorative })}
    >
      <g transform={`translate(-41.52 ${-44.3 - HORIZONTAL_SYMBOL_RAISE}) scale(2.08)`}>
        <BoltPin fill={symbol} />
      </g>
      <g transform="translate(176.23 0)">
        <WordmarkPaths ink={ink} />
      </g>
    </svg>
  );
}

/**
 * A large, quiet crop of the Bolt Pin for brand surfaces (the Primary Black auth and landing
 * panels, the Customer and Owner bands). Tone on tone, using the approved watermark tints:
 * `#2A2C30` on dark grounds, `#ECEAE4` on light grounds. Always decorative and always behind
 * content: the parent needs `relative isolate` (and usually `overflow-hidden`).
 */
export function BoltPinWatermark({
  onLight = false,
  className,
}: {
  /** For white or ground-coloured surfaces. */
  onLight?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden
      focusable="false"
      className={cn("pointer-events-none absolute -z-10", className)}
    >
      <BoltPin fill={onLight ? "var(--brand-watermark-light)" : "var(--brand-watermark-dark)"} />
    </svg>
  );
}

/**
 * The Bolt Pin as a calm illustration for friendly empty and first-use states: a black pin on
 * the neutral soft disc. No yellow (it is reserved for the tile, icon and active marker) and
 * never a status colour.
 */
export function BoltPinIllustration({
  className,
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden
      focusable="false"
      className={cn(
        "shrink-0",
        size === "sm" ? "h-10 w-10" : size === "lg" ? "h-20 w-20" : "h-14 w-14",
        className,
      )}
    >
      <circle cx="50" cy="50" r="50" fill="var(--brand-soft)" />
      <g transform="translate(22 20) scale(0.56)">
        <BoltPin fill={BLACK} />
      </g>
    </svg>
  );
}

/**
 * Indeterminate loader: the Bolt Pin drops into place and settles while its ground spot
 * tightens (the approved `loader-bolt-pin` motion). Motion is opt-in (`motion-safe`), so under
 * reduced motion the pin simply rests. Used for the full-screen "Signing you in" moment.
 */
export function PartroveLoader({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden focusable="false" className={cn("shrink-0", className)}>
      <ellipse
        cx="50"
        cy="98"
        rx="14"
        ry="2.6"
        fill={BLACK}
        opacity="0.18"
        className="origin-[50px_98px] motion-safe:animate-[partrove-spot_1.4s_cubic-bezier(.3,.7,.2,1)_infinite]"
      />
      <g className="origin-[50px_98px] motion-safe:animate-[partrove-drop_1.4s_cubic-bezier(.3,.7,.2,1)_infinite]">
        <BoltPin fill={BLACK} />
      </g>
    </svg>
  );
}

import { cn } from "@/lib/utils";

/**
 * The Meron identity, drawn from the approved assets in `brand-exploration/final/`.
 *
 * - Symbol: three modules (quarter disc, rounded square, half-pill) on a 104-unit square.
 * - Wordmark: the "Cut" lettering as outlined paths, x-height 100.
 * - Lockups: horizontal (mark 1.2 x-heights tall, standing on the baseline) and stacked.
 *
 * Colours come from the `--brand-*` tokens in `src/styles.css`, so they stay fixed even when
 * `--primary` is re-valued. Tones:
 *   color   petrol quarter, aqua square, coral pill (on white or light neutral grounds)
 *   onDark  white quarter, aqua square, coral pill (on petrol or ink)
 *   petrol  one colour, for places where accents would compete
 *   white   one colour, for photos and dark grounds
 *   current inherits `color`, for icon-like use
 */
export type MeronTone = "color" | "onDark" | "petrol" | "white" | "current";

const PETROL = "var(--brand-petrol)";
const AQUA = "var(--brand-aqua)";
const CORAL = "var(--brand-coral)";

const MODULE_PATHS = {
  quarter: "M0 48H48V0A48 48 0 0 0 0 48Z",
  square:
    "M67 0H93A11 11 0 0 1 104 11V37A11 11 0 0 1 93 48H67A11 11 0 0 1 56 37V11A11 11 0 0 1 67 0Z",
  pill: "M0 56H80A24 24 0 0 1 104 80V80A24 24 0 0 1 80 104H0V56Z",
} as const;

const WORDMARK_PATH =
  "M0 100V37A38.5 38.5 0 0 1 66.5 10.58A38.5 38.5 0 0 1 133 37V100H112V37A17.5 17.5 0 0 0 77 37V100H56V37A17.5 17.5 0 0 0 21 37V100ZM241 50A50 51.5 0 1 0 228.16 84.46L212.55 70.41A29 30.5 0 0 1 163.77 60.5H241V50ZM163.77 39.5A29 30.5 0 0 1 218.23 39.5ZM247 100V39A40.5 40.5 0 0 1 287.5 -1.5H307V19.5H287.5A19.5 19.5 0 0 0 268 39V100ZM311 50A50 51.5 0 1 1 411 50A50 51.5 0 1 1 311 50ZM332 50A29 30.5 0 1 0 390 50A29 30.5 0 1 0 332 50ZM419 100V43.5A45 45 0 0 1 509 43.5V100H488V43.5A24 24 0 0 0 440 43.5V100Z";

const WORDMARK_WIDTH = 509;

function moduleFills(tone: MeronTone): [string, string, string] {
  switch (tone) {
    case "color":
      return [PETROL, AQUA, CORAL];
    case "onDark":
      return ["#FFFFFF", AQUA, CORAL];
    case "petrol":
      return [PETROL, PETROL, PETROL];
    case "white":
      return ["#FFFFFF", "#FFFFFF", "#FFFFFF"];
    case "current":
      return ["currentColor", "currentColor", "currentColor"];
  }
}

function inkFor(tone: MeronTone): string {
  switch (tone) {
    case "onDark":
    case "white":
      return "#FFFFFF";
    case "current":
      return "currentColor";
    default:
      return PETROL;
  }
}

type SvgProps = {
  tone?: MeronTone;
  className?: string;
  /** Accessible name. Defaults to "Meron". Ignored when `decorative`. */
  title?: string;
  /** Hide from assistive tech, for when the brand name is already in the text beside it. */
  decorative?: boolean;
};

function a11y({ title = "Meron", decorative }: Pick<SvgProps, "title" | "decorative">) {
  return decorative
    ? ({ "aria-hidden": true } as const)
    : ({ role: "img", "aria-label": title } as const);
}

function Modules({ tone }: { tone: MeronTone }) {
  const [q, s, p] = moduleFills(tone);
  return (
    <>
      <path d={MODULE_PATHS.quarter} fill={q} />
      <path d={MODULE_PATHS.square} fill={s} />
      <path d={MODULE_PATHS.pill} fill={p} />
    </>
  );
}

/** The symbol alone: app icon, favicon-sized uses, compact headers. Minimum 16px. */
export function MeronMark({ tone = "color", className, title, decorative }: SvgProps) {
  return (
    <svg
      viewBox="0 0 104 104"
      focusable="false"
      className={cn("shrink-0", className)}
      {...a11y({ title, decorative })}
    >
      <Modules tone={tone} />
    </svg>
  );
}

/** The wordmark alone. */
export function MeronWordmark({ tone = "color", className, title, decorative }: SvgProps) {
  return (
    <svg
      viewBox={`0 -1.5 ${WORDMARK_WIDTH} 103`}
      focusable="false"
      className={cn("shrink-0", className)}
      {...a11y({ title, decorative })}
    >
      <path fill={inkFor(tone)} fillRule="evenodd" d={WORDMARK_PATH} />
    </svg>
  );
}

const HORIZONTAL_SCALE = 120 / 104;

/**
 * Symbol and wordmark together. Size it with height (`h-7 w-auto`): the horizontal lockup is
 * 665 × 121.5 units, the stacked lockup 509 × 353. Minimum height: 16px horizontal, 48px stacked.
 */
export function MeronLogo({
  layout = "horizontal",
  tone = "color",
  className,
  title,
  decorative,
}: SvgProps & { layout?: "horizontal" | "stacked" }) {
  const ink = inkFor(tone);
  if (layout === "stacked") {
    return (
      <svg
        viewBox="0 0 509 353"
        focusable="false"
        className={cn("shrink-0", className)}
        {...a11y({ title, decorative })}
      >
        <g transform={`translate(154.5 0) scale(${200 / 104})`}>
          <Modules tone={tone} />
        </g>
        <g transform="translate(0 201.5)">
          <path fill={ink} fillRule="evenodd" d={WORDMARK_PATH} />
        </g>
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 -20 665 121.5"
      focusable="false"
      className={cn("shrink-0", className)}
      {...a11y({ title, decorative })}
    >
      <g transform={`translate(0 -20) scale(${HORIZONTAL_SCALE})`}>
        <Modules tone={tone} />
      </g>
      <g transform="translate(156 0)">
        <path fill={ink} fillRule="evenodd" d={WORDMARK_PATH} />
      </g>
    </svg>
  );
}

/**
 * A large, quiet crop of the three modules for petrol surfaces (auth, landing, the Rider and
 * Owner bands). Tone on tone by default, so it adds texture without adding colour; `accent`
 * lets the square carry a trace of aqua for the most brand-forward surfaces. Always decorative and always behind content: the parent needs `relative isolate`
 * (and usually `overflow-hidden`) so the negative z-index stays inside it.
 */
export function ModulesWatermark({
  accent = false,
  onLight = false,
  className,
}: {
  accent?: boolean;
  /** For white or neutral grounds: petrol, aqua and coral at low strength. */
  onLight?: boolean;
  className?: string;
}) {
  // On petrol, only the square takes a trace of aqua: coral over petrol at low strength turns a
  // muddy brown, so the pill stays tone on tone.
  const fills = onLight
    ? ([PETROL, AQUA, CORAL] as const)
    : (["#FFFFFF", accent ? AQUA : "#FFFFFF", "#FFFFFF"] as const);
  const opacity = onLight
    ? ([0.05, 0.22, 0.14] as const)
    : ([0.07, accent ? 0.18 : 0.07, 0.07] as const);
  return (
    <svg
      viewBox="0 0 104 104"
      aria-hidden
      focusable="false"
      className={cn("pointer-events-none absolute -z-10", className)}
    >
      <path d={MODULE_PATHS.quarter} fill={fills[0]} fillOpacity={opacity[0]} />
      <path d={MODULE_PATHS.square} fill={fills[1]} fillOpacity={opacity[1]} />
      <path d={MODULE_PATHS.pill} fill={fills[2]} fillOpacity={opacity[2]} />
    </svg>
  );
}

/**
 * The symbol as a calm illustration for empty and first-use states. Aqua-soft and
 * coral-soft with a petrol quarter: lively without competing with the message. The tones are
 * brand tones, never status colours.
 */
export function ModulesIllustration({
  className,
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <svg
      viewBox="0 0 104 104"
      aria-hidden
      focusable="false"
      className={cn(
        "shrink-0",
        size === "sm" ? "h-10 w-10" : size === "lg" ? "h-20 w-20" : "h-14 w-14",
        className,
      )}
    >
      <path d={MODULE_PATHS.quarter} fill={PETROL} />
      <path d={MODULE_PATHS.square} fill={AQUA} />
      <path d={MODULE_PATHS.pill} fill={CORAL} />
    </svg>
  );
}

/**
 * Indeterminate loader: the modules light in turn. Motion is opt-in (`motion-safe`), so under
 * reduced motion all three simply show. Used for the full-screen "Signing you in" moment.
 */
export function MeronLoader({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 104 104" aria-hidden focusable="false" className={cn("shrink-0", className)}>
      <path
        d={MODULE_PATHS.quarter}
        fill={PETROL}
        className="motion-safe:animate-[meron-module_1.2s_var(--ease-standard)_infinite]"
      />
      <path
        d={MODULE_PATHS.square}
        fill={AQUA}
        className="motion-safe:animate-[meron-module_1.2s_var(--ease-standard)_0.2s_infinite]"
      />
      <path
        d={MODULE_PATHS.pill}
        fill={CORAL}
        className="motion-safe:animate-[meron-module_1.2s_var(--ease-standard)_0.4s_infinite]"
      />
    </svg>
  );
}

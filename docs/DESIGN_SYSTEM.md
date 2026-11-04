# Partrove Design System

> **Status:** Partrove rebrand applied 2026-10-29 ("Zinc Signal"). It replaces the Meron identity and its "Petrol, refined" palette (approved 2026-10-06), which is preserved at the Git tag `checkpoint/pre-partrove-rebrand`.
> **2026-11-04 contrast pass:** D1–D3 are owner-approved (§16h): Workshop canvas, black phone/tablet Discover band and yellow Customer active-tab pill. This supersedes the earlier white-ground/header and three-yellow-role rules.
>
> **2026-11-05 publication:** the accepted pass is checkpointed in `d60cf79` and published at `https://partrove.vercel.app`. Warm Owner surfaces were observed on desktop and at 390px; authenticated Customer Discover/tab states were not rerun on this release because the approved account is a Shop Owner. Earlier local browser evidence remains scoped to that earlier test. Source sync was verified at `6dfdcee`; the owner chose to retain Lovable's project GitHub connection.
> **Implemented:** Phase 1 foundations (tokens, fonts, primitives and shared pieces), Phase 2 (Customer on phones and tablets), Phase 3 (Customer desktop), Phase 4 (Shop Owner on phones and tablets), Phase 5 (Shop Owner desktop), the Phase 6 hardening pass (§7, §16c, §16f), and the Partrove brand pass (§2, §2a).
> **Brand source:** the approved Partrove package (`E:\Projects\partrove-brand-mockups\partrove-final-brand`, brand guide v1.0). Where this document and the brand guide disagree on the brand, the brand guide wins; on everything else, this document wins.
> **Code:** `src/styles.css` (tokens), `src/components/brand/Partrove.tsx` (logo, symbol, watermark, illustration, loader), `src/components/ui/` (primitives), `src/components/system/` (shared presentational pieces), `src/lib/utils.ts` (`cn()` token awareness).
> **Older sections:** §3–§21 were written during the Meron phases. They have been updated for Partrove terminology; "Primary Black" there is what was "petrol", and the Customer is who was the "Rider". The layouts, density, motion and component rules are unchanged. `docs/design/final-direction.html` and `docs/design/IMPLEMENTATION_PLAN.md` are historical Meron-era references and are not updated.

## 1. Principles

1. **Answer the Customer's question first.** "Who near me has this part?" After name and price, stock and distance are the most prominent facts (§13).
2. **Tone, not lines.** Surfaces separate by background tone and elevation. Lines exist only where they carry structure (§9).
3. **Black does the work, yellow signals the brand.** Primary Black marks primary actions, focus, selection and the current location. Signal Yellow is a brand fill in four approved roles (§2a). Featured and Premium are deliberately neutral.
4. **State is never colour alone.** Every status has a word, and an icon where space allows.
5. **Touch first.** Every surface uses touch density. Only the Owner desktop (1024px and up) opts into compact density.
6. **Promise only what the backend can back.** Freshness, stock confirmation, Verified, "Nearest in stock", currencies other than PHP and guaranteed fitment stay hidden until the data supports them (§17, `docs/PRODUCT.md` §5).

## 2. Colour

Tailwind classes follow the token name: `--primary` gives `bg-primary`, `text-primary`, `border-primary` and so on. Values follow the brand guide's Zinc Signal palette; tokens the guide does not name (tertiary text, input boundary, hover) were chosen to meet the contrast rules below.

### Surfaces and text

| Token                                       | Value     | Use                                                                                                                                       |
| ------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `--background`                              | `#F7F6F2` | Ground: the shared default, kept by the auth screens. The Customer and Owner apps re-value it to the Workshop canvas `#EDEBE4` at every width (§16h, approved; previously white) |
| `--card`, `--popover`                       | `#FFFFFF` | Surface: headers, cards, sheets, dialogs, menus, inputs, the Owner sidebar                                                                |
| `--surface-muted`, `--muted`, `--secondary` | `#F0EFEA` | Soft: photo tiles, tags, steppers, segmented tracks, secondary buttons                                                                    |
| `--secondary-hover`                         | `#E7E5DF` | Hover on Soft                                                                                                                             |
| `--hover`                                   | `#F7F6F2` | Row and card hover                                                                                                                        |
| `--selected`                                | `#F0EFEA` | Selected table row (with a black leading edge where space allows; never a status colour)                                                  |
| `--foreground`                              | `#18191C` | Ink: primary text                                                                                                                         |
| `--muted-foreground`                        | `#5B5F66` | Muted: secondary text and meta                                                                                                            |
| `--foreground-tertiary`                     | `#666A71` | Tertiary text and placeholders                                                                                                            |

### Lines

| Token                       | Value     | Use                                                             |
| --------------------------- | --------- | --------------------------------------------------------------- |
| `--border`                  | `#E5E3DD` | Hairline: row separators only. Also the default `border` colour |
| `--rule`                    | `#D6D4CD` | Pinned table-header rule                                        |
| `--input`, `--input-border` | `#808287` | Input boundary, the one control that keeps a visible edge       |

### Primary

| Token                              | Value                 | Use                                                                                  |
| ---------------------------------- | --------------------- | ------------------------------------------------------------------------------------ |
| `--primary`                        | `#1E1F22`             | Primary Black: primary action, links, focus, selected chips, active navigation       |
| `--primary-hover`                  | `#34363B`             | Hover and pressed (lighter, since black cannot get darker)                           |
| `--primary-soft`                   | `#F0EFEA`             | Soft neutral: secondary buttons, info notices, soft selected states                  |
| `--primary-soft-hover`             | `#E7E5DF`             | Hover on soft                                                                        |
| `--primary-foreground`             | `#FFFFFF`             | Text on Primary Black                                                                |
| `--ring`                           | `#1E1F22`             | Focus rings and outlines                                                             |
| `--accent` / `--accent-foreground` | `#F0EFEA` / `#18191C` | **Neutral** keyboard/hover highlight in menus and selects (the shadcn convention)    |

### Status

Stock statuses belong to the app and never change with the brand.

| Token           | Value     | Soft fill                      | Use                          |
| --------------- | --------- | ------------------------------ | ---------------------------- |
| `--success`     | `#17774B` | `--success-soft` `#E5F3EA`     | In stock, saved, done        |
| `--warning`     | `#9C5400` | `--warning-soft` `#FDF0D8`     | Low stock, needs attention   |
| `--destructive` | `#B3261E` | `--destructive-soft` `#FBE9E9` | Out of stock, errors, delete |

The `*-foreground` partner of each is white, for solid fills.

### 2a. Brand colours and the Partrove identity

| Token                    | Value     | Use                                                                                                    |
| ------------------------ | --------- | ------------------------------------------------------------------------------------------------------ |
| `--brand-black`          | `#1E1F22` | Fixed Primary Black for the logo and map markers, so it never shifts with `--primary`                  |
| `--brand-yellow`         | `#F4B400` | Signal Yellow. **A fill only**, in four approved roles (below). 1.85:1 on white, so never text or a symbol on light |
| `--brand-soft`           | `#F0EFEA` | The disc behind the empty-state illustration                                                           |
| `--brand-dark-ground`    | `#131416` | Dark ground from the brand guide (reserved; the brand panels use Primary Black)                        |
| `--brand-watermark-dark` | `#2A2C30` | Bolt Pin watermark on Primary Black panels (tone on tone)                                              |
| `--brand-watermark-light`| `#ECEAE4` | Bolt Pin watermark on white or Ground (tone on tone)                                                   |

**Components** (`src/components/brand/Partrove.tsx`), all drawn from the approved SVGs with their geometry unchanged:

- `PartroveMark`: the Round 3 Bolt Pin. `black` on light, `yellow` or `white` on dark. `small` switches to the approved small drawing (no thread cuts, larger bore) at 24px and below.
- `PartroveTile`: the yellow tile with a black Bolt Pin (app icon artwork; the collapsed Owner sidebar).
- `PartroveWordmark`: the Round 8 Candidate B machined wordmark with the finalized spacing. Artwork, never a font.
- `PartroveLogo`: `horizontal` (light pages: landing header, onboarding, public shop, error pages, offline page), `compact` (yellow tile + name: the Customer headers and the Owner sidebar), `stacked` (the phone landing panel). Tones `light`, `dark` (yellow symbol, white name on Primary Black), `mono-black`, `mono-white`.
- `BoltPinWatermark`: a large, quiet crop for the Primary Black brand panels (auth, landing, the Owner "Today" band) and, with `onLight`, white surfaces (the landing hero, the Customer Discover band).
- `BoltPinIllustration`: a black Bolt Pin on a Soft disc for friendly empty states only ("nothing here yet"). Errors, not-found and filtered "no match" states keep a plain glyph.
- `PartroveLoader`: the approved drop-and-settle motion for "Signing you in", `motion-safe` only.

**Where Signal Yellow appears (and nowhere else without a decision):**

1. **The logo tile**: compact logos in the Customer headers and Owner sidebar, the collapsed sidebar tile, and the symbol of `dark`-tone logos on Primary Black (approved "On dark" usage, 10:1).
2. **The app icon**: favicons, PWA and Apple touch icons.
3. **The active map marker**: 36px yellow disc with a 2.5px Primary Black outline and a black Bolt Pin (the outline lifts it from 1.5:1 to 13.7:1 against the map). The normal marker is a 32px Primary Black disc with a 2px white border and a white Bolt Pin. Cluster markers are Primary Black.

4. **The Customer phone/tablet active tab:** a 56×32 yellow pill behind a Primary Black icon. The ink label and `aria-current="page"` remain. Owner navigation keeps its neutral active pill beside the black Add action (D3, approved 2026-11-04).

(The brand guide also allows yellow for dark-mode primary buttons; dark mode is not designed, §19.)

**Rules:**

1. **Yellow is never a status** and never sits beside a stock label: "Low stock" is dark amber on cream, and yellow next to it would blur the warning.
2. **Never yellow as text, or as a symbol on a light ground.**
3. **Primary Black does the functional work:** primary buttons, focus, selected chips, the active item in the Customer desktop header (a black pill with white text), unread counts (black with white text; white with ink on the Primary Black band), the saved bookmark, and the step indicator's current step. Completed onboarding steps use the success token with a check.
4. **State is still not colour alone** (§10, §16).
5. **Charts are unchanged.** The categorical slots below are colour-vision-validated. A single-series chart is Primary Black.
6. **Headers follow the surface.** Customer desktop and phone Search headers stay white. Phone/tablet Discover uses Primary Black with the existing dark compact logo and white bell/text (D2). Browser `theme-color` follows the mounted band and restores white on leaving or desktop resize. Auth, landing, Owner Today and mobile public-shop identity bands retain their existing dark surfaces.
7. **Clear space and minimum sizes** follow the brand guide: horizontal logo at least 20px tall, compact 22px, stacked 64px, symbol 16px.
8. **Horizontal lockup, optical correction (2026-11-01).** The package's horizontal files put the symbol's top on the cap line (brand guide p.7), so the pin hangs 0.45 cap-heights below the baseline and the name reads as sitting high, most visibly next to nav text and buttons. `PartroveLogo layout="horizontal"` (and the inline logo in `public/offline.html`) raises the symbol by 21 wordmark units (0.15 cap-heights), centring it between the name's cap-height and x-height centres, and tightens the viewBox to the artwork plus the package's 5.44 margin so `items-center` rows centre on the lockup's optical middle. The symbol size, the 0.38 X gap and both drawings are unchanged, and the package files are not modified. The compact and stacked lockups were reviewed and are already balanced; they are used as delivered. If the brand owner adopts this correction, the package's horizontal SVG/PNG exports and the "symbol top on the cap line" proportion note should be updated to match.

### Charts

| Token       | Value     | Use                                   |
| ----------- | --------- | ------------------------------------- |
| `--chart-1` | `#3096CB` | First series                          |
| `--chart-2` | `#5A43A4` | Second series                         |
| `--chart-3` | `#C04D6E` | Third series                          |
| `--chart-4` | `#6B6F76` | Neutral: "Other"                      |
| `--chart-5` | `#B4B2AB` | Neutral: comparison or baseline lines |

Assign 1–3 in this fixed order; never cycle them. A fourth or later series folds into "Other". Every chart with two or more series keeps a legend. Slots 1–3 are unchanged from the validated Meron set (worst pair under colour-blind simulation ΔE 14.0; each at least 3:1 on white); slots 4–5 were re-toned to the warm neutrals.

### Contrast

All values are WCAG 2.x ratios of the implemented tokens.

| Pair                                                   | Ratio              | Requirement    |
| ------------------------------------------------------ | ------------------ | -------------- |
| Ink on white / Ground / Soft                           | 17.58 / 16.26 / 15.27 | 4.5         |
| Muted text on white / Ground / Soft                    | 6.42 / 5.93 / 5.57 | 4.5            |
| Tertiary text on white / Ground / Soft                 | 5.43 / 5.02 / 4.72 | 4.5            |
| Primary Black on white / Ground / Soft                 | 16.48 / 15.24 / 14.31 | 4.5         |
| White on Primary Black / on its hover                  | 16.48 / 12.09      | 4.5            |
| Black Bolt Pin on Signal Yellow                        | 8.93               | 3.0 (non-text) |
| Signal Yellow on Primary Black                         | 8.93               | 3.0 (non-text) |
| Signal Yellow on white                                 | 1.85               | **fails**: never used |
| Success / warning / destructive on white               | 5.56 / 5.70 / 6.54 | 4.5            |
| Success / warning / destructive on Ground              | 5.14 / 5.27 / 6.04 | 4.5            |
| Success / warning / destructive on their soft fills    | 4.86 / 5.06 / 5.58 | 4.5            |
| Muted text on each soft fill (notice descriptions)     | 5.48–5.69          | 4.5            |
| Input boundary on white / Ground / Soft                | 3.85 / 3.56 / 3.34 | 3.0 (non-text) |
| Focus ring on white / Ground                           | 16.48 / 15.24      | 3.0 (non-text) |
| Chart 1 / 2 / 3 on white                               | 3.31 / 7.57 / 4.64 | 3.0 (non-text) |

**Surface separation is tonal by design.** White on Ground is 1.08:1 and the hairline on white is 1.28:1. Neither is meant to carry meaning. Cards rely on elevation (§4); interactive cards are identified by their content.

## 3. Radius

| Class             | Value                      | Use                                                         |
| ----------------- | -------------------------- | ----------------------------------------------------------- |
| `rounded-tag`     | 6px                        | Tags, flags, menu and select items                          |
| `rounded-control` | 10px                       | Thumbnails, photo tiles, compact controls, segmented tracks |
| `rounded-touch`   | 12px                       | Touch steppers, popovers, menus, toasts                     |
| `rounded-card`    | 16px                       | Cards, panels, notices, empty states                        |
| `rounded-sheet`   | 20px                       | Dialogs, sheets, drawers, the photo panel, the contact bar  |
| `rounded-field`   | 12px, or 10px when compact | Buttons, inputs, select triggers (density-aware)            |
| `rounded-full`    | —                          | Avatars, dots, pills where the reference uses them          |

The legacy scale, `rounded-sm` to `rounded-4xl`, is unchanged so unmigrated screens don't shift. It derives from `--radius: 16px`, giving 12/14/16/20/24/28/32. Don't use it in new code.

## 4. Elevation

Shadows are tinted with ink, `rgb(24 25 28)`.

| Class           | Use                                                                         |
| --------------- | --------------------------------------------------------------------------- |
| `shadow-rest`   | Resting cards (`Card`, `surface-card`, `EmptyState`, `GroupedList`)         |
| `shadow-raised` | Hover lift, floating search bar, switch thumb                               |
| `shadow-sheet`  | Dialogs, sheets, drawers, popovers, menus, select lists, toasts             |
| `shadow-bar`    | Bottom bars, which cast upwards                                             |
| `shadow-side`   | Docked side sheet (Owner desktop editor)                                    |
| `shadow-topbar` | Sticky top bars, cast only while content scrolls under them (`useScrolled`) |

**Rules:**

- **Photos never carry a shadow.** The card they sit on does.
- **Legacy names still resolve during migration.**
  - `shadow-[var(--shadow-card)]` → rest;
  - `shadow-[var(--shadow-overlay)]` → sheet;
  - `shadow-[var(--shadow-raised)]` → raised.
  - New code uses the classes above.

## 5. Typography

**Inter, variable 400–700,** loaded from Google Fonts with preconnect (`src/routes/__root.tsx`).

**Weights:**

- 400 for body;
- 600 for names, labels and buttons;
- 650 for titles (`font-title`);
- 700 for prices and strong emphasis.

`font-extrabold` and `font-black` resolve to 700. They are legacy; don't use them in new code.

| Class              | Size / line-height / weight | Use                                       |
| ------------------ | --------------------------- | ----------------------------------------- |
| `text-title`       | 24 / 1.2 / 650, −0.015em    | Page and section titles (`page-title`)    |
| `text-title-dense` | 22 / 1.2 / 650              | Owner desktop titles                      |
| `text-price-lg`    | 30 / 1.1 / 700              | Price on the part page                    |
| `text-price`       | 16 / 1.3 / 700              | Price in lists and cards                  |
| `text-name`        | 15 / 1.3 / 600              | Part and shop names                       |
| `text-name-dense`  | 14 / 1.3 / 600              | Names in the Owner desktop table          |
| `text-body`        | 15 / 1.5                    | Body copy                                 |
| `text-meta`        | 13 / 1.4                    | Meta lines, the answer line               |
| `text-meta-dense`  | 12.5 / 1.35                 | Dense meta                                |
| `text-label`       | 12 / 1.35 / 600             | Form labels, table headers. Sentence case |
| `text-field`       | 16 / 1.5                    | Every text input, at both densities       |

**Rules:**

- **Numbers that get compared use `tabular-nums`:** prices, quantities, distances, counts.
- **Inputs are always 16px.** This prevents iOS and iPadOS focus zoom. `Input` and `Textarea` apply `text-field` after any `className`, so a smaller size passed in is ignored on purpose. The `Select` trigger defaults to `text-field` but can be overridden: it is a button, so it does not trigger focus zoom.

## 6. Density

Touch density is the default. Compact density applies only where an ancestor sets `data-density="compact"`, and only at 1024px and wider. Below that width it falls back to touch automatically.

| Token                 | Touch | Compact | Consumers                                          |
| --------------------- | ----- | ------- | -------------------------------------------------- |
| `--control-height`    | 46px  | 40px    | `Button` default/`icon`, `Input`, `Select` trigger |
| `--control-height-lg` | 50px  | 44px    | `Button size="lg"` (contact bar)                   |
| `--control-height-sm` | 40px  | 36px    | `Button size="sm"`                                 |
| `--control-height-xs` | 36px  | 32px    | `Button size="xs"`/`iconSm`                        |
| `--control-radius`    | 12px  | 10px    | `rounded-field`                                    |

Text size does not change with density. `useOwnerGround` sets the attribute on `<html>` for the Owner app (§16e); the tokens only take effect from 1024px.

## 7. Motion

| Token              | Value                        | Use                                               |
| ------------------ | ---------------------------- | ------------------------------------------------- |
| `--duration-quick` | 120ms                        | Owner desktop interactions, control state changes |
| `--duration-base`  | 200ms                        | Customer interactions, dialogs                       |
| `--duration-sheet` | 260ms                        | Sheets and drawers                                |
| `ease-standard`    | `cubic-bezier(0.2, 0, 0, 1)` | Everything                                        |

Use them as `duration-(--duration-quick) ease-standard`.

**Where each duration is used (Phase 6):**

- **Small floating surfaces** (popover, dropdown and select lists, tooltips): `--duration-quick` both ways, standard easing.
- **Dialogs and alert dialogs:** open at `--duration-base`, leave at `--duration-quick`. The overlay uses the same pair.
- **Sheets and the phone notification sheet:** open at `--duration-sheet`, leave at `--duration-base`. The overlay follows the panel.
- **Content that changes in place** use `useEnterMotion` (`src/hooks/useEnterMotion.ts`), a Web Animation that fades (and optionally rises a few pixels) when a key changes. It remounts nothing, so queries, scroll, form state, signed photos and the map are untouched, and it is skipped under reduced motion (which a CSS rule cannot do for a Web Animation).
  - The Owner page area fades in on every navigation (8px rise below 1024px, fade only from 1024px). The sidebar and header are not part of it.
  - The Customer page area fades only. Part and Shop detail hold a fixed contact bar, which a transform on the container would displace while it plays.
  - A Stock filter, sort, search or page change dips the list to 40% and settles in 140ms. The Insights series switch does the same to the chart.
- **Content that replaces a skeleton** uses `animate-content-in` (a 120ms mount fade, CSS only).
- A read notification's unread bar fades rather than blinking.

**Reduced motion** (`prefers-reduced-motion: reduce`):

- **A global rule in `src/styles.css` makes animations and transitions effectively instant,** so slides become cuts and nothing loops. Spinners (`animate-spin`) are exempt so progress stays visible.
- **Decorative motion is opt-in.** The skeleton pulse and the button press scale are written as `motion-safe:`.
- **`useEnterMotion` checks the media query itself** and does nothing under reduced motion.
- **Confetti is skipped entirely** (`disableForReducedMotion`), because the CSS rule cannot reach a canvas.

## 8. Icons

- **The icon set is `lucide-react`.** A global `.lucide { stroke-width: 1.75 }` sets the weight.
  - To change one icon's weight, use a `stroke-[…]` class, which wins.
  - Don't use the `strokeWidth` prop: it renders as an SVG presentation attribute, and the global rule overrides it.
- **Icons are plain glyphs.** Never place an icon inside a tinted square or chip. The one exception is the brand illustration (`EmptyState illustration`), which is artwork, not an icon.
- **Sizes:**
  - 16px inside buttons (automatic);
  - 18–20px in rows and navigation;
  - 24px for category icons.
- **Category icons:** `CategoryIcon` (`src/components/system/`) holds the nine categories from `src/lib/validation.ts` plus the Customer mark (`scooter`). They carry the `lucide` class, so they share the stroke.
- **Accessibility:** decorative icons are `aria-hidden`. Icon-only buttons need an `aria-label`.
- **Navigation:** the active tab icon uses a heavier 2.25 stroke. It arrives with the shells in Phases 2, 4 and 5.

## 9. Lines and borders

Lines are structural, never decorative.

**Lines that are allowed:**

- **Input boundaries** (`border-input`, at least 3:1).
- **Hairline row separators** (`border-border`) in grouped lists and tables. They start where the row's text starts, not at the card edge (`GroupedListItem inset`).
- **The pinned table-header rule** (`--rule`).

**Lines that are not used:**

- No outlines on cards, buttons, tags, notices, empty states, dialogs, sheets, menus or toasts.
- No vertical lines and no boxed cells in tables.
- Never use a border to show selection or state (§11).

## 10. Status

- **`StatusText`** (`src/components/system/StatusText.tsx`) is a dot plus a word, in tones `ok`, `warn`, `bad` and `neutral`. The word carries the meaning.
- **`StockBadge`** (`src/components/customer/DistanceBadge.tsx`) uses it with the wording **In stock**, **Low stock** and **Out of stock**. Low means `quantity <= threshold`; the default threshold is 5.
- **`Notice`** tones are `info`, `success`, `warning` and `error`. Each sits on its soft fill with an icon and a title, and has no border.
- **`Badge`** has the status variants `success`, `warning` and `destructive`: soft fill, coloured text.

## 11. Selected states

A selected state always has a cue stronger than a pale fill.

| Element                                    | Selected / current treatment                                                      |
| ------------------------------------------ | --------------------------------------------------------------------------------- |
| Segmented tabs (`TabsList` default)        | Black-filled segment, white semibold text, resting shadow, on a tint track       |
| Page tabs (`TabsList variant="underline"`) | 2px Primary Black underline, semibold ink text                                           |
| Table row                                  | `bg-selected` (via `data-state="selected"`)                                       |
| Select item                                | Semibold text plus a Primary Black check; the keyboard highlight is the neutral `accent` |
| Menu item                                  | Neutral `accent` highlight                                                        |
| Switch / radio                             | Black fill or Primary Black ring with a Primary Black dot                                      |
| Navigation item                            | Customer desktop header: Primary Black pill, white text, heavier icon. Owner sidebar and both phone tab bars: soft pill, ink text, heavier icon (Primary Black stays on the "Add" action beside them) |
| Filter chip                                | Black fill, white text (Phase 2)                                                 |

## 12. Components

### Primitives (`src/components/ui/`)

| Component                 | Treatment and API                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                  | **Variants:**<br>• `default` (Primary Black);<br>• `secondary` (soft neutral, inside white surfaces);<br>• `surface` (white with `shadow-rest`, for secondary actions directly on the page canvas, §16h);<br>• `subtle` (tint, e.g. Cancel);<br>• `ghost`;<br>• `destructive`;<br>• `destructiveGhost`;<br>• `link`.<br>**Sizes:** `default`, `sm`, `xs`, `lg`, `icon`, `iconSm`, all driven by the density tokens.<br>**Shape and behaviour:** radius `rounded-field`; no outlines; press scale only under `motion-safe`.<br>**Retired:** `accent` is removed; `outline` is a deprecated alias of `secondary` (§19) |
| `Input`, `Textarea`       | **Shape:** white field with a `border-input` edge, `rounded-field`, height `--control-height`.<br>**Text:** always 16px.<br>**Focus:** Primary Black border plus a soft 3px Primary Black ring.<br>**Invalid:** `aria-invalid` turns the border destructive.<br>**Disabled:** tint fill                                                                                                                                                                                                         |
| `Select`                  | **Trigger:** matches `Input`.<br>**List:** borderless, `shadow-sheet`, `rounded-touch`.<br>**Items:** at least 40px tall, `rounded-tag`; the checked item is semibold with a Primary Black check                                                                                                                                                                                                                                                                                         |
| `Card`                    | `rounded-card bg-card shadow-rest`, no border                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `Badge` (our **Tag**)     | **Shape:** `rounded-tag`, 12px semibold, no border or shadow.<br>**Variants:** `default` (Primary Black), `secondary` (tint), `brand` (soft neutral), `success`, `warning`, `destructive`; `outline` is deprecated                                                                                                                                                                                                                                                                        |
| `Tabs`                    | `TabsList variant="segmented"` (default) or `"underline"`; triggers inherit the variant (§11)                                                                                                                                                                                                                                                                                                                                                                                     |
| `Dialog`, `AlertDialog`   | **Shape:** `rounded-sheet`, `shadow-sheet`, no border, 16px side margin on phones.<br>**Overlay:** ink at 40%.<br>**Text:** titles use `font-title`.<br>**Actions:** `AlertDialogAction variant="destructive"` for destructive confirms; `AlertDialogCancel` is `subtle`                                                                                                                                                                                                          |
| `Drawer` (vaul), `Sheet`  | **Shape:** `shadow-sheet`, no border. The drawer is `rounded-t-sheet`. Top and bottom sheets round their inner edge; side sheets stay square.<br>**Motion:** sheet duration and standard easing.<br>**Drawer handle:** `bg-rule`                                                                                                                                                                                                                                                  |
| `Popover`, `DropdownMenu` | `rounded-touch`, `shadow-sheet`, no border; items `rounded-tag` with a neutral highlight; labels use `text-label`                                                                                                                                                                                                                                                                                                                                                                 |
| Toasts (`sonner`)         | `rounded-touch`, `shadow-sheet`, no border. The offsets above the new bottom bars are set when the shells change (Phase 2/4)                                                                                                                                                                                                                                                                                                                                                      |
| `Switch`                  | 40×24 track (tint with an `input` edge when off, Primary Black when on) and a white thumb. The hit area extends to 44px                                                                                                                                                                                                                                                                                                                                                                  |
| `RadioGroup`              | 20px ring in `border-input`, Primary Black when checked. The control's own hit area extends to 40px. Wrap each option in a full-row `Label` (as `PartEditor` does) for a 44px target                                                                                                                                                                                                                                                                                                     |
| `Skeleton`                | `bg-foreground/[0.07]`, `rounded-control`, pulse only under `motion-safe`                                                                                                                                                                                                                                                                                                                                                                                                         |
| `Table`                   | **Lines:** hairline row separators, no vertical lines.<br>**Header:** `text-label`, sticky inside the wrapper, with a `--rule` underline.<br>**Rows:** hover `bg-hover`, selected `bg-selected`.<br>**Pinned header:** pass `containerClassName` with a bounded height. If the rows hold no focusable controls, also pass `scrollLabel` so keyboard users can scroll the region                                                                                                   |

### App-level components (`src/components/`)

| Component                       | Treatment                                                                                                                                                                                                                                                                                                                         |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Notice`                        | Borderless soft status fill, icon plus title (§10)                                                                                                                                                                                                                                                                                |
| `EmptyState`                    | Resting card with a plain Primary Black glyph; no dashed border, no icon chip                                                                                                                                                                                                                                                            |
| `FormSection`                   | "Heading plus spacing": no card. Phones stack the heading above its fields; from `md` the heading takes its own column (13rem) beside them. Sections are divided by one hairline. Used by the part editor, Shop profile, Account and Onboarding (§16d). `panel` makes it a white panel from `lg`, heading above the fields (§16e) |
| `NotificationItem`              | Flat row for both roles (§16c): plain coloured glyph, hairline separator, unread as a Primary Black bar plus dot plus Primary Black time. The `audience` prop only decides where a row leads. The Owner card rows (resting cards, unread on soft neutral) were removed in Phase 6                                                                |
| `NotificationBell`              | The bell for both roles: a bottom sheet below 768px and a popover from 768px up (§16c). `CustomerNotificationButton` and `OwnerBell` are thin wrappers that name the audience                                                                                                                                                     |
| `NotificationGroups`            | Unread, Recent and Earlier as section labels followed by flat rows. Used by the bell panel and both notification pages                                                                                                                                                                                                            |
| `SearchEmpty`                   | Customer "No parts found": names the term, says only what was returned, and offers Clear filters, Clear search and Search within 50 km                                                                                                                                                                                               |
| `FeaturedBadge`, `PremiumCrown` | Neutral: a tint tag with an outline star; the crown takes the surrounding text colour (decision 3)                                                                                                                                                                                                                                |
| `DistanceBadge`                 | Plain text with a pin, `tabular-nums`. "Distance unavailable" when unknown (§13)                                                                                                                                                                                                                                                  |
| `ListingBoostCard`              | Tint panel, `secondary` boost button; the demo disclaimer is unchanged                                                                                                                                                                                                                                                            |

### Shared presentational pieces (`src/components/system/`)

These pieces have no data access; the caller owns state and side effects.

| Piece                            | Purpose                                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `StatusText`                     | Dot plus word (§10)                                                                                    |
| `AnswerLine`                     | Stock · distance, plus optional extra items (§13)                                                      |
| `QuantityStepper`                | Tonal −/+ stepper, `touch` or `compact` (§14); `reveal` shows the buttons on row hover or focus (§16e) |
| `PhotoTile`                      | Tinted photo frame without a border (§15)                                                              |
| `KeyHint`                        | Visible keyboard-shortcut hint (Owner desktop)                                                         |
| `GroupedList`, `GroupedListItem` | Resting card with inset hairline separators (§9)                                                       |
| `CategoryIcon`                   | Category glyphs plus the Customer mark (§8)                                                               |

`ContactActions` (Call, Viber, Directions, Facebook) is built in Phase 2 with the contact bar, because it carries the analytics tracking rules.

## 13. Answer line

The answer line is the Customer's answer: stock and distance on one line.

**Stock:**

- **"N in stock"** in the ok tone.
- **"N left"** in the warn tone, only when the shop's low-stock threshold is known. Search results don't return it, so they show the plain count.
- **"Out of stock"** in the bad tone.

**Distance:**

- **Format:** `formatDistance` gives "Under 100 m", whole tens of metres below 1 km, and one decimal in km above.
- **Unknown:** "Distance unavailable". Either the Customer's or the shop's location can be missing, so the wording blames neither.

**Never on the line:**

- Freshness ("Updated today", "call first"). `updated_at` changes on any write and is not a stock check (E4, §17).

**Layout:** items are separated by `·`. A wrapped item starts its line without a dangling separator.

## 14. Steppers

**`QuantityStepper` sizes:**

- **`touch`:** 44px buttons. Use on phones and tablets.
- **`compact`:** 28px buttons. Use in the Owner desktop table.

**Look:** a tint track with no border; the value is bold and tabular.

**Accessibility:**

- The buttons are named "Decrease/Increase quantity for {item}".
- The value is announced politely.

**Caller responsibilities:**

- The caller owns the value and the update.
- When an update fails, the caller must show the failure and roll the value back (decision 11). This is applied when the inventory screens are touched.

## 15. Photos

- **Photos sit in a `PhotoTile`:** a tint tile with `rounded-control`, the image `object-cover` at full size.
- **No frame, no border, no shadow.**
- **Signed-URL behaviour (`SignedImage`) is unchanged by the design system.**

## 16. Accessibility rules

- **Text contrast** is at least 4.5:1, including large text where we can.
- **Non-text contrast** is at least 3:1 for:
  - input boundaries;
  - focus indicators;
  - switch and radio states;
  - chart lines (§2).
- **Focus is always visible.**
  - The global `:focus-visible` style is a 2px Primary Black outline, offset 2px.
  - Components may replace it with a 2px Primary Black ring.
  - Never remove focus styling without a replacement.
- **Touch targets** are at least 44px on touch surfaces.
  - The switch extends its own hit area to 44px.
  - Radios reach 44px through a full-row label.
  - Compact controls are at least 24px.
- **16px input text** everywhere (§5).
- **State is never colour alone** (§10).
- **Reduced motion is honoured** (§7).
- **Real-device check (Phase 6):** a low-cost Android phone at low brightness. If cards blend into the background, deepen `--background` one step.

## 16a. Customer phone shell (Phase 2)

**Geometry tokens** (`src/styles.css`):

| Token                        | Value | Use                                                                       |
| ---------------------------- | ----- | ------------------------------------------------------------------------- |
| `--rider-bottom-nav-height`  | 64px  | Tab bar, before the safe-area inset                                       |
| `--rider-contact-bar-height` | 74px  | Contact bar: 50px buttons plus 12px above and below                       |
| `--rider-shell-max-width`    | 48rem | Width of the tab bar, the contact bar and (below `lg`) the content column |

**Utilities:**

- `pb-bottom-nav` and `bottom-nav-safe`: tab bar clearance and height.
- `pb-contact-bar` and `contact-bar-safe`: detail-page clearance and bar height.
- `pt-safe`: top inset for sticky bars. Don't combine it with another `pt-*` on the same element; put the inset on a wrapper.

**Bars:**

- **Tab bar:** Discover · Search · Saved · Account (decision 5; routes unchanged). The active item is a soft neutral pill with a heavier icon. It is hidden on Part and Shop detail (`isRiderDetailPath` in `src/lib/rider-paths.ts`), where the contact bar replaces it. The layout, the tab bar and the toast offsets all read that one function.
- **Contact bar** (`ContactBar`): sheet-radius top corners, `shadow-bar`, 50px buttons, insets applied at the bottom and both sides. Toasts sit above whichever bar is showing.
- **Top bars:** on the page background with no rule. They gain `shadow-topbar` once the page scrolls (Home, Search, Notifications).

**Components:**

- **`ContactActions`** (`src/components/customer/`): one implementation of Call, Viber, Directions and Facebook.
  - A channel the shop hasn't provided is not rendered (no disabled or dead links).
  - The first available channel is the primary action; Directions always exists because it falls back to an address search.
  - Tracking is unchanged: `call_click` only with a phone number, `viber_click` only with a Viber number, `direction_click` on every directions tap, nothing for Facebook.
  - `layout="bar"` is the phone row (Directions and Facebook become icon buttons with labels for assistive tech); `layout="grid"` is for desktop panels.
- **`PartResultCard`**: the one Customer part card (`layout="list"` for phones, `"grid"` for grids and shop inventory). It shows an answer line (stock and distance), fitment from `compatible_models`, and a category glyph when there is no photo. It replaces `PartListCard`, `PartProductCard` and `PartGridCard`.
- **`Chip`** (`src/components/system/`; the class helper is `chipClass` in `src/lib/chip.ts`, for link chips): 36px chip with a 44px hit area; selected is Primary Black fill with white text. Search uses chips for category and condition, writing the same URL params as the filter drawer.
- **`ShopCard`**: a tile for scrolling rows and a row for grouped lists (`GroupedListItem`). The saved state everywhere is a bookmark (`Bookmark` icon): Saved means shops.

**One tree:** Customer pages mount one responsive tree (`useIsDesktop`, breakpoint 1024px), not a hidden phone tree beside a desktop one. Authenticated routes are client-rendered (`ssr: false`), so the first render already knows the width. Don't use `useIsDesktop` in a server-rendered route without a hydration plan.

**Phone rules:**

- Search inputs use `inputMode="search"` and `enterKeyHint="search"`, and the return key dismisses the keyboard.
- Distance reads "Distance unavailable" when it can't be computed.
- Seller open status uses `computeOpenStatus` (`src/lib/shop-hours.ts`) with the viewer's device clock, as the shop page does.

## 16b. Customer desktop (Phase 3)

Desktop is `lg` (1024px) and up, under the same one-tree rule as the phone (§16a). Customer desktop uses touch density: only the Owner desktop goes compact.

**Width:** `rider-desktop-container` (`src/styles.css`) is 80rem with 2rem side padding. The header, the Search workspace, Home, Saved, Account and both detail pages share it, so their edges line up. Notifications is a reading list and centres a narrower column.

**Geometry tokens:** `--rider-desktop-nav-height` (64px) and `--rider-desktop-filterbar-height` (56px) position the sticky Search bars and the map panel.

**Header** (`CustomerDesktopNav`): a white surface with a hairline and the compact Partrove logo (§2a), with a `shadow-topbar` only once the page scrolls (not on Search, where the filter bar below casts it).

- The compact Partrove logo, a search field, then Discover · Saved · Account and the notifications control. The field is the Search destination, so Search has no nav item. The active item is a Primary Black pill with white text and a heavier icon.
- `/` focuses the search field unless the Customer is already typing; the field shows the key as a hint.

**Search workspace** (`SearchWorkspace`):

- A sticky chip bar: Category, Condition, Within N km, Reset (only when a filter is active), Sort, and Hide/Show map. Each chip opens a radio menu (`DropdownMenu`), so arrow keys, Enter and Esc work. A chip is Primary Black-filled while its filter is active. Filters apply immediately and write the same URL params as before.
- Results and an inset map sit side by side (7:5), and the page scrolls normally. The map panel is sticky. The hovered or focused card raises, and its shop's pin is highlighted.
- With the map hidden the results become a 3-column (4 at `xl`) grid.
- **The map is mounted only while it is showing and there are results to plot, and its code is a separate chunk** (`LazyMapView`). Hide/Show is the Customer's choice, remembered in `localStorage` (`partsph:search-map-hidden`); `view=map` in the URL opens it. The `view` param is not written on desktop.
- Pins are the approved Partrove markers (§2a): Primary Black with a white Bolt Pin, Signal Yellow with a black outline when selected (hovered in the list or opened on the map). No counts (E2). Cluster markers are Primary Black; a cluster's number is how many shop pins it holds, not stock.
- The query, page size (20, or 100 for `view=map`), debounce, short-query rule and `search_appearance` effect still live in the page and are unchanged.

**Part Detail:** gallery and specification list on the left; title, price, stock line, fitment, and a seller panel (shop, distance, open status, every contact channel through `ContactActions layout="grid"`) on the right; description below the seller.

**Shop Detail:** a Primary Black identity band (logo, name, description, open status) continuing the header; the address, phone and full week of hours (today emphasised) and a sticky contact panel with Save overlap its lower edge; the inventory grid below. The "Back to home" footer link is dropped, as on phones.

**Home:** a calm header with the location and discovery lines and two actions, category tiles with their glyphs, recently listed parts, and an "Available nearby" rail. No hero band and no metric tiles.

**Saved:** horizontal shop cards (logo, name, distance, remove) in a 2/3-column grid.

**Account:** the identity block and the photo actions share one resting card.

## 16c. Customer ground, headers and notifications

> The historical white ground below is superseded by the approved Workshop canvas (§16h). Phone/tablet Discover now has the black band and Customer active tabs use yellow. Border, glass and notification grouping rules remain.

A tinted blue-gray Customer ground was tried and **rejected**: it made the app feel over-styled. The Customer app is **white + Primary Black + warm neutrals + restrained status colours**, with Signal Yellow only in the logo tile and the active map marker (§2a).

**Customer ground: white.** The Customer layout adds `rider-ground` to `<html>` (removed on leaving the Customer app), which re-values a few tokens in `src/styles.css`. The Owner app takes the same values through `owner-ground` (§16d). Only the auth screens keep the shared warm Ground.

| Token                                       | Shared                  | Customer                                          |
| ------------------------------------------- | ----------------------- | ---------------------------------------------- |
| `--background`                              | `#F7F6F2`               | `#FFFFFF`                                      |
| `--surface-muted`, `--muted`, `--secondary` | `#F0EFEA`               | `#F0EFEA` (unchanged)                          |
| `--hover`, `--selected`, `--border`         | warm neutrals           | the same (`#F7F6F2`, `#F0EFEA`, `#E5E3DD`)     |
| `--elevation-rest/raised/sheet`             | soft ink shadows        | the same recipe, a little firmer               |

`--primary-soft` is **unchanged**: it is for selected states and buttons, never for page sections or grouped content.

**White on white.** The borderless surface language is kept. Cards, tiles and panels separate from the white page through soft layered ink-tinted shadows (`shadow-rest`, `shadow-raised`, `shadow-sheet`), spacing, and neutral gray tints for photo tiles and subtle controls. **No outline is added around ordinary cards, category tiles, profile sections, notification groups or content panels.** Hairlines stay structural: input boundaries, list-row separators, true section dividers (the bell panel's footer), and focus and selected states.

**Where Primary Black is used as a surface.** Always solid colour, never a page tint:

- The Owner phone "Today" identity band, the auth and landing brand panels, and the mobile public-shop identity band.
- Selected states, primary actions and unread cues everywhere. The active desktop nav item is a black pill with white text.

Customer desktop and phone Search headers stay white. Phone/tablet Discover uses the approved Primary Black header/search band (§16h), with matching browser `theme-color` while mounted and white restored on leaving or desktop resize.

**On Primary Black:**

- Focus rings are white with a black offset (`ring-primary-foreground ring-offset-primary`).
- The bell is a plain white glyph with a white count (`OwnerBell tone="onDark"`). In the white Customer headers the bell is flat too (`CustomerNotificationButton tone="plain"`), matching the nav items beside it; the floating white circle with a shadow is only for bells that sit on the page itself.
- Secondary text is `text-primary-foreground/85` or `/75`, which stays well above 4.5:1.
- The logo is the `dark` tone (yellow symbol, white name) and the watermark is `BoltPinWatermark` (`#2A2C30`).

**No glass.** No translucent panels, no backdrop blur and no glossy gradients. Floating surfaces are solid white with `shadow-sheet`.

**Notifications are flat.** There are no cards inside cards.

- Grouping uses only what the data carries: read state and age (`groupNotifications`, `src/lib/notification-groups.ts`). **Unread** comes first whatever the age, then **Recent** (read, last 7 days), then **Earlier**. Empty groups are omitted.
- A group is a small section label (with its count) followed by rows. There is no group container.
- Customer rows (`NotificationItem audience="customer"`) sit directly on the surface that holds them, with a hairline between rows that starts at the text. A row is an icon, a title, supporting text and a timestamp.
- **Unread** is a 3px Primary Black bar on the leading edge, a dot, a Primary Black timestamp and a semibold title. Nothing is tinted. The Owner uses the same rows (Phase 6).
- **One bell, two roles (Phase 6).** `NotificationBell` serves Customer and Owner, so the two cannot drift. Below 768px it is a bottom sheet with a close button, safe-area padding and body scroll lock; from 768px it is a popover anchored to the bell. Escape and an outside click close it and focus returns to the bell. The panel mounts only while open, and the count and list read the one shared notifications query. A row that navigates closes the panel first.
- **Bell panel:** one solid white surface with `shadow-sheet`. A header (title, unread status, Mark all read), the grouped rows, and a footer divided by one hairline with "See all notifications". Bodies clamp to two lines here and show in full on the page.
- **Notifications page:** a heading with the unread count and Mark all read, then the grouped rows directly on the page. When everything is read the heading says "All caught up"; the existing empty state remains for no notifications.

## 16d. Owner phones and tablets (Phase 4)

The Owner app below 1024px. The desktop (`lg` and up) is §16e.

**Ground:** white, through `owner-ground` on `<html>` (`useOwnerGround`, set by `AppShell` and Onboarding). It uses the same token values as `rider-ground`, so cards separate by shadow and spacing and nothing is outlined. From 1024px the Owner app takes the neutral workspace ground instead (§16e).

**Geometry** (`src/styles.css`):

| Token / utility           | Value        | Use                                                                                 |
| ------------------------- | ------------ | ----------------------------------------------------------------------------------- |
| `--owner-shell-max-width` | 56rem        | Fluid column on tablets, then centred. The tab bar and the save bar share it        |
| `owner-shell-width`       | utility      | `width: 100%` plus the max width, centred                                           |
| `--owner-save-bar-height` | 74px         | The part editor's sticky save bar. `src/lib/owner-paths.ts` and the toaster read it |
| Tab bar                   | 64px + inset | Reuses `--rider-bottom-nav-height`, `pb-bottom-nav` and `bottom-nav-safe`           |

**Navigation** (`BottomNav`, decision 5): **Today · Stock · Add · Shop · Account**, routes unchanged (`/dashboard`, `/inventory`, `/parts/new`, `/shop`, `/settings`). Add is a solid Primary Black pill (the primary task) inside the bar, not a floating button. Notifications are the `OwnerBell` in the header, which opens the shared notification panel (§16c) with an unread count capped at 9+; "See all notifications" opens `/notifications`. Plans sit under Account. Editing a part keeps Stock current; Insights keeps Today current. The desktop sidebar uses the same names.

**Header** (`AppShell`): the page background, no rule and no blur, with `shadow-topbar` once the page scrolls. Tablet widths use `md:` for content layout and keep the bottom bar; the sidebar takes over at `lg`.

**Today** (`/dashboard`, `TodayView`): a Primary Black identity band (logo, shop name, plan crown, bell) with a plain statement of whether the shop is listed in Customer search and why not.

- **Listed in Customer search** means the shop is switched on and at least one part is available with quantity above zero, exactly what the search function checks (the same wording as the desktop). It is shown only once the parts have loaded.
- **Stock overview:** one card of four counts (Parts, In stock, Low, Out), each a link into Stock with that filter.
- **Needs attention:** Out of stock first, then Low, then parts with no photo. Each row has the stepper (or "Add photo"). Rows keep their position while the screen is open, so a row does not move under the thumb as + is tapped. Six rows, then "See all in Stock".
- **Notices:** shop switched off, location not confirmed, no available part (when there are parts), free-plan limit.
- **Last 7 days** (a small card): three raw counts (shop views, part views, search impressions), a bare sparkline of the same three lines as the Insights trend, and Open Insights. It reads the 7-day summary that Insights shares, so there is one request. There is no period switch, contact breakdown or top parts here: those stay on Insights.
- **Tablets:** the overview and the Last 7 days card share a row above a full-width queue; the rows then run single-line.
- **Desktop** renders `DesktopToday` (§16e). Both use `stockState` and the same queue rules (`useAttentionQueue`).

**Stock definitions** (`stockState` in `src/lib/stock-state.ts`, one source for Today and Stock): out is quantity 0; low is above 0 and at or below the part's own threshold; in is above it.

**Stock** (`/inventory`, `PartRow`): search, filter chips with counts (the counts follow the search), sort, then a grouped list.

- **Phone row:** photo or category glyph, name (two lines), price · brand · condition; below it the stock state and the −/+ stepper. The whole top block opens the editor; the ⋮ menu has Edit and Delete.
- **Container query:** at 42rem and wider the row is one line, so tablets (and Today's tablet queue) show more parts.
- **State:** the `filter` search param (`/inventory?filter=out`) is the initial and current filter; search, sort and page stay in memory. Page sizes are 10 below `lg` and 20 at `lg`.
- **Stepper failures** show a toast and roll the value back. Delete keeps its dialog open, with a pending state, until the delete and the photo cleanup finish.
- **One tree:** the table (`lg`) or the rows (below `lg`) mount, never both.

**Editors** (`PartEditor`, Shop profile, Account): `FormSection` with no field boxes. The condition is a segmented control (a radio group underneath). The part editor's save bar is sticky with sheet-radius top corners, and from `md` it also offers Cancel. Shop profile's save bar sits above the tab bar and says "You have unsaved changes" when anything differs from the saved shop. Both editors fill once per record, so a window refocus does not discard edits.

**Photos** (`PhotoUploader`): tint tiles with no frame; the empty "add" tile is a tint tile, not a dashed outline. Remove buttons have a 44px hit area.

**Hours** (`OperatingHoursEditor`): a grouped list, one row per day: the day, an Open/Closed word, the switch, then the two time fields (below the day on phones, beside it from `sm`).

**Insights** (`/insights`): period selector (a segmented control), activity counts with trends, contact breakdown, the chart, top parts and inventory value. Under the period selector it says plainly that the numbers are raw counts that can repeat a Customer and that impressions are not logged consistently (E8).

**Plans:** the plan the seller is on carries a "Current plan" tag, and Premium sits one step higher (raised). No outlines. The demo disclaimers are unchanged word for word.

## 16e. Owner desktop (Phase 5)

The Shop Owner app at 1024px and up. It is a workspace, not a widened phone: a persistent sidebar, a neutral ground with white panels, and denser, more useful layouts. Phones and tablets are unchanged (§16d).

**Ground and panels.** `owner-ground` re-values tokens at `min-width: 64rem` only (`src/styles.css`):

| Token                                      | Below 1024px                    | 1024px and up                                               |
| ------------------------------------------ | ------------------------------- | ----------------------------------------------------------- |
| `--background`                             | `#FFFFFF`                       | `#F7F6F2`: the warm Ground                                  |
| `--elevation-rest` / `-raised` / `-topbar` | the §16c white-on-white shadows | softer, with a 1px ring at 4%, because the ground now helps |

- Contrast of the text tokens on `#F7F6F2`: ink 16.3, muted 5.9, tertiary 5.0, Primary Black 15.2, warning 5.3, destructive 6.0, success 5.1. White panel on ground is 1.08:1, so a panel is told apart by its shadow and by spacing, not by an outline.
- **A tint control never sits directly on the ground.** `--surface-muted` is almost the ground colour. Segmented tracks, steppers and tags go inside a white panel; a control that must sit on the ground (the Insights period selector) takes a white track and `shadow-rest` from `lg`.
- **Panels do not nest.** A panel holds headings, rows and fields. Lists inside a panel lose their own card (`GroupedList` with `lg:shadow-none lg:bg-transparent`, `FormSection panel`).
- Customer keeps its white ground and does not read these values. `rider-ground` is a separate class.

**Density.** `useOwnerGround` sets `data-density="compact"` on `<html>`, so portalled menus and dialogs match. The tokens apply from 1024px, so phones and tablets keep 46px controls. Text and inputs stay 16px.

**Width.** The page header and every page share one column: `max-w-[84rem]` with 2rem side padding (`owner-desktop-container`). Pages are multi-column inside it; reading lists (Notifications) cap at 48rem.

**Sidebar** (`OwnerSidebar`): 216px, or 72px collapsed (remembered in `localStorage`, `partsph:owner-sidebar-collapsed`). It sits on the ground with no panel, rule or shadow.

- Add part is the one primary button, above the list. Then Today · Stock; **Review**: Insights; **Manage**: Shop · Plans · Account. There is no Alerts entry: the header bell is the notifications entry point, with its unread count (Phase 6).
- The sidebar is a white surface (brand guide) with the compact logo; collapsed, it shows the yellow tile. Current item: soft neutral pill, ink text, heavier icon (§11), as on the Owner phone tab bar, so it never competes with the Primary Black "Add part" button directly above it. Hover is a neutral 5% wash.
- The footer holds the shop name (from the cached shop query, so no extra request) and Collapse.
- Every Owner page has a "Skip to content" link, visible on focus.
- The Back chevron stays on desktop only where there is no tab-bar root (the part editor).

**Today** (`DesktopToday`): answers "what is happening, and what next?" in that order.

- **Identity and status panel:** logo, shop name, plan, address; and whether Customers can find the shop. The wording is **Listed in Customer search** / **Not listed in Customer search**, because that is exactly what the search function checks: the shop is switched on and a part is available with a quantity above zero. It does not say a Customer will find the shop, which depends on their radius and query.
- **Needs attention** (the same queue rules as phones, `useAttentionQueue`): out, then low, then no photo, with the stepper on each row and "See all" into Stock. Up to eight rows.
- **Inventory:** one panel of counts (in stock, low, out) that link into Stock, plus "N listings have no photo". No chart.
- **Performance trend** (under Needs attention, in the left column): the last seven days as three lines on one zero-based axis, with the colours and data of the Insights trend, a legend with the words and the raw totals, and Open Insights. Drawn from the data as an SVG with a fixed viewBox. It has no period switch and nothing from Insights' other panels. It uses the 7-day query that Insights' default period shares, so there is one request.
- **Quick actions** (right column, under Inventory): Add part, Manage stock, Edit shop profile.
- The side column appears when the queue can keep single-line rows (a container query, because collapsing the sidebar changes the width). Otherwise the panels stack under the queue.

**Stock** (`StockTable`): a semantic table on one white panel.

- Columns: Part (photo, name, brand · condition) · Category (from 1280px; folded into the meta line below that) · Price · Status · Quantity · menu. The Updated column stays held back (E4).
- **Sort** is in the Part and Price headers (`aria-sort`); the select is the phone control. Order: Part is Newest → A–Z → Newest; Price is low → high → Newest. The summary line names the current order.
- **Row controls** (−/+ and the menu) show on row hover or focus, and always where hover does not exist. The quantity is always visible.
- The header pins under the app header while the page scrolls. The page scrolls; the table has no inner scroll.
- **Keyboard:** one row is in the tab order. ↑ ↓ Home End move between rows, Enter edits, + and − change the quantity (auto-repeat is ignored, so a held key cannot flood updates), Tab goes into the row's controls, and `/` jumps to search from anywhere on the page. None of it fires while typing. The hints sit under the table.
- Filter chips with counts and `?filter=` are unchanged; Low still excludes zero.

**Part editor** (`PartEditor`): from 1024px a main column (Part information, Pricing & stock, Compatibility) and a supporting column (Photos in a two-up grid, the Boost card in edit mode, and a pinned save panel). The save panel states the stock state the part will have once saved, read from the quantity and threshold fields. The sticky bottom bar is a phone and tablet pattern only.

**Shop** (`/shop`): identity, contact, location and hours in the main column; status, the public link and a pinned save panel (with the unsaved-changes line) in the supporting column. Hours are a flat list inside the panel, with Opens and Closes kept as screen-reader labels.

**Account and Plans:** panels in a two-column grid (Account), and the two plans beside a notes panel (Plans). Deactivate stays its own panel. The demo disclaimers are unchanged word for word.

**Insights** (`DesktopInsights`): the analytical page. It states, under the period selector, that these are raw counts.

- **Activity:** shop views, part views, search impressions and contact clicks, each with its change against the previous period (the same `trendPct` as phones), named "vs previous 7 days".
- **Activity by day:** columns of one daily series at a time (Shop views · Part views · Search impressions) from `performance_series`. One series, so Primary Black and no legend; the y-axis starts at zero; ≤24px columns with a 4px rounded top; solid hairline grid; a text summary and a "View as table" twin. A series with no activity shows a sentence, not a flat chart.
- **Contact clicks:** call, Viber and directions, with a bar for each, plus shop saves.
- **Most viewed parts:** the existing top parts, ranked by part views, with a proportional bar and the metric in the heading.
- **Inventory:** stock status as one stacked bar (success, warning, destructive, with words and counts), listings by category, inventory value, and the no-photo count. It is the shop's state now; the product keeps no stock history, so there is no trend.

**Charts.** Single-series charts are Primary Black. A chart with two or more series uses the categorical slots in §2, in order, with a legend. Status colours appear only where the data is a status (stock state).

**Analytics wording** (E8 stays open): say what was recorded ("48 part views"), never what it means. No rates, conversion, demand, interest, sales, revenue or uplift. A comparison is a difference between two raw counts, named as such.

## 16f. Phase 6 hardening: empty states and wording

**Empty states** answer what is empty, why it might be, and what to do next, using the shared `EmptyState` (a compact one for a filtered result). They say only what the data returned and never imply stock.

| Screen                | State                            | Treatment                                                                                                                                                                |
| --------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Customer Search          | No results                       | `SearchEmpty`: names the term; Clear filters, Clear search, and Search within 50 km when the Customer has a location. The phone map view shows it instead of an empty map   |
| Customer Shop detail     | No parts, or no match            | "No parts available right now" points to the contact options (the Customer only sees parts the shop marked available). A filtered result offers "Clear search and category" |
| Customer Saved           | None                             | "No saved shops yet" with Find parts (saves are shops)                                                                                                                   |
| Notifications         | None                             | "You're all caught up" with what will appear there; both roles                                                                                                           |
| Owner Stock           | No parts at all                  | First-use state with Add part. No toolbar, count line or table; the warning notice is not stacked on it                                                                  |
| Owner Stock           | Filter or search matches nothing | A compact state with Show all parts and Clear search. Never the first-use state when parts exist                                                                         |
| Owner Today           | Nothing in the queue             | "Nothing needs attention right now". No score or grade                                                                                                                   |
| Owner Today, Insights | No activity                      | A sentence in place; no flat zero chart on phones                                                                                                                        |

**Wording.** The Owner says "Listed in Customer search" / "Not listed in Customer search" on phone, tablet and desktop, and in the Stock and Today notices. That is exactly the search condition (shop switched on, part available, quantity above zero). Shop status says "can appear in Customer search when a part is available".

## 16g. Responsive completion pass (2026-11-02)

From the Partrove UI/UX audit (P1 #1–#5, P2 #7, #9, #11, #12). Phone layouts are unchanged except Discover's location row.

**Tablet Customer (768–1023px).** Discover and Search keep the phone header and tab bar but widen from the 48rem phone column to **60rem** (`customer.tsx` decides this per route; the tab bar follows with `wide`). Results and "Recently listed" use **two columns** of the existing list card: a cell is 354–462px, the width the card is designed for on phones, so the card itself is unchanged. Discover's category chips **wrap** (`CategoryChips wrapFromTablet`) instead of scrolling, and nearby shops show as compact `row` cards in two columns instead of 160px tiles in a scroller. Every other Customer page keeps the 48rem column.

**Breakpoint rule for rails.** Beside the 216px Owner sidebar, a page that adds a right rail needs 1280px: Plans moves its notes rail to `xl` (it stacks under the cards at 1024–1279px), and the part editor's rail is 17rem at `lg`, 22rem at `xl`, with Pricing & stock in two columns at `lg`. Desktop Discover shows wrapped chips below `xl` and the nine category tiles from `xl`, and always three part columns.

**Desktop Shop detail.** Parts first: the inventory grid (2 columns at `lg`, 3 at `xl`) starts under the identity band; the contact card, address, phone and the week's hours (today emphasised) share one sticky right rail that overlaps the band. Phones are unchanged.

**Location on Discover** (`useUserLocation` reads the browser permission where the Permissions API exists).
- Not set or not found: one compact row, "See the distance to each shop" with "Use my location" (or "Try again" when the device could not find a position).
- Blocked: an info notice saying browsing still works without distances and how to allow location in site settings. "Try again" never re-requests a permission the browser reports as denied; it shows "Still blocked…" instead. Where the permission cannot be read, it asks once and shows the same feedback if refused. Allowing location in site settings takes effect without a reload. "Not now" hides the notice for the session.
- An info notice and a secondary button share the soft neutral, so a secondary action inside an info notice takes a white surface (`bg-card shadow-rest`).

**Unsaved changes.** The part editor and Shop profile use `useUnsavedChangesGuard` (`src/components/UnsavedChangesGuard.tsx`): in-app navigation away from a dirty form (links, tab bar, sidebar, Back, Cancel) opens "Discard unsaved changes?" with **Keep editing** and **Discard changes**; refresh or closing the tab gets the browser's prompt. Search-param or hash changes on the same page are not blocked; a successful save calls `allowNextNavigation()` before its own redirect. The decision is `shouldBlockNavigation` in `src/lib/unsaved-changes.ts` (`bun test tests/unsaved-changes.test.ts`).

**Grid cards without a photo** keep the 4:3 frame, so rows stay aligned, on the lighter hover tone with a small category glyph and "No photo yet".

**Validation copy** says what to do ("Enter a part name (2–100 characters)", "Enter a price above zero"). Sign-up's submit button stays enabled; submitting without an account type shows "Choose an account type" on the field.

## 16h. Workshop canvas: colour and contrast pass (2026-11-04)

> **Status: D1–D3 owner-approved and implemented locally, 2026-11-04; uncommitted.** The owner accepted the recommended combined direction after reviewing the sheets. This amends the white-ground rules of §16c–§16e, the Discover white-header rule and yellow roles in §2a. It does not authorize publication or final Lovable sync/disconnection.

**Visual milestone acceptance:** after the combined implementation and local
checks, the owner explicitly judged this direction a pass on 2026-11-04. Retain
it as the accepted visual baseline. Real-phone/installed-PWA checks and demo-photo
cleanup remain follow-ups; this acceptance does not close those checks or the
remaining production gates.

**Owner manual check, 2026-11-04:** the owner subsequently reported testing the
current result and finding it fine for now. This is owner-reported acceptance
of their exercised flow. Device/browser, exact steps and installed-PWA coverage
were not specified, so do not convert it into a full device-test matrix. Continue
with demo-photo cleanup rather than reopening the accepted visual direction.

**Diagnosis.** Customer screens and Owner phones and tablets put white headers, white sections and white cards on a white page (1.00:1), so whole screens read as one white field held apart only by shadows, and the phone Discover sheet that overlaps the search band was invisible. The Owner desktop's warm Ground was 1.08:1 against its panels. Text contrast was never the problem; surface hierarchy was.

**Direction.** Keep the white surfaces, Primary Black actions and restricted yellow, and put them on a deeper warm neutral, so every surface has a role and a visible edge. Not the rejected blue-gray ground (§16c): this stays in the Zinc Signal warm neutrals. Real part photos carry the colour.

| Surface / colour | Value | Role |
| --- | --- | --- |
| Workshop canvas (`--background` under `rider-ground` and `owner-ground`, every width) | `#EDEBE4` | The page behind the app's content, Customer and Owner, phone to desktop. Auth screens keep the shared Ground `#F7F6F2` |
| Surface (`--card`) | `#FFFFFF` (unchanged) | Headers, tab bars, cards, panels, form sections, sheets: everything you read or act on |
| Soft (`--surface-muted`, `--secondary`) | `#F0EFEA` (unchanged) | Photo tiles, steppers, segmented tracks and secondary buttons **inside a white surface only** |
| Hover (`--hover`) | `#F7F6F2` (unchanged) | Hover on white cards and rows, and the surface button's hover |
| Primary Black | `#1E1F22` (unchanged) | Primary actions, selection, focus, the Owner Today band |
| Signal Yellow | `#F4B400` (unchanged) | Logo tile, app icon, active map marker and Customer active-tab pill |

**Measured pairs on the canvas** (WCAG 2.x): ink 14.74, muted 5.38, tertiary 4.55, Primary Black 13.82, success 4.66, warning 4.78, destructive 5.48 (all text ≥ 4.5); input boundary 3.22 and focus ring 13.82 (non-text ≥ 3). White surface on canvas 1.19 (was 1.00 / 1.08), deliberately tonal. Soft on canvas is 1.04, hence the rule below. Hover, selected and disabled states are on white surfaces as before, except the surface button: hover `#F7F6F2` keeps Primary Black text at 15.2; disabled is the existing 60% opacity (exempt, still legible).

**Rules added:**

- **A tint control never sits directly on the canvas** (the Owner desktop rule, now at every width). On the page, a secondary action uses `Button variant="surface"` (white, `shadow-rest`, Primary Black text; `src/components/ui/button.tsx`). Used by desktop Discover's Browse all parts / Open map, Search's Hide/Show map and Load more, Stock pagination, and the Notifications Mark all read. Inside a white card keep `secondary`. `PeriodSelector` and `KeyHint` keys are white on every width; the Discover "See the distance" location row is a white card.
- **White chrome with a Discover exception.** Customer phone Search and Owner phone/tablet `AppShell` headers are white (`lg:` keeps the canvas beside the sidebar). Phone/tablet Discover uses the approved black band (D2). Customer Saved/Account/Notifications titles sit on the canvas without a bar, as before.
- **Phone and tablet forms are white panels.** Below `lg`, every `FormSection` is a white panel (16px padding, 24px from `md`), separated by its parent's spacing instead of a hairline; from `lg` it is unchanged (hairline sections, or `panel`). Owner Account's lists inside those panels drop their own card (no nesting). Customer Account's identity block and Personal details are white cards at every width.
- Shadows are unchanged: the canvas adds separation; it does not replace elevation.

**Owner decisions (approved and implemented locally, 2026-11-04):**

- **D1: accept the Workshop canvas** as implemented above (amends §16c "Customer ground: white", §16d and §16e).
- **D2: Primary Black Customer phone Discover header and search band.** The header and band take `#1E1F22` with the `dark` logo (Signal Yellow symbol, white name, the approved "on dark" usage), white field, `text-primary-foreground/80` meta (≥ 9:1), white bell (`tone="onDark"`); the canvas sheet below overlaps it. Echoes the Owner Today band and auth panels. Affects only phone/tablet Discover; its mounted mobile tree sets browser `theme-color` to `#1E1F22` and restores the previous value on leaving or desktop resize. The search-link focus ring is white with a black offset. Amends §2a rule 6 ("Headers are white").
- **D3: Signal Yellow active tab-bar indicator.** The 56×32 pill behind the current tab's icon uses `#F4B400` with the black icon (8.93:1, the logo-tile pairing) on the Customer tab bar; the label stays ink. Owner navigation retains its neutral active pill beside the black Add action. This is the fourth approved yellow role in §2a.

**Local verification of the combined D1–D3 implementation (2026-11-04):**

- Type checking, focused lint/format checks, native `bun run build` and the
  existing 5 unsaved-change + 11 service-worker tests passed. The generated
  route tree is unchanged.
- In-app browser at 360, 390 and 768 CSS px: black Discover band, warm canvas,
  yellow active Customer pill and no document-level horizontal overflow. At
  1440px the white desktop header returns and the mobile tab bar is unmounted.
  Browser `theme-color` is black on mobile Discover and restores white on
  Search/navigation away and desktop resize; returning/reloading restores black.
- Discover, Search, Saved and Account selections retained their existing routes
  and `aria-current` with the yellow pill. Keyboard Tab reached the search link
  with a visible white focus ring and black offset.
- These checks used an isolated local Supabase module fixture at port 3001,
  with explicitly named sample records, not real authentication or shared data.
  No real inventory, account, image or provider setting was changed. Fixture
  files/screenshots/build log are ignored under
  `.partrove-contrast-review.local`; that config is not part of the normal build.
- One earlier reused development tab logged a React pre-mount state-update
  warning. Separate clean desktop and mobile loads did not reproduce it; no
  broader cause or production behaviour is claimed. Fresh checks had no console
  errors. Native browser chrome, device keyboard/touch and installed-PWA
  behaviour remain unverified. The pass is local only, not published.

## 17. Held-back features

| Feature in the reference                        | Waits for                                  | Today                                                                                                                 |
| ----------------------------------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| Freshness ("Updated today"), stock confirmation | E4: a real stock-confirmation column       | Not shown (decision 1)                                                                                                |
| Map-pin stock counts                            | E2: shop-level counts                      | Not shown (decision 2)                                                                                                |
| "Nearest in stock"                              | E1 and E2                                  | Not shown (decision 2)                                                                                                |
| Owner table "Updated" column                    | E4                                         | Category is shown instead (decision 8)                                                                                |
| Featured, Premium, Boost prominence             | E1: sort integrity, required before launch | Behaviour kept, neutral styling (decision 3)                                                                          |
| Verified badge                                  | A verification policy (ROADMAP 3.3)        | Hidden behind `SHOW_VERIFIED_BADGE = false` in `src/lib/trust.ts`; the `is_verified` column is unchanged (decision 4) |
| Trustworthy insights                            | E8                                         | Raw event counts, not de-duplicated; unchanged in this pass. Insights says so on the page (§16d)                      |
| Price filter                                    | —                                          | Not part of this redesign (decision 17)                                                                               |

When a backend track lands, its UI is switched on in a small follow-up change.

## 18. Class quick reference

- **Surfaces:** `bg-background`, `bg-card`, `bg-surface-muted` / `bg-secondary`, `bg-hover`, `bg-selected`, `bg-primary-soft`.
- **Text:** `text-foreground`, `text-muted-foreground`, `text-foreground-tertiary`, `text-primary`.
- **Status:** `text-success` / `bg-success-soft`, and the same pattern for `warning` and `destructive`.
- **Lines:** `border-input`, `border-border`, `border-rule`.
- **Radius:** `rounded-tag`, `rounded-control`, `rounded-touch`, `rounded-card`, `rounded-sheet`, `rounded-field`.
- **Elevation:** `shadow-rest`, `shadow-raised`, `shadow-sheet`, `shadow-bar`, `shadow-side`, `shadow-topbar`.
- **Type:**
  - `text-title`, `text-title-dense`, `text-price-lg`, `text-price`;
  - `text-name`, `text-name-dense`, `text-body`, `text-meta`, `text-meta-dense`;
  - `text-label`, `text-field`, `font-title`.
- **Motion:** `duration-(--duration-quick)`, `duration-(--duration-base)`, `duration-(--duration-sheet)`, `ease-standard`.
- **Sizes:** `h-(--control-height)`, plus the `-lg`, `-sm` and `-xs` heights.
- **Utilities:** `surface-card`, `page-title`, `section-title`, `meta-label` (legacy).

**When you add a token, also add it to the `extendTailwindMerge` config in `src/lib/utils.ts`.** Otherwise `cn()` can misread a class, for example treating `text-field` as a colour, and drop it.

## 19. Migration notes

These are open until Phase 6 removes them.

**Deprecated variants:**

- `Button variant="outline"` renders as `secondary`. Move each use to `secondary` or `subtle` when its screen is touched.
- `Badge variant="outline"` renders as a quiet tint tag. Move it to `secondary`.

**Removed or redefined copper tokens:**

- `Button variant="accent"`, `--accent-hover` and `--accent-soft` are removed.
- `bg-accent` now means the neutral highlight. Don't use it for emphasis.

**Legacy scales and names that still resolve:**

- The legacy `rounded-*` scale, arbitrary sizes such as `text-[13px]`, and `font-extrabold` remain in unmigrated screens. New code uses the tokens.
- The legacy shadow names (§4) still resolve.

**Other legacy utilities and blocks:**

- `meta-label` (uppercase, 11px) is legacy; new labels use `text-label` in sentence case.
- The `--sidebar-*` tokens serve the shadcn sidebar primitive, which is not mounted. The Owner shell has its own sidebar.
- The `.dark` block only keeps the palette coherent: no copper, no toggle. **Dark mode is not designed.** Designing it is a separate decision with its own contrast validation.

## 20. Operations

- **Map style (decision 15).**
  - Google Maps styling for the Map ID `partsph_map` lives in Google Cloud Console and is still the Meron-era style. Restyling it to warm neutrals is a later manual step.
  - Marker colours are in code (`MapView`, §2a). Maps can run on localhost with the owned browser key and allowed origin. Hosted checks need the deployed origin allowed separately. The current Demo Key is for development/non-commercial presentation use, not production acceptance.
- **Browser chrome.** Root, offline page and web manifest retain white `#FFFFFF`. Phone/tablet Discover temporarily sets `theme-color` to Primary Black while mounted (§16h); navigation away and desktop resize restore white. Manifest background remains white. Actual browser/installed status-bar rendering still needs device verification.
- **PWA / installability (Partrove icons, 2026-10-29).** Present: `manifest.webmanifest` (name and short name Partrove, standalone, portrait, `id`, `start_url` and `scope` `/` kept from Meron so installed apps update in place, white background and theme), `theme-color`, `viewport-fit=cover` with safe-area utilities, `apple-mobile-web-app-capable` and title, and the approved icon set copied unchanged from the brand package into `public/`: `favicon.svg`, `favicon.ico`, `favicon-16.png`, `favicon-32.png` (small drawing), `apple-touch-icon.png` (180, square and opaque), `icon-192.png` and `icon-512.png` (purpose `any`), `icon-maskable-192.png` and `icon-maskable-512.png` (symbol inside the 80% safe zone), and `icon-monochrome-512.png` (purpose `monochrome`). Status and remaining work:
  - **Small production service worker implemented (2026-10-28).** Network-only documents with a branded offline fallback, narrowly limited static caching and deferred updates. No offline inventory or authenticated app shell. The global offline warning labels displayed data as potentially outdated. See `docs/PWA.md` for the cache boundary, lifecycle and remaining published/device checks.
  - **Install UX.** No `beforeinstallprompt` handling or iOS "Add to Home Screen" guidance, no `shortcuts` or screenshots in the manifest, and no `categories`.
  - **Social preview.** No Open Graph image.
  - **Device check.** Real Android and iPhone install testing is still to do (standalone safe areas, status-bar colour, back behaviour).

## 21. Changing the system

1. **Update this document first,** then `src/styles.css`.
2. **Update `src/lib/utils.ts`** when a token is added.
3. **Re-check contrast for every pair in §2.** Re-validate chart colours with a colour-vision-deficiency checker, not by eye.
4. **If a visual decision changes,** add it to the amendments at the top of `docs/design/final-direction.html` so the reference doesn't drift.
5. **Record the decision** in `docs/design/IMPLEMENTATION_PLAN.md` §12 while that plan is active.

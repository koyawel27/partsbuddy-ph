# Meron Design System

> **Status:** Approved 2026-10-06 ("Petrol, refined").
> **Implemented so far:** Phase 1 foundations (tokens, fonts, primitives and shared pieces), Phase 2 (Rider on phones and tablets), Phase 3 (Rider desktop), Phase 4 (Shop Owner on phones and tablets) and Phase 5 (Shop Owner desktop) and the Phase 6 hardening pass (§7, §16c, §16f). The Phase 6 record and its open items are in `docs/design/IMPLEMENTATION_PLAN.md` §14.
> **Brand pass (Meron):** the approved identity (Modules symbol, Cut wordmark, petrol, aqua and coral) is applied: logo components, icons and manifest, page titles, and the accent rules in §2a. Brand artwork sources are in `brand-exploration/final/`.
> **Source of truth:** this document. The visual reference is `docs/design/final-direction.html`. Where they disagree, this document wins.
> **Code:** `src/styles.css` (tokens), `src/components/ui/` (primitives), `src/components/system/` (shared presentational pieces), `src/lib/utils.ts` (`cn()` token awareness).

## 1. Principles

1. **Answer the Rider's question first.** "Who near me has this part?" After name and price, stock and distance are the most prominent facts (§13).
2. **Tone, not lines.** Surfaces separate by background tone and elevation. Lines exist only where they carry structure (§9).
3. **One brand colour.** Petrol marks the primary action, focus and the current location. Nothing competes with it. Featured and Premium are deliberately neutral.
4. **State is never colour alone.** Every status has a word, and an icon where space allows.
5. **Touch first.** Every surface uses touch density. Only the Owner desktop (1024px and up) opts into compact density.
6. **Promise only what the backend can back.** Freshness, stock confirmation, Verified and "Nearest in stock" stay hidden until the data supports them (§17).

## 2. Colour

Tailwind classes follow the token name: `--primary` gives `bg-primary`, `text-primary`, `border-primary` and so on.

### Surfaces and text

| Token                                       | Value     | Use                                                                                                                                                        |
| ------------------------------------------- | --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `--background`                              | `#EDF2F4` | Shared page ground, now used only by the auth screens. The Rider and Owner apps re-value it to white (§16c, §16d); the Owner desktop uses `#F1F2F3` (§16e) |
| `--card`, `--popover`                       | `#FFFFFF` | Cards, sheets, dialogs, menus, inputs                                                                                                                      |
| `--surface-muted`, `--muted`, `--secondary` | `#E5EDF0` | Tint: photo tiles, tags, steppers, segmented tracks, subtle buttons                                                                                        |
| `--secondary-hover`                         | `#DBE5E9` | Hover on tint                                                                                                                                              |
| `--hover`                                   | `#F5F8F9` | Row and card hover                                                                                                                                         |
| `--selected`                                | `#E9F2F5` | Selected table row                                                                                                                                         |
| `--foreground`                              | `#102229` | Ink: primary text                                                                                                                                          |
| `--muted-foreground`                        | `#47585F` | Secondary text and meta                                                                                                                                    |
| `--foreground-tertiary`                     | `#5C6C74` | Tertiary text and placeholders                                                                                                                             |

### Lines

| Token                       | Value     | Use                                                             |
| --------------------------- | --------- | --------------------------------------------------------------- |
| `--border`                  | `#E3E9EC` | Hairline: row separators only. Also the default `border` colour |
| `--rule`                    | `#D3DCE0` | Pinned table-header rule                                        |
| `--input`, `--input-border` | `#768893` | Input boundary, the one control that keeps a visible edge       |

### Brand

| Token                              | Value                 | Use                                                                                                                        |
| ---------------------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `--primary`                        | `#0E5266`             | Petrol: primary action, links, focus, current state                                                                        |
| `--primary-hover`                  | `#0A4252`             | Petrol deep: hover and pressed                                                                                             |
| `--primary-soft`                   | `#DDF0F2`             | Soft petrol, leaning toward aqua since the Meron brand pass (was `#DFECF1`): secondary buttons, info notices, selected nav |
| `--primary-soft-hover`             | `#D2E4EB`             | Hover on soft petrol                                                                                                       |
| `--primary-foreground`             | `#FFFFFF`             | Text on petrol                                                                                                             |
| `--ring`                           | `#0E5266`             | Focus rings and outlines                                                                                                   |
| `--accent` / `--accent-foreground` | `#E5EDF0` / `#102229` | **Neutral** keyboard/hover highlight in menus and selects (the shadcn convention). Not a brand accent. Copper is retired   |

### Status

| Token           | Value     | Soft fill                      | Use                          |
| --------------- | --------- | ------------------------------ | ---------------------------- |
| `--success`     | `#17774B` | `--success-soft` `#E5F3EA`     | In stock, saved, done        |
| `--warning`     | `#9C5400` | `--warning-soft` `#FDF0D8`     | Low stock, needs attention   |
| `--destructive` | `#B3261E` | `--destructive-soft` `#FBE9E9` | Out of stock, errors, delete |

The `*-foreground` partner of each is white, for solid fills.

### 2a. Brand accents (Meron)

Petrol stays the foundation: primary actions, focus, selection, the header bars and the logo's anchor. Aqua and coral are the brand's two accents. They bring warmth and recognition in a few deliberate places, without turning the app into a multicolour interface.

| Token                                              | Value     | Contrast                                   | Use                                                                    |
| -------------------------------------------------- | --------- | ------------------------------------------ | ---------------------------------------------------------------------- |
| `--brand-petrol`                                   | `#0E5266` | 8.7 on white                               | Fixed copy of petrol for the logo, so it never shifts with `--primary` |
| `--brand-aqua` (`bg-brand-aqua`)                   | `#7CC7CF` | ink on it 8.5; 4.5 on petrol; 2.1 on white | Fills carrying ink text, "done" progress, glyphs on petrol             |
| `--brand-aqua-soft`                                | `#E6F5F7` | ink on it 14                               | Quiet surfaces in illustrations                                        |
| `--brand-aqua-deep`                                | `#167A87` | 5.0 on white                               | An aqua glyph on a light surface, where aqua itself would be too pale  |
| `--brand-coral` (`bg-brand-coral`)                 | `#FF8A5B` | ink on it 7.1; 3.7 on petrol; 2.6 on white | Fills carrying ink text, never white text (2.3:1)                      |
| `--brand-coral-soft`                               | `#FFEEE6` | ink on it 14.5                             | Quiet surfaces in illustrations                                        |
| `--brand-coral-strong` (`text-brand-coral-strong`) | `#D9561F` | 4.0 on white                               | A coral glyph on a light surface. Used only for the saved bookmark     |

**Where the accents appear (and nowhere else without a decision):**

- **The logo** (`MeronLogo`, `MeronMark`, `MeronWordmark` in `src/components/brand/Meron.tsx`): headers, the Owner sidebar, auth, landing, error pages, onboarding, the public shop page, and the map pins.
- **Brand surfaces:** the petrol auth panels, the landing page, the Rider Discover band and the Owner Today band carry a large, quiet crop of the three modules (`ModulesWatermark`). It is tone on tone by default; `accent` lets the square show a trace of aqua (coral over petrol at low strength turns muddy, so the pill stays tone on tone).
- **Illustrations:** `EmptyState illustration` shows the three modules in colour for friendly "nothing here yet" moments only (no saved shops, first-use stock, all caught up). Errors, not-found and filtered "no match" states keep the plain glyph.
- **Interactions:** the unread count on the notification bell is coral with ink text; the saved bookmark fills coral-strong; the highlighted map pin turns coral; "done" steps in onboarding are aqua; the "Signing you in" loader lights the modules in turn (`MeronLoader`, `motion-safe` only); confetti uses petrol, aqua and coral.
- **Soft petrol** now leans toward aqua, so every selected state, secondary button and info notice carries a hint of the brand without any new class.

**Rules:**

1. **Accents are never a status.** Stock, success, warning and error keep their own tokens, words and icons (§10). Aqua and coral never colour a stock chip, a price, a quantity or a "Listed" line. Coral (hue 17°) is the accent nearest the amber and red tokens, so it never sits beside a status chip as a fill.
2. **Never as text on white.** Aqua is 2.1:1 and coral 2.6:1 on white. For a glyph on a light ground use `brand-aqua-deep` or `brand-coral-strong`; for a fill use ink text.
3. **Filled accents carry ink, not white:** `text-foreground` on `bg-brand-aqua` or `bg-brand-coral`.
4. **State is still not colour alone** (§10, §16). The saved bookmark also fills; "done" steps also show a check; the bell shows a number.
5. **Charts are unchanged.** The categorical slots in §2 are colour-vision-validated and the accents are not part of them. A single-series chart stays petrol.
6. **One accent per moment.** A surface shows the logo's three colours together, or one accent on its own, not several accents competing.

### Charts

| Token       | Value     | Use                                   |
| ----------- | --------- | ------------------------------------- |
| `--chart-1` | `#3096CB` | First series                          |
| `--chart-2` | `#5A43A4` | Second series                         |
| `--chart-3` | `#C04D6E` | Third series                          |
| `--chart-4` | `#6B7C85` | Neutral: "Other"                      |
| `--chart-5` | `#A7B4BA` | Neutral: comparison or baseline lines |

Assign 1–3 in this fixed order; never cycle them. A fourth or later series folds into "Other". Every chart with two or more series keeps a legend.

The three categorical slots were validated with a colour-vision-deficiency checker:

- worst pair under colour-blind simulation: ΔE 14.0 (all pairs);
- worst pair under normal vision: ΔE 21.8;
- each slot is at least 3:1 on white.

Petrol is not a categorical chart colour: it fails the categorical lightness band and merges with blue under colour-blind simulation. A chart with a single series has no identity to separate, so it is petrol (§16e).

### Contrast

All values are WCAG 2.x ratios of the implemented tokens.

| Pair                                                   | Ratio              | Requirement    |
| ------------------------------------------------------ | ------------------ | -------------- |
| Ink on white / background                              | 16.37 / 14.51      | 4.5            |
| Secondary text on white / background / tint            | 7.42 / 6.58 / 6.26 | 4.5            |
| Tertiary text on white / background / tint             | 5.45 / 4.83 / 4.60 | 4.5            |
| Petrol on white / background / soft petrol             | 8.69 / 7.70 / 7.37 | 4.5            |
| White on petrol                                        | 8.69               | 4.5            |
| Success / warning / destructive on white               | 5.56 / 5.70 / 6.54 | 4.5            |
| Success / warning / destructive on their soft fills    | 4.86 / 5.06 / 5.58 | 4.5            |
| Secondary text on each soft fill (notice descriptions) | 6.15–6.59          | 4.5            |
| Input boundary on white / background / tint            | 3.68 / 3.26 / 3.10 | 3.0 (non-text) |
| Focus ring on white / background                       | 8.69 / 7.70        | 3.0 (non-text) |
| Chart 1 / 2 / 3 on white                               | 3.31 / 7.57 / 4.64 | 3.0 (non-text) |

**Restrictions:**

- **Tertiary text never sits on the nav-highlight fill** (`--sidebar-accent` `#D9E8EE`): it reaches only 4.34:1. Use secondary text (5.91:1) or petrol there.
- **Tertiary text on soft petrol is the floor** (4.52:1). Don't put it on anything darker.

**Surface separation is tonal by design.** Card on background is 1.13:1 and the hairline on white is 1.23:1. Neither is meant to carry meaning. Cards rely on elevation (§4); interactive cards are identified by their content.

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

Shadows are tinted with petrol ink, `rgb(16 34 41)`.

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
| `--duration-base`  | 200ms                        | Rider interactions, dialogs                       |
| `--duration-sheet` | 260ms                        | Sheets and drawers                                |
| `ease-standard`    | `cubic-bezier(0.2, 0, 0, 1)` | Everything                                        |

Use them as `duration-(--duration-quick) ease-standard`.

**Where each duration is used (Phase 6):**

- **Small floating surfaces** (popover, dropdown and select lists, tooltips): `--duration-quick` both ways, standard easing.
- **Dialogs and alert dialogs:** open at `--duration-base`, leave at `--duration-quick`. The overlay uses the same pair.
- **Sheets and the phone notification sheet:** open at `--duration-sheet`, leave at `--duration-base`. The overlay follows the panel.
- **Content that changes in place** use `useEnterMotion` (`src/hooks/useEnterMotion.ts`), a Web Animation that fades (and optionally rises a few pixels) when a key changes. It remounts nothing, so queries, scroll, form state, signed photos and the map are untouched, and it is skipped under reduced motion (which a CSS rule cannot do for a Web Animation).
  - The Owner page area fades in on every navigation (8px rise below 1024px, fade only from 1024px). The sidebar and header are not part of it.
  - The Rider page area fades only. Part and Shop detail hold a fixed contact bar, which a transform on the container would displace while it plays.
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
- **Category icons:** `CategoryIcon` (`src/components/system/`) holds the nine categories from `src/lib/validation.ts` plus the Rider mark (`scooter`). They carry the `lucide` class, so they share the stroke.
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
| Segmented tabs (`TabsList` default)        | Petrol-filled segment, white semibold text, resting shadow, on a tint track       |
| Page tabs (`TabsList variant="underline"`) | 2px petrol underline, semibold ink text                                           |
| Table row                                  | `bg-selected` (via `data-state="selected"`)                                       |
| Select item                                | Semibold text plus a petrol check; the keyboard highlight is the neutral `accent` |
| Menu item                                  | Neutral `accent` highlight                                                        |
| Switch / radio                             | Petrol fill or petrol ring with a petrol dot                                      |
| Navigation item                            | Soft petrol pill, petrol text, heavier icon (shells, Phases 2/4/5)                |
| Filter chip                                | Petrol fill, white text (Phase 2)                                                 |

## 12. Components

### Primitives (`src/components/ui/`)

| Component                 | Treatment and API                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`                  | **Variants:**<br>• `default` (petrol);<br>• `secondary` (soft petrol);<br>• `subtle` (tint, e.g. Cancel);<br>• `ghost`;<br>• `destructive`;<br>• `destructiveGhost`;<br>• `link`.<br>**Sizes:** `default`, `sm`, `xs`, `lg`, `icon`, `iconSm`, all driven by the density tokens.<br>**Shape and behaviour:** radius `rounded-field`; no outlines; press scale only under `motion-safe`.<br>**Retired:** `accent` is removed; `outline` is a deprecated alias of `secondary` (§19) |
| `Input`, `Textarea`       | **Shape:** white field with a `border-input` edge, `rounded-field`, height `--control-height`.<br>**Text:** always 16px.<br>**Focus:** petrol border plus a soft 3px petrol ring.<br>**Invalid:** `aria-invalid` turns the border destructive.<br>**Disabled:** tint fill                                                                                                                                                                                                         |
| `Select`                  | **Trigger:** matches `Input`.<br>**List:** borderless, `shadow-sheet`, `rounded-touch`.<br>**Items:** at least 40px tall, `rounded-tag`; the checked item is semibold with a petrol check                                                                                                                                                                                                                                                                                         |
| `Card`                    | `rounded-card bg-card shadow-rest`, no border                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `Badge` (our **Tag**)     | **Shape:** `rounded-tag`, 12px semibold, no border or shadow.<br>**Variants:** `default` (petrol), `secondary` (tint), `brand` (soft petrol), `success`, `warning`, `destructive`; `outline` is deprecated                                                                                                                                                                                                                                                                        |
| `Tabs`                    | `TabsList variant="segmented"` (default) or `"underline"`; triggers inherit the variant (§11)                                                                                                                                                                                                                                                                                                                                                                                     |
| `Dialog`, `AlertDialog`   | **Shape:** `rounded-sheet`, `shadow-sheet`, no border, 16px side margin on phones.<br>**Overlay:** ink at 40%.<br>**Text:** titles use `font-title`.<br>**Actions:** `AlertDialogAction variant="destructive"` for destructive confirms; `AlertDialogCancel` is `subtle`                                                                                                                                                                                                          |
| `Drawer` (vaul), `Sheet`  | **Shape:** `shadow-sheet`, no border. The drawer is `rounded-t-sheet`. Top and bottom sheets round their inner edge; side sheets stay square.<br>**Motion:** sheet duration and standard easing.<br>**Drawer handle:** `bg-rule`                                                                                                                                                                                                                                                  |
| `Popover`, `DropdownMenu` | `rounded-touch`, `shadow-sheet`, no border; items `rounded-tag` with a neutral highlight; labels use `text-label`                                                                                                                                                                                                                                                                                                                                                                 |
| Toasts (`sonner`)         | `rounded-touch`, `shadow-sheet`, no border. The offsets above the new bottom bars are set when the shells change (Phase 2/4)                                                                                                                                                                                                                                                                                                                                                      |
| `Switch`                  | 40×24 track (tint with an `input` edge when off, petrol when on) and a white thumb. The hit area extends to 44px                                                                                                                                                                                                                                                                                                                                                                  |
| `RadioGroup`              | 20px ring in `border-input`, petrol when checked. The control's own hit area extends to 40px. Wrap each option in a full-row `Label` (as `PartEditor` does) for a 44px target                                                                                                                                                                                                                                                                                                     |
| `Skeleton`                | `bg-foreground/[0.07]`, `rounded-control`, pulse only under `motion-safe`                                                                                                                                                                                                                                                                                                                                                                                                         |
| `Table`                   | **Lines:** hairline row separators, no vertical lines.<br>**Header:** `text-label`, sticky inside the wrapper, with a `--rule` underline.<br>**Rows:** hover `bg-hover`, selected `bg-selected`.<br>**Pinned header:** pass `containerClassName` with a bounded height. If the rows hold no focusable controls, also pass `scrollLabel` so keyboard users can scroll the region                                                                                                   |

### App-level components (`src/components/`)

| Component                       | Treatment                                                                                                                                                                                                                                                                                                                         |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Notice`                        | Borderless soft status fill, icon plus title (§10)                                                                                                                                                                                                                                                                                |
| `EmptyState`                    | Resting card with a plain petrol glyph; no dashed border, no icon chip                                                                                                                                                                                                                                                            |
| `FormSection`                   | "Heading plus spacing": no card. Phones stack the heading above its fields; from `md` the heading takes its own column (13rem) beside them. Sections are divided by one hairline. Used by the part editor, Shop profile, Account and Onboarding (§16d). `panel` makes it a white panel from `lg`, heading above the fields (§16e) |
| `NotificationItem`              | Flat row for both roles (§16c): plain coloured glyph, hairline separator, unread as a petrol bar plus dot plus petrol time. The `audience` prop only decides where a row leads. The Owner card rows (resting cards, unread on soft petrol) were removed in Phase 6                                                                |
| `NotificationBell`              | The bell for both roles: a bottom sheet below 768px and a popover from 768px up (§16c). `CustomerNotificationButton` and `OwnerBell` are thin wrappers that name the audience                                                                                                                                                     |
| `NotificationGroups`            | Unread, Recent and Earlier as section labels followed by flat rows. Used by the bell panel and both notification pages                                                                                                                                                                                                            |
| `SearchEmpty`                   | Rider "No parts found": names the term, says only what was returned, and offers Clear filters, Clear search and Search within 50 km                                                                                                                                                                                               |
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
| `CategoryIcon`                   | Category glyphs plus the Rider mark (§8)                                                               |

`ContactActions` (Call, Viber, Directions, Facebook) is built in Phase 2 with the contact bar, because it carries the analytics tracking rules.

## 13. Answer line

The answer line is the Rider's answer: stock and distance on one line.

**Stock:**

- **"N in stock"** in the ok tone.
- **"N left"** in the warn tone, only when the shop's low-stock threshold is known. Search results don't return it, so they show the plain count.
- **"Out of stock"** in the bad tone.

**Distance:**

- **Format:** `formatDistance` gives "Under 100 m", whole tens of metres below 1 km, and one decimal in km above.
- **Unknown:** "Distance unavailable". Either the Rider's or the shop's location can be missing, so the wording blames neither.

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
  - The global `:focus-visible` style is a 2px petrol outline, offset 2px.
  - Components may replace it with a 2px petrol ring.
  - Never remove focus styling without a replacement.
- **Touch targets** are at least 44px on touch surfaces.
  - The switch extends its own hit area to 44px.
  - Radios reach 44px through a full-row label.
  - Compact controls are at least 24px.
- **16px input text** everywhere (§5).
- **State is never colour alone** (§10).
- **Reduced motion is honoured** (§7).
- **Real-device check (Phase 6):** a low-cost Android phone at low brightness. If cards blend into the background, deepen `--background` one step.

## 16a. Rider phone shell (Phase 2)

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

- **Tab bar:** Discover · Search · Saved · Account (decision 5; routes unchanged). The active item is a soft petrol pill with a heavier icon. It is hidden on Part and Shop detail (`isRiderDetailPath` in `src/lib/rider-paths.ts`), where the contact bar replaces it. The layout, the tab bar and the toast offsets all read that one function.
- **Contact bar** (`ContactBar`): sheet-radius top corners, `shadow-bar`, 50px buttons, insets applied at the bottom and both sides. Toasts sit above whichever bar is showing.
- **Top bars:** on the page background with no rule. They gain `shadow-topbar` once the page scrolls (Home, Search, Notifications).

**Components:**

- **`ContactActions`** (`src/components/customer/`): one implementation of Call, Viber, Directions and Facebook.
  - A channel the shop hasn't provided is not rendered (no disabled or dead links).
  - The first available channel is the primary action; Directions always exists because it falls back to an address search.
  - Tracking is unchanged: `call_click` only with a phone number, `viber_click` only with a Viber number, `direction_click` on every directions tap, nothing for Facebook.
  - `layout="bar"` is the phone row (Directions and Facebook become icon buttons with labels for assistive tech); `layout="grid"` is for desktop panels.
- **`PartResultCard`**: the one Rider part card (`layout="list"` for phones, `"grid"` for grids and shop inventory). It shows an answer line (stock and distance), fitment from `compatible_models`, and a category glyph when there is no photo. It replaces `PartListCard`, `PartProductCard` and `PartGridCard`.
- **`Chip`** (`src/components/system/`; the class helper is `chipClass` in `src/lib/chip.ts`, for link chips): 36px chip with a 44px hit area; selected is petrol fill with white text. Search uses chips for category and condition, writing the same URL params as the filter drawer.
- **`ShopCard`**: a tile for scrolling rows and a row for grouped lists (`GroupedListItem`). The saved state everywhere is a bookmark (`Bookmark` icon): Saved means shops.

**One tree:** Rider pages mount one responsive tree (`useIsDesktop`, breakpoint 1024px), not a hidden phone tree beside a desktop one. Authenticated routes are client-rendered (`ssr: false`), so the first render already knows the width. Don't use `useIsDesktop` in a server-rendered route without a hydration plan.

**Phone rules:**

- Search inputs use `inputMode="search"` and `enterKeyHint="search"`, and the return key dismisses the keyboard.
- Distance reads "Distance unavailable" when it can't be computed.
- Seller open status uses `computeOpenStatus` (`src/lib/shop-hours.ts`) with the viewer's device clock, as the shop page does.

## 16b. Rider desktop (Phase 3)

Desktop is `lg` (1024px) and up, under the same one-tree rule as the phone (§16a). Rider desktop uses touch density: only the Owner desktop goes compact.

**Width:** `rider-desktop-container` (`src/styles.css`) is 80rem with 2rem side padding. The header, the Search workspace, Home, Saved, Account and both detail pages share it, so their edges line up. Notifications is a reading list and centres a narrower column.

**Geometry tokens:** `--rider-desktop-nav-height` (64px) and `--rider-desktop-filterbar-height` (56px) position the sticky Search bars and the map panel.

**Header** (`CustomerDesktopNav`): solid petrol (§16c), with a `shadow-topbar` only once the page scrolls (not on Search, where the filter bar below casts it).

- Wordmark with the Rider mark, a search field, then Discover · Saved · Account and the notifications control. The field is the Search destination, so Search has no nav item. The active item is a white pill with petrol text and a heavier icon.
- `/` focuses the search field unless the Rider is already typing; the field shows the key as a hint.

**Search workspace** (`SearchWorkspace`):

- A sticky chip bar: Category, Condition, Within N km, Reset (only when a filter is active), Sort, and Hide/Show map. Each chip opens a radio menu (`DropdownMenu`), so arrow keys, Enter and Esc work. A chip is petrol-filled while its filter is active. Filters apply immediately and write the same URL params as before.
- Results and an inset map sit side by side (7:5), and the page scrolls normally. The map panel is sticky. The hovered or focused card raises, and its shop's pin is highlighted.
- With the map hidden the results become a 3-column (4 at `xl`) grid.
- **The map is mounted only while it is showing and there are results to plot, and its code is a separate chunk** (`LazyMapView`). Hide/Show is the Rider's choice, remembered in `localStorage` (`partsph:search-map-hidden`); `view=map` in the URL opens it. The `view` param is not written on desktop.
- Pins stay petrol with no counts (E2). Cluster markers are petrol; a cluster's number is how many shop pins it holds, not stock.
- The query, page size (20, or 100 for `view=map`), debounce, short-query rule and `search_appearance` effect still live in the page and are unchanged.

**Part Detail:** gallery and specification list on the left; title, price, stock line, fitment, and a seller panel (shop, distance, open status, every contact channel through `ContactActions layout="grid"`) on the right; description below the seller.

**Shop Detail:** a petrol identity band (logo, name, description, open status) continuing the header; the address, phone and full week of hours (today emphasised) and a sticky contact panel with Save overlap its lower edge; the inventory grid below. The "Back to home" footer link is dropped, as on phones.

**Home:** a calm header with the location and discovery lines and two actions, category tiles with their glyphs, recently listed parts, and an "Available nearby" rail. No hero band and no metric tiles.

**Saved:** horizontal shop cards (logo, name, distance, remove) in a 2/3-column grid.

**Account:** the identity block and the photo actions share one resting card.

## 16c. Rider ground, petrol and notifications

A tinted blue-gray Rider ground was tried and **rejected**: it made the app feel over-styled. The Rider app is **white + petrol + neutral gray + restrained status colours**, with the Meron brand accents (§2a) in the logo, illustrations and a few small interactions only.

**Rider ground: white.** The Rider layout adds `rider-ground` to `<html>` (removed on leaving the Rider app), which re-values a few tokens in `src/styles.css`. The Owner app takes the same values through `owner-ground` (§16d). Only the auth screens keep the shared pale blue-gray ground.

| Token                                       | Shared                  | Rider                                          |
| ------------------------------------------- | ----------------------- | ---------------------------------------------- |
| `--background`                              | `#EDF2F4`               | `#FFFFFF`                                      |
| `--surface-muted`, `--muted`, `--secondary` | `#E5EDF0`               | `#EFF1F2` (neutral gray)                       |
| `--hover`, `--selected`, `--border`         | blue-gray               | neutral gray (`#F6F7F8`, `#F1F4F5`, `#E3E6E8`) |
| `--elevation-rest/raised/sheet`             | soft petrol-ink shadows | the same recipe, a little firmer               |

`--primary-soft` is **unchanged**: it is for selected states and buttons, never for page sections or grouped content.

**White on white.** The borderless surface language is kept. Cards, tiles and panels separate from the white page through soft layered petrol-ink shadows (`shadow-rest`, `shadow-raised`, `shadow-sheet`), spacing, and neutral gray tints for photo tiles and subtle controls. **No outline is added around ordinary cards, category tiles, profile sections, notification groups or content panels.** Hairlines stay structural: input boundaries, list-row separators, true section dividers (the bell panel's footer), and focus and selected states.

**Where petrol is used.** Always solid colour, never a page tint:

- The desktop header bar and the phone Discover header and band. The content panel overlaps the band, as it does on Shop Detail.
- The desktop Shop Detail identity band.
- Selected states, primary actions and unread cues. The active nav item is a white pill with petrol text on the petrol bar.

**On petrol:**

- Focus rings are white with a petrol offset (`ring-primary-foreground ring-offset-primary`).
- The bell is a plain white glyph with a white count (`CustomerNotificationButton tone="onPetrol"`).
- Secondary text is `text-primary-foreground/85`, which is at least 6.5:1.

**No glass.** No translucent panels, no backdrop blur and no glossy gradients. Floating surfaces are solid white with `shadow-sheet`.

**Notifications are flat.** There are no cards inside cards.

- Grouping uses only what the data carries: read state and age (`groupNotifications`, `src/lib/notification-groups.ts`). **Unread** comes first whatever the age, then **Recent** (read, last 7 days), then **Earlier**. Empty groups are omitted.
- A group is a small section label (with its count) followed by rows. There is no group container.
- Rider rows (`NotificationItem audience="customer"`) sit directly on the surface that holds them, with a hairline between rows that starts at the text. A row is an icon, a title, supporting text and a timestamp.
- **Unread** is a 3px petrol bar on the leading edge, a dot, a petrol timestamp and a semibold title. Nothing is tinted. The Owner uses the same rows (Phase 6).
- **One bell, two roles (Phase 6).** `NotificationBell` serves Rider and Owner, so the two cannot drift. Below 768px it is a bottom sheet with a close button, safe-area padding and body scroll lock; from 768px it is a popover anchored to the bell. Escape and an outside click close it and focus returns to the bell. The panel mounts only while open, and the count and list read the one shared notifications query. A row that navigates closes the panel first.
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

**Navigation** (`BottomNav`, decision 5): **Today · Stock · Add · Shop · Account**, routes unchanged (`/dashboard`, `/inventory`, `/parts/new`, `/shop`, `/settings`). Add is a solid petrol pill (the primary task) inside the bar, not a floating button. Notifications are the `OwnerBell` in the header, which opens the shared notification panel (§16c) with an unread count capped at 9+; "See all notifications" opens `/notifications`. Plans sit under Account. Editing a part keeps Stock current; Insights keeps Today current. The desktop sidebar uses the same names.

**Header** (`AppShell`): the page background, no rule and no blur, with `shadow-topbar` once the page scrolls. Tablet widths use `md:` for content layout and keep the bottom bar; the sidebar takes over at `lg`.

**Today** (`/dashboard`, `TodayView`): a petrol identity band (logo, shop name, plan crown, bell) with a plain statement of whether the shop is listed in Rider search and why not.

- **Listed in Rider search** means the shop is switched on and at least one part is available with quantity above zero, exactly what the search function checks (the same wording as the desktop). It is shown only once the parts have loaded.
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

**Insights** (`/insights`): period selector (a segmented control), activity counts with trends, contact breakdown, the chart, top parts and inventory value. Under the period selector it says plainly that the numbers are raw counts that can repeat a Rider and that impressions are not logged consistently (E8).

**Plans:** the plan the seller is on carries a "Current plan" tag, and Premium sits one step higher (raised). No outlines. The demo disclaimers are unchanged word for word.

## 16e. Owner desktop (Phase 5)

The Shop Owner app at 1024px and up. It is a workspace, not a widened phone: a persistent sidebar, a neutral ground with white panels, and denser, more useful layouts. Phones and tablets are unchanged (§16d).

**Ground and panels.** `owner-ground` re-values tokens at `min-width: 64rem` only (`src/styles.css`):

| Token                                      | Below 1024px                    | 1024px and up                                               |
| ------------------------------------------ | ------------------------------- | ----------------------------------------------------------- |
| `--background`                             | `#FFFFFF`                       | `#F1F2F3`: very light, neutral, no blue                     |
| `--elevation-rest` / `-raised` / `-topbar` | the §16c white-on-white shadows | softer, with a 1px ring at 4%, because the ground now helps |

- Contrast of the text tokens on `#F1F2F3`: ink 14.6, secondary 6.6, tertiary 4.9, petrol 7.7, warning 5.1, destructive 5.9, success 5.0. White panel on ground is 1.12:1, so a panel is told apart by its shadow and by spacing, not by an outline.
- **A tint control never sits directly on the ground.** `--surface-muted` is almost the ground colour. Segmented tracks, steppers and tags go inside a white panel; a control that must sit on the ground (the Insights period selector) takes a white track and `shadow-rest` from `lg`.
- **Panels do not nest.** A panel holds headings, rows and fields. Lists inside a panel lose their own card (`GroupedList` with `lg:shadow-none lg:bg-transparent`, `FormSection panel`).
- Rider keeps its white ground and does not read these values. `rider-ground` is a separate class.

**Density.** `useOwnerGround` sets `data-density="compact"` on `<html>`, so portalled menus and dialogs match. The tokens apply from 1024px, so phones and tablets keep 46px controls. Text and inputs stay 16px.

**Width.** The page header and every page share one column: `max-w-[84rem]` with 2rem side padding (`owner-desktop-container`). Pages are multi-column inside it; reading lists (Notifications) cap at 48rem.

**Sidebar** (`OwnerSidebar`): 216px, or 72px collapsed (remembered in `localStorage`, `partsph:owner-sidebar-collapsed`). It sits on the ground with no panel, rule or shadow.

- Add part is the one primary button, above the list. Then Today · Stock; **Review**: Insights; **Manage**: Shop · Plans · Account. There is no Alerts entry: the header bell is the notifications entry point, with its unread count (Phase 6).
- Current item: soft petrol pill, petrol text, heavier icon (§11). Hover is a neutral 5% wash.
- The footer holds the shop name (from the cached shop query, so no extra request) and Collapse.
- Every Owner page has a "Skip to content" link, visible on focus.
- The Back chevron stays on desktop only where there is no tab-bar root (the part editor).

**Today** (`DesktopToday`): answers "what is happening, and what next?" in that order.

- **Identity and status panel:** logo, shop name, plan, address; and whether Riders can find the shop. The wording is **Listed in Rider search** / **Not listed in Rider search**, because that is exactly what the search function checks: the shop is switched on and a part is available with a quantity above zero. It does not say a Rider will find the shop, which depends on their radius and query.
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
- **Activity by day:** columns of one daily series at a time (Shop views · Part views · Search impressions) from `performance_series`. One series, so petrol and no legend; the y-axis starts at zero; ≤24px columns with a 4px rounded top; solid hairline grid; a text summary and a "View as table" twin. A series with no activity shows a sentence, not a flat chart.
- **Contact clicks:** call, Viber and directions, with a bar for each, plus shop saves.
- **Most viewed parts:** the existing top parts, ranked by part views, with a proportional bar and the metric in the heading.
- **Inventory:** stock status as one stacked bar (success, warning, destructive, with words and counts), listings by category, inventory value, and the no-photo count. It is the shop's state now; the product keeps no stock history, so there is no trend.

**Charts.** Single-series charts are petrol. A chart with two or more series uses the categorical slots in §2, in order, with a legend. Status colours appear only where the data is a status (stock state).

**Analytics wording** (E8 stays open): say what was recorded ("48 part views"), never what it means. No rates, conversion, demand, interest, sales, revenue or uplift. A comparison is a difference between two raw counts, named as such.

## 16f. Phase 6 hardening: empty states and wording

**Empty states** answer what is empty, why it might be, and what to do next, using the shared `EmptyState` (a compact one for a filtered result). They say only what the data returned and never imply stock.

| Screen                | State                            | Treatment                                                                                                                                                                |
| --------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Rider Search          | No results                       | `SearchEmpty`: names the term; Clear filters, Clear search, and Search within 50 km when the Rider has a location. The phone map view shows it instead of an empty map   |
| Rider Shop detail     | No parts, or no match            | "No parts available right now" points to the contact options (the Rider only sees parts the shop marked available). A filtered result offers "Clear search and category" |
| Rider Saved           | None                             | "No saved shops yet" with Find parts (saves are shops)                                                                                                                   |
| Notifications         | None                             | "You're all caught up" with what will appear there; both roles                                                                                                           |
| Owner Stock           | No parts at all                  | First-use state with Add part. No toolbar, count line or table; the warning notice is not stacked on it                                                                  |
| Owner Stock           | Filter or search matches nothing | A compact state with Show all parts and Clear search. Never the first-use state when parts exist                                                                         |
| Owner Today           | Nothing in the queue             | "Nothing needs attention right now". No score or grade                                                                                                                   |
| Owner Today, Insights | No activity                      | A sentence in place; no flat zero chart on phones                                                                                                                        |

**Wording.** The Owner says "Listed in Rider search" / "Not listed in Rider search" on phone, tablet and desktop, and in the Stock and Today notices. That is exactly the search condition (shop switched on, part available, quantity above zero). Shop status says "can appear in Rider search when a part is available".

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
  - Google Maps styling for the Map ID `partsph_map` lives in Google Cloud Console.
  - Changing it to the petrol palette is a later manual step.
  - Marker colours are in code (`MapView`): shop pins and cluster markers are petrol. The Google Cloud style on the Map ID is still the old one. Map behaviour can only be checked on the hosted preview, because the map does not run on localhost.
- **Browser chrome.** `theme-color` (`__root.tsx`) and the web manifest use petrol `#0E5266`; the manifest background is white (the Rider and Owner apps open on white).
- **PWA / installability (icons done in the Meron brand pass).** Present: `manifest.webmanifest` (name Meron, standalone, portrait, `id`, `start_url` and `scope` `/`, white background, petrol theme), `theme-color`, `viewport-fit=cover` with safe-area utilities, `apple-mobile-web-app-capable` and title, and the full icon set in `public/`: `favicon.svg`, `favicon.ico`, `favicon-16.png`, `favicon-32.png` (a larger mark for tiny sizes), `apple-touch-icon.png` (180, full-bleed), `icon-192.png` and `icon-512.png` (rounded, purpose `any`), and `icon-maskable-192.png` and `icon-maskable-512.png` (mark inside the 80% safe zone). The sources are in `brand-exploration/final/`. Status and remaining work:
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

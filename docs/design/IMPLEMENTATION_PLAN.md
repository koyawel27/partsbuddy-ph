# PartsPH design-system implementation plan

**Status:** approved 2026-10-06. Phases 0 to 5 are implemented; Phase 6 starts only after explicit approval.

**Design reference:** `docs/design/final-direction.html` (the approved "Petrol, refined" direction). Tokens, rules and code mapping: `docs/DESIGN_SYSTEM.md`, which wins where the two disagree.

**Scope:** apply the locked design system to the existing app:

- Keep the data model, route behaviour and the `customer` role exactly as they are.
- Don't ship prototype details the backend can't support yet.

---

## 1. Summary

**Approach.** Tokens first, then shared primitives, then screens, in six phases (§14).

- Each phase leaves the app buildable, because pushed commits sync to Lovable.
- Each phase is checked at phone, tablet and desktop widths before the next one starts.

**Why this is more than a token swap.** Most styling lives in screen files as utility classes, not in the primitives:

- About 640 border-related classes, 169 of them `border-border`.
- 355 hard-coded text sizes.
- 60 `variant="outline"` usages.
- 72 font weights (800/900) that never load.
- 23 copper `accent` uses.

Changing tokens alone would recolour the app but leave it boxed and inconsistent.

**Structural changes the approved design requires:**

1. On Part and Shop detail (phones), the contact bar replaces the tab bar. Today the contact dock sits on top of the tab bar.
2. The Owner desktop gets:
   - a dense stock table with a pinned header;
   - controls that appear on hover or keyboard focus;
   - keyboard shortcuts;
   - a docked editor beside the table.

   Today it is a grid-of-divs table with always-visible buttons, and editing happens on a separate page.

3. Owner **Today** becomes the dashboard's first screen; the charts move to **Insights**.
4. Rider desktop search becomes list and map side by side. Today it is a filter sidebar plus a grid, with the map as an alternative view.
5. Forms lose their nested bordered boxes.

**Held back, not faked** (§9):

- freshness wording and "Still in stock" / "Confirm" (E4);
- stock counts on map pins (E2);
- "Nearest in stock" (E1);
- the weekly Rider-interest sentence (E8);
- six prototype details this inspection found unsupported.

**Decisions:** §12 records the 17 approved decisions.

---

## 2. Ground rules for implementation

**Preserve exactly:**

- URLs and route guards.
- The `customer` role.
- The data model, and every query and mutation.
- Analytics events as they fire today: no new events and no changed conditions while E8 is open.
- Signed-URL helpers.
- Demo-billing disclaimers, word for word.

**Out of this workstream:**

- No migrations, RLS or backend changes. The E1, E2, E4 and E8 fixes are separate tracks (§9, §14).
- No new runtime dependencies. Dev tooling only with your approval (decision 13).

**Process:**

- `src/routeTree.gen.ts` changes only if you approve the `/insights` route (decision 6), and then only by regeneration, never by hand.
- Bun only. Git operations stay with the repository owner.
- If implementation exposes a real usability or accessibility problem in the locked design, I raise it rather than silently deviating. There is one already (§3.4).

---

## 3. The current implementation (facts from this inspection)

### 3.1 Foundations

- **Tokens** live in `src/styles.css`:
  - Background `#f6f8f9`, border `#dce3e8`, primary `#164e63`.
  - `accent` is copper `#d88912`.
  - Input border `#cbd5dc`, which is about 1.5:1 on white and fails WCAG 1.4.11.
- **Radius.** `--radius: 1rem`, and the project redefines `rounded-sm…4xl`. So `rounded-lg` is 16px, `rounded-xl` 20px and `rounded-2xl` 24px. Buttons and inputs are 20px; cards are 24px.
- **Copper highlights.** shadcn's `accent` colours the highlight in menus, selects, command lists and toggles, so those highlight in copper today (for example `ui/select.tsx:114`).
- **Shadows.** `--shadow-card`, `--shadow-raised` and `--shadow-overlay` exist, but are used as arbitrary values (`shadow-[var(--shadow-card)]`).
- **Fonts.** Inter is loaded from Google Fonts as static 400/500/600/700 (`src/routes/__root.tsx:213`).
  - 72 classes ask for 800/900, which the browser fakes.
  - The approved weight 650 needs the variable font.
- **Inputs** are 15px on phones and 14px from 768px (`ui/input.tsx`, `ui/textarea.tsx`), so iOS and iPadOS zoom on focus.
- **`theme-color`** is `#1565C0` in `__root.tsx` and `public/manifest.webmanifest`, not the brand petrol.
- **Dark mode.** `.dark` tokens exist, but no toggle is exposed.
- **Width caps.**
  - `app-container` caps every Owner page at 480px below 1024px.
  - The Rider nav and dock are capped at 48rem while Rider content is not.

### 3.2 Primitives in use (outside `ui/`)

| Primitive    | Files using it       |
| ------------ | -------------------- |
| card         | 10 (all Owner)       |
| skeleton     | 6                    |
| badge        | 4                    |
| select       | 4                    |
| alert-dialog | 4                    |
| switch       | 4                    |
| dialog       | 2 (demo billing)     |
| drawer       | 1 (Rider filters)    |
| radio-group  | 1 (editor condition) |
| tabs         | 1 (auth)             |

`table`, `sheet`, `dropdown-menu`, `popover` and `toggle` are not used anywhere.

### 3.3 Structure and behaviour

- **Two trees per Rider page.** Rider pages mount a mobile and a desktop tree together and hide one with CSS: Home, Search, Saved, Part detail and Shop detail. Every image is signed twice, and Search can mount two maps.
- **Owner shell.** Owner pages use `AppShell`: a sidebar at 1024px and up; below that, a 480px column with a bottom nav.
- **Inventory:**
  - Search, filter, sort and page are local state, reset after visiting the editor.
  - Only the Edit button opens a part.
  - There is no bulk selection and no per-part hide control. A database check forces availability to follow quantity.
- **Quantity −/+** sends an absolute value on every click (no debounce), and failures roll back silently (`useParts.ts:107-143`).
- **The editor** (`PartEditor.tsx:64-90`) resets the whole form whenever the part's data changes. Category, condition and models are set without dirty tracking, and there is no unsaved-changes guard.
- **Contact actions** (Call, Viber, Directions, Facebook) are copy-pasted six times, with different tracking. A missing channel renders `Button asChild disabled` on an `<a>`, which neither looks nor behaves disabled.
- **Keyboard.** The only keyboard handling in Owner code is Enter in the compatible-models field.
- **Tests.** There are none.
- **Baseline checks:**
  - Lint is red: 227 problems, of which 213 are Prettier formatting.
  - The type check couldn't run in the cloud session that wrote this plan, because `@types/google.maps` wasn't installed there.

### 3.4 The one change to the locked spec (approved as decision 9)

The prototype's Owner desktop inputs used 14.5px text. iPad in landscape reaches the desktop layout and zooms on any input under 16px.

So: 16px text in every input at both densities. Height and padding still shrink in compact density. This is an accessibility fix, not a new direction (decision 9).

---

## 4. Shared design-token changes (`src/styles.css`, `__root.tsx`, manifest)

Existing token names are kept wherever shadcn primitives depend on them, so changes flow through the primitives without renaming every consumer.

### 4.1 Colour

| Token                                       | Today                 | Final                  | Notes                                                                      |
| ------------------------------------------- | --------------------- | ---------------------- | -------------------------------------------------------------------------- |
| `--background`                              | `#f6f8f9`             | `#EDF2F4`              | One step deeper, so borderless cards separate by tone                      |
| `--foreground`                              | `#17212b`             | `#102229`              | Ink                                                                        |
| `--card`, `--popover`                       | `#ffffff`             | `#FFFFFF`              | Surface (unchanged)                                                        |
| `--surface-muted`, `--muted`, `--secondary` | `#edf2f4`             | `#E5EDF0`              | Tint: photo tiles, tags, steppers, neutral fills                           |
| `--muted-foreground`                        | `#64748b`             | `#47585F`              | Secondary text; today's value would fall below 4.5:1 on the new background |
| new `--foreground-tertiary`                 | —                     | `#5C6C74`              | Tertiary text, 4.8:1 on background                                         |
| `--border`                                  | `#dce3e8`             | `#E3E9EC`              | Hairline; only for structural lines                                        |
| new `--rule`                                | —                     | `#D3DCE0`              | Pinned table-header rule                                                   |
| `--input`, `--input-border`                 | `#cbd5dc`             | `#768893`              | Input boundary: 3.7:1 on white, 3.3:1 on background                        |
| `--primary` / `--primary-hover`             | `#164e63` / `#103b4a` | `#0E5266` / `#0A4252`  | Petrol / petrol deep                                                       |
| `--primary-soft`                            | `#e2eef1`             | `#DFECF1`              | Tonal buttons, active-tab pill, monograms                                  |
| `--accent` / `--accent-foreground`          | copper / `#17212b`    | `#F5F8F9` / `#102229`  | Becomes the neutral highlight that shadcn expects                          |
| `--accent-hover`, `--accent-soft`           | copper                | removed                | Only after the 23 app usages move to neutral tokens, in the same change    |
| `--success`                                 | `#287a4a`             | `#17774B`              | Available                                                                  |
| `--warning`                                 | `#8a5200`             | `#9C5400`              | Low stock                                                                  |
| `--destructive`                             | `#b63b3b`             | `#B3261E`              | Out of stock, destructive                                                  |
| `*-soft` status fills                       | as today              | kept                   | Re-check that text on them stays ≥4.5:1                                    |
| `--ring`                                    | `#268aa0`             | `#0E5266`              | Focus ring in petrol                                                       |
| new `--hover`                               | —                     | `#F5F8F9`              | Row and card hover                                                         |
| new `--selected`                            | —                     | `#E9F2F5`              | Selected table row                                                         |
| `--sidebar`                                 | `#ffffff`             | `#EDF2F4`              | Owner sidebar sits on the background                                       |
| `--sidebar-accent`                          | `#edf2f4`             | `#D9E8EE`              | Current nav item; also gets a 3px petrol bar                               |
| `--sidebar-border`                          | `#dce3e8`             | transparent            | No sidebar border                                                          |
| `--chart-1…5`                               | includes copper       | petrol ramp + neutrals | Insights chart only                                                        |
| `.dark` block                               | out of date           | untouched              | No dark toggle in V1; dark mode stays open                                 |

### 4.2 Other token groups

| Group      | Today                                        | Final                                                                                                                                                                                                                                                                                     |
| ---------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Radius     | `--radius` 16 with remapped `sm…4xl`         | Semantic tokens: `--radius-tag` 6, `--radius-control` 10, `--radius-touch` 12, `--radius-card` 16, `--radius-sheet` 20, plus `rounded-full`. Existing `rounded-*` usages are migrated component by component, not shifted globally; a global remap would silently change about 250 usages |
| Elevation  | `--shadow-card/raised/overlay` (neutral ink) | `--shadow-rest`, `--shadow-raised`, `--shadow-sheet`, `--shadow-bar`, using the approved petrol-ink values and exposed as `shadow-rest` etc. Old names alias the new ones during migration                                                                                                |
| Type       | arbitrary sizes; weights up to 900           | `@theme` text tokens (below); weights capped at 700                                                                                                                                                                                                                                       |
| Density    | none                                         | `[data-density="compact"]` on the Owner desktop shell switches control heights (46 → 38–40), radius (12 → 10), row heights and thumbnail sizes. Everything else stays at touch density                                                                                                    |
| Motion     | ad-hoc `duration-150`                        | `--ease-standard`; `--duration-quick` 100–160ms (Owner desktop); `--duration-base` 180–240ms (Rider); `--duration-sheet` 260ms. All of it respects `prefers-reduced-motion`                                                                                                               |
| Icons      | lucide default 2px                           | Global `.lucide { stroke-width: 1.75 }`; the active tab icon uses 2.25                                                                                                                                                                                                                    |
| Fonts      | static 400/500/600/700                       | `Inter:wght@400..700` (variable) plus preconnect. `font-extrabold`/`black` become 700; titles become 650                                                                                                                                                                                  |
| Brand meta | `theme-color #1565C0`                        | `#0E5266` in `__root.tsx` and the manifest                                                                                                                                                                                                                                                |
| Map        | cloud style on Map ID `partsph_map`          | Marker colours change in code. The petrol map palette lives in Google Cloud Console for that Map ID: an ops change, decision 15                                                                                                                                                           |

Type tokens:

| Role                 | Size / weight               |
| -------------------- | --------------------------- |
| Title                | 24 / 650 (Owner desktop 22) |
| Price on a part page | 30 / 700                    |
| List price           | 16 / 700                    |
| Part name            | 15 / 600 (dense 14)         |
| Meta                 | 13 (dense 12.5)             |
| Label                | 12 / 600                    |

---

## 5. Reusable component changes

### 5.1 shadcn primitives (`src/components/ui/`)

| Primitive                                   | Change                                                                                                                                                                                                                                                                                     | Notes                                                                                              |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `button.tsx`                                | **Variants:** `default` (petrol), `secondary` (soft petrol, no border), `subtle` (tint; replaces `outline`), `ghost`, `destructive`, `destructiveGhost`, `link`. `accent` is removed. **Sizes:** touch 46, contact bar 50, compact 38–40 through density. **Radius:** 12 touch, 10 compact | The 60 `outline` usages move to `secondary` or `subtle` case by case, including AlertDialog Cancel |
| `input.tsx`, `textarea.tsx`                 | 16px text, `#768893` border, petrol focus border plus a soft ring, radius 12/10, height 46/40                                                                                                                                                                                              |                                                                                                    |
| `select.tsx`                                | Trigger matches Input in height, border and radius; items highlight with the neutral `accent`                                                                                                                                                                                              | Today: `h-9`, a different border, copper highlight                                                 |
| `card.tsx`                                  | No border, `shadow-rest`, radius 16                                                                                                                                                                                                                                                        |                                                                                                    |
| `badge.tsx`                                 | Radius 6, no border or shadow; variants neutral, brand and status                                                                                                                                                                                                                          |                                                                                                    |
| `tabs.tsx`                                  | Add an `underline` variant (page tabs) and a `segmented` variant (petrol-filled active)                                                                                                                                                                                                    |                                                                                                    |
| `dialog`, `alert-dialog`, `drawer`, `sheet` | No border; radius 20; `shadow-sheet`; overlay ink at 40% instead of `black/80`; destructive confirm styled as destructive                                                                                                                                                                  |                                                                                                    |
| `switch`, `radio-group`                     | Petrol on-state; hit area of at least 44px through labels                                                                                                                                                                                                                                  |                                                                                                    |
| `skeleton.tsx`                              | Tint background; pulse only under `motion-safe`                                                                                                                                                                                                                                            |                                                                                                    |
| `sonner.tsx`                                | No border; `shadow-sheet`; offsets recomputed for the new bars                                                                                                                                                                                                                             |                                                                                                    |
| `dropdown-menu.tsx`, `popover.tsx`          | Restyled for the Owner row menu and the Rider desktop filter chips                                                                                                                                                                                                                         | Unused today                                                                                       |
| `table.tsx`                                 | Basis for the Owner desktop table                                                                                                                                                                                                                                                          | Unused today                                                                                       |

### 5.2 App-level shared components

| Component                                                                                                                 | Used by                       | Change                                                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `surface-card`, `section-title`, `page-title`, `meta-label` utilities                                                     | several                       | Map onto tokens; `surface-card` loses its border                                                                                                                  |
| `Notice`                                                                                                                  | Rider, Owner, auth, public    | Borderless, on a soft status fill                                                                                                                                 |
| `EmptyState`                                                                                                              | everywhere                    | Dashed border replaced by a tonal well                                                                                                                            |
| `FormSection`, `FormField`                                                                                                | editor, shop, settings        | A section becomes a heading plus spacing, not a bordered card; fields sit directly on the surface                                                                 |
| `NotificationItem`                                                                                                        | Rider + Owner                 | Rows inside a grouped card with inset separators; unread shown with soft petrol and a dot                                                                         |
| `DistanceBadge` / `StockBadge`                                                                                            | cards, part detail, inventory | Become parts of the answer line: stock as a dot plus a word, distance as text. E3 copy fix is decision 11                                                         |
| `FeaturedBadge`, `PremiumCrown`                                                                                           | search cards, dashboard       | Neutral styling, no copper (decision 3)                                                                                                                           |
| `FavoriteButton`, `SearchBar`, `CategoryChips`                                                                            | Rider                         | Tonal round button; bordered search field (it's an input); white chips with the resting shadow, selected chips petrol                                             |
| `PhotoCarousel`, `SignedImage`, `PhotoUploader`                                                                           | Rider, editor                 | Tinted tiles with no frames; signing calls unchanged                                                                                                              |
| `CustomerBottomNav`, `BottomNav`                                                                                          | shells                        | No top border; upward bar shadow; petrol pill and heavier active icon                                                                                             |
| `CustomerDesktopNav`, `OwnerSidebar`, `AppShell`                                                                          | shells                        | Bars on the background with no rule, plus a shadow only while content scrolls underneath. Sidebar on the background with a 3px current-item bar                   |
| `PartListCard`, `PartProductCard`, `PartGridCard`, `PartCard`, the public page's local card; `ShopCard`                   | Rider + Owner                 | The part cards become one component with list and grid layouts (photo tile; name and price; fitment; answer line; shop). `ShopCard` gets the matching shop layout |
| Insights components (`StatCard`, `AnalyticsCard`, `PerformanceChart`, `TopPartsList`, `TrendIndicator`, `PeriodSelector`) | dashboard                     | Restyle only; chart colours from the petrol ramp                                                                                                                  |
| Demo billing (`ListingBoostCard`, `PaywallModal`, `PlanCard`, `UpgradeModal`)                                             | Owner                         | Neutral styling; disclaimers kept word for word                                                                                                                   |
| `StepIndicator`                                                                                                           | onboarding                    | Petrol states                                                                                                                                                     |

**New shared pieces** (no data changes):

- **`ContactActions`:** one implementation of Call, Viber, Directions and Facebook with today's exact tracking rules.
- **`QuantityStepper`:** touch and compact sizes; replaces the two copies.
- **`AnswerLine`.**
- **`Tag`, `StatusText`, `PhotoTile`, `KeyHint`, `GroupedList`.**
- **`CategoryIcon`:** the nine real categories from `validation.ts` (they match the prototype's icon set exactly) plus the brand mark.

---

## 6. Rider screens affected

| Screen                     | Main files                                                                                        | Changes                                                                                                                                                                                                                                                                                                                                    | Must keep                                                                                                                                                                                   |
| -------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Shell**                  | `customer.tsx`, `CustomerBottomNav`, `CustomerDesktopNav`, `OfflineBanner`, `__root.tsx` (toasts) | New bars. Content width on tablets aligned with the 48rem nav (`rider-app-container` exists but is unused). Toast offsets and the z-index stack recomputed                                                                                                                                                                                 | Guards, unread and saved-count badges                                                                                                                                                       |
| **Search, phone**          | `customer.search.tsx`, `SearchBar`, `CategoryChips`, `PartListCard`, filter drawer                | Header on the background. Chips for category and condition only (no "In stock" chip). Card list with gaps. Answer line = stock · distance                                                                                                                                                                                                  | URL params, 300ms debounce, the one-character rule, nearest→newest fallback, Load more, "Updating results…", error states, drawer drafts, the `search_appearance` effect left exactly as is |
| **Search, desktop**        | same, plus `MapView`                                                                              | List and map side by side (decision 7). A chip bar with popovers replaces the sidebar. The hovered card is raised. Pins become petrol, without counts                                                                                                                                                                                      | The same params; filters still apply immediately; reset                                                                                                                                     |
| **Part detail**            | `customer.parts.$partId.tsx`, `PhotoCarousel`, `useCustomerShop.ts`                               | Photo with an overlapping panel; fitment tags; price and condition; stock line. Seller card with open status: this needs `operating_hours` added to the shop select, and the data already exists. Optional: a save-shop button in the seller card, using the existing favourite behaviour. Spec card. The contact bar replaces the tab bar | `part_view` once per id, back fallback, not-found, Directions URL rules, tracking conditions                                                                                                |
| **Shop detail**            | `customer.shops.$shopId.tsx`                                                                      | Contact bar replaces the tab bar; tonal sections; inventory cards                                                                                                                                                                                                                                                                          | `shop_view`, `q`/`category` params, hours logic, favourites                                                                                                                                 |
| **Home**                   | `customer.index.tsx`                                                                              | A calmer header within the system: no dot-pattern band and no "Nearby shops" metric tile. Chips, nearby shops, recent parts                                                                                                                                                                                                                | Location prompt, refresh, queries                                                                                                                                                           |
| **Saved**                  | `customer.favorites.tsx`                                                                          | Cards in the new style. Remove the `[&>a]` selector coupling to ShopCard                                                                                                                                                                                                                                                                   | Optimistic remove and Undo                                                                                                                                                                  |
| **Notifications, Profile** | `customer.notifications.tsx`, `customer.profile.tsx`                                              | Grouped lists; forms without boxes                                                                                                                                                                                                                                                                                                         | Mark all read, avatar flow, switch rollback, deactivate dialog                                                                                                                              |
| **Public shop page**       | `shops.$shopId.tsx`                                                                               | Restyle only                                                                                                                                                                                                                                                                                                                               | No tracking (as today); missing channels stay hidden                                                                                                                                        |
| **Landing, auth**          | `index.tsx`, `auth.tsx`                                                                           | Restyle. Remove the copper logo tile. Tabs use the `underline` variant                                                                                                                                                                                                                                                                     | Every auth flow, including lockout, confirm email, OAuth role intent and reactivation                                                                                                       |

---

## 7. Shop Owner screens affected

| Screen                                           | Main files                                                        | Changes                                                                                                                                                                                                                                                                                           | Must keep                                                                                                                                       |
| ------------------------------------------------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Shell**                                        | `AppShell`, `BottomNav`, `OwnerSidebar`                           | Drop the 480px cap: tablets get a fluid column up to about 720px. Bars in the new style. Sticky sidebar with groups and a persisted collapse. Density switch                                                                                                                                      | Guards, badge caps (9+ / 99+), `aria-current`                                                                                                   |
| **Today** (phone + desktop)                      | `dashboard.tsx`                                                   | Queue: Out of stock, Running low, No photo; all real data. Existing notices (location missing, not discoverable, free-plan limit). Quick restock. "Visible to Riders" status (shop open and at least one part in stock). Low/Out use Inventory's definitions; today the dashboard counts 0 as low | No-shop redirect to onboarding; the `/shop#location` link                                                                                       |
| **Insights**                                     | new `/insights` route, or a view inside `/dashboard` (decision 6) | Today's metrics, chart, top parts and period selector, restyled. Inventory value moves here                                                                                                                                                                                                       | One RPC call per period; trend rules                                                                                                            |
| **Stock, phone**                                 | `inventory.tsx`, `PartCard`                                       | Card rows, tonal stepper, filter chips with counts; state kept in the URL                                                                                                                                                                                                                         | Search fields, filters, sorts, page sizes 10/20, the last-available toast, the delete flow                                                      |
| **Stock, desktop**                               | `inventory.tsx`, `InventoryTableRow`                              | See §8                                                                                                                                                                                                                                                                                            | Same                                                                                                                                            |
| **Editor**                                       | `PartEditor`, `parts.new.tsx`, `parts.$id.tsx`                    | Form without boxes, segmented condition, tonal photo tiles, a "How Riders see it" preview. Panel mode on desktop                                                                                                                                                                                  | Schema and messages, photo rules (4 max, cover first, upload on save, cleanup), paywall on the free-plan limit, toasts, Boost card in edit mode |
| **Shop profile**                                 | `shop.tsx`, `OperatingHoursEditor`, `ShopLocationPicker`          | Sections without boxes; hours as a grouped list                                                                                                                                                                                                                                                   | Address-change guard, logo upload and cleanup, remove-location dialog, `is_active` saved on submit                                              |
| **Settings, Notifications, Pricing, Onboarding** | their routes                                                      | Restyle; demo disclaimers kept word for word                                                                                                                                                                                                                                                      | Toggles, deactivate RPC, mark all read, step logic                                                                                              |

---

## 8. Desktop-only behaviour (1024px and up)

**Shop Owner**

**Shell:**

- A sticky 216px sidebar with three groups (Shop / Insights / Account). Plans stays, under Account.
- Compact density everywhere in the Owner desktop.

**Stock table:**

- A semantic `<table>`. The header is pinned inside the table's own scroll area, which avoids the AppShell header, the OfflineBanner and the `overflow-hidden` wrapper that block `sticky` today.
- Hairline rows, about 46px tall, with 32px thumbnails.
- Columns: Part (name plus category · brand · condition) · Price · Stock · Status · actions. The prototype's "Updated" column is held back (E4).

**Row controls:**

- Hover or keyboard focus reveals the stepper and a row menu (Edit, Delete).
- On touch screens (`hover: none`) they are always visible.

**Tabs:**

- All · In stock · Low · Out · No photo, each with a count computed from the loaded parts.

**State in the URL:**

- `q`, `filter`, `sort`, `page`, `edit=<id>`, so returning from anywhere keeps the place.

**Docked editor:**

- `PartEditor` in panel mode. A row click or Enter opens it; Esc closes it.
- An unsaved-changes prompt appears when switching rows or closing.
- Phones, tablets and deep links (notifications, top parts) keep the full-page `/parts/$id`.
- "Add part" keeps `/parts/new` in this pass.

**Keyboard:**

- ↑/↓ move between rows; Enter edits; + / − change stock; / jumps to search; Esc closes.
- Active only while focus is in the table region, never while typing.
- Hints are shown under the table.

**Rider**

- **Search workspace:** list and map side by side, with an inset map panel and a "Hide map" control (decision 7).
- **Hover:** the hovered card is raised; an optional list↔map highlight.
- **Part and shop detail** keep their current two-column desktop structure, restyled.

### Mobile behaviour that must stay intact

- **Touch and input:** touch targets of at least 44px; 16px inputs; bottom safe areas.
- **Navigation:** the bottom tab bar on every non-detail screen; back fallbacks; deep links.
- **Contact:** contact actions with their current tracking; missing channels are hidden rather than shown as dead links.
- **Saved and search:** Saved and Undo; search drafts in the filter drawer; Load more; the list↔map switch.
- **Owner stock:** one-tap −/+ with optimistic update and rollback; the last-available warning; delete confirmation; photo rules; the sticky save bar in the editor.
- **Background behaviour:** notifications polling plus realtime; the offline banner.
- **Shop location:** location picker autocomplete.

---

## 9. Features that depend on E1/E2/E4/E8, and other unsupported prototype details

### 9.1 Held back until the backend fix lands

| Prototype element                                                                                                          | Depends on                                                                                                                                                | What ships now                                         | Backend work that unlocks it                                                                               |
| -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| "Updated today / 41 days ago" in the answer line, "call first", stale styling                                              | **E4.** `updated_at` changes on any write (including the −/+ stepper and migration backfills), isn't returned by search, and no stock-check column exists | Answer line = stock · distance                         | A `stock_checked_at` column plus a confirm action; return it from the search RPC and the part/shop selects |
| "Still in stock" (editor), "Confirm" (Today), "Not updated in 30+ days" (queue item and tab), the table's "Updated" column | **E4**                                                                                                                                                    | Not rendered                                           | Same                                                                                                       |
| Stock counts on map pins                                                                                                   | **E2.** Pins and shop counts come from the loaded rows (20, or 100 in map view; 60 for nearby shops)                                                      | Pins without counts                                    | A shop-level RPC with full available-part counts                                                           |
| "Nearest in stock" tag                                                                                                     | **E1.** Featured and Premium rows are ordered before the Rider's chosen sort, so the first row isn't reliably the nearest                                 | Not rendered                                           | Sort integrity in `search_parts_nearby`                                                                    |
| Weekly Rider-interest sentence                                                                                             | **E8.** Counts are raw and not de-duplicated, and impression logging is inconsistent                                                                      | Not rendered; Insights shows today's metrics unchanged | Distinct counting, de-duplication, server-side impressions                                                 |

### 9.2 Already in the app and touched by these findings

These are restyled as they are, and given no new prominence:

- the Featured badge and Premium-first ordering (E1);
- "N parts available" on shop cards (E2);
- Owner analytics (E8);
- the Verified tick (E7).

The Home "Nearby shops" metric tile (E2 data) disappears with the calmer Home header (decision 3).

### 9.3 Unsupported regardless of the E-findings (found in this inspection)

| Prototype detail                 | Reality                                                                              | What ships                                                                                         |
| -------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| "In stock" filter chip           | Search only returns parts with quantity > 0, so the chip would never change anything | Dropped                                                                                            |
| Bookmark on Part Detail          | Saved stores **shops**, not parts                                                    | Dropped. Optionally, a save-shop button in the seller card, using the existing favourite behaviour |
| "Malolos · within 10 km"         | No reverse geocoding exists; the app knows "Near you"                                | "Near you · 25 km", using the real radius                                                          |
| "Hide listing" in a row menu     | A database check forces availability to follow quantity                              | Row menu = Edit, Delete                                                                            |
| Low-stock colour on search cards | Search doesn't return `low_stock_threshold`                                          | A plain count on cards; low styling only where the threshold is loaded                             |
| "Under ₱500" / Price chip        | The search RPC supports price limits, but no UI does                                 | Optional new UI later (decision 17)                                                                |

Already removed in round 3: bulk-select checkboxes, because no bulk actions exist.

---

## 10. New frontend work (no schema change)

| Work                                                                                                             | Phase   | Size | Notes                                                                                                                                                      |
| ---------------------------------------------------------------------------------------------------------------- | ------- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CategoryIcon` set and the other new shared pieces                                                               | 1       | S    |                                                                                                                                                            |
| `ContactActions`, plus the contact bar replacing the tab bar on Part and Shop detail                             | 2       | M    | Hides missing channels (fixing the dead disabled anchors); tracking stays identical. Geometry variables, toast offsets and map height are updated together |
| One part-card component (the five part-card variants become one, with list and grid layouts); `ShopCard` matched | 2–3     | M    |                                                                                                                                                            |
| Mount only one tree (mobile or desktop) on Rider pages                                                           | 2       | M    | `ssr: false` makes a client media query safe. Halves image signing and stops a second map mounting (decision 10)                                           |
| Open status on Part Detail                                                                                       | 2       | S    | Add `operating_hours` to the part's shop select; reuse the shop page's `computeOpenStatus` (device time, as there)                                         |
| Scroll-linked bar shadows                                                                                        | 2, 4    | S    |                                                                                                                                                            |
| Rider desktop: split search, chip bar, popovers                                                                  | 3       | L    | Decision 7                                                                                                                                                 |
| Rider desktop: list↔map highlight                                                                                | 3       | S    | Optional                                                                                                                                                   |
| Today queue and quick restock                                                                                    | 4       | M    | Existing data and mutation                                                                                                                                 |
| Insights view                                                                                                    | 4       | S–M  | Decision 6                                                                                                                                                 |
| Owner tablet layout without the 480px cap                                                                        | 4       | M    | Fix layouts that assumed a 480px column                                                                                                                    |
| Forms without boxes (editor, shop, settings, hours)                                                              | 4       | M    |                                                                                                                                                            |
| Inventory state in the URL                                                                                       | 5       | S    | `validateSearch` on `/inventory`                                                                                                                           |
| Dense table, pinned header, hover/focus actions, row menu                                                        | 5       | L    |                                                                                                                                                            |
| Docked editor (panel mode)                                                                                       | 5       | L    | Dirty guard, single owner of quantity, reset fix (§11)                                                                                                     |
| Keyboard model and hints                                                                                         | 5       | M    |                                                                                                                                                            |
| "No photo" filter and tab counts                                                                                 | 5       | S    | Client-side                                                                                                                                                |
| Later, optional: photo framing guide, client-side crop and resize, undo for stock changes                        | after 6 | M    | Not required by the locked screens                                                                                                                         |

---

## 11. Regression risks

| Risk                                                                                                                     | Where                                                         | Mitigation                                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The global token change recolours everything at once: highlights, secondary text, borders, inputs                        | All screens                                                   | Phase 1 lands tokens, primitives and the copper migration together, verified by a full screenshot sweep before any screen work                                                                  |
| A radius remap would shift about 250 usages silently                                                                     | Everywhere                                                    | Semantic radius tokens; migrate per component                                                                                                                                                   |
| Borderless objects vanish on white surfaces                                                                              | Dialogs, sheets, Owner panels                                 | Rule: an object on white sits in a tint well, not on a shadow                                                                                                                                   |
| Bar geometry is spread over CSS variables, an inline map height, a `min-h` calc and toast offsets                        | Rider detail pages, search map                                | Change all four together. Test detail pages, toasts, map height, safe areas, and the on-screen keyboard                                                                                         |
| Analytics change by accident (E8)                                                                                        | The search effect's dependencies, contact buttons, favourites | Treat tracking calls as frozen. Compare analytics inserts in the network log before and after, journey by journey                                                                               |
| Two mounted trees drift apart or double-fetch                                                                            | Rider pages                                                   | Single-tree rendering, or parity checks if both stay                                                                                                                                            |
| **The docked editor saves a stale quantity**, overwriting a stock change made in the table                               | Owner desktop                                                 | The open part's quantity has one owner, the editor; that row's stepper is disabled. Save only changed fields, after fixing dirty tracking (category, condition and models aren't tracked today) |
| **The editor resets and loses edits** when the part refetches (window focus, staleTime 0). This can already happen today | Editor                                                        | Reset only when the part id changes or the form is untouched                                                                                                                                    |
| Rapid + / − (including key auto-repeat) sends absolute writes that can land out of order; failures are silent            | Stock                                                         | Coalesce per row (send the final value after about 400ms idle); show an error toast and roll back                                                                                               |
| The delete dialog closes before the delete finishes                                                                      | Stock                                                         | Pending state in the confirm dialog                                                                                                                                                             |
| Shortcut conflicts: inputs, screen-reader browse mode, Firefox's "/" quick find, keyboard layouts for "−"                | Owner desktop                                                 | Scope shortcuts to the focused table region; ignore them while typing; accept `-` and the numpad minus; visible hints                                                                           |
| Hover-only controls on touch laptops and tablets                                                                         | Owner desktop                                                 | Always visible when the device has no hover                                                                                                                                                     |
| Sticky header blocked by `overflow-hidden` and two `top-0` sticky elements                                               | Owner desktop                                                 | Make the header sticky inside the table's own scroll container                                                                                                                                  |
| Removing the 480px cap activates `sm:`/`md:` classes written for a 480px column                                          | Editor, dashboard, settings, Boost card                       | Check every Owner page at 768–1023px; use container queries where needed                                                                                                                        |
| The variable font changes text metrics; 72 extrabold/black usages                                                        | Everywhere                                                    | Map to 700/650; watch wrapping and truncation in the screenshot sweep                                                                                                                           |
| Type-token migration changes line heights                                                                                | Everywhere                                                    | Migrate per screen, with screenshots                                                                                                                                                            |
| Restyling map markers on a fragile marker lifecycle                                                                      | Search map                                                    | Verify on the hosted preview; leave the clusterer logic as it is                                                                                                                                |
| The split view loads Google Maps on every desktop search                                                                 | Cost                                                          | Decision 7                                                                                                                                                                                      |
| Prettier noise hides real diffs                                                                                          | All                                                           | Decision 12                                                                                                                                                                                     |
| No automated tests                                                                                                       | All                                                           | Screenshot and network checks every phase; optional Playwright (decision 13)                                                                                                                    |
| Pushed commits sync to Lovable                                                                                           | All                                                           | Every commit builds. Land the phases on a working branch and publish at milestones (Git stays with you)                                                                                         |

---

## 12. Approved decisions (2026-10-06)

1. **Freshness and stock confirmation:** held until E4 is implemented.
2. **Map-pin stock counts and "Nearest in stock":** held until E2 and E1 are implemented.
3. **Featured, Premium and Boost:** current behaviour kept, with neutral styling and no added prominence. E1 remains a separate product/backend issue that must be fixed before production launch.
4. **Verified badge:** hidden from Rider and public UI until PartsPH has a real shop-verification policy and workflow. The `shops.is_verified` field and backend capability stay.
5. **Navigation terminology:**
   - Rider: Discover · Search · Saved · Account.
   - Shop Owner: Today · Stock · Add · Shop · Account.
   - Notifications move to a header control.
6. **Insights:** a separate `/insights` route when Phase 4 is reached.
7. **Rider desktop:** the list + map workspace is approved for Phase 3. The map is lazy-loaded only when it is actually shown, so no Google Maps load is incurred unnecessarily.
8. **Owner table:** Category instead of Updated until E4 exists.
9. **Inputs:** 16px text at both touch and compact densities, to avoid iOS/iPadOS focus zoom.
10. **One Rider tree:** Rider pages mount one responsive tree, not hidden mobile and desktop trees, when that work is reached.
11. **Small correctness fixes**, applied when the affected code is touched:
    - E3 distance wording;
    - dead disabled contact links;
    - delete pending state;
    - visible quantity-update failures with rollback;
    - sidebar collapse persistence;
    - editor reset-on-refetch;
    - Low/Out dashboard definitions.
12. **Formatting:** no repository-wide Prettier rewrite. Only files touched by this implementation are formatted; unrelated formatting failures remain until a dedicated cleanup pass.
13. **QA tooling:** Playwright and axe-core are approved in principle, but unavailable registry or network access must not block the work. No runtime dependencies are added.
14. **Design reference:** stored in the repository (§13).
15. **Map palette:** the Google Cloud Map ID style change is a later manual operations step.
16. **Shops insert guard:** a separate, high-priority backend/security task, not part of this visual work.
17. **Price filter:** not added in this redesign pass.

---

## 13. Design reference (stored in the repository)

- `docs/design/final-direction.html`: the approved visual reference. Inter is embedded, so it renders offline. The approved amendments are listed at the top.
- `docs/DESIGN_SYSTEM.md`: the source of truth for tokens, rules, component treatments and their code names.
- `docs/design/IMPLEMENTATION_PLAN.md`: this plan.
- `docs/ROADMAP.md` §1.1 and §1.3: status notes.

---

## 14. Phased sequence

| Phase                                        | Goal                                                                     | Main files                                                                                           | Exit criteria                                                                                                                                                                                                 |
| -------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **0 · Prepare** (S)                          | No visual change                                                         | `docs/` (if approved); QA script (if approved)                                                       | Design reference stored; formatting baseline settled; baseline screenshots of every route at 390, 768, 1024, 1280 and 1440, for both roles                                                                    |
| **1 · Foundations** (L)                      | Tokens, fonts and primitives                                             | `styles.css`, `__root.tsx`, manifest, `components/ui/*`, shared components (§5.2), new shared pieces | Every route renders in the new palette without broken layouts; no copper anywhere; neutral highlights; contrast checks pass; lint clean on touched files; build passes                                        |
| **2 · Rider phone** (L)                      | §6, phone                                                                | Rider shell, Search, Part detail, Shop detail, Home, Saved, Notifications, Profile                   | Every Rider journey at 390 and 768 matches the reference treatment; analytics inserts unchanged per journey; image signing not increased                                                                      |
| **3 · Rider desktop** (M)                    | §6 and §8, desktop                                                       | Desktop nav, Search workspace, detail pages, Home, Saved, `MapView`                                  | Checks at 1024, 1280 and 1440; map behaviour verified on the hosted preview (Maps doesn't run locally)                                                                                                        |
| **4 · Owner phone and tablet** (L)           | §7                                                                       | Shell, Today, Insights, Stock list, Editor, Shop, Settings, Notifications, Pricing, Onboarding       | Every Owner journey at 390 and 768; tablet layouts verified; breakages at 768–1023 fixed                                                                                                                      |
| **5 · Owner desktop** (L)                    | §8, Owner                                                                | Sidebar, density, table, URL state, row controls, docked editor, keyboard                            | Keyboard-only stock management works end to end; no lost edits in the §11 race scenarios; screen-reader sanity check                                                                                          |
| **6 · Remaining surfaces and hardening** (M) | Landing, auth, public shop page, 404/error pages, cleanup, accessibility | Remaining routes; remove arbitrary sizes, the `outline` variant, copper tokens and unused utilities  | ROADMAP 1.2 accessibility baseline met; real-device QA: iOS Safari, and a low-cost Android phone at low brightness (if cards blend, deepen the background one step); PRODUCTION_READINESS and ROADMAP updated |

**Batch 1 notes (Phase 0 and Phase 1):**

- `ContactActions` is built in Phase 2 together with the contact bar. It carries tracking behaviour, so it should be written and checked journey by journey, not left as unused code in Phase 1.
- Decision 4 (hide the Verified badge) is applied in Phase 1, because it is one display gate (`src/lib/trust.ts`) used at each render site.
- The cloud session could not install dependencies (registry 403), so `bun run build` and a full type check must be run locally before Phase 2.

**Batch 1 implementation deviations (pending review).** `docs/DESIGN_SYSTEM.md` records the implemented values.

- **`--accent`** is `#E5EDF0` (tint), not `#F5F8F9`. At `#F5F8F9` the keyboard highlight in menus and selects is barely distinguishable from white.
- **Chart colours** are a validated categorical set (`#3096CB`, `#5A43A4`, `#C04D6E`, plus two neutrals), not a petrol ramp. The ramp failed the colour-vision-deficiency separation check.
- **`Button` and `Badge` `outline`** are kept as deprecated aliases (soft petrol and tint) instead of migrating the 60 call sites now. Each screen moves to `secondary` or `subtle` when it is redesigned.
- **`EmptyState`** is a resting card rather than a tonal well.
- **`FormSection`** is an interim borderless card until Phase 4.

**Phase 2 implementation notes (Rider phones and tablets).** `docs/DESIGN_SYSTEM.md` §16a records the result.

- **Open status on Part Detail:** `operating_hours` was added to the part's shop select (`usePublicPart`); the shop page's open-status function moved to `src/lib/shop-hours.ts` with identical semantics.
- **Saved icon:** a bookmark replaces the heart in the tab bar, the save button and Saved. It still saves shops.
- **Shop Detail:** the inline phone, Viber and Facebook text links are replaced by the contact bar. The phone number stays visible as text. The "Back to home" footer link is dropped on phones (the Back button keeps its fallback).
- **Account:** the Rider Profile screen is headed "Account" to match the tab bar.
- **Search map on phones:** the 24px page overscroll below the map is removed.
- **Desktop:** shared components changed, so the desktop trees take the new cards, contact actions and tokens, but their layouts are untouched until Phase 3.

**Phase 3 implementation notes (Rider desktop).** `docs/DESIGN_SYSTEM.md` §16b records the result.

- **Search workspace:** the chip bar uses radio menus (`DropdownMenu`) rather than popovers, for arrow-key navigation and typeahead. Hide/Show map is a local, remembered choice; the `view` param keeps its meaning (`view=map` opens the map and widens the first page to 100) but is not written on desktop. Only the first 20 results (or 100 for `view=map`) are pinned, as before.
- **Lazy map:** `MapView` is its own chunk behind `LazyMapView`, and is mounted only while visible with results to plot. The phone map uses the same wrapper.
- **`pins` is now memoised.** It used to be a new array every render, which re-ran the marker effect on every render; this only reduces effect runs.
- **Home:** the dark hero, the dot pattern and the "Nearby shops" / "Recent listings" metric tiles are gone (decision 3). "Open map" moved into the header.
- **Part and Shop Detail:** layouts rebuilt for desktop; mobile trees untouched. Shop Detail shows the full week of hours instead of a disclosure.
- **Unchanged on purpose:** every query, mutation and analytics call; the `search_appearance` effect; signed-image helpers; the map's marker lifecycle. The info window still reads "N parts", which counts loaded results (E2), because it is existing phone behaviour.

**Phase 3 visual refinement (white ground, petrol, flat notifications).** `docs/DESIGN_SYSTEM.md` §16c records the result. It changes presentation only: no routes, queries, mutations, analytics or map behaviour changed.

- A tinted blue-gray Rider ground and tinted sections were tried and rejected. The Rider app keeps a white ground through a scoped `rider-ground` class (the Owner app keeps the shared tokens until Phase 4). White cards separate by soft shadow and spacing, with no outlines on ordinary containers.
- The desktop header is solid petrol, and so are the phone Discover band and the desktop Shop Detail identity band.
- Notifications are grouped by read state and age (no invented categories) and are flat: no card inside the bell panel, no group cards on the page.
- Known limit: this was checked on localhost only. The live map was not checked.

**Phase 4 implementation notes (Owner phones and tablets).** `docs/DESIGN_SYSTEM.md` §16d records the result. No routes were removed, and no query, mutation or analytics call changed.

- **Shell:** the 480px cap is gone; the column is fluid up to 56rem. The tab bar is Today · Stock · Add · Shop · Account (decision 5), and notifications moved to a header bell that linked to `/notifications` (superseded in Phase 6: the bell opens the shared panel and the flat rows, and the sidebar Alerts entry is gone). The Owner app is on the white ground.
- **Today:** a petrol identity band with a "Visible to Riders" statement, a stock overview linking into Stock, and a Needs attention queue (Out, Low, No photo) with quick restock. It reads no analytics. Desktop keeps the previous dashboard (`DesktopDashboard`) until Phase 5.
- **Insights:** a new `/insights` route (decision 6) holds the period selector, activity counts, chart, top parts and inventory value, unchanged in meaning. It states that the counts are raw (E8). It is linked from Today; the desktop sidebar has no entry until Phase 5.
- **Stock:** one row component for phones and tablets (`PartRow`), a container query for the single-line tablet row, filter chips with counts, and the `filter` search param. The table is unchanged and mounts only at `lg`. The two screens share one definition of out, low and in (decision 11). Delete has a pending state and a failed stepper update shows a message (decision 11).
- **Editors:** `FormSection` is final (heading plus spacing). The part editor fills once per part id (decision 11, "editor reset-on-refetch"), and Shop profile does the same. Shop profile has a save bar above the tab bar that reports unsaved changes.
- **Not built from §7:** the "How Riders see it" preview in the editor. It needs a Rider-card preview that carries no shop or distance, and is better judged once the Rider card API is settled.
- **Small additions:** the desktop sidebar labels now match decision 5; `/inventory` accepts `?filter=`. The latter is the only piece of "Inventory state in the URL" (§10, Phase 5) that was pulled forward, because Today links to it.
- **Verified:** type-check, lint on touched files and the production build; 360, 390, 430, 768, 1023 and 1280 widths against a mocked Supabase (no real data was read or written); the Rider app still sets `rider-ground` and its own tab bar. Not verified: the hosted map, real photos, a real device.

**Phase 5 implementation notes (Owner desktop).** `docs/DESIGN_SYSTEM.md` §16e records the result. No route, query, mutation or analytics call changed, and there is no migration.

- **Ground:** a neutral `#F1F2F3` under white panels, for the Owner app from 1024px only (a scoped media block on `owner-ground`). Compact density is set on `<html>` by `useOwnerGround`. Rider and the Owner phone and tablet layouts are untouched.
- **Shell:** the sidebar sits on the ground with grouped items, an Insights entry (it had none), a persisted collapse (decision 11) and a skip link on every page.
- **Today:** `DesktopDashboard` is gone. `DesktopToday` leads with identity and whether the shop is listed, then the action queue with a compact Performance trend under it, and inventory counts with quick actions beside them. On phones the old Insights link became a small Last 7 days card (three raw counts, a sparkline, Open Insights) that shares the 7-day analytics request with Insights. The queue rules moved into `useAttentionQueue`, which the phone view uses too.
- **Stock:** a semantic table with header sort, hover and focus row controls and a keyboard model (§16e). One tree: the touch rows still mount only below 1024px.
- **Editor, Shop, Account, Plans:** panels on the neutral ground with a supporting column and a pinned save panel; the phone and tablet arrangements are the same elements in their previous order.
- **Insights:** a desktop layout on `/insights` (phones keep theirs). New single-series column chart with a table twin; stacked stock-status bar and a by-category list from the parts list.
- **Not built from §8:** the docked editor beside the table (and with it `edit=<id>` in the URL, the dirty guard and the single-owner quantity rules of §11). The full-page editor was redesigned for desktop instead; the docked editor needs the unsaved-changes and stale-quantity work first and stays on the roadmap. `q`, `sort` and `page` still live in memory.
- **Not built:** the "How Riders see it" preview (still waiting on the Rider card API), a "No photo" stock filter, and any analytics beyond the existing summary: no conversion, demand, per-part contact counts, per-day contact clicks, previous-period daily overlay or stock history, because the data does not exist or is not reliable (E8).
- **Wording:** Today now says "Listed in Rider search". The phone Today said "Visible to Riders" (approved in Phase 4) for the same condition; Phase 6 aligned it to "Listed in Rider search".
- **Verified:** type-check, lint on touched files and the production build; 360, 390, 430, 768, 1023, 1024, 1280, 1440 and 1600 against a mocked Supabase (no real data was read or written); keyboard model, request counts and reduced motion. Not verified: the hosted map, real photos, a real device or screen reader.

**Phase 6 implementation notes (hardening).** `docs/DESIGN_SYSTEM.md` §7, §16c, §16f and §20 record the result. No route, query, mutation or analytics call changed, and there is no migration.

- **One bell for both roles.** `NotificationBell` replaces the Rider-only panel; `OwnerBell` is no longer a link. The Owner bell is in every Owner desktop header (it did not exist on desktop) and in the phone and tablet header. The Owner notification rows became flat (the card rows were removed) and the Notifications page groups them like the Rider's. **The desktop sidebar's Alerts entry was removed**: the bell is the entry point, and "See all notifications" opens the page.
- **Empty states** (§16f): Rider Search (with real recovery actions), Shop detail, Owner Stock first-use and filtered, Today and Insights no-activity. The mobile phone map no longer shows a blank map for zero results.
- **Motion** (§7): a token-based duration for every floating surface; an in-place fade for page content (`useEnterMotion`); list and chart settles on filter, sort and series changes; a content fade for skeleton-to-content.
- **Fix found on the way:** each Owner page mounts its own shell, so the sidebar read its collapsed preference after mount and animated shut on every navigation. It now reads it on the first render. Making the Owner shell a persistent layout route (so the sidebar and header never remount) is still open.
- **Wording:** Owner phone and desktop both say "Listed in Rider search" (§16f).
- **Cleanup:** the unreachable `/alerts` component is gone (the route only redirects); the 404, error and profile-missing screens use the design-system styling.
- **Left open, by decision:** PWA icons, manifest colours and a service worker (§20) wait for the branding/PWA packaging pass. Hosted Google Maps, Google OAuth, a real device, and a real screen reader were not available and remain manual checks. `ShopLocationPicker` formatting debt and the remaining legacy `outline` button variants are unchanged.

**Backend tracks**, run separately, each needing migrations, an RLS review and your approval:

- E1: sort integrity;
- E2: shop-level counts;
- E4: stock confirmation;
- E8: trustworthy analytics;
- the shops insert guard.

When one lands, its held-back UI from §9 is switched on in a small follow-up change.

---

## 15. Verification

**Every change:**

- `bun run lint`, with no new problems in the files touched.
- `bunx tsc --noEmit`, with all dependencies installed (`bun install`).
- `bun run build`.

**Every phase:**

- **Screenshots:** a matrix at 390×844, 768×1024, 1024×768, 1280×800 and 1440×900, for every route and both roles, compared against the baseline and the reference.
- **Keyboard and focus:** a keyboard walkthrough; focus visibility.
- **Contrast:** spot checks against §4.1.
- **Reduced motion:** checked.
- **Network:** confirm analytics inserts and signed-URL requests did not increase.

**Hosted preview** (Lovable) for Google Maps and Google OAuth, which don't run on localhost.

**Real devices** at the end of Phases 2, 4 and 6.

---

## 16. Non-frontend findings from this inspection (outside this workstream)

**Security.** `shops` has no insert-time guard.

- The trusted-field trigger (`shops_prevent_trusted_change`, `supabase/migrations/20260728032125_…sql`) runs `BEFORE UPDATE` only.
- The insert policy checks only ownership and active status.
- So a direct API insert can create a shop with `subscription_tier = 'premium'` or `is_verified = true`. The `AFTER INSERT` trigger then copies the tier into `subscriptions`.
- Fix: a `BEFORE INSERT` guard mirroring the update guard, in a new migration.
- Approved as a separate, high-priority backend/security task (decision 16).

**Boost.** Owners can insert and update `featured_listings` freely: any end date, unlimited boosts. This belongs to roadmap Phase 4.

**Premium** never expires, because there is no expiry job. Also Phase 4.

**Analytics** (E8 track):

- Inserts accept any shop or part from any active user.
- `analytics_events.part_id` cascades on delete, so deleting a part erases its history.

**Storage.**

- `shop-logos` and `part-photos` aren't defined in migrations.
- Their read policies have no role restriction.

This needs a security/E5 review.

**Search RPC** (E1 track): no server cap on `page_size`, and no unique tiebreaker for stable pagination.

**Generated Supabase types** are out of sync with the latest migration (`facebook_url`). Regenerate them in a backend change.

**`/alerts`** is a dead route that always redirects. It's harmless and can be removed later.

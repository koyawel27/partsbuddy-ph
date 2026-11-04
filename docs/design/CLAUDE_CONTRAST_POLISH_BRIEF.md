# Claude / Opus task: Partrove colour and contrast polish

**Owner direction, 2026-11-04:** make the app feel more alive, with more colour
and clearer contrast on **mobile and desktop**, while keeping its clean Partrove
identity. The concern is the large uninterrupted white areas, not a request to
replace the product or rebuild its journeys.

**Acceptance update, 2026-11-04:** the owner approved D1–D3 after the local
contrast review: keep the Workshop canvas, implement the black phone/tablet
Discover band and yellow Customer active-tab pill. These are now implemented
locally; this update supersedes the earlier proposal-only treatment of those
specific rules below. See `docs/DESIGN_SYSTEM.md` §16h for current roles.

**Milestone accepted, 2026-11-04:** the owner judged the combined implemented
direction a pass. Preserve this baseline. Next are real-phone/installed-app
acceptance and demo-photo cleanup; final sync/disconnection remain deferred.

**Work order:** local visual polish and cleanup now. The owner will decide when
they are satisfied. Final Lovable source sync and disconnection happen later,
after that decision; they are not part of this task.

**Later follow-up to retain:** roadmap item 1.6 queues the Partrove funnel and
new promo/walkthrough video after app polish/cleanup. The owner currently has a
two-page PartsPH funnel in TrajectifyHub (a GHL-like white-label platform) and
will decide whether to update it or create a new one. Record footage after the
UI is accepted. Funnel/video production is separate from this visual task.

## Start from the working product

Read `AGENTS.md`, `CLAUDE.md`, `docs/PRODUCT.md`, `docs/ROADMAP.md`,
`docs/PRODUCTION_READINESS.md` and `docs/DESIGN_SYSTEM.md`. Use the latest dated
sections of `docs/LOVABLE_MIGRATION_READINESS.md` for migration status.
`docs/design/final-direction.html` and the earlier implementation plan contain
historical Petrol/Meron decisions; they are not the current colour authority.

Inspect current Git status and existing diffs before editing. At handoff the
branch is `feat/partrove-rebrand`, based on checkpoint `d682f1a`, with substantial
uncommitted migration work. Preserve it. Do not restore old dependencies,
overwrite unrelated changes or treat HEAD alone as the current implementation.

The default `bun run dev` / `bun run build` now use native React/TanStack/Nitro
and owned Supabase. The cleaned build is hosted at https://partrove.vercel.app
for the OJT presentation. Fresh local and hosted Google sign-in, Owner/shop
preservation, Maps preview and public photos were verified on 2026-11-04.
This is a real ongoing product; presentation hosting does not make it disposable.

Use the **current local build** for before/after comparisons. The old
`partsph.lovable.app` deployment is not a reliable visual baseline. Localhost
and Vercel share the owned backend: local UI testing does not make its data
disposable. Never record keys, auth tokens or private recovery files in output.

## Diagnose the actual surfaces

Start with Customer Discover/Search and Owner Today/Stock at phone and desktop
widths. Then check shared effects on public shop/part details, forms, auth,
navigation, notifications and empty/photo-placeholder states. Separate visual
polish from any structural/product issue you discover.

Concrete source findings to verify before changing anything:

- `src/styles.css`: the shared canvas is `#F7F6F2`, cards are white and muted
  surfaces are `#F0EFEA`. But `:root.rider-ground` and `:root.owner-ground`
  override the canvas to white. Owner desktop alone restores the warm canvas
  at `64rem`. Changing only the root token will miss those overrides.
- `docs/DESIGN_SYSTEM.md` sections 2a and 16c–16e intentionally prescribe white
  Customer headers, borderless cards and restricted brand yellow. A blue-gray
  Customer canvas was previously tried and rejected as over-styled. Address
  the new feedback deliberately rather than resurrecting that rejected design.
- Customer Discover combines white headers, sections and cards; inspect
  `src/routes/_authenticated/customer.index.tsx`,
  `src/components/customer/CustomerDesktopNav.tsx`, `PartResultCard.tsx` and
  `ShopCard.tsx`. Search also uses `customer.search.tsx`, `SearchWorkspace.tsx`
  and the shared chips/map controls.
- Owner surfaces use `src/components/owner/TodayView.tsx`, `DesktopToday.tsx`,
  `src/components/AppShell.tsx`, `src/components/OwnerSidebar.tsx` and the
  authenticated inventory route. The existing dark mobile Today band already
  provides contrast; preserve useful hierarchy instead of recolouring all areas.
- Public shop and Customer part detail live in `src/routes/shops.$shopId.tsx`
  and `src/routes/_authenticated/customer.parts.$partId.tsx`.

## Design and implementation direction

Give a concise diagnosis and one recommended direction, explaining what each
surface/colour is for. Aim for visibly clearer canvas/card/section separation,
stronger navigation and action hierarchy, and a warmer, more lively composition
with real product photography. A larger shadow everywhere is not a complete
answer to the owner's request for more colour and life.

Preserve the approved Bolt Pin and machined wordmark artwork, typography and
recognizable Zinc Signal identity: Primary Black `#1E1F22`, Signal Yellow
`#F4B400`. Do not redraw the logo or retype its wordmark.

The existing rule limits yellow fill to the logo tile, app icon and active map
marker. Yellow is not a stock/status colour and must not become text on a light
ground. The owner has requested a contrast review, but has not selected a new
palette or expanded yellow usage. If your recommendation changes the explicit
white-header/ground rules, adds a supporting hue or expands brand-yellow roles,
show the exact proposed colours, roles and affected screens as a **design
decision for owner review**, rather than silently treating it as approved.
Continue useful compatible work without turning that decision into a full rewrite.

For refinements within the accepted direction, proceed with bounded local
implementation. Use shared tokens/primitives first, with deliberate component
treatments where different content roles need them. Review Customer and Owner
together before extending the treatment to other surfaces. Do not add a dark-mode
system, decorative chart data, coloured category rainbows or unrelated layout
changes to manufacture visual variety.

Keep success/warning/error colours semantic and use labels/icons alongside
colour. Distinguish readable text/control contrast from subtle decorative
surface separation: the existing low-contrast canvas/card pairing is a hierarchy
choice, not by itself proof of an accessibility failure. Measure actual new
foreground/background pairs, including hover, selected, disabled and focus states.

## Behaviour and data to preserve

- Customer role identifier `customer`; Owner role and existing account selection.
- Search URL filters/sort/list-map state, back navigation and scroll restoration.
- Favorites, photo signing/carousels, real Maps markers and contact actions.
- Owner inventory, stock meanings, unsaved-change protection and form validation.
- Accessible names, keyboard focus, sheets/dialogs, sticky bars and safe-area space.
- Network-only dynamic/auth/inventory behaviour and the existing PWA update policy.

Do not change authentication, database/schema/RLS, provider settings, inventory,
shop details or real stock just to test styling. Use existing content read-only;
Nep's Demo Parts already has 12 photographed listings. Exercise empty/error states
with temporary local fixtures or request interception where needed, never by
deleting shared records. Do not expose contact details unnecessarily in artifacts.

## Optional reference: Appllama, adapted to this web app

The owner suggested [Appllama's skills](https://github.com/Appllama/appllama-skills)
as a way to improve mobile app feel while retaining a strong desktop web app.
Reviewed on 2026-11-04: the design skill targets Expo/React Native and Apple HIG;
its research companion uses the Appllama MCP. The repository is MIT-licensed and
the design skill can be used without that connection. The
[MCP requires Pro](https://appllama.io/mcp); it is optional for this work.

Borrow the relevant principles: comfortable touch targets, coherent navigation
and back behaviour, appropriate sheets, prompt press feedback, retained user
context, keyboard-aware layouts, meaningful loading/error states and reviewing
whole interactions rather than judging screenshots alone. Translate them into
the existing React DOM/TanStack/Radix/Vaul/Embla stack and browser conventions.

Do not import the skill wholesale as overriding project instructions. Its Expo
libraries, native controls/SF Symbols, mandatory dark mode, simulator workflow
and fixed accent rules are not requirements for Partrove. Do not introduce a
native rewrite, new router, wrapper or dependency simply to satisfy that skill.
Desktop still needs deliberate layouts, keyboard/mouse behaviour and efficient
use of space, rather than enlarged phone screens. An app-like mobile web UI is
the goal here; native OS integration would be a separate product decision.

Use a few relevant discovery, inventory or local-shopping references when they
answer a concrete design question. Revenue rankings are inspiration, not proof
that a pattern fits Partrove. No installation, connector or subscription has
been set up by preparing this brief, and none is a prerequisite to proceed.

## Review and completion evidence

Capture comparable before/after views at approximately 390px, 768px and 1440px;
also check 360px for clipping. Cover populated and no-photo/empty states, visible
focus/selection and meaningful status colours. Wait for loading to finish before
using a screenshot as the completed screen. Browser widths do not establish real
device touch, installed-PWA or physical safe-area acceptance.

For implemented changes, run type checking, lint on affected files, the existing
unsaved-change and service-worker regression tests, and `bun run build`. Use the
repository's existing test tooling; do not add tests that merely restate colour
values. Check the changed journeys in the browser without saving shared data.
Report any unavailable authenticated/browser checks honestly.

Deliver a concise rationale, changed token/role table, representative screenshots,
exact checks/results and remaining design decisions. Update the design system and
roadmap to match what was actually accepted and implemented, distinguishing
proposals from completed work. Keep generated route-tree noise out of the diff.

This task authorizes local visual work and its documentation. It does not
authorize commits, pushes, deployment, final Lovable sync/disconnection,
unpublishing, account/billing changes or old-backend removal. Finish with a local
reviewable result; the owner decides when cleanup/polish is done.

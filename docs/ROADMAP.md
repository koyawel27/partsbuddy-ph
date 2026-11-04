# Partrove Product Roadmap

> **Roadmap baseline:** 2026-10-06  
> **Goal:** Move from the current functional product foundation to a reliable, supportable, production Partrove v1.0, then continue post-launch development.

This roadmap intentionally uses a **production product** standard rather than an MVP standard.

## Status Legend

- **DONE** — implemented and already exercised substantially.
- **IN PROGRESS** — current or near-current work.
- **PARTIAL** — foundation exists, but production completion requires more work.
- **PLANNED** — not yet implemented or not yet audited deeply enough to call complete.

## Phase 0 — Functional Product Foundation

**Status: DONE / PARTIAL depending on subsystem**

The following foundation exists today:

- Authentication and role separation.
- Customer and Shop Owner experiences.
- Shop onboarding and profiles.
- Inventory management.
- Part photos and private storage helpers.
- Nearby search and Google Maps discovery.
- Part and shop details.
- Favorites/saved shops.
- Notifications.
- Account deactivation/reactivation.
- Password recovery.
- Shop analytics.
- Low-stock alerts.
- Public shop pages.
- Responsive Customer, Shop Owner, auth, public, and error-state layouts.
- Demo Premium/Boost concepts.

Remaining Phase 0 cleanup:

- Final visual inspection of Shop Owner onboarding in a fresh onboarding state.
- Final full published regression after the latest responsive work.
- Remove or resolve any stale product copy that still describes Partrove as merely an MVP.

## Phase 1 — Product Coherence, UI/UX, Accessibility, and Brand

**Status: IN PROGRESS**

### 1.1 Independent UI/UX audit

**Status: DONE** (2026-10-06). The page-by-page audit is complete. Its findings and the resulting implementation plan are in `docs/design/IMPLEMENTATION_PLAN.md`; backend-dependent findings (E1–E8) are tracked in its §9 and §16.

Run a page-by-page mobile and desktop audit with a capable independent reviewer such as Claude Opus.

Audit:

- information hierarchy,
- spacing and density,
- typography,
- component consistency,
- navigation clarity,
- loading/error/empty states,
- long-content handling,
- touch targets,
- keyboard behavior,
- responsive transitions,
- desktop use of space,
- and unnecessary duplication.

The audit must preserve working functionality and must not invent unsupported features.

### 1.2 Accessibility pass

**Status: PLANNED.** The design-system tokens are contrast-checked (`docs/DESIGN_SYSTEM.md`). The full pass is Phase 6 of `docs/design/IMPLEMENTATION_PLAN.md`.

Target a practical WCAG 2.2 AA baseline where applicable:

- keyboard navigation,
- visible focus,
- semantic controls,
- labels and descriptions,
- contrast,
- reduced-motion behavior where needed,
- alt text,
- dialog/popover behavior,
- form error accessibility,
- and screen-reader sanity checks.

### 1.3 Final brand system

**Status: MOSTLY DONE (rebranded 2026-10-29).** The product is now **Partrove**: the Round 3 Bolt Pin symbol, the Round 8 Candidate B machined wordmark and the Round 7 Zinc Signal colours (Primary Black `#1E1F22`, Signal Yellow `#F4B400`) replace the Meron identity (Modules symbol, Cut wordmark, petrol/aqua/coral), which is preserved at the Git tag `checkpoint/pre-partrove-rebrand`. Scope widened from motorcycle parts to motorcycle **and car** parts, and the user-facing "Customer" became "Customer".

- source package: `E:\Projects\partrove-brand-mockups\partrove-final-brand` (brand guide v1.0);
- tokens, rules and code mapping: `docs/DESIGN_SYSTEM.md`, `src/components/brand/Partrove.tsx`;
- earlier sequence and decisions (Meron era): `docs/design/IMPLEMENTATION_PLAN.md`.

Done: product name, logo, favicon, PWA and apple-touch icons (including maskable and monochrome), app icon, Zinc Signal tokens, page titles and metadata, the in-app logo placements, map markers, loader, watermarks, empty-state illustration and the offline page.

Still to do:

- Open Graph/social imagery,
- brand terminology and voice guidance,
- the brand outside the app (auth email templates, OAuth consent screen, Google Maps style, domain),
- real-device checks of the installed app icon and name (an installed Meron PWA updates in place because the manifest `id`, `start_url` and `scope` are unchanged, but operating systems refresh installed names and icons on their own schedule),
- and a review of the remaining Meron-era wording in code comments and older design notes (`docs/design/`).

### 1.4 Location and currency basics (Partrove rebrand)

**Status: PARTIAL (2026-10-29).** Done: international phone numbers (E.164) alongside existing Philippine `09XXXXXXXXX` numbers; the Customer map frames the result pins instead of defaulting to Manila; address search is no longer biased to the Philippines. Open, deliberately not started (each needs a product decision and, for currency, a migration):

- per-shop currency and locale-aware price formatting (prices are PHP-only today; see `docs/PRODUCT.md` §5);
- locale-aware number and date formatting (`en-PH` everywhere today);
- a regional map start for the Shop Owner location picker and the no-pins case (Metro Manila demo-region fallback today);
- Viber links for local non-Philippine numbers (a leading `0` is converted to `+63`).

### 1.5 Colour and contrast polish

**Status: VISUAL MILESTONE ACCEPTED BY OWNER (2026-11-04, local/uncommitted).**
After implementation and local verification, the owner judged the colour and
contrast direction a pass. Keep this visual baseline; next work is real-phone
acceptance and demo-photo cleanup. Mobile/desktop surface separation and brand
accents preserve the clean Partrove identity and working journeys. The task is
in `docs/design/CLAUDE_CONTRAST_POLISH_BRIEF.md`.

Owner follow-up (2026-11-04): the owner tested the current local result and
reported it is fine for now. Accept that bounded manual check and move to
demo-photo cleanup. Device/browser and installed-PWA coverage were not specified;
the remaining production gates and final-sync decision stay separate.

Implemented locally (`docs/DESIGN_SYSTEM.md` §16h): the warm **Workshop canvas**
`#EDEBE4` replaces the white Customer/Owner ground at every width, so white
headers, tab bars, cards, panels and form sections read as surfaces; a shared
`Button variant="surface"` and white tracks for controls that sit on the canvas;
white Owner phone/tablet header; phone form sections as white panels. Typography,
logo artwork, status colours and journeys are preserved.

The owner subsequently approved **D1** keeping the canvas, **D2** a Primary Black
Customer phone/tablet Discover header and search band, and **D3** Signal Yellow
behind the active Customer tab icon. D2/D3 are now implemented together locally,
including browser theme restoration on leaving Discover or resizing to desktop.
Owner tabs and Customer desktop navigation retain their treatment. Exact values
and affected screens are in §16h; real-device/installed-app checks and publication
of the visual pass remain open.

The combined local pass passed build/type/focused lint and the 16 existing tests.
Isolated browser checks covered 360/390/768/1440px, all four Customer tab
selections, visible search focus and route/resize/reload theme restoration.
This does not establish real-account, device or installed-PWA acceptance; see
`docs/DESIGN_SYSTEM.md` §16h.

The owner has moved final Lovable source sync and disconnection **after cleanup
and visual polish**, when they decide the work is ready. Keep the existing
connection and source services intact in the meantime.

Housekeeping follow-up (2026-11-04): the owner authorized the final review's
local fixes. Native output/cache/recovery/archived branding paths are excluded
from lint/format, LF text policy is project-local, and existing flagged formatting
is corrected. Whole-project lint passes with 0 errors/9 existing Fast Refresh
warnings; type checking, native build and 16 tests pass. Owner acceptance of
the current visual/photo presentation is retained. The owner's repository-settings
screenshot confirms Lovable selects `feat/meron-brand-integration` and reports
GitHub sync on that branch; local Partrove changes remain uncommitted. Injected
hosting overrides remain unverified; source `.env` still points to the old backend
and cannot establish host override values. No sync, publish, commit, push or
disconnection was performed.

Final sync preparation distinguishes preserving source from reconfiguring
Lovable hosting. The connected remote revision is an ancestor of the local
checkpoint, so a forward update is possible after explicit commit/push approval
and a fresh remote/saved-work check. Browser credentials remain local/ignored;
source sync alone does not establish a working Lovable preview or update Vercel.
See `docs/LOVABLE_MIGRATION_READINESS.md` for the prepared sequence.

Publication follow-up (2026-11-05): checkpoint `d60cf79` is now live at
`https://partrove.vercel.app`, deployment `dpl_C7RZoBHZPbMzJRHmFXof56HhGtdU`.
Fresh Google/Owner preservation, refresh, 12 public photos, shop Maps and 390px
Owner Stock/public shop checks passed. Authenticated Customer search/Discover
was not rerun with the approved Owner account. This updates the earlier
local-only status; final Lovable source sync/disconnection remain deferred.
The owner subsequently tested the live site and accepted its appearance/result
for now (2026-11-05). Preserve that presentation milestone; unspecified test
coverage does not complete the remaining production gates. Next is the planned
final source sync, followed by the separately controlled project Git disconnection.

Closure update (2026-11-05): source sync completed at `6dfdcee`; GitHub and
Lovable returned the exact same revision. The owner chose to keep the project
GitHub link connected, superseding the disconnection plan. The accepted
presentation migration/polish/publication milestone is complete for its stated
scope. Continue with item 1.6 rather than repeating general cleanup checks;
remaining production-readiness gates and source-service retirement are separate.

### 1.6 Partrove funnel refresh and promo/walkthrough video

**Status: NEXT WORKSTREAM — READ-ONLY REVIEW / BRIEF (updated 2026-11-05).**
The owner reports an existing two-step/two-page **PartsPH** funnel in
**TrajectifyHub**, described as a white-label platform similar to GoHighLevel
(GHL). It needs a Partrove follow-up once the app's presentation is settled.
The current funnel has not been inspected in this workstream.

Intake (2026-11-05): the owner supplied
`https://autoshop.trajectifyhub.com/landing-page-page` as the first page. Its
temporary domain is the available OJT-account domain and is intentionally
accepted for this review. Discover the second page through visible navigation
or request its URL if it is not linked. Complete the documentation checkpoint
before opening/reviewing the funnel; external changes remain unauthorized.

- Review the existing two pages, their purpose, copy, media, calls to action,
  links and any forms/automations before deciding whether to **update the
  existing funnel or create a separate Partrove funnel**. That choice is open;
  the current two-page structure is a baseline, not a newly approved constraint.
- Apply the accepted Partrove identity, current product messaging and correct
  app destination. Preserve useful existing work and configuration while the
  update-versus-new decision is made.
- Create a new **Partrove promo or walkthrough video** using the polished app
  and current branding, replacing the PartsPH-era presentation. Decide audience,
  format, duration and script when this task starts; the choice between promo,
  walkthrough or a combination remains open.
- Coordinate the video with the funnel, including the intended embed and next
  action, and review both pages on mobile and desktop. Demonstrate only working
  capabilities and clearly identify illustrative demo inventory where relevant.

Capture the video after the UI direction is accepted to avoid immediately
outdated footage. This is a later marketing/presentation workstream, not a new
production-v1 feature gate. Source sync is complete and the project GitHub link
is intentionally retained under item 1.5; recording this reminder does not authorize
external funnel edits, publication or changes to existing automations.

## Phase 2 — Production Engineering and Reliability

**Status: PLANNED / PARTIAL**

### 2.1 Environment strategy

**Status: PARTIAL (updated 2026-11-04).** The owned Partrove Supabase project
(`ldssngihrpkuoijsojlt`, Singapore) contains the verified selected restore,
preserving accounts, passwords, roles and application relationships. The earlier
source sample images were intentionally omitted. Owner-confirmed local tests
covered existing Google accounts, business Owner login, uploads, Maps,
notifications and confirmation/password-reset emails. Hosted presentation checks
covered new Google login/role selection, normal Owner onboarding and Maps,
12 demo inventory items, and image upload/display.

The owner-approved local dependency cleanup makes standard development/build
commands use the native React/TanStack/Nitro configuration and owned environment.
Lovable packages, OAuth fallback, preview sessions, telemetry and legacy Maps
fallback are removed. The Supabase config now references the owned project;
keys are kept in ignored local configuration or hosting environment variables.
The lockfile no longer requires Lovable's package cache.

The cleaned native build is published at `https://partrove.vercel.app`
(2026-11-04) for the non-commercial presentation. Fresh hosted Google login,
Owner role/shop/12-item preservation, refresh, Maps preview and all 12 public
photos passed, with no errors found in the bounded deployment log query.
After the owner's redirect correction, a fresh Google login using the default
local command returned to localhost with the existing Owner shop and 12 items;
refresh retained the session. Native Node/Vercel builds, 16 existing regression
tests, type checking and focused lint passed (two existing Fast Refresh warnings).
The old Lovable source database/deployment/Git connection remain untouched,
with the final source sync deferred. Dashboard inspection found no Edge
Functions or scheduled jobs, one Maps connector and only Maps/Lovable secret
names. Source Auth uses email and Google, with email auto-confirm enabled;
a read-only owned Auth check instead shows email auto-confirm off, so email verification remains required. Other Auth/email policy parity is not established.

Realtime has no published app tables on either backend; notification polling
exists, so instant transport remains unverified. Production Maps, email/provider
acceptance, remaining account/PWA/device flows, monitoring, release procedure
and deliberate retirement remain open. Details and recovery boundaries are in
`docs/LOVABLE_MIGRATION_READINESS.md` and
`supabase/migrations/restoration/README.md`.

Define and document:

- local development,
- staging/test environment,
- production environment,
- environment variable ownership,
- migration deployment order,
- and rollback/recovery procedures.

### 2.2 CI and release checks

Add automated checks for:

- install with Bun,
- type checking,
- linting,
- production build,
- unit/integration tests,
- migration consistency,
- and selected end-to-end smoke tests.

A failing required check should block release.

### 2.3 Error monitoring and observability

Add production visibility for:

- client errors,
- server errors,
- failed network/database requests,
- authentication failures,
- payment/webhook failures after billing exists,
- and key operational events.

Define what should be logged and what must never be logged because it is sensitive.

### 2.4 Backup and recovery

Document and test:

- database backup expectations,
- storage recovery expectations,
- migration rollback/forward-fix strategy,
- accidental deletion recovery,
- and recovery verification.

A backup that has never been restore-tested is not considered sufficient.

### 2.5 Performance

Establish budgets and test:

- landing/public page performance,
- Customer search performance,
- map load behavior,
- image loading,
- large inventories,
- dashboard analytics,
- slow/mobile networks,
- and bundle growth.

Use pagination, caching, query limits, image optimization, and lazy loading where they materially improve real usage.

## Phase 3 — Security, Trust, Admin, and Operations

**Status: PLANNED / PARTIAL**

### 3.1 Security audit

Re-audit after major product work:

- Supabase RLS/policies,
- role boundaries,
- account ownership,
- private storage access,
- signed URL behavior,
- input validation,
- direct-object access,
- account reactivation,
- password recovery,
- OAuth role finalization,
- dangerous mutations,
- rate/abuse controls where applicable,
- and exposure of sensitive profile/shop data.

### 3.2 Admin operations

Build an actual admin/operator surface for production needs, including appropriate controls for:

- user lookup,
- shop lookup,
- shop status,
- reports,
- verification,
- suspension/restriction,
- moderation decisions,
- and operational investigation.

Admin power must be explicit and auditable.

### 3.3 Shop verification

**Status:** the Verified badge is hidden in the UI until this policy exists (`SHOW_VERIFIED_BADGE` in `src/lib/trust.ts`, decided 2026-10-06). The `shops.is_verified` column is unchanged.

Define a real verification policy:

- what "Verified" means,
- who can grant it,
- required evidence,
- expiration/re-review if needed,
- removal/revocation,
- and what the badge promises to Customers.

The badge must not be decorative.

### 3.4 Reporting and moderation

Provide user-facing mechanisms to report problematic:

- listings,
- shops,
- images,
- misleading availability,
- abuse/spam,
- or other policy violations.

Create an operator workflow to review and resolve reports.

### 3.5 Audit history

For high-impact actions, preserve enough history to answer:

- who changed it,
- what changed,
- when,
- and why when a reason is required.

Prioritize verification, moderation, account restrictions, paid entitlements, and other high-impact operations.

### 3.6 Support workflow

Define how users contact Partrove and how support handles:

- login/account problems,
- incorrect shop data,
- billing issues,
- verification questions,
- abuse reports,
- and data/privacy requests.

## Phase 4 — Production Monetization

**Status: PLANNED**

Current Premium and Boost concepts are not equivalent to real billing.

### 4.1 Finalize commercial model

Decide:

- Free limits,
- Premium price and billing period,
- exact Premium entitlements,
- Boost price,
- Boost duration,
- eligibility rules,
- and whether promotional/free credits exist.

Do not promise benefits that are not implemented.

### 4.2 Choose payment provider

Evaluate providers based on availability in the launch market(s) (currently the Philippines) and support for the required payment methods, webhooks, recurring billing needs, settlement, fees, and developer experience.

The provider decision belongs in a documented architecture/product decision.

### 4.3 Implement billing safely

Production billing must include:

- server-created payment/session flow,
- webhook verification,
- idempotency,
- transaction state,
- entitlement state,
- success/failure/pending handling,
- cancellation/expiration,
- refund/support handling,
- billing history/receipt access,
- reconciliation,
- and sandbox + production testing.

Never trust a client-only "premium=true" state.

### 4.4 Production Boost behavior

Define exactly what Boost changes.

Boost must:

- have clear start/end times,
- expire automatically,
- remain explainable,
- avoid misleading "guaranteed top result" claims,
- and be measurable.

## Phase 5 — Engagement and Public Discovery

**Status: PARTIAL / PLANNED**

### 5.1 Notification strategy

Expand the current notification foundation deliberately.

Evaluate:

- in-app notifications,
- browser/PWA push,
- email,
- and optional future channels.

Useful events may include:

- saved-part availability changes,
- important shop/account events,
- low-stock seller alerts,
- paid feature lifecycle events,
- and moderation/support updates.

Avoid notification spam.

### 5.2 Saved discovery

Evaluate saved searches or watchlists only if they improve the Customer use case.

Examples:

- "notify me when this part becomes available nearby",
- price/availability changes,
- new matching inventory.

### 5.3 SEO and shareability

For public surfaces:

- meaningful titles/descriptions,
- canonical URLs,
- sitemap strategy,
- robots/indexing rules,
- Open Graph metadata,
- share previews,
- and structured data where appropriate.

Private/authenticated pages must not leak through indexing.

### 5.4 Product analytics

Define a small set of trustworthy product metrics.

Examples:

- successful searches,
- zero-result searches,
- part-detail views,
- shop-detail views,
- contact/directions intent,
- saved items,
- active shops,
- inventory freshness,
- conversion into seller activation,
- Premium/Boost conversion after billing exists.

Do not collect analytics merely because a metric is available.

## Phase 6 — Installability and Mobile Delivery

**Status: PLANNED / PARTIAL**

### 6.1 Production PWA

**Status: PARTIAL (2026-10-29).** Production registration, a Partrove-branded offline fallback, restricted static caching and deferred worker updates are implemented. See `docs/PWA.md`. Published verification, install UX and real-device acceptance remain open.

Audit and complete:

- manifest,
- icons,
- install experience,
- update behavior,
- caching strategy,
- offline/failure messaging,
- and browser compatibility.

### 6.2 Push notifications

If justified, implement standards-based web push/PWA notifications with opt-in and preference controls.

### 6.3 Native packaging decision

After the web product is stable, decide whether to:

- remain PWA-first,
- package the web application using Capacitor,
- or build a separate native client later.

Do not rewrite the frontend simply to claim that Partrove has an app-store binary.

## Phase 7 — Test Engineering and Release Qualification

**Status: PLANNED / PARTIAL**

Build a maintainable test pyramid:

- unit tests for important pure logic,
- integration tests for data/auth/business rules,
- end-to-end tests for critical journeys,
- and manual exploratory testing for maps, OAuth, responsive behavior, and real devices.

Critical release journeys should include:

### Customer

- signup/login/logout,
- Google auth on published environment,
- search/filter/map,
- part detail,
- shop detail,
- save/remove,
- notifications,
- profile/settings,
- account deactivation/reactivation,
- password recovery.

### Shop Owner

- signup/role finalization,
- onboarding,
- shop profile,
- location,
- inventory CRUD,
- image upload,
- stock changes,
- alerts,
- analytics,
- settings,
- paid features once real billing exists.

### Cross-role/security

- Customer cannot perform Shop Owner actions.
- Shop Owner cannot mutate another shop.
- Public users receive only intended public data.
- Storage access follows policy.
- Deactivated/restricted accounts behave correctly.

Also test:

- multiple screen sizes,
- slow network,
- empty and large datasets,
- missing optional contact methods,
- long text,
- missing/broken images,
- browser back/forward,
- refresh/deep linking,
- and production deployment URLs.

## Phase 8 — Real Pilot

**Status: PLANNED**

Before broad public launch:

- onboard a small number of real motorcycle shops,
- load real inventory with permission,
- have real Customers use the discovery flow,
- observe where data becomes stale,
- measure zero-result searches,
- validate contact behavior,
- test support/moderation workflows,
- and collect qualitative feedback.

Prefer a controlled pilot over a large launch with untested operations.

Exit criteria should include:

- no critical security defects,
- no critical data-loss issues,
- acceptable reliability,
- usable inventory freshness,
- support process functioning,
- and evidence that Customers understand the core product.

## Phase 9 — Partrove v1.0 Production Launch

**Status: PLANNED**

Before declaring v1.0:

- final brand applied,
- legal/user policies published,
- launch-blocking readiness checklist complete,
- real billing complete or paid features explicitly unavailable,
- admin/support operations ready,
- backups and monitoring verified,
- staging → production release rehearsed,
- production build deployed,
- migration state verified,
- published smoke test passed,
- and pilot-critical issues resolved.

Then:

- merge/release from the agreed production branch,
- tag/version the release,
- record release notes,
- monitor the launch,
- and keep a rollback/forward-fix plan ready.

## Post-v1 Candidates

These are not automatically required for v1.0.

Validate them against real usage before committing:

- Customer/shop reviews.
- In-app buyer/seller chat.
- Part reservation.
- In-app ordering/checkout.
- Delivery/logistics.
- Seller staff accounts.
- Bulk inventory import.
- POS/inventory integrations.
- More advanced seller analytics.
- Promotion campaigns.
- Fraud/risk scoring.
- Richer compatibility data (structured make/model/year and vehicle type for motorcycles and cars).
- Shop APIs/integrations.
- Native iOS/Android clients.

## Roadmap Rule

When an agent proposes a major feature, it should identify:

1. which product problem it solves,
2. which roadmap phase it belongs to,
3. whether it changes the v1.0 scope,
4. what backend/data/security work it requires,
5. and how it will be tested.

Avoid unplanned feature accumulation.

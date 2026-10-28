# Meron Product Roadmap

> **Roadmap baseline:** 2026-10-06  
> **Goal:** Move from the current functional product foundation to a reliable, supportable, production Meron v1.0, then continue post-launch development.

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
- Rider and Shop Owner experiences.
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
- Responsive Rider, Shop Owner, auth, public, and error-state layouts.
- Demo Premium/Boost concepts.

Remaining Phase 0 cleanup:

- Final visual inspection of Shop Owner onboarding in a fresh onboarding state.
- Final full published regression after the latest responsive work.
- Remove or resolve any stale product copy that still describes Meron as merely an MVP.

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

**Status: MOSTLY DONE.** The visual identity "Petrol, refined" was approved on 2026-10-06, and the Meron brand (Modules symbol, Cut wordmark, aqua and coral accents) was approved and implemented afterwards:

- design reference: `docs/design/final-direction.html`;
- tokens, rules and code mapping: `docs/DESIGN_SYSTEM.md`;
- sequence and decisions: `docs/design/IMPLEMENTATION_PLAN.md`.

Done: product name, logo, favicon, PWA and apple-touch icons, app icon, brand accent tokens, page titles and metadata, and the in-app logo placements.

Still to do:

- Open Graph/social imagery,
- brand terminology and voice guidance,
- the brand outside the app (auth email templates, OAuth consent screen, Google Maps style, domain),
- and real-device checks of the installed app icon.

## Phase 2 — Production Engineering and Reliability

**Status: PLANNED / PARTIAL**

### 2.1 Environment strategy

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
- Rider search performance,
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
- and what the badge promises to Riders.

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

Define how users contact Meron and how support handles:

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

Evaluate providers based on Philippine availability and support for the required payment methods, webhooks, recurring billing needs, settlement, fees, and developer experience.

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

Evaluate saved searches or watchlists only if they improve the Rider use case.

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

**Status: PARTIAL (2026-10-28).** Production registration, a branded offline fallback, restricted static caching and deferred worker updates are implemented. See `docs/PWA.md`. Published verification, install UX and real-device acceptance remain open.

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

Do not rewrite the frontend simply to claim that Meron has an app-store binary.

## Phase 7 — Test Engineering and Release Qualification

**Status: PLANNED / PARTIAL**

Build a maintainable test pyramid:

- unit tests for important pure logic,
- integration tests for data/auth/business rules,
- end-to-end tests for critical journeys,
- and manual exploratory testing for maps, OAuth, responsive behavior, and real devices.

Critical release journeys should include:

### Rider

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

- Rider cannot perform Shop Owner actions.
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
- have real Riders use the discovery flow,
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
- and evidence that Riders understand the core product.

## Phase 9 — Meron v1.0 Production Launch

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

- Rider/shop reviews.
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
- Richer compatibility data.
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

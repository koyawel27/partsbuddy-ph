# Partrove Production Readiness

> This is the release gate for Partrove production v1.0.  
> It is intentionally stricter than an MVP checklist.

## How to Use This Document

Use:

- `[x]` for completed and verified.
- `[~]` for substantially implemented but still requiring production verification or follow-up.
- `[ ]` for incomplete/not yet audited.

Do not mark an item complete based only on UI appearance.

## Ownership migration update — 2026-11-04

The local application now defaults to owned Supabase and native build tooling,
with the Lovable runtime SDK/config/preview/telemetry/Maps fallback removed.
Native Node/Vercel builds, type checking, 16 existing regression tests and focused
lint passed (two existing Fast Refresh warnings). After the owner corrected the
local Auth redirect, fresh Google sign-in and refresh preserved the existing
Owner shop/12 items on localhost. These checks do not constitute a full account
lifecycle or production security acceptance.
The cleaned native build is now published at `https://partrove.vercel.app`.
Fresh hosted Google sign-in, Owner shop/12-item preservation, refresh, Maps
preview and all 12 public photos passed. Existing hosted onboarding, inventory
creation and upload checks still refer to the earlier artifact. Source
service/database retirement and the deferred final sync remain incomplete.
Source email auto-confirm is enabled; the owned project's public
Auth settings show auto-confirm off (email verification required). Other Auth
policy parity and public email delivery remain unverified. Realtime transport
has no published app tables; polling is not instant-delivery acceptance.
See `docs/LOVABLE_MIGRATION_READINESS.md` for the dated validation record.

Owner sequencing update: local colour/contrast polish and cleanup now precede
final Lovable sync and disconnection. The owner decides when that work is ready;
this does not change the remaining production gates. The colour/contrast work
in `docs/design/CLAUDE_CONTRAST_POLISH_BRIEF.md` is now implemented locally:
D1–D3 and the combined visual result were accepted by the owner, who also
reported their exercised local flow is fine for now. The specific device and
installed-PWA test matrix was not supplied. This accepted visual pass was
subsequently published on 2026-11-05 as recorded below; the earlier hosted
record above refers to the cleaned build before the contrast pass.

Authorized local housekeeping is complete (2026-11-04): build/cache/recovery and
archived branding files are excluded from lint/format, project text has an LF
policy, and the existing flagged formatting is fixed. Whole-project lint passes
with zero errors and nine existing Fast Refresh warnings; type checking, native
build and all 16 tests pass. This does not mark unrelated production gates done.
The owner's project-settings screenshot confirms Lovable selects
`feat/meron-brand-integration`. Lovable hosting overrides remain unverified;
running or republishing the updated app there would require separate environment
and runtime acceptance. No source sync, deployment, commit/push or disconnection
was performed.

## Accepted contrast checkpoint publication — 2026-11-05

The owner approved publishing checkpoint `d60cf79` to the existing presentation
project. Deployment `dpl_C7RZoBHZPbMzJRHmFXof56HhGtdU` serves
`https://partrove.vercel.app`. Public routes/offline/critical asset hashes,
fresh Google sign-in and refresh, Owner/shop/12-item preservation, all 12 public
photos and the shop map/marker passed. Owner Stock and public shop rendering at
390px had no horizontal overflow and the warm canvas was observed on Owner
screens. The approved account remains a Shop Owner; authenticated Customer
search/Discover was not rerun. No stock, listing, shop or role was edited.
Real-device/installed-PWA, broader account/email and commercial production gates
remain open. Git push, final Lovable sync and disconnection remain deferred.

The owner subsequently reported testing the live site and finding it fine
(2026-11-05). Accept this bounded hosted presentation milestone; device,
account-type and scenario coverage were not specified. It does not mark the
remaining production gates complete or authorize Git/service changes.

Closure decision (2026-11-05): final source sync was verified at `6dfdcee` in
GitHub and Lovable. The owner then chose to retain the project GitHub connection;
disconnection is not an outstanding presentation-release requirement. The app
continues using owned Supabase and Vercel. This does not retire the old backend
or complete the remaining production gates below.

## Current Baseline — 2026-10-06

### Core product

- [x] Customer and Shop Owner roles exist.
- [x] Core Customer discovery flow exists.
- [x] Shop Owner inventory management exists.
- [x] Shop profiles and public shop pages exist.
- [x] Mobile and desktop responsive foundations exist.
- [x] Favorites/saved shops exist.
- [x] Notifications foundation exists.
- [x] Password recovery exists.
- [x] Account deactivation/reactivation exists.
- [x] Shop analytics foundation exists.
- [~] Shop Owner onboarding builds successfully; latest desktop version still needs a fresh-account visual walkthrough.
- [~] Latest responsive work still needs one final published end-to-end regression.

### Product/brand

- [x] Final product name approved (Partrove, 2026-10-29; replaces Meron, preserved at `checkpoint/pre-partrove-rebrand`).
- [x] Final logo and brand system approved (Round 3 Bolt Pin, Round 8 machined wordmark, Zinc Signal; `partrove-final-brand` package, brand guide v1.0) and implemented in `src/components/brand/Partrove.tsx`.
- [~] Final favicon/PWA/app icons: Partrove icons (any, maskable, monochrome, Apple touch) implemented in `public/` and the manifest; local Edge install/offline/update checks passed on 2026-10-29; real-device install testing still to do.
- [~] Final page metadata and social previews: titles and descriptions are Partrove. Browser theme colour defaults to white; accepted local phone/tablet Discover uses Primary Black while its band is mounted, restoring white on navigation away or desktop resize. The manifest/offline page remain white. There is no Open Graph image yet.
- [ ] Currency and locale limitations documented in-product where prices appear (PHP-only today; `docs/PRODUCT.md` §5).
- [ ] Brand applied outside the app: Supabase auth email templates and sender name, the Google OAuth consent screen, the Google Maps map style, the published domain and any support addresses.
- [ ] Product copy audited so it does not describe Partrove as an abandoned MVP.

### Monetization

- [ ] Production payment provider chosen.
- [ ] Real Premium billing implemented.
- [ ] Real Boost purchasing implemented.
- [ ] Webhook verification and idempotency implemented.
- [ ] Entitlements server-controlled.
- [ ] Cancellation/expiration behavior implemented.
- [ ] Payment failure/refund/support flow defined.
- [ ] Billing history/receipt strategy implemented.
- [ ] Demo billing shortcuts removed or isolated from production.

### Admin, trust, and operations

- [ ] Production admin/operator surface.
- [ ] Shop verification policy documented.
- [ ] Verification grant/revoke workflow.
- [ ] Listing/shop reporting workflow.
- [ ] Moderation queue and resolution flow.
- [ ] Suspension/restriction workflow.
- [ ] High-impact admin audit history.
- [ ] User support channel/process.
- [ ] Billing support process.
- [ ] Privacy/data request process.

### Security

- [~] Role and cross-role regression has been performed during development.
- [~] RLS/storage/security has received development review.
- [ ] Final pre-launch RLS policy audit.
- [ ] Final private storage access audit.
- [ ] Final object ownership/IDOR audit.
- [ ] Final auth/OAuth/account lifecycle audit.
- [ ] Abuse/rate-limit strategy reviewed for public/auth-sensitive endpoints.
- [ ] Sensitive logging review.
- [ ] Dependency/security advisory review.
- [ ] Production secrets/environment review.

### Reliability and operations

- [~] Staging strategy documented: isolated owner-controlled Partrove Supabase restore exists (2026-11-03); direct Google authorization and standalone local application mode verified (2026-11-04). The owner confirmed local Google login for tested existing accounts including a business Owner, image uploads, Demo Key map rendering, notifications and confirmation/password-reset emails. Native Node and Cloudflare builds/local HTTP checks, Cloudflare upload dry run and 16 regression checks passed. Realtime transport and hosted email/provider configuration remain unverified. Cloudflare publishing and account rename were deferred. The separate Vercel presentation demo is now published with fresh Google sign-in and owner-selected role finalization verified; remaining account/provider/application acceptance and production Maps are open. See `docs/LOVABLE_MIGRATION_READINESS.md`.
- [ ] CI release checks established.
- [~] Educational presentation hosting: the cleaned native build is live at `https://partrove.vercel.app` in the approved WEL presentation project (2026-11-04), deployment `dpl_BVHMh4b5sfUhBGscsogoTWskb4cG`. Public routes, byte-identical offline mapping and critical asset hashes passed. Fresh Google sign-in, preserved demo Owner/shop/12 items, refresh, Maps preview and all 12 public photos passed; the bounded error/fatal query found no groups. Original restored-account hosted coverage, remaining account/email/PWA/device checks and production Maps remain open. This does not complete production readiness or retire Lovable.
- [ ] Production error monitoring established.
- [ ] Operational logging strategy established.
- [ ] Database backup expectations documented.
- [ ] Storage backup/recovery expectations documented.
- [~] Restore/recovery procedure tested: selected schema/account/data restore to the isolated Partrove project passed count, fingerprint, RLS and API checks (2026-11-03); full application/provider recovery and production rehearsal remain open.
- [~] Migration deployment and forward-fix procedure documented: destination snapshot adoption and local version alignment recorded in `supabase/migrations/restoration/README.md`; fresh sequential replay and production release procedure remain unverified.
- [ ] Incident response basics documented.

### Quality

- [~] Extensive manual regression has been performed during development.
- [ ] Repeatable automated test strategy established.
- [ ] Critical end-to-end tests implemented.
- [ ] Accessibility audit completed.
- [ ] Keyboard/focus audit completed.
- [ ] Mobile device/browser matrix tested.
- [ ] Desktop browser matrix tested.
- [ ] Slow-network behavior tested.
- [ ] Large inventory/data behavior tested.
- [ ] Long text/missing optional data tested.
- [ ] Production console/network errors reviewed.
- [ ] Performance budgets defined and checked.

### Public discovery

- [ ] SEO metadata audited.
- [ ] Canonical/indexing rules defined.
- [ ] Sitemap strategy implemented if appropriate.
- [ ] Open Graph/share previews completed.
- [ ] Public/private indexing boundaries verified.

### PWA/mobile delivery

- [ ] Manifest/installability audited.
- [ ] Icon set finalized.
- [~] Update/cache behavior implemented with restricted static caching and deferred activation; published/device verification remains (see `docs/PWA.md`).
- [~] Branded navigation fallback and global offline freshness warning implemented; real-device acceptance remains.
- [ ] Push notification decision made.
- [ ] Capacitor/native packaging decision made after web stabilization.

### Legal/user-facing policy

- [ ] Privacy Policy.
- [ ] Terms of Service.
- [ ] Seller/shop rules.
- [ ] Content/reporting rules.
- [ ] Premium/Boost terms if monetization launches.
- [ ] Contact/support information.
- [ ] Data retention/deletion behavior documented accurately.

### Pilot and launch

- [ ] Real shop pilot completed.
- [ ] Real Customer pilot completed.
- [ ] Inventory freshness behavior validated.
- [ ] Support workflow exercised.
- [ ] Moderation/verification workflow exercised.
- [ ] Pilot blockers resolved.
- [ ] Production release procedure rehearsed.
- [ ] Production deployment completed.
- [ ] Published production smoke/regression passed.
- [ ] v1.0 release tagged/documented.

## Hard Launch Blockers

Partrove should not be described as production v1.0 while any of these are unresolved:

1. Critical Customer or Shop Owner journey is broken.
2. Known critical authorization/data exposure issue exists.
3. No workable admin/support path exists for real users.
4. "Verified" status is used without a meaningful verification process.
5. Paid features accept money without robust server-side transaction/entitlement handling.
6. Production data has no credible backup/recovery plan.
7. No production error visibility exists.
8. Required legal/user-facing policies are absent.
9. Final production regression has not been run.
10. Pilot use reveals unresolved critical reliability or data-quality problems.

## Audit Guidance for Agents

When auditing Partrove:

- Separate **implemented**, **verified**, and **production-ready**.
- Do not treat a rendered screen as proof that its backend rules are correct.
- Do not mark real billing complete based on demo Premium/Boost UI.
- Do not invent missing product requirements to make the checklist look complete.
- Identify launch blockers separately from nice-to-have improvements.
- Preserve the product definition in `docs/PRODUCT.md`.
- Update this checklist when verified work materially changes readiness.

# Partrove Production Readiness

> This is the release gate for Partrove production v1.0.  
> It is intentionally stricter than an MVP checklist.

## How to Use This Document

Use:

- `[x]` for completed and verified.
- `[~]` for substantially implemented but still requiring production verification or follow-up.
- `[ ]` for incomplete/not yet audited.

Do not mark an item complete based only on UI appearance.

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
- [~] Final page metadata and social previews: titles and descriptions are Partrove and the theme colour is white; there is no Open Graph image yet.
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

- [ ] Staging strategy documented.
- [ ] CI release checks established.
- [ ] Production error monitoring established.
- [ ] Operational logging strategy established.
- [ ] Database backup expectations documented.
- [ ] Storage backup/recovery expectations documented.
- [ ] Restore/recovery procedure tested.
- [ ] Migration deployment and forward-fix procedure documented.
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

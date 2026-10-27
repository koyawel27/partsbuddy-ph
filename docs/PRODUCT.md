# Meron Product Definition

> **Status:** Active product development  
> **Working name:** Meron  
> **Important:** Meron is a real product project. It is not a capstone, school project, prototype-only exercise, or an MVP that will be abandoned after the core flow works.

## 1. Product Intent

Meron is a Philippines-focused motorcycle-parts discovery marketplace.

Its purpose is to help Riders answer a practical question quickly:

> **Who near me has the motorcycle part I need?**

At the same time, Meron gives motorcycle shops a structured way to publish inventory, maintain availability, present their shop, and understand customer interest.

The product is designed around local inventory discovery first. It is not a generic automotive marketplace.

## 2. Primary Users

### Rider

A Rider should be able to:

- Search for motorcycle parts by name, brand, category, or compatible model.
- Discover nearby shops that carry relevant parts.
- Compare listings and shop options.
- View part details, availability, price, condition, photos, and compatibility information.
- View shop details, location, operating hours, and supported contact methods.
- Save parts and shops.
- Receive useful notifications.
- Contact or visit a shop with minimal friction.

The Rider role is stored internally as:

```text
customer
```

Do not rename that internal role casually. Any rename requires a deliberate application and database migration.

### Shop Owner

A Shop Owner should be able to:

- Create and maintain a shop profile.
- Set a real shop location.
- Publish and manage motorcycle-parts inventory.
- Upload product photos.
- Manage stock quantities and availability.
- Receive low-stock and operational alerts.
- Understand listing/shop engagement through analytics.
- Use paid seller features when production billing is implemented.

## 3. Core Product Loop

The core Rider loop is:

```text
Need a motorcycle part
→ Search Meron
→ Find relevant nearby inventory
→ Inspect the part
→ Inspect the shop
→ Contact or visit the seller
```

The core Shop Owner loop is:

```text
Create shop
→ Publish inventory
→ Keep stock current
→ Become discoverable
→ Receive Rider interest
→ Review engagement
→ Maintain listings
```

These loops are the product foundation and should remain understandable even as Meron grows.

## 4. Current Product Foundation

The existing application already includes a substantial working foundation:

- Email/password authentication.
- Google authentication on the published Lovable deployment.
- Rider and Shop Owner role flows.
- Shop Owner onboarding.
- Shop profile and location management.
- Inventory creation, editing, deletion, availability, quantity, and photo management.
- Nearby Rider search and filtering.
- Google Maps-based discovery.
- Rider Home, Search, Saved, Notifications, Profile, Part Detail, and Shop Detail experiences.
- Public shop pages.
- Rider favorites and saved shops.
- Shop contact actions such as phone, Viber when configured, Facebook when configured, and directions.
- Account deactivation and reactivation flows.
- Password recovery/reset flows.
- Shop analytics and performance views.
- Low-stock alerts.
- Responsive mobile and desktop application shells.
- Demo Premium/Boost concepts that are not yet backed by real billing.

This foundation is not the definition of product completion. It is the base on which production v1.0 will be completed.

## 5. Product Boundaries for v1.0

For production v1.0, Meron is primarily a **local discovery and seller-contact marketplace**.

Unless the product roadmap is explicitly changed, v1.0 does not require Meron to become a full commerce/logistics platform with:

- in-app checkout,
- order fulfillment,
- delivery dispatch,
- escrow,
- warehouse management,
- or a full buyer/seller messaging system.

Those may be evaluated after launch if real user behavior shows they are valuable.

Do not add large systems simply because other marketplaces have them.

## 6. Monetization Direction

Current product concepts include:

- Free Shop Owner plan.
- Premium Shop Owner plan.
- Time-limited listing/shop Boosts.

Current UI may contain demo representations of these features.

Production monetization is not complete until Meron has:

- a chosen payment provider,
- real payment flows,
- server-verified entitlements,
- webhook handling,
- idempotent transaction processing,
- renewals/cancellations where applicable,
- failure and refund handling,
- receipts/history,
- and tested production billing behavior.

UI-only Premium or Boost behavior must never be treated as production billing.

## 7. Product Principles

### Real inventory over generic listings

Meron should help Riders find actual shop inventory, not become another directory of business names.

### Local usefulness first

Distance, location, availability, and practical seller contact are central to the product.

### Preserve trust

Listings, shop identity, account actions, paid entitlements, and moderation decisions should be auditable and difficult to fake.

### No fake functionality

Do not add buttons, metrics, filters, badges, promises, or workflows that imply a capability the backend does not support.

### Mobile and desktop are both first-class

The application began mobile-first, but production Meron must intentionally support both compact mobile use and real desktop layouts.

### Keep complexity justified

New features should solve an observed user or operational problem, not merely make the product look larger.

## 8. Definition of Production v1.0

Meron v1.0 can be considered a complete production release when all launch-blocking items in `docs/PRODUCTION_READINESS.md` are resolved and the release has passed a real published-environment regression.

At minimum, that means:

- Core Rider and Shop Owner journeys work reliably.
- Authentication and account lifecycle are production-safe.
- Data access and storage security have been audited.
- Admin, moderation, verification, and support operations exist.
- Real billing is implemented or all paid features are clearly disabled until available.
- Branding and legal/user-facing policies are finalized.
- Monitoring, backups, recovery, and release procedures exist.
- Accessibility, performance, and responsive behavior meet the agreed release bar.
- Real pilot users and shops have exercised the product.
- No known launch-blocking defects remain.

## 9. Brand

`Meron` is the product name, and the identity is approved: the Modules symbol (a quarter disc, a rounded square and a half-pill) with the Cut wordmark, in petrol `#0E5266`, aqua `#7CC7CF` and coral `#FF8A5B`. The source artwork is in `brand-exploration/final/`; the in-app implementation is `src/components/brand/Meron.tsx`; the rules are in `docs/DESIGN_SYSTEM.md` §2a.

The working name was PartsPH. User-facing copy, page titles, the manifest and the icons now say Meron. Internal identifiers (repository, package name, `localStorage` keys, the Map ID `partsph_map`) keep the old name; renaming them is a separate, deliberate change.

## 10. Source of Truth

Before changing product direction, review:

- `AGENTS.md`
- `docs/ROADMAP.md`
- `docs/PRODUCTION_READINESS.md`

When a major product decision changes, update these documents in the same workstream so later developers and agents do not operate on stale assumptions.

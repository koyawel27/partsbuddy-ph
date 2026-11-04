# Partrove Product Definition

> **Status:** Active product development
> **Product name:** Partrove (replaced Meron on 2026-10-29; the Meron implementation is preserved at the Git tags `checkpoint/meron-pwa-working` and `checkpoint/pre-partrove-rebrand`, both on `1e17144`)
> **Important:** Partrove is a real product project. It is not a capstone, school project, prototype-only exercise, or an MVP that will be abandoned after the core flow works.

## 1. Product Intent

Partrove helps **motorcycle and car owners** find the parts they need at **physical shops nearby**, and helps those shops make their stock discoverable.

Its purpose is to help Customers answer a practical question quickly:

> **Who near me has the part I need?**

At the same time, Partrove gives parts shops a structured way to publish inventory, maintain availability, present their shop, and understand customer interest.

Customers search for a part, see which nearby shops list it, check the shop-reported compatibility and stock, then contact or visit the shop. There is no online checkout or delivery: Partrove is the bridge between someone who needs a part and the shop that has it.

The product should work wherever shops and customers are, without unnecessary country restrictions. International marketing and extensive localization are **not** current priorities (see §5 and §9).

Working tagline (approved working copy, not necessarily permanent marketing language): **Find the part. Find the shop.**

## 2. Primary Users

### Customer

A Customer should be able to:

- Search for motorcycle or car parts by name, brand, category, or compatible model.
- Discover nearby shops that list relevant parts.
- Compare listings and shop options.
- View part details, shop-reported availability, price, condition, photos, and compatibility information.
- View shop details, location, operating hours, and supported contact methods.
- Save shops.
- Receive useful notifications.
- Contact or visit a shop with minimal friction.

The Customer role is stored internally as:

```text
customer
```

Earlier documentation and code comments call this user the "Rider". The user-facing name is now **Customer**; internal identifiers that contain "rider" (CSS utilities such as `rider-desktop-container`, `src/lib/rider-paths.ts`, migration names) are intentionally unchanged. Do not rename the internal role casually: any rename requires a deliberate application and database migration.

### Shop Owner

A Shop Owner should be able to:

- Create and maintain a shop profile.
- Set a real shop location.
- Publish and manage motorcycle and car parts inventory.
- Upload product photos.
- Manage stock quantities and availability.
- Receive low-stock and operational alerts.
- Understand listing/shop engagement through analytics.
- Use paid seller features when production billing is implemented.

## 3. Core Product Loop

The core Customer loop is:

```text
Need a motorcycle or car part
→ Search Partrove
→ Find relevant nearby inventory
→ Inspect the part
→ Inspect the shop
→ Contact or visit the shop
```

The core Shop Owner loop is:

```text
Create shop
→ Publish inventory
→ Keep stock current
→ Become discoverable
→ Receive Customer interest
→ Review engagement
→ Maintain listings
```

These loops are the product foundation and should remain understandable even as Partrove grows.

## 4. Current Product Foundation (implemented)

The existing application includes a substantial working foundation:

- Email/password authentication.
- Direct Supabase Google authentication on the owned environment; fresh localhost and cleaned Vercel presentation-build sign-in verified on 2026-11-04 (see the migration report for coverage and remaining limits).
- Customer and Shop Owner role flows.
- Shop Owner onboarding.
- Shop profile and location management.
- Inventory creation, editing, deletion, availability, quantity, and photo management.
- Nearby Customer search and filtering.
- Google Maps-based discovery with Partrove map markers (black pin; Signal Yellow when selected).
- Customer Home, Search, Saved, Notifications, Profile, Part Detail, and Shop Detail experiences.
- Public shop pages.
- Customer saved shops.
- Shop contact actions such as phone, Viber when configured, Facebook when configured, and directions.
- Account deactivation and reactivation flows.
- Password recovery/reset flows.
- Shop analytics and performance views.
- Low-stock alerts.
- Responsive mobile and desktop application shells.
- An installable, conservative PWA (offline fallback page only; no offline data; see `docs/PWA.md`).
- Demo Premium/Boost concepts that are not yet backed by real billing.

Compatibility is free text: a Shop Owner lists the make and model (for example "Yamaha Mio Sporty" or "Toyota Vios 2014–2018"), and search matches that text. It works the same for motorcycle and car parts because there is no vehicle-type logic in the schema or the search function.

This foundation is not the definition of product completion. It is the base on which production v1.0 will be completed.

## 5. Current prototype limitations

These are known and intentional for now. Do not present them as solved in the UI or in demos.

- **Currency:** prices are stored as numbers and always displayed as Philippine pesos (PHP, `₱`), the demonstration default. There is no per-shop currency, no conversion, and no locale-aware currency formatting. Do not claim multi-currency support.
- **Number and date formatting** use the `en-PH` locale throughout.
- **Phone numbers:** shop phone and Viber numbers accept any international number (`+`, country code, 8–15 digits) and the existing Philippine `09XXXXXXXXX` format. The Viber deep link converts a leading `0` to `+63`, so non-Philippine numbers must be entered with their country code.
- **Map defaults:** the Customer map centres on the device location when allowed, otherwise frames the result pins. Only with no location and no pins does it fall back to the current demo region (Metro Manila). The Shop Owner location picker also opens there until the owner searches an address or uses their current location; address search is not limited to any country.
- **Vehicle fitment** is free text reported by the shop. There is no structured make/model/year schema, no vehicle-type field, and no verification that a part fits. UI copy says "Fits" or "compatible", never "guaranteed".
- **Stock** is what the shop reported. It is not a live stock guarantee.
- **No checkout, delivery, or in-app payment.** Premium and Boost are demo-only.
- **No localization framework.** All copy is English.

## 6. Product Boundaries for v1.0

For production v1.0, Partrove is primarily a **local discovery and seller-contact marketplace**.

Unless the product roadmap is explicitly changed, v1.0 does not require Partrove to become a full commerce/logistics platform with:

- in-app checkout,
- order fulfillment,
- delivery dispatch,
- escrow,
- warehouse management,
- or a full buyer/seller messaging system.

Those may be evaluated after launch if real user behavior shows they are valuable.

Do not add large systems simply because other marketplaces have them.

## 7. Monetization Direction

Current product concepts include:

- Free Shop Owner plan.
- Premium Shop Owner plan.
- Time-limited listing/shop Boosts.

Current UI may contain demo representations of these features.

Production monetization is not complete until Partrove has:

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

## 8. Product Principles

### Real inventory over generic listings

Partrove should help Customers find actual shop inventory, not become another directory of business names.

### Local usefulness first

Distance, location, availability, and practical seller contact are central to the product.

### Preserve trust

Listings, shop identity, account actions, paid entitlements, and moderation decisions should be auditable and difficult to fake. Stock, compatibility, and currency are presented as shop-reported facts, never as guarantees.

### No fake functionality

Do not add buttons, metrics, filters, badges, promises, or workflows that imply a capability the backend does not support.

### Mobile and desktop are both first-class

The application began mobile-first, but production Partrove must intentionally support both compact mobile use and real desktop layouts.

### Keep complexity justified

New features should solve an observed user or operational problem, not merely make the product look larger.

## 9. Future improvements (not implemented)

Tracked in `docs/ROADMAP.md`. Notable items raised by the Partrove rebrand:

- Per-shop currency (schema, display, and search sorting implications).
- Locale-aware number, date, and currency formatting.
- Structured vehicle fitment (make/model/year, vehicle type), if real usage shows free text is not enough.
- Choosing a map start from the Customer's or shop's region instead of the demo-region fallback.

## 10. Definition of Production v1.0

Partrove v1.0 can be considered a complete production release when all launch-blocking items in `docs/PRODUCTION_READINESS.md` are resolved and the release has passed a real published-environment regression.

At minimum, that means:

- Core Customer and Shop Owner journeys work reliably.
- Authentication and account lifecycle are production-safe.
- Data access and storage security have been audited.
- Admin, moderation, verification, and support operations exist.
- Real billing is implemented or all paid features are clearly disabled until available.
- Branding and legal/user-facing policies are finalized.
- Monitoring, backups, recovery, and release procedures exist.
- Accessibility, performance, and responsive behavior meet the agreed release bar.
- Real pilot users and shops have exercised the product.
- No known launch-blocking defects remain.

## 11. Brand

`Partrove` is the product name (Parts + Trove, with "rove" inside it). The approved identity:

- **Symbol:** the original Round 3 **Bolt Pin** (a hex-head fastener whose shank becomes a locating point: "this part is here"). Geometry is locked; a simplified drawing is used at 24px and below.
- **Wordmark:** Round 8 Candidate B mixed-case machined wordmark with the finalized spacing. It is artwork; never retype it in a font.
- **Colour:** Round 7 **Zinc Signal**: Primary Black `#1E1F22` for primary actions, focus, selected and active states; Signal Yellow `#F4B400` as a fill only, in the logo tile, the app icon and the active map marker. Stock statuses keep their own colours.

The source package is `E:\Projects\partrove-brand-mockups\partrove-final-brand` (brand guide v1.0, logos, icons, app assets). The in-app implementation is `src/components/brand/Partrove.tsx`; the rules are in `docs/DESIGN_SYSTEM.md` §2 and §2a.

Earlier names: PartsPH (working name), then Meron. Internal identifiers keep the PartsPH name on purpose: the repository, the package name, `localStorage` keys such as `partsph:owner-sidebar-collapsed`, and the Google Maps Map ID `partsph_map`. Renaming them is a separate, deliberate change.

## 12. Source of Truth

Before changing product direction, review:

- `AGENTS.md`
- `docs/ROADMAP.md`
- `docs/PRODUCTION_READINESS.md`

When a major product decision changes, update these documents in the same workstream so later developers and agents do not operate on stale assumptions.

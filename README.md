# Partrove

> Product name: Partrove (earlier PartsPH, then Meron). The repository, package name and a few internal identifiers still use the PartsPH name. The Meron version is preserved at the Git tag `checkpoint/pre-partrove-rebrand`.

Partrove helps motorcycle and car owners find the parts they need at physical shops nearby, and helps those shops make their stock discoverable. Shop Owners publish inventory, manage stock, present their shop, and understand customer activity. There is no online checkout or delivery. Tagline (working copy): *Find the part. Find the shop.*

Partrove is a real product under active development. The core application is functional, but the project is **not yet production v1.0**.

## Project Documentation

Before major product, architecture, UI/UX, or release work, read:

- [Product Definition](docs/PRODUCT.md)
- [Product Roadmap](docs/ROADMAP.md)
- [Production Readiness](docs/PRODUCTION_READINESS.md)
- [Agent Guide](AGENTS.md)

Claude/Opus sessions can also use [CLAUDE.md](CLAUDE.md).

## Current Product Foundation

Implemented foundations include:

- Email/password authentication.
- Google authentication on the published Lovable app.
- Customer and Shop Owner roles.
- Shop Owner onboarding.
- Shop profile, location, operating hours, and contact management.
- Parts inventory management.
- Part photo uploads.
- Nearby motorcycle and car parts search.
- Map-based discovery.
- Customer favorites and saved shops.
- Part and shop detail pages.
- Public shop pages.
- Notifications.
- Customer profile management.
- Account deactivation and reactivation.
- Password recovery/reset.
- Shop analytics and low-stock alerts.
- Responsive mobile and desktop application layouts.
- Demo Premium and Boost concepts.

Real payment processing, production admin/moderation operations, final branding, and other production-readiness work remain on the roadmap.

## Tech Stack

- React 19
- TypeScript
- TanStack Start
- TanStack Router
- TanStack Query
- Vite
- Tailwind CSS
- Supabase
- Lovable Cloud
- Bun
- Google Maps

## Local Development

### Requirements

Install:

- Git
- Bun
- A supported Node.js runtime

This repository uses **Bun** as its package manager.

Do not use `npm install`, because the project is standardized around `bun.lock`.

### Clone the Repository

```sh
git clone <repository-url>
cd partsbuddy-ph
```

### Install Dependencies

```sh
bun install --frozen-lockfile
```

### Start the Development Server

```sh
bun run dev
```

The local application normally runs at:

```text
http://localhost:8080
```

### Production Build

```sh
bun run build
```

### Other Commands

```sh
bun run lint
bun run format
bun run preview
```

## Google Authentication During Local Development

Google authentication uses Lovable's hosted OAuth flow.

The OAuth route used by the application is provided by Lovable hosting and is not available from the normal local Vite development server.

Because of this:

- Email/password authentication can be tested locally.
- Google authentication should be tested on the published Lovable deployment.
- A Google OAuth failure or `~oauth` 404 on `localhost` does not necessarily indicate that production authentication is broken.
- Do not modify the working production OAuth implementation solely to make Google login work on localhost.

Published application:

```text
https://partsph.lovable.app
```

## User Roles

### Customer

Customers can:

- Search for motorcycle and car parts.
- Find nearby shops.
- Browse shop inventories.
- View part and shop details.
- Save shops.
- Receive notifications.
- Manage their Customer profile and general location.
- Contact shops through supported actions.

Internally, the Customer role is stored as:

```text
customer
```

Changing that internal role identifier requires a deliberate database and application migration.

### Shop Owner

Shop Owners can:

- Complete shop onboarding.
- Manage their shop profile.
- Set their shop location.
- Create and manage part listings.
- Upload part photos.
- Manage stock quantities.
- Receive low-stock alerts.
- View shop analytics.
- Use current demo Premium/Boost features.

Demo paid features must not be treated as production billing.

## Storage

The application currently uses private Supabase Storage buckets for:

- `shop-logos`
- `part-photos`
- `profile-avatars`

Application helpers generate signed URLs when private images need to be displayed.

## Database Changes

Database schema and security changes are tracked in:

```text
supabase/migrations/
```

New database changes should be added as migrations rather than being represented only by manual production database changes.

## Generated Files

TanStack may regenerate:

```text
src/routeTree.gen.ts
```

Running development or build commands can sometimes produce generator or line-ending noise in this file.

If no route changes were intentionally made, review the diff and restore the file before committing:

```sh
git restore -- src/routeTree.gen.ts
```

Do not restore it when an actual route addition, removal, or rename legitimately changed the generated route tree.

## Authentication Notes

User profiles currently support:

- Customer
- Shop Owner
- Admin

Existing account roles must not be overwritten during login.

Google signup role selection is finalized after the OAuth session is established.

Account deactivation uses a soft-deactivation model and in-app reactivation is implemented. User data is not permanently deleted simply by deactivating an account.

## Product Direction

The project is no longer planned around an "MVP complete" stopping point.

The target is a supportable production v1.0 with:

- finalized product/brand experience,
- production engineering and observability,
- security hardening,
- admin/moderation/verification operations,
- real monetization or explicitly disabled paid actions,
- legal/user-facing policy,
- repeatable QA/release procedures,
- and real pilot validation.

See `docs/ROADMAP.md` and `docs/PRODUCTION_READINESS.md` for the current plan.

## Lovable

The project remains connected to Lovable for development and deployment.

Changes made through GitHub and Lovable should be reviewed carefully to avoid overwriting newer local work.

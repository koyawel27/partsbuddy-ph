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
- Direct Google authentication through the owned Supabase project.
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
- Nitro (Node.js / Vercel / Cloudflare build targets)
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

### Configure the owned environment

The tracked `.env` contains only the owned Supabase URL/reference. For a new
checkout, copy `.env.example` to ignored `.env.local` and fill in the Supabase
publishable key (client and server entries) and your Google Maps browser key.
This machine's existing owned credentials were carried over during cleanup.
Never place service-role keys, Google client secrets or database passwords in
`VITE_*` values. Browser credentials are included in generated client assets;
use the proper provider restrictions. Hosting environment variables take priority
over local files.

### Start the Development Server

```sh
bun run dev
```

The local application normally runs at:

```text
http://localhost:3000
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

Lint and format tooling exclude native build output, generated routes, local
review/recovery artifacts, tool caches and archived `brand-exploration` files.
Project text uses LF through `.gitattributes` and Prettier; Windows batch/command
scripts retain CRLF. This policy is project-local and changes no global Git or
system settings. Lint is read-only; `bun run format` writes eligible project files.

## Owned runtime and authentication

Standard `bun run dev` and `bun run build` now use the native configuration:
`vite.config.ts` shares `vite.partrove.config.ts`. Google sign-in always calls
Supabase directly and returns to `/auth` on the current origin. Sessions use the
browser's local storage. Existing account-role finalization is unchanged. The
Lovable OAuth SDK, build wrapper, preview-session broker, telemetry hooks and
legacy Maps fallback have been removed from the application.

The `dev:partrove` / `build:partrove` compatibility commands run the same default
commands. The old ignored `.env.partrove.local` remains for recovery; these
commands no longer select that mode. Use `.env.local` for local configuration.
`VITE_GOOGLE_AUTH_FLOW` is no
longer read. The Supabase provider owns the Google client secret.

The owned project's Auth Site URL is `https://partrove.vercel.app`. Retain exact
local redirects `http://localhost:3000/auth` and
`http://localhost:3000/reset-password` alongside hosted redirects. Local
development does not require changing the Site URL.

The default Node build emits `.output-partrove.local` and
`dist-partrove.local`. `bun run preview` runs that Node server after a build.
Alternate targets remain explicit:

```powershell
$env:NITRO_PRESET = 'vercel' # or 'cloudflare-module'
bun run build
Remove-Item Env:NITRO_PRESET
```

Vercel output is `.output-partrove-vercel.local`: Build Output API v3 static
assets plus a Node.js 24 server function. Cloudflare output is
`.output-partrove-cloudflare.local`, including its generated
`server/wrangler.json`. Select the complete matching output deliberately;
uploading only static files does not deploy this SSR app. Neither build command
publishes anything. Cloudflare publication and account renaming remain deferred.

All Maps surfaces use `VITE_GOOGLE_MAPS_API_KEY` and optional
`VITE_GOOGLE_MAPS_MAP_ID`. A missing key shows the existing map-unavailable
state. The internal fallback map ID `partsph_map` remains intentional.
The current local demo uses Google's temporary Demo Key and `DEMO_MAP_ID`;
production key, billing, restrictions and map style remain separate work.

## Hosting and migration status

The non-commercial OJT presentation app is at **https://partrove.vercel.app**.
Checkpoint `d60cf79`, including the accepted colour/contrast pass (warm canvas,
black mobile Discover band and yellow Customer active tab), was published on
2026-11-05. Public route/offline/asset checks passed, along with fresh Google
sign-in, Owner role/shop preservation, session refresh, Maps preview and all
12 public demo photos. Owner Stock and the public shop passed a 390px rendering
check. Customer search and its authenticated Discover/tab states were not
rerun on this release; the approved test account is a Shop Owner. Earlier hosted
checks also covered onboarding, inventory creation/editing and image uploads.
Remaining account/email/PWA/device and production release checks are documented
in the migration report; this is presentation acceptance, not production v1.0.

The final source sync was verified at `6dfdcee` on 2026-11-05. The owner chose
to retain Lovable's project GitHub connection; disconnection is optional. Local
Git and explicit Vercel deployments remain the primary workflow. Reconcile
changes made in Lovable before incorporating them into local work.

The old `https://partsph.lovable.app` deployment and source database remain in
place. The intentionally retained Git connection selects
`feat/meron-brand-integration`. The completed source sync does not establish
Lovable preview/runtime acceptance; its host environment would need separate
configuration and testing. Unpublishing, billing and database retirement remain
separate actions. See [migration evidence and recovery boundaries](docs/LOVABLE_MIGRATION_READINESS.md).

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

The old project remains connected to Lovable for the deferred final source sync. The default local application no longer requires Lovable runtime services.

The owner has prioritized mobile/desktop colour and contrast polish and cleanup
before final sync and disconnection. See the [Claude task brief](docs/design/CLAUDE_CONTRAST_POLISH_BRIEF.md).
The owner will decide when that final step is ready.

Changes made through GitHub and Lovable should be reviewed carefully to avoid overwriting newer local work.

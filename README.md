# PartsPH

> Working project name — final product branding is still to be decided.

PartsPH is a motorcycle-parts marketplace designed to help Riders find parts from nearby motorcycle shops while giving Shop Owners tools to publish inventory, manage stock, and understand customer activity.

The application is built with Lovable, TanStack Start, React, TypeScript, Supabase, and Tailwind CSS.

## Current Status

PartsPH is currently in active MVP development.

Core Rider and Shop Owner workflows are functional, including:

- Email/password authentication
- Google authentication on the published Lovable app
- Rider and Shop Owner roles
- Shop Owner onboarding
- Shop profile and location management
- Parts inventory management
- Part photo uploads
- Nearby motorcycle-parts search
- Map-based shop discovery
- Rider favorites and saved shops
- Part and shop detail pages
- Notifications
- Rider profile management
- Account deactivation
- Shop analytics
- Demo Premium and featured-listing functionality

Real payments and final product branding are not yet implemented.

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

### Rider

Riders can:

- Search for motorcycle parts
- Find nearby shops
- Browse shop inventories
- View part and shop details
- Save parts and shops
- Receive availability notifications
- Manage their Rider profile and general location
- Contact shops through supported actions

Internally, the Rider role is stored as:

```text
customer
```

Changing that internal role identifier requires a deliberate database and application migration.

### Shop Owner

Shop Owners can:

- Complete shop onboarding
- Manage their shop profile
- Set their shop location
- Create and manage part listings
- Upload part photos
- Manage stock quantities
- Receive low-stock alerts
- View shop analytics
- Use the current demo Premium and featured-listing features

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

- Rider
- Shop Owner
- Admin

Existing account roles must not be overwritten during login.

Google signup role selection is finalized after the OAuth session is established.

Account deactivation is implemented as a soft deactivation. User data is not permanently deleted.

In-app account reactivation has not yet been implemented.

## Project Direction

Current priorities before declaring the MVP complete include:

1. Developer and repository cleanup
2. Authentication/session architecture cleanup
3. Account reactivation
4. Shop Owner regression testing
5. Cross-role and end-to-end regression testing
6. Security and edge-case review
7. Final product branding

Real payment processing and production subscription billing are planned for a later stage.

## Lovable

The project remains connected to Lovable for development and deployment.

Changes made through GitHub and Lovable should be reviewed carefully to avoid overwriting newer local work.

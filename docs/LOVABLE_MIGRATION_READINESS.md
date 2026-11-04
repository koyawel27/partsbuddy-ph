# Partrove: Lovable migration readiness

Assessment date: 2026-11-03 (Asia/Manila).
Initial scope: read-only service/source assessment following the owner's request to checkpoint the implementation and assess a move away from Lovable. Subsequent sections record the owner's later authorization for backup export, independent Supabase setup and a named Vercel presentation deployment. The public demo is published; full application cutover, source-service retirement and deletion remain outside the completed work.

## Conclusion

Migration is feasible without replacing the accepted application or brand. Recommended destination: a managed Supabase project, application hosting, and Google Cloud configuration controlled directly by the owner. Self-hosting the database is not required for independence from Lovable.

The owned Supabase restore and separate Vercel presentation are established.
After the owner's approval on 2026-11-04, the local application's default
configuration now uses the owned Supabase project and native build tooling.
Lovable packages, OAuth fallback, preview-session broker, telemetry hooks,
legacy Maps fallback and package-cache URLs have been removed. Default local
keys live in ignored `.env.local`; tracked `.env` contains only the owned
public project URL/reference. The earlier `partrove` commands remain compatible.

The cleaned native build is now published at `https://partrove.vercel.app`
(deployment `dpl_BVHMh4b5sfUhBGscsogoTWskb4cG`, 2026-11-04). Fresh hosted Google
sign-in and refresh preserved the approved demo Owner account/shop and 12 parts;
its Maps preview and all 12 public photos loaded. The final source sync, Git
disconnection, unpublishing, billing and source database retirement remain
separate. Earlier hosted checks also covered Owner onboarding/map selection,
inventory creation and image upload/display.
Source sample images were intentionally not migrated. Remaining account/email,
production Maps and PWA/device acceptance still apply. No source or destination
database/provider setting is being changed by this local cleanup.

## Preservation checkpoint

- Branch: `feat/partrove-rebrand`.
- Commit: `d682f1a6a58feb86eb722497672d41ba638c395d`.
- New annotated tag: `checkpoint/partrove-ui-before-migration-2026-11-03`.
- Preserves all 81 previously changed/new/deleted paths, including binary icons and new brand/unsaved-change files. The existing Meron component deletion is part of the preserved work.
- Both historical tags remain on `1e17144cd5259b4a4ba5eff06bf999797afc8637`.
- No push, branch switch, stash operation, history rewrite, or deployment was performed. The working tree was clean immediately after the checkpoint. This report was written afterwards and is not part of that commit.
- This Git checkpoint does not back up the remote database, stored user images, or the external `partrove-final-brand` package. Generated build outputs are excluded.

Validation executed for this checkpoint:

| Check | Result | Qualification |
| --- | --- | --- |
| TypeScript, no emit | Passed | Existing local tooling |
| Unsaved-change unit tests | Passed, 5/5 | Local pure-logic checks |
| Service-worker tests | Passed, 11/11 | Simulated worker environment |
| Production build | Passed | Existing Lovable config wrapper, Cloudflare target; output overridden to `.output-checkpoint-20261103.local` and `dist-checkpoint-20261103.local` to preserve existing outputs; no deployment |
| Changed-file ESLint | Failed | 17 Prettier formatting errors in `PaywallModal.tsx`, `UpgradeModal.tsx`, and `ShopLocationPicker.tsx`; 2 Fast Refresh warnings |
| Git whitespace check | Failed | Markdown hard-break trailing spaces in `docs/PRODUCTION_READINESS.md:3` |
| Browser / physical-device / live workflow regression | Not tested | Prior reported browser passes were not rerun |

Formatting findings were preserved rather than silently changing the checkpoint contents. The commit is a preservation milestone, not production acceptance. A selected private-key/token-pattern scan of changed text files found no matches; that is not a comprehensive secrets audit.

## Confirmed service identity and access

- Connected Lovable project: **PartsPH**, project ID `1d20a167-413e-4541-af2b-db0572ce955f`, in the **Jhandy** workspace. [Project](https://lovable.dev/projects/1d20a167-413e-4541-af2b-db0572ce955f).
- Its remote `supabase/config.toml` and the local configuration both identify backend `ivfsxowewtubfjmtzrjt`. This confirms the project/backend match rather than relying on the older project name.
- The Lovable database-status tool reports enabled, stack `supabase`.
- The connected Lovable plugin account has collaborator membership in that workspace. The owner confirmed owner/admin access through another account; the browser could subsequently access the export controls and the requested export succeeded.
- The configured backend is absent from the currently connected Supabase account's project list. This does not prove that no other owner-controlled account can access it. Treat direct backend ownership/administration as unresolved until checked in the owner's account.
- Initially no separate Partrove destination was identified. The subsequently authorized owner-controlled destination is `ldssngihrpkuoijsojlt`, Singapore; it is separate from the Lovable backend and from the owner's unrelated existing project.
- Lovable reports a different remote source revision (`caa816c0c49ba7391861c4dceeaf8f65bb7de2f3`) from the local checkpoint. The remote file-list response was paginated and was not an exhaustive remote-source audit; commit ancestry was not established. Use the checkpoint as the code migration baseline; do not assume a Lovable code download includes the local work.
- No API key, password, token, user identity, or private media URL is included here.

## Live preservation inventory

These are point-in-time aggregate counts from read-only SELECT queries on 2026-11-03, not a permanent inventory or evidence that every record is test data. No personal account rows or media contents were retrieved.

| Database entity | Count |
| --- | ---: |
| Auth accounts | 15 |
| Profiles | 15 |
| Shops | 4 |
| Parts | 8 |
| Favorites | 4 |
| Notifications | 11 |
| Analytics events | 309 |
| Subscriptions | 4 |
| Featured listings | 3 |

| Storage bucket | Public | Object count |
| --- | --- | ---: |
| `shop-logos` | No | 2 |
| `part-photos` | No | 4 |
| `profile-avatars` | No | 1 |

Preserve auth UUIDs, profile roles/finalization, shop ownership, part/shop links, favorites, notifications, analytics, and existing subscription/featured records. The owner subsequently confirmed that the seven stored images are samples and can be replaced: copying those originals is intentionally omitted. Keep bucket privacy and signed URL behavior; replace or clear stale sample-image references on the isolated destination before acceptance. Do not infer permission to discard accounts or inventory from the sample-image decision. Preserve records without presenting demo entitlements as production billing.

All eight listed application tables have RLS enabled and policies present. That is catalog evidence only: cross-account enforcement was not tested and is not certified by these elevated read queries.

## Dependencies and migration implications

| Area | Evidence | Required destination work |
| --- | --- | --- |
| Database and search | 8 application tables; 21 public function names; PostGIS installed; geographic and full-text search migrations | Preserve schema, data, grants, policies, functions, triggers, indexes, extensions, and sequence state; verify search behavior after restore |
| Migration history | 21 local SQL files; only 8 versions in live `supabase_migrations.schema_migrations`; several early versions differ by seconds from local filenames; later features exist live | Reconcile live schema and history with the archive and local migrations before deciding what to restore/replay; do not blindly run all migrations on the existing source or restored target |
| Storage provisioning | Live logo/photo buckets are private; repository bucket insertion found for `profile-avatars`, but no creation statement found for `shop-logos` or `part-photos` | Include live bucket configuration in the plan; repository migration replay alone is not a complete storage reconstruction |
| Email/password auth | Direct Supabase calls in `src/routes/auth.tsx`, `auth.forgot.tsx`, `reset-password.tsx` | Migrate supported auth records, configure email delivery/templates and allowed URLs, verify login/reset flows |
| Google OAuth | `src/integrations/lovable/index.ts`, `src/routes/auth.tsx:911` use `@lovable.dev/cloud-auth-js` | Replace the hosted broker with independently configured Supabase Google OAuth; preserve one-time signup role intent/finalization and existing roles |
| Session storage | Supabase client uses `previewAuthStorage.ts`; outside recognized framed Lovable previews it already falls back to localStorage | Review removal of the editor broker; verify refresh, logout, callbacks, session persistence, and account lifecycle on the new origin |
| Media | `src/lib/storage.ts` uses three buckets and signed URL helpers; owner confirmed current images are samples | Omit sample-file copies; replace their references on the destination. Preserve bucket privacy/policies and verify authorized display/upload/replacement/deletion there |
| Google Maps | Both map components read `VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY`; Customer map explicitly disables localhost development rendering | Establish owner-controlled Maps credentials, restrictions and map styling/ID; remove the artificial localhost gate in a later authorized change; verify actual service behavior |
| Build and hosting | `vite.config.ts` uses `@lovable.dev/vite-tanstack-config`; Nitro server output exists | Host the full TanStack Start server and assets, not only static files; later replace the wrapper with explicit supported configuration if removing all Lovable package dependencies |
| Browser/server configuration | Client reads `VITE_SUPABASE_*`; server helpers read `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`; admin helper additionally references `SUPABASE_SERVICE_ROLE_KEY` | Configure only needed values in the proper runtime; inspect actual callers before assuming the admin secret is required; never expose privileged secrets to browser variables |
| Realtime | `useNotifications.ts` subscribes to `postgres_changes`; live query found no public table in `supabase_realtime` | Record as an unverified integration discrepancy. Decide/verify intended notification delivery before copying configuration; do not silently enable publication on the source |
| Analytics | `useTrackEvent.ts` inserts view/contact/search events | Authenticated browsing is not inherently read-only; exercise workflows on the isolated destination |
| Telemetry | Root error handling calls optional Lovable browser reporting hooks | Replace or remove editor-specific reporting after assessing independent error visibility |
| Edge functions/jobs | No local `supabase/functions` folder or `functions.invoke` usage found; live `cron` schema absent | Deployed Edge Functions, external schedules, webhooks, secrets and connector settings remain unverified; inspect owner dashboard before declaring none exist |
| PWA and origin | Conservative network-only documents/data, static-only cache, branded offline fallback | Preserve freshness and deferred-update boundaries; origin/domain changes can affect installation and stored sessions, so test fresh install and transition on physical devices |

## Safe sequence

1. **Owner-account export and service inventory.** Confirm backend administration and export controls in the correct project. Inventory sign-in providers, email delivery, redirect settings, secrets by name only, deployed functions, external jobs/webhooks, Maps ownership and Git-sync branch. Do not disconnect anything.
2. **Independent backups.** Obtain the full database export. The owner approved omitting the seven sample media objects and replacing their references at the destination. Store sensitive exports outside Git and public hosting. Include the external brand package in a separate owner backup. Inspect archive format and contents and verify downloaded file integrity. The export was initiated after the initial read-only assessment, under the owner's subsequent authorization; see execution status below.
3. **Approve destination and restore plan.** Choose the owner's Supabase organization/project, region, hosting and domain. Review any costs. Reconcile migration history, live schema and bucket settings. Inspect the export before selecting a restore method; do not both replay schema migrations and restore duplicate schema objects blindly. Do not use destructive restore flags to hide conflicts.
4. **Restore rehearsal in isolation.** Restore supported schema/data/auth records to the new destination. Replace the omitted sample media and their references there. Preserve UUID relationships. Verify counts and relationships as well as records created after restore. Configure provider settings and email separately. Treat copies as containing real personal data.
5. **Bounded application changes.** Point only an isolated test configuration to the destination. Replace OAuth/Maps integrations and, if desired, Lovable-specific build/preview/reporting packages. Keep current product behavior, architecture and branding. Update roadmap/readiness documentation with implementation status in that workstream.
6. **Verify complete flows.** Use migrated accounts and specifically authorized test records. Verify customer/owner access, role preservation, search, photos, stock, account lifecycle, Google OAuth, Maps, notifications, errors, slow networks and PWA behavior. Exercise access denial between two owners; catalog RLS presence is insufficient.
7. **Owner-approved cutover.** If source writes continue, the rehearsal export will become stale. Arrange a measured write pause or reviewed incremental strategy, make a final data/file copy, switch traffic, and verify. Keep the old service available for the agreed recovery window. If the new service accepts writes, switching back alone will lose those writes unless reconciled.
8. **Retire Lovable deliberately.** After acceptance, separately review unpublishing, Git disconnection, connector revocation, billing and old-backend retention/removal. Old-backend deletion requires explicit approval. Neither a code export nor a domain change cancels services automatically.

## Verification matrix

| Scenario | Status in this assessment | Next requirement |
| --- | --- | --- |
| Local preservation checkpoint and tests/build above | Passed, with recorded lint/whitespace failures | No further preservation action required for tracked implementation |
| Local/remote backend identity match | Passed | Owner account can now target the confirmed project |
| Aggregate data, storage privacy and schema inventory | Passed | Re-snapshot during export/restore; no row contents were inspected |
| Owner/admin access | Owner-confirmed | Inspect export controls through that account |
| Database archive download | Passed | Source/local byte sizes match; official PostgreSQL tools listed and decompressed the selected schema/data successfully |
| Sample media backup | Intentionally skipped by owner | Replace sample references in the destination; no source images were deleted |
| Migration history equivalence | Source mismatch confirmed; destination aligned | Source history remains unchanged. The destination adopted 21 historical versions represented by the verified snapshot, plus its Supabase-generated restore version; see restoration README |
| New-backend schema/account/data restore | Passed selected restore | All 15 accounts and 16 identities preserved; ten table data fingerprints matched except approved image-reference changes. Human password sign-in and provider continuity remain untested |
| Customer/owner authorization | Passed scoped database checks | Rolled-back JWT-role checks verified profile isolation, protected roles, own-stock writes, cross-owner denial, customer analytics isolation and foreign-user favorite denial. This does not replace browser acceptance |
| Media workflows | Not tested | Three private buckets restored empty, without sample objects or stale image references |
| Google OAuth, email and Maps | Not tested | Owner-controlled credentials/redirects/origins; real provider access |
| Realtime notifications | Not tested | Investigate subscriber/publication discrepancy without source changes |
| Hosting, DNS, production switch, disconnection | Not tested | Reviewed implementation and explicit cutover authorization |
| Physical-device PWA and existing-install transition | Not tested | Actual device access and chosen production origin |

## Official guidance consulted

Checked on 2026-11-03; recheck export/tool requirements before execution.

- [Lovable: exporting and moving the backend](https://docs.lovable.dev/features/database-backups#move-your-backend-to-another-provider): full database export includes account/password-hash records; files, function code, provider settings, API keys and secrets need separate handling. Password continuity depends on successful supported restoration, and sessions need fresh sign-in.
- [Lovable: migration and restore details](https://docs.lovable.dev/tips-tricks/external-deployment-hosting#host-backend-and-data-on-a-managed-provider-supabase-example): archive inspection and selective restore are required to account for existing managed schemas and destination objects. Test before switching traffic.
- [Lovable: completing a move away](https://docs.lovable.dev/tips-tricks/external-deployment-hosting#complete-a-move-away-from-lovable): replace runtime integrations and reconcile final writes before cutover; retire old services afterwards.

No database export, data mutation, account creation, provider/configuration change, migration, service provisioning, deployment, or Lovable disconnection was performed in the initial read-only assessment. The separately authorized backup execution below followed it.

## Authorized backup execution, 2026-11-03

- Requested a full export through the existing Lovable database settings. The service created private bucket `database_export_03_11_26` and archive `partsph_261103.backup` at 2026-11-03 19:13:36 Asia/Manila (11:13:36 UTC). This is the only intended source-service write: creating the requested backup artifact. Application records and configuration were not changed.
- Downloaded the original archive to `.partrove-migration-backup-20261103.local/partsph_261103.backup`. The directory is ignored by Git; the archive must not be committed or published. It contains sensitive database information.
- Source storage metadata and the local file both report **751,770 bytes**. The local header is `PGDMP`, archive version `1.16.0`. SHA-256: `036F0504FB84C69B4E2914CAF6615039D47118C73F44A5D2B04713D5A3F11243`. Local `manifest.json` records these checks without download tokens.
- Transfer size/signature checks do not establish a successful restore or complete archive-content validation. Neither was performed; PostgreSQL restore tooling was not found in the initially checked locations.
- Browser download capture stalled, and an asset-export fallback returned a transformed AVIF preview. That preview was not accepted as an original backup. An original JPEG was subsequently downloaded directly, but the owner clarified that all images are samples. Remaining media downloads were stopped; task-created original-image/link copies in the project backup folder were removed. Source images were left intact. The ignored backup folder retains the database archive and its verification manifest.
- Signed download URLs are not stored in the project report or retained in the backup folder. Browser clipboard capture returned no URL; no credential values were requested.
- The next step is to select an owner-controlled Supabase destination and prepare a reviewed restore rehearsal, including migration-history reconciliation and replacing sample-image references. No destination was created, no archive imported, and no service disconnected. The local checkpoint remains unchanged.

## Authorized independent Supabase setup, 2026-11-03

### Destination and boundary

- The owner explicitly selected their connected personal Supabase organization and Singapore. The organization reported the Free plan. The project-creation connector completed without requesting a nonzero cost confirmation; no plan upgrade or billing change was performed.
- Project: **Partrove**, reference `ldssngihrpkuoijsojlt`, region `ap-southeast-1`, reported `ACTIVE_HEALTHY`, PostgreSQL 17.11. [Dashboard](https://supabase.com/dashboard/project/ldssngihrpkuoijsojlt).
- API URL: `https://ldssngihrpkuoijsojlt.supabase.co`. Publishable configuration was retrieved through the plugin and kept in the ignored local backup folder; no privileged server key was requested.
- Before restoration the destination had zero public tables, auth accounts, buckets and migration records. The unrelated existing Supabase project was not changed.
- The existing `.env`, `supabase/config.toml`, application source, package manifest and root lockfile still point to/use the existing setup. The new backend is an isolated migration destination. No hosting deployment, Git push, source-record change, or Lovable disconnection occurred.

### Restore method and history

- Downloaded only the client executable/DLL subset of PostgreSQL's official EDB portable Windows ZIP into the ignored backup folder. HTTPS and ZIP CRC/size checks were used; no installer, Windows service, system PATH or machine-wide package/configuration change was made.
- `pg_restore` 17.11 read the original custom-format/zstd archive (1,545 TOC entries, archive format 1.16) and successfully extracted the selected schema and data. The archive reports source PostgreSQL 17.6 and `pg_dump` 18.6; this was an actual successful extraction, not an assumption based on version numbers.
- Restored only the application schema, PostGIS, applicable grants, policies and auth profile trigger through the Supabase plugin. Managed auth/storage schemas, source owners/default-role ACLs and the Lovable `sandbox_exec` role were excluded. Destination defaults were accounted for before restoring effective privileges.
- Restored auth users/identities and eight application tables in a destination-only transaction with trigger replication effects suppressed during import. Existing UUIDs, account roles and password hashes were preserved. Source sessions/refresh tokens were not imported. No password was changed or exposed.
- Restored the three private application bucket configurations. No source storage-object rows, file bytes or export bucket were copied. Destination profile avatars and shop logos are NULL and part photo arrays are empty under the owner's sample-image decision.
- Supabase generated migration version `20261103120215` for the schema restore. After verification, the destination ledger adopted the 21 historical local versions as already represented by the snapshot. No source history was altered and no historical migration was replayed over the restored tables. The existing restore record was retained.
- The root `20261103120215_restore_partrove_20261103_snapshot.sql` records the verified live signup fix and missing bucket provisioning needed after historical replay. The full restore-only schema and provenance are in `supabase/migrations/restoration/`. A fresh sequential replay of all 22 root files has not been run against a second clean database.
- A project-local Supabase CLI 3.0.0 package was downloaded to ignored tooling. Its help command attempted to write telemetry under the user's global `.supabase` directory and was blocked by workspace permissions. No global configuration permission was requested; the existing server-generated migration version and the working Supabase connector were used instead. The adoption operation was a scoped destination-ledger insert, not a claim that the 21 historical files executed there individually.

### Executed verification

| Check | Result |
| --- | --- |
| Destination accounts/identities | 15 auth users, 16 identities, 15 profiles |
| Application counts | 4 shops, 8 parts, 4 favorites, 11 notifications, 309 analytics events, 4 subscriptions, 3 featured listings |
| Account/application data fingerprints | All ten table fingerprints matched the source; avatar/logo/photo fields intentionally excluded |
| Function definitions and effective execute permissions | All 21 matched the source |
| Public and application storage policies | All 38 matched the source |
| RLS presence | Enabled on all 8 application tables |
| Relationships | Zero orphan profiles, shops or parts in the checked ownership chain |
| Sample images and sessions | Zero storage objects, zero stale image references, zero imported auth sessions |
| Migration version alignment | 22 destination records correspond to 22 local root SQL filenames |
| Owner checks under authenticated JWT role | Own profile visible; role escalation prevented; own-stock update allowed; other-owner stock update affected zero rows; writes rolled back |
| Customer checks under authenticated JWT role | Own profile isolated; other-user notifications hidden; owner analytics hidden; foreign-user favorite insert denied; writes rolled back |
| Anonymous REST shop read | HTTP 200 |
| Anonymous REST profile read | HTTP 200 with zero rows |
| Nearby search RPC through HTTP | HTTP 200, 7 eligible results at test time |
| Public auth settings endpoint | HTTP 200; email enabled, Google disabled |

These are direct database/API checks. Existing human password sign-in, Google sign-in, email delivery/reset, uploads, Realtime notification delivery, application/browser journeys and physical-device acceptance were not verified. They are not marked passed.

### Remaining work and advisory findings

1. Complete the remaining Google account/role acceptance matrix. The owner confirmed a successful local Google login on 2026-11-04, and the new backend records one finalized Customer Google account signing in after restoration. Shop Owner login and fresh Customer/Owner signup role finalization still need acceptance. The plugin did not expose a provider configuration action, so the owner configured credentials through the dashboard.
2. Choose the development/published origins and configure email delivery, templates, site URL and allowed redirects. Email provider enablement is not proof of email delivery.
3. Verify the isolated `partrove` application run, then remove the transitional Lovable OAuth path when cutover is accepted. Preview-session/error-reporting and build dependencies still need review before full independence.
4. Complete independent Maps acceptance and hosting. Owner-supplied Maps Demo Key wiring was prepared on 2026-11-04 (details below); key entry, actual Maps/Places verification and production credentials/billing remain open. The PWA origin transition still needs verification.
5. Resolve/test Realtime publication behavior: the copied source had no public tables in the `supabase_realtime` publication despite the notification subscription hook. Publication was not silently enabled as part of faithful restoration.
6. Review the security advisories in context. The advisor reported seven authenticated-callable `SECURITY DEFINER` functions and disabled leaked-password protection. The seven functions match the source's intentional RPC/ownership-check design; that comparison is not a security certification. Do not blindly revoke required RPC access or claim the final security audit passed. [Function advisory](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable), [password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).
7. Complete application/provider acceptance, make an approved cutover/final-write plan, and only then retire Lovable deliberately. Existing checkpoint `d682f1a` and both historical tags remain unchanged. All new local migration/report work remains uncommitted.

## Independent Google auth integration - 2026-11-04

The owner added the new backend callback to the existing Google Cloud Web
application client, retained the Lovable callbacks, and configured Google in
the owner-controlled Supabase project. No client secret was requested or
stored locally by this workstream.

Direct API verification on `ldssngihrpkuoijsojlt` passed:

- `/auth/v1/settings`: HTTP 200, Google and email enabled.
- `/auth/v1/authorize?provider=google`: HTTP 302 to `accounts.google.com`,
  with a client ID and the callback
  `https://ldssngihrpkuoijsojlt.supabase.co/auth/v1/callback`.

This proves that authorization can start; it does not prove that the client
secret is valid or that Google can complete the token exchange and return a
working account session.

Application changes:

- `src/lib/google-auth.ts` selects direct Supabase OAuth when
  `VITE_GOOGLE_AUTH_FLOW=supabase`, using `/auth` on the current origin as the
  return URL and preserving the Google account chooser prompt.
- `src/routes/auth.tsx` retains signup role intent and existing role finalization
  behavior, and recovers its button state on returned or thrown sign-in errors.
- The ignored `.env.partrove.local` selects the new backend for `--mode partrove`.
  The tracked `.env` and `supabase/config.toml` still target the original project.
- The default flow retains the legacy helper behind a dynamic import until
  acceptance/cutover. Lovable package removal and full independence are not
  complete.

Run with `bun run dev --mode partrove --host localhost --port 3000 --strictPort`.
Before real login, set Auth URL Configuration on the new project to local Site
URL `http://localhost:3000`, with allowed redirects
`http://localhost:3000/auth` and `http://localhost:3000/reset-password`. Final
hosting origins, independent Maps, email delivery and real Customer/Shop Owner
acceptance remain outstanding.

Validation for this integration: TypeScript, focused ESLint/Prettier and the
isolated production build passed. Local `/auth` returned HTTP 200 with the
Partrove sign-in form and Google button. Vite's effective `partrove` environment
matched the destination URL/publishable key and selected `supabase` Google auth.
The browser-control connection failed before rendered interaction could be
verified; no Google account was selected and no session/token exchange was
completed. Existing database role checks from the restore remain separate
evidence, not a replacement for account acceptance. Sample Maps configuration
still comes from the old tracked environment and is not independent yet.

### Subsequent owner acceptance and Maps diagnosis - 2026-11-04

After the local server was restarted for the owner's test, the owner confirmed
that Google login worked and supplied the authenticated Customer Discover view.
A read-only aggregate query on the destination returned one Google-linked
account signed in since restoration, with `role=customer` and
`role_finalized=true`. No names, emails, tokens or account IDs were needed for
this check. This is owner-confirmed login plus database evidence, not an
agent-executed browser login or complete Customer/Shop Owner regression.

The reported localhost map message is an explicit development-host guard in
`src/components/customer/MapView.tsx`, before Google Maps is loaded. It is not
evidence that Google rejected a Maps request. Both Customer Maps and the Owner
location picker still read `VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY`.
Independent Maps needs an owner-controlled Google Cloud Maps configuration,
appropriate browser-key restrictions and required APIs, followed by removal of
the artificial localhost guard and actual map/location-picker verification.
Billing/access settings have not been inspected or changed. See Google's
[setup guide](https://developers.google.com/maps/documentation/javascript/get-api-key)
and [key restriction guidance](https://developers.google.com/maps/api-security-best-practices).

The owner requested more colour and stronger contrast on mobile and desktop
after independence is finished. This is recorded as deferred roadmap item 1.5;
no colour, branding or layout changes were made in this migration pass.

### Maps billing constraint - 2026-11-04

The owner found no API key in the PartsPH Google Cloud project. After following
the billing signup flow, the supplied dashboard shows PartsPH linked to a
billing account that is closed and requires a prepayment. The owner currently
has no funds available for it. No payment, paid upgrade, reopening, or billing
workaround is authorized by this report; standard Maps activation remains
unfinished. The account-specific payment requirement takes precedence over
general free-trial descriptions. No payment amount or refund terms were verified.

Google's [Maps Demo Key](https://developers.google.com/maps/demo-key) is a
potential temporary local-development option: no billing information is needed,
supported Maps/Places features have daily quotas, and quota exhaustion pauses
usage without charges. It is not a production credential. Owner eligibility,
key generation, app integration, and compatibility with the existing map and
address-search flows have not been verified. Production Maps remains open even
if local testing uses this option; other independent migration work can proceed.

### Independent Maps key wiring - 2026-11-04

The owner reports obtaining a Maps Demo Key through Google's Try for Free flow.
The key has not been supplied to the agent or verified in the application yet.

- `src/lib/google-maps.ts` gives `VITE_GOOGLE_MAPS_API_KEY` precedence over the
  transitional Lovable key. A blank independent value disables Maps rather than
  silently requesting the old key's service.
- Customer Maps, Owner location selection and shop map previews share this key
  and `VITE_GOOGLE_MAPS_MAP_ID`. The original `partsph_map` remains the default;
  the isolated local mode explicitly selects `DEMO_MAP_ID`, which Google permits
  for [advanced-marker testing](https://developers.google.com/maps/documentation/javascript/advanced-markers/start).
- The explicit Customer localhost rejection was removed. Missing configuration
  still displays an unavailable state with a List-view alternative.
- The ignored `.env.partrove.local` has a blank `VITE_GOOGLE_MAPS_API_KEY=` entry
  for the owner to populate directly. No secret or key value was printed or
  added to a tracked file by this wiring pass.

This does not activate or reopen Cloud billing. Key acceptance, daily-quota
behavior, map rendering, branded pins and clustering, shop preview, address
autocomplete/place details and pin confirmation require subsequent runtime
verification. This temporary credential does not complete production Maps
ownership/readiness. The deferred colour work remains unchanged.

Wiring verification passed TypeScript and the isolated production build. Focused
ESLint returned no errors and the two existing Fast Refresh export warnings.
The React component review found no new hooks, effects or data-loading changes;
the existing lazy Customer map boundary is retained. No key-dependent browser
or Google Maps request has been verified in this pass.

Subsequent key-entry check: the owner saved the key directly in the ignored
local environment. A full restart of the task's local server was required: Vite's
automatic restart still served the old empty setting. After restart, the served
Maps module's key matched the saved local key, `DEMO_MAP_ID` was selected, and
the Supabase destination was unchanged. Only presence/equality metadata was
reported, not the key. This supersedes the key-entry-pending status above.
Browser navigation still failed in the control connection; the temporary test
tab was explicitly closed and its removal verified. Actual map rendering and
Maps/Places compatibility remain pending owner/runtime verification. The local
server remains running for the owner's test.

Owner acceptance update: the owner subsequently confirmed that the local map
works with the Demo Key (2026-11-04). This records owner acceptance of local map
rendering, not an agent-executed browser test or acceptance of Owner address
search, clustering, uploads, all roles, or production Maps billing.

## Standalone build and preview-hook isolation - 2026-11-04

`vite.partrove.config.ts` uses the installed Vite, Tailwind, React, TanStack Start
and Nitro plugins directly. It retains the custom SSR entry, import protection,
alias/deduplication and CSS handling. New `dev:partrove` and `build:partrove`
scripts select it and the existing local `partrove` environment. Outputs are
isolated in `.output-partrove.local` and `dist-partrove.local`. Generated local
artifact directories are excluded from its development watcher. The build's
fallback is Nitro's Node server; provider detection/`NITRO_PRESET` can select a
later hosting target. This is not hosted Cloudflare verification.

In direct Supabase mode the client now uses local browser session storage
without invoking the Lovable preview-session broker. The optional Lovable
error-forwarding helper also returns before invoking editor hooks. Existing
Google signup intent/finalization and account role logic were not changed.

Verification:

- TypeScript passed; focused ESLint on the native config and error helper passed
  after normalizing the helper's existing CRLF formatting.
- Native production build passed. Local Node preview served the landing, auth,
  forgot-password, manifest, service worker and stylesheet successfully; the
  missing-route check returned the expected branded 404.
- The initial preview exposed a missing `/offline` mapping. Native Nitro route
  rules now proxy that URL internally to the existing `offline.html` and apply
  revalidation headers to it and the service worker. HTTP verification confirmed
  200, no redirect, byte-identical offline HTML and `Cache-Control: no-cache`.
- Existing regressions passed: 5 unsaved-change cases and 11 service-worker
  cases. No cache-policy relaxation or app-shell/inventory caching was added.
- A scan of 112 generated browser JavaScript bundles found no Lovable text,
  hosted sign-in broker, preview-session bridge/error hooks or source-backend ref.
  This is a bundle inspection, not packet capture or complete security review.
- The temporary Node preview was stopped. The task's local port 3000 was
  switched to `dev:partrove` for continued owner acceptance; account/Maps
  acceptance under this newly selected build path still needs a refresh/test.

Default commands, tracked `.env`, source Supabase config, declared Lovable
packages and legacy source modules are still present for the connected path.
Nothing was pushed, deployed, disconnected or committed. Their final retirement
must follow acceptance of the owned environment and a deliberate cutover.

The owner subsequently clarified that an existing Cloudflare account is available.
Read-only account inspection and local Worker preparation are recorded below;
the earlier no-hosting-account answer is superseded. No test deployment exists yet.
Production Maps credentials/billing, email delivery/reset, Owner/new-role
acceptance, storage and Realtime delivery remain open; a successful local map
test does not complete those items.

## Owned Cloudflare test deployment preparation - 2026-11-04

Read-only connector inspection identified account
`0808d68e7865897e44cc856b9c5ffac3`, displayed as
`Welkoya0@gmail.com's Account`, with Workers subdomain `welkoya0`.
It contained the existing Pages project `journal-by-nep` and no Worker scripts
at inspection. The owner confirmed that Workers & Pages shows the Free plan.
The connector could not independently read billing subscriptions (403, missing
billing-read scope); no extra billing credentials were requested.

Initial proposed target (superseded by the owner's name selection below):

- A new Worker named `partrove-preview`, separate from the existing Pages site.
- Expected address: `https://partrove-preview.welkoya0.workers.dev`.
- Static assets plus the TanStack/Nitro application; no D1, R2, Durable Objects
  or additional paid resources configured. Supabase remains the owned backend.
- This is a public test deployment, not a production cutover. The destination
  Supabase Auth redirect allowlist and any Maps key origin restrictions must
  cover this address before hosted Google login/Maps acceptance.

Verification executed:

- Native Cloudflare-module build passed, isolated in
  `.output-partrove-cloudflare.local`; generated config targets only
  `partrove-preview`, with `workers_dev: true`, `preview_urls: false`,
  `nodejs_compat`, and an `ASSETS` binding.
- Pinned compatibility date `2026-10-30` to match the installed local runtime.
  The initial build date exceeded that runtime's supported date.
- Isolated Wrangler 4.153.0 upload dry run passed: 158 modules, about 870 KiB
  compressed, 129 public assets. No upload took place.
- Local Worker runtime started after moving Wrangler's temporary registry and
  configuration paths inside the ignored project-local tooling directory.
  The initial default registry write was denied outside the workspace; no
  machine-wide permissions or configuration were changed.
- HTTP checks returned 200 for `/`, `/auth`, `/auth/forgot`, `/offline`, `/sw.js`
  and `/manifest.webmanifest`; a missing route returned 404. `/offline` returned
  the source HTML byte-for-byte without redirect. Offline HTML and the service
  worker retained `Cache-Control: no-cache`.
- TypeScript, focused config ESLint and Git whitespace checks passed. The
  temporary Worker preview was stopped and port 3002 confirmed closed; the
  owner's standalone development server remains available on port 3000 (HTTP 200).

These are local HTTP/build checks, not hosted or browser-flow acceptance. The
Cloudflare connector became unavailable after read-only inspection; the local
Wrangler CLI is not authenticated. Account authorization and explicit publishing
approval are still required. No Worker, Pages project, custom domain or billing
setting was created or changed. The existing site and Lovable deployment remain
untouched. Current Free limits apply, including
[100,000 Worker requests per day](https://developers.cloudflare.com/workers/platform/limits/);
hosted runtime limits and real workflows still require acceptance.

### Owner-selected address - 2026-11-04

The owner requested removal of both `partrove-preview` and `welkoya0`, then
accepted the proposed `https://app.partrove.workers.dev` address. The native
configuration's Worker name is now `app`. The earlier build, dry-run and HTTP
results above used `partrove-preview`; they are retained as historical evidence.
The Cloudflare build and upload dry run were subsequently rerun successfully
with the new `app` name; generated config confirms that name. No upload occurred.

The desired address requires changing the account-wide Workers subdomain from
`welkoya0` to `partrove`, subject to availability. This is separate from the
Worker name. No account subdomain change, reservation, deployment or Auth URL
allowlist update has yet been verified. Do not deploy to `app.welkoya0.workers.dev`
as an automatic fallback. If the name is unavailable, obtain the owner's choice
of an alternative.

Live access check: the Cloudflare connector is unavailable, Wrangler reports
unauthenticated, and browser control cannot read the already-open Workers & Pages
dashboard. The owner must use that dashboard's **Change** control beside the
Workers subdomain to check/select `partrove`. This access blocker does not imply
that the name is unavailable. Do not request a token in chat or modify global
browser/CLI settings to work around it.

### Address rename deferred; remaining migration work - 2026-11-04

The owner's Cloudflare screenshot showed `partrove` as unavailable. The owner
subsequently deferred the address/account-subdomain rename. Do not continue
trying alternative names or change that account setting under the earlier name
selection. Local Worker name remains `app`; hosting and its final public test
address still require an agreed target. No automatic fallback deployment is
authorized by this deferral.

A fresh read-only check of the owned Supabase destination reports
`ACTIVE_HEALTHY`, 15 accounts, 4 shops, 8 parts, 3 buckets and zero storage objects.
The source was not re-exported or compared for new writes during this check.
The Realtime publication still contains zero public tables. These aggregates
confirm destination state only; they do not prove account, media or notification
workflows work end to end.

Remaining migration work:

1. Existing Google account login, including a business Owner, is owner-confirmed
   locally (see update below). Fresh Customer/Owner signup, explicit role retention,
   logout and session persistence acceptance remain open.
2. New image uploads are owner-confirmed locally. Private signed display,
   replacement and removal still need explicit acceptance using the owned buckets.
   The owner intentionally omitted old sample images.
3. Confirmation/password-reset emails are owner-confirmed locally (see update
   below). Sender/provider configuration and redirects still need hosted review.
4. Notification behavior is owner-confirmed locally. Resolve the remaining
   publication/subscription discrepancy before claiming push delivery via Realtime.
5. Inventory any source-dashboard-only functions, jobs, hooks and secrets by name;
   their absence cannot be inferred solely from repository searches.
6. Publish to an agreed owned hosting address; verify Google callbacks, runtime
   configuration, Maps/Places, PWA and real mobile/desktop journeys there.
7. Complete production Maps credential/billing readiness when the owner is ready;
   the current Demo Key remains a development/testing credential.
8. Reconcile source writes since the restore, approve final cutover and recovery,
   then retire transitional Lovable code/packages, Git sync and services in a
   deliberate order. Source deletion and new Git commits/pushes remain separate
   explicit actions.

Recommended next bounded step at this review was Owner/account and private-photo
workflow verification; the owner's subsequent test results are recorded below.
No backend configuration or data was changed by this status review.

### Owner-confirmed local accounts and uploads - 2026-11-04

After the localhost testing instructions, the owner reported that the tested
existing accounts still work through Google, including the business Owner
account, and image uploads work. Record this as owner-executed acceptance of
those local workflows against the independent environment, not an agent-run
browser test. It does not establish fresh signup, email/password login,
password reset, all image operations, complete role/ownership regression or
hosted acceptance. Earlier point-in-time zero-storage-object counts are not
current inventory after this upload test.

Next backend integration checks are live notification delivery and email
configuration/recovery, alongside the remaining account/media cases. Hosting,
production Maps, final data reconciliation and Lovable retirement remain open.
The address rename stays deferred. This update changes documentation only.

### Owner-confirmed notifications and auth emails - 2026-11-04

In direct response to the proposed notification and confirmation/password-reset
email checks, the owner reported checking them in advance and that they work.
Record these as owner-reported local workflow acceptance. The agent did not
send emails, change provider settings or execute a browser test for this update.

This does not establish how notifications were delivered. The previously
observed empty Realtime publication remains a configuration discrepancy; do not
claim the publication was fixed or a connected session received an immediate
database push solely from this general acceptance report. Likewise, no production
SMTP provider, sender domain, deliverability or hosted reset redirect was audited.

Next milestone is an agreed public test deployment and hosted workflow checks.
The local generated Cloudflare config still names the Worker `app`. Since the
account rename is deferred, using `https://app.welkoya0.workers.dev` requires the
owner's explicit agreement to that temporary publishing address; it is not an
automatic fallback to the unavailable `app.partrove.workers.dev` proposal.
No publication, source retirement or cutover occurred in this update.

### Owner decision: keep local - 2026-11-04

The owner declined the proposed public test deployment and chose **Keep it local
for now**. Continue using the standalone localhost environment with the owned
Supabase backend. Do not publish the Worker or add the proposed public address
to Supabase Auth redirects under the earlier proposal. Hosting, public-address
selection and the account-subdomain rename are deferred until the owner resumes
that work. No hosting authorization was granted by the local workflow acceptance.

Independent read-only migration checks and authorized local development may
continue. This decision does not authorize source-service retirement, database
deletion, Git commits or pushes. The existing Lovable deployment remains in place
while the standalone local environment uses the owned backend.

## OJT presentation hosting scope and Vercel preparation - 2026-11-04

The owner clarified that the immediate hosting need is the Partrove OJT final
presentation, with paid hosting intended after further cleanup and polish. Treat
this proposed deployment as a personal, non-commercial educational demo while
preserving Partrove's real-product direction. The Namecheap domain offer is
reserved by the owner for a separate portfolio. The Cloudflare account rename
and earlier Worker publishing proposals remain deferred.

[Vercel Hobby rules](https://vercel.com/docs/limits/fair-use-guidelines) restrict
the plan to personal, non-commercial use; their definition includes paid
development and advertising actual products/services, not just payment processing.
The clarified educational demo appears consistent with that scope provided it
is not used to operate or promote a real commercial business. This is an
interpretation of published rules, not account-plan or provider eligibility
approval. Review the plan before any commercial launch.

`vite.partrove.config.ts` now recognizes `NITRO_PRESET=vercel`, emitting isolated
`.output-partrove-vercel.local` and `dist-partrove-vercel.local` artifacts. The
output uses the installed Nitro Vercel preset, Build Output API v3, a Node.js 24
function and static assets. Existing Node and Cloudflare output locations remain
separate; no dependencies, default commands, tracked credentials or backend
settings were changed. No new Git commit or push was made.

Executed verification:

- Vercel-target build passed. The generated function config selects
  `nodejs24.x`, and configuration version is 3.
- Direct calls to the compiled server handler returned 200 for `/`, `/auth` and
  `/auth/forgot`, and 404 for a deliberately missing route. These are local
  handler checks, not hosted HTTP/browser acceptance.
- The handler-only offline check returned 404 because Vercel static assets are
  outside that function. The provider config now explicitly exposes static
  `offline.html` at `/offline` using Build Output API `overrides`; the built HTML
  matches the source byte-for-byte and `/offline` plus `/sw.js` retain no-cache
  headers in the artifact. Hosted CDN/offline checks remain required.
- A scan of 112 browser JavaScript files found no Lovable text or source backend
  reference. This does not substitute for hosted network observation.
- Final TypeScript, config ESLint and Git whitespace checks passed. The Vercel
  config explicitly declares required Build Output API version 3. Final build,
  artifact checks and compiled handler checks passed after that adjustment.

Read-only Vercel connector inspection identified user `koyawel27` and default
team `team_PCqvY6AMHUN92cpmKYN5hXFK`. Team and project lists exposed no entries;
the direct default-team query returned 403 and identified scope `wel4`, requiring
the existing app connection to be authorized for that team. Thus an empty list
does not prove that the account has no teams/projects. The team's actual plan
and settings have not been read. Use the connector's team-consent recovery flow;
do not ask the owner for a token in chat or bypass the denied scope.

No Vercel project, domain, environment variable or deployment was written, and
no Supabase public-origin redirect was added. The owner's previous local-only
decision remains the publishing boundary until they explicitly authorize a
specific Vercel demo destination. Source Lovable services remain intact.

### Vercel team access restored - 2026-11-04

After the owner completed the connector's consent flow, read-only requests
successfully accessed team **WEL**, slug `wel4`, ID
`team_PCqvY6AMHUN92cpmKYN5hXFK`. The deployment-context tool confirms plan
`hobby`; the scoped project list is empty. This supersedes the inaccessible-team
status above. Account authorization alone is not publishing approval, especially
given the earlier explicit local-only decision.

The prepared demo destination proposed for publishing approval is a new
`partrove-ojt` project in that team, using its assigned `vercel.app` address and
the existing owned Supabase backend. The exact public hostname is not reserved
or verified. No project, deployment, environment variable or Supabase redirect
has been created or changed. The source Lovable deployment and existing
Cloudflare site remain untouched.

### Approved Vercel project and clean address - 2026-11-04

The owner explicitly approved creating project **partrove**, publishing the OJT
demo on Hobby, attempting `partrove.vercel.app`, and adding the successful address
to the owned Supabase sign-in/reset redirects. They required stopping for another
name choice if Vercel rejected the clean hostname. This supersedes the local-only
publishing restriction for this named demo destination; it does not authorize
Lovable retirement or an unrelated production cutover.

Created project `prj_KX64Eat5lr8FlcrOI2C3pne84Q6q` in WEL / `wel4`
(`team_PCqvY6AMHUN92cpmKYN5hXFK`). Vercel's scoped domain list confirms
`partrove.vercel.app` is assigned to this project and verified. No alternate
hostname was selected. The project is not connected to Git; public source is
disabled, and the function region is Singapore (`sin1`) near the owned backend.

Configured seven encrypted project environment entries from the existing owned
environment: independent Supabase URL/publishable key in client and server names,
direct Google flow, and the existing Maps Demo Key/test map ID. No service-role
or other privileged server key was added, and no credential value is recorded
here. The target remains the existing owned Supabase, not the source Lovable
backend.

The tested build is staged under the ignored
`.partrove-vercel-20261104.local/deploy/.vercel/output`, with an explicit local
project link to the IDs above. The artifact contains 294 files, about 6.3 MB;
the selected path scan found no `.env`, private JSON, database archive or Git
files. Only generated build artifacts are staged for upload. Vercel CLI 65.11.0
was installed with Bun in the ignored tooling folder; a Windows cache-file
rename error on the first install was resolved using Bun's copyfile backend.
No global installation or persistent OS environment change was made.

The connector can manage this project, but its exposed create-deployment action
does not directly accept this local prebuilt artifact. The upload workflow uses
the isolated CLI with project-local authentication/config paths. A separate CLI
device sign-in is pending owner completion; the consent code/link is temporary
and is not stored in tracked documentation. CLI project-context inspection must
confirm the intended project/team before publishing.

At this preparation checkpoint no deployment had been uploaded and Supabase Auth
URL configuration was pending. The publication and subsequent checks below
supersede that status. The plugin has no Auth URL update action; the owner used
the dashboard handoff. Google Cloud's Supabase callback stays the same because
the backend is unchanged.

### Public presentation deployment and verification - 2026-11-04

The owner completed CLI device sign-in. Project-context inspection confirmed
the intended WEL project before uploading only the staged build artifacts.
Deployment `dpl_EjWdtxXcqPshf66EBinQiWwejNPu` reached `READY`, then was promoted
to **https://partrove.vercel.app**. Its immutable address is
`https://partrove-do1na00c1-wel4.vercel.app`; the function uses Node.js 24 in
Singapore (`sin1`). The scoped domain list confirms the clean hostname belongs
to this project and is verified. No Git connection, commit or push was made.

Executed hosted checks, including a repeat after the owner reported URL settings
saved:

| Check | Observed result | Limit |
| --- | --- | --- |
| `/`, `/auth`, `/auth/forgot`, `/reset-password` | HTTP 200 | Route availability, not completed account workflows |
| `/offline` | HTTP 200, no redirect, byte-identical to `public/offline.html`, `Cache-Control: no-cache` | Hosted service-worker installation and offline navigation still open |
| `/sw.js` | HTTP 200, JavaScript type, `no-cache` | Does not establish installation/update acceptance |
| `/manifest.webmanifest` | HTTP 200, manifest content type | Physical-device installation still open |
| Deliberately missing route | HTTP 404 | Confirms missing pages do not become successful SPA responses |
| Landing and sign-in browser rendering | Passed in the in-app browser | Desktop observation only |
| Vercel runtime-error query, last hour | No errors found | Limited window and traffic; not comprehensive monitoring |
| Google sign-in | Fresh attempt returned through the owned Supabase callback to the public `/auth` route; approved Shop Owner choice opened onboarding and survived refresh | New account only; see the final section for role read-back and existing-account limits |

The clean landing screenshot is saved in the ignored local verification folder
at `.partrove-vercel-20261104.local/hosted-landing.png`.

The owner reported saving Site URL `https://partrove.vercel.app` and these exact
Redirect URLs while retaining localhost entries:

- `https://partrove.vercel.app`
- `https://partrove.vercel.app/`
- `https://partrove.vercel.app/auth`
- `https://partrove.vercel.app/reset-password`

There is no independent dashboard read-back yet. Automatic approval review
initially rejected selecting a Google account because the account choice had
not been specified. The owner then explicitly authorized their existing Google
account, resolving that authorization blocker. Selecting it and continuing the
normal identity consent returned the already-open OAuth attempt to localhost,
where no connection was available. The browser then blocked its generated error
page, preventing a fresh browser test and even tab cleanup. No token-bearing
callback was manually replayed, moved to another origin or saved in project
artifacts. This failed return is not hosted-login acceptance and does not by
itself establish whether the dashboard settings are wrong or the existing
authorization attempt retained earlier configuration.

The owner subsequently supplied the app login URL ending `/auth?mode=login`
when asked to confirm the Site URL. They were directed to the exact owned
project's URL Configuration to set the Site URL to the origin alone and keep
the exact `/auth` redirect. A fresh hosted sign-in after configuration
confirmation is required before testing roles, Maps, uploads and remaining
account workflows. The previous localhost acceptance remains valid only for
those local tests. Do not bypass the failed return by starting a local server
to receive a hosted-test session.

This is a public presentation milestone, not production release or completed
Lovable disconnection. The source deployment/backend, default Lovable commands
and connection remain intact. No source database retirement, account-role
rewrite, paid hosting upgrade or Google billing activation was performed.

### Fresh hosted Google sign-in and chosen Owner role - 2026-11-04

After the owner confirmed correcting the URL settings, browser inventory showed
the fresh login tab had actually opened despite the earlier error response.
Selecting that clean tab allowed a new OAuth attempt from the live app. This
used the normal Google account chooser with the account explicitly approved by
the owner; no callback/token was manually replayed or transferred. The fresh
attempt returned to `https://partrove.vercel.app/auth`, the application consumed
the session and cleared its callback fragment, then rendered account-type setup.
This supersedes the unresolved hosted-login status in the preceding section.

A narrowly scoped read-only database check confirmed this account was created
on the hosted-test date with a provisional Customer role and
`role_finalized = false`; it was not an existing finalized role to preserve.
The owner explicitly chose **Shop Owner**. The normal UI finalized that choice,
then navigated to `/onboarding` and rendered shop setup step 1. Read-back
confirmed `role = shop_owner`, `role_finalized = true` and zero owned shops.
Reloading the live onboarding page restored the authenticated setup screen.
The clean result screenshot is saved at
`.partrove-vercel-20261104.local/hosted-owner-onboarding.png`.
No shop, address, inventory, photo or other business detail was created for
this test. This validates fresh hosted Google sign-in and the chosen role
finalization, not existing Owner/shop workflow acceptance.

Next acceptance uses an existing shop account on the public demo: verify its
role/shop records, map rendering and image access/upload behavior, then remaining
account/email and hosted PWA flows as applicable. Source Lovable retirement and
legacy-package/default-command cutover remain separate work. The requested
mobile/desktop color and contrast pass stays deferred until the ownership
migration is accepted and must respect the approved brand rules.

### Owner-requested demo shop and inventory - 2026-11-04

The owner explicitly requested 10–15 varied parts with matching images under
their approved Google Shop Owner account. They supplied the shop name, public
location and contact phone. Using the live app's normal onboarding, Maps picker
and inventory editor created **Nep's Demo Parts**, shop
`8572e827-6d28-4198-9b1d-d2488229241a`, in the owned Supabase project.
The supplied Plus Code was resolved and confirmed through the hosted Maps picker.
No existing shop or inventory was replaced.

Created 12 distinct demo listings across six categories, each with one matching
reference photo, sample PHP price, quantity and condition. Names/descriptions
explicitly label them as demo content; the shop description also identifies
stock and operating hours as illustrative. Vehicle-specific fitment is not
claimed. Wikimedia Commons reference photos retain source/author/license credits
in each listing description; the local catalog and full image-credit record are
under the ignored `.partrove-demo-catalog-20261104.local` folder.

Read-only destination verification confirmed 12 unique, available listings,
12 photo references with corresponding private Storage objects, and the intended
oil-filter category after correcting a UI selection mismatch. The public shop
page rendered all 12 listing names and all 12 photos decoded successfully in the
browser. Screenshot: `.partrove-demo-catalog-20261104.local/public-shop-complete.png`.

This adds hosted evidence for new Owner shop creation, map-location selection,
inventory creation/editing and image upload/display through the normal app.
Existing restored-account role preservation and remaining account/provider/PWA
acceptance retain their earlier limits. No schema, RLS, subscription, source
Lovable service, deployment, commit or push was changed for this population.

## Final source-service inventory and local dependency cleanup — 2026-11-04

### Read-only comparison before cleanup

- Lovable reports revision `caa816c0c49ba7391861c4dceeaf8f65bb7de2f3`,
  which was verified as an ancestor of local checkpoint `d682f1a`. Its complete
  source inventory contained 482 paths and no Edge Function source folder.
- Fresh SELECT comparisons found zero source-only application rows across the
  eight public application tables. Excluding intentionally replaced image
  fields, shared row contents matched except one shop's `updated_at`.
  Owned-only work was one profile, one shop, 12 parts, one subscription and
  three analytics events. Source records/sign-ins showed no activity after the
  export cutoff at the time of comparison. This was a point-in-time check,
  not a write freeze or a future guarantee.
- All 15 source Auth user IDs and 16 identity IDs were present in the owned
  project; hashed password and selected identity comparisons matched. Actual
  schema columns/constraints/indexes, 21 functions, 16 app/Auth triggers,
  38 policy definitions, table RLS and three app bucket configurations matched.
  Intentional migration-ledger adoption remains as documented above.
- Neither backend had cron or published public tables in `supabase_realtime`.
  Notification polling every 60 seconds exists; instant Realtime delivery is
  not verified. DB Vault had no secrets. Those observations did not establish
  dashboard function or environment-secret absence by themselves.
- Owner-supplied Lovable dashboard screenshots subsequently showed **no Edge
  Functions**, **no scheduled jobs**, and Google Maps Platform as the only
  listed project connector. Secret names were `GOOGLE_MAPS_API_KEY`,
  `GOOGLE_MAPS_BROWSER_KEY`, `GOOGLE_MAPS_TRACKING_ID` and `LOVABLE_API_KEY`.
  Values were not requested or copied. No direct application caller of the
  tracking-ID or Lovable API secret was found.
- Source Auth screenshots show email and Google enabled; other displayed
  providers disabled, sign-ups allowed and anonymous users disabled. Email
  auto-confirm and secure email change are on; password reauthentication,
  current-password requirement and HIBP check are off; minimum password length
  is 6, required characters unset, email link expiry 3600 seconds and OTP length
  8. The Emails page showed a paid custom-domain app-email offer; it did not
  establish the Auth email delivery provider or SMTP configuration.

### Approved cleanup and preservation

The owner explicitly approved making the independent setup the default and
removing local Lovable runtime integrations, while keeping the final source sync
deferred. Before edits, copies of touched pre-existing files, including the
original private environment and lockfile, were saved under ignored
`.partrove-independence-20261104.local/before`. This is a local recovery copy,
not a Git commit or a full backup of remote services. Do not publish that folder.

- `vite.config.ts` now shares the native configuration in
  `vite.partrove.config.ts`. Standard dev/build commands use owned settings.
  Default output remains `.output-partrove.local`; `bun run preview` serves
  the Node build. Explicit Vercel/Cloudflare output isolation is preserved.
- Removed `@lovable.dev/cloud-auth-js` and
  `@lovable.dev/vite-tanstack-config`, the SDK adapter, preview-session storage
  broker, error-reporting bridge and its root effect. Existing console/SSR error
  handling remains; this does not establish production monitoring.
- Google sign-in always uses Supabase OAuth with `/auth` on the current origin.
  Existing signup role intent/finalization is unchanged. Browser sessions use
  local storage. `VITE_GOOGLE_AUTH_FLOW` is no longer consulted.
- Maps uses only the owner-controlled browser key/map ID. Missing keys keep the
  existing unavailable state; the intentional internal `partsph_map` ID remains.
- Tracked `.env` and `supabase/config.toml` reference the owned project.
  Keys were carried into ignored `.env.local`; a key-free `.env.example`
  documents setup. The old mode-local file remains for recovery, but the
  compatibility commands no longer select that mode; all standard commands
  share `.env.local`. No service-role secret was introduced.
- Removed 21 Lovable package-cache URLs from the lockfile after fetching the
  same package versions from the public registry and matching every existing
  SHA-512 integrity. No dependency upgrade was made by that normalization.
- README, agent guide, roadmap, readiness and PWA instructions reflect the new
  defaults. Earlier dated migration sections remain historical evidence.

### Live owned Auth difference

A read-only request using the default owned publishable environment returned
Auth settings HTTP 200: email and Google enabled, sign-ups allowed, anonymous
sign-in disabled, **email auto-confirm false**. Thus the owned project requires
email verification, unlike the source screenshot. This setting was preserved;
the cleanup does not silently weaken it to match Lovable. An anonymous Data API
read also returned the approved demo shop successfully. Public email delivery
and the other Auth policy fields still need their own acceptance/configuration
review; this public settings response does not expose all provider settings.

### Validation

Completed checks:

- `bun install --frozen-lockfile`: passed after dependency removal and again
  after registry normalization; package versions/integrities were retained.
- TypeScript no-emit: passed.
- Existing regression checks: 5 unsaved-navigation tests and 11 service-worker
  tests passed. Dynamic/Auth/inventory cache exclusions were preserved.
- Changed application/config ESLint: no errors; two existing Fast Refresh
  warnings in MapView and ShopLocationPicker. No full-repository lint claim.
- Default `bun run build`: passed using the native Node target.
- `NITRO_PRESET=vercel bun run build`: passed, without publication.
- Both generated browser outputs: 113 JavaScript files each, zero Lovable or
  old-backend references, owned project reference found, and zero selected
  private-key/secret-key pattern matches. This is a bounded artifact scan, not
  a comprehensive security audit.
- Node preview HTTP: `/`, `/auth`, `/auth/forgot`, `/reset-password`, `/offline`,
  `/sw.js` and manifest returned 200; a missing route returned 404. `/offline`
  matched `public/offline.html` byte-for-byte; fallback and worker had no-cache.
- Rendered production preview in the in-app browser: landing/sign-in/public
  shop loaded; all 12 visible demo photos decoded after scrolling through the
  lazy-loaded inventory; no captured console errors during that shop check.
  Evidence: `.partrove-independence-20261104.local/public-shop-cleanup.png`.
- Standard `bun run dev` started on localhost:3000. Initial navigation timed
  out while compiling; after restart and compilation, Auth HTML returned 200
  in 132 ms and the account-type tab interaction worked. Google sign-in reached
  the approved Google chooser with the owned Supabase callback and requested
  `http://localhost:3000/auth` as its return address.
- Choosing the previously approved Google account returned to the existing
  Vercel Site URL, where its Owner dashboard/shop/12 parts remained intact.
  Thus owned sign-in and role continuity passed, but the localhost return did
  not: an exact local redirect allowlist check/correction was requested from
  the owner. No callback token was manually copied or replayed.
- After the owner saved the exact local Auth redirect, a new Google sign-in
  through the standard default dev command returned to
  `http://localhost:3000/dashboard`. The existing Nep's Demo Parts Owner account
  and 12-item stock overview loaded. Refresh retained the local authenticated
  session and shop; no console errors were captured in the final local check.
  This supersedes the unresolved local-return result above. Evidence:
  `.partrove-independence-20261104.local/local-dashboard-cleanup.png`.
- The subsequently edited server Auth helper passed its focused ESLint check;
  that final edit only replaces the obsolete setup message and formats the file.

Local logs, safe API/artifact reports and the recovery copy are under ignored
`.partrove-independence-20261104.local`. Current code is not yet published;
remaining hosted/Auth/email/device checks retain their prior limits. A final
Lovable source sync must review its host-injected environment and branch;
uploading this code alone does not switch that platform's database settings.

This work does not authorize a new deployment, commit/push, final source sync,
Git disconnection, unpublishing, billing change or source-database deletion.

## Cleaned native build published and verified — 2026-11-04

The owner explicitly authorized publishing the cleaned application and checking
the live account/shop after the successful local cleanup. This supersedes the
previous local-only cleanup publication limit for the same existing Vercel
presentation project. It does not authorize a Git connection, source retirement,
billing upgrade or database deletion.

### Deployment result

| Field | Verified result |
| --- | --- |
| Public URL | https://partrove.vercel.app |
| Team / project | WEL (`wel4`), `team_PCqvY6AMHUN92cpmKYN5hXFK` / `partrove`, `prj_KX64Eat5lr8FlcrOI2C3pne84Q6q` |
| Deployment | `dpl_BVHMh4b5sfUhBGscsogoTWskb4cG` |
| Immutable URL | https://partrove-ag8laqqtv-wel4.vercel.app |
| Target / status | Production environment for the non-commercial presentation / READY, promoted to the existing public address |
| Framework / runtime / region | Native React/TanStack Start + Nitro / Node.js 24 / `sin1` |
| Source provenance | Tested prebuilt artifact from the uncommitted migration/cleanup workspace based on checkpoint `d682f1a`; no new commit or Git integration |
| Build duration | Local Vercel target build's final server step reported 15.45 s; publication used prebuilt output, not a new source build |
| Previous release | `dpl_EjWdtxXcqPshf66EBinQiWwejNPu` / https://partrove-do1na00c1-wel4.vercel.app retained |

Only generated `config.json`, `static/` and `functions/` output was copied
to ignored `.partrove-vercel-cleanup-20261104.local/deploy/.vercel/output`.
All 293 files (6,296,716 bytes) were compared with the tested output by SHA-256;
no source repository, environment file, database archive or CLI credentials were
included. The previous artifact was preserved. The existing project-local CLI
65.11.0 and existing local login were reused; no global installation occurred.
CLI context inspection confirmed WEL/partrove before upload. Existing project
environment names were checked; their values were not changed or recorded.
The now-unused Google flow flag remains harmlessly configured on the host.

The connector cannot upload this local prebuilt artifact, so the isolated CLI
uploaded a production deployment with domain assignment initially withheld.
Its staged sign-in route, offline fallback, worker and manifest returned 200
through authenticated connector reads. The offline body matched the source
file exactly. A CLI protected curl attempt failed because its global-config
flag was forwarded to curl; the connector read path succeeded instead. No
protection setting or access-control rule was changed. After promotion, an
independent alias lookup resolved the public URL to the new deployment ID.

### Hosted acceptance of this artifact

- Unauthenticated public HTTP requests: root, Auth, forgot password, reset
  password, offline fallback, worker and manifest returned 200; a missing path
  returned 404. Offline HTML matched `public/offline.html` byte-for-byte.
  Offline/worker headers stayed `Cache-Control: no-cache`.
- Published index, Auth and MapView JavaScript matched the staged SHA-256 hashes
  and contained no Lovable or old-backend reference. Auth HTML referenced those
  tested chunks. This links the rendered site to the local cleanup artifact.
- The in-app browser restored the approved demo Owner account on the new live
  build. Normal account-page logout followed by fresh Google sign-in used the
  owned Supabase callback and requested the exact public `/auth` URL. Choosing
  the previously approved Google account returned to the public Owner dashboard
  with Nep's Demo Parts and all 12 items intact. Refresh retained the session
  and Owner shop. No existing account type was reselected or rewritten.
- Owner Shop profile rendered the confirmed location and real Google map tiles
  and marker with the owned Demo Key setup. No profile/location setting was
  saved or changed during this check.
- Public shop rendered all 12 names; all 12 visible listing photos decoded
  successfully after scrolling through lazy-loaded content. No listing, stock
  or file was changed for verification. New uploads/CRUD were accepted on the
  earlier build and were not repeated in this release check.
- No browser console errors were captured in the final live Owner check.
  The Vercel error/fatal log-count query scoped to this deployment for the last
  30 minutes returned no groups. This limited traffic/window does not establish
  continuous monitoring; production error monitoring/drains remain open.

Evidence in ignored `.partrove-vercel-cleanup-20261104.local` includes the
artifact manifest, public HTTP/hash report, CLI publication result, and
`live-owner-dashboard.png`, `live-shop-map.png`, `live-public-shop.png`.
The temporary verification tabs were closed after capture.

The presentation app now runs the cleaned native build against owned Supabase.
Final Lovable source sync/branch and host-environment reconciliation are still
pending; Git sync and source services have not been disconnected. Original
restored-account hosted coverage, remaining account/email/PWA/device checks,
production Maps credentials and commercial release requirements retain their
earlier limits. No commit/push, source publish, old database retirement, billing
change or Cloudflare site change was performed in this publication.

## Owner work-order update — 2026-11-04

The owner has now prioritized the Claude mobile/desktop colour and contrast
task and cleanup before the final Lovable source sync and disconnection. This
supersedes the earlier sequencing that held visual work until final independence.
The cleaned runtime is already using owned Supabase and Vercel; the source Git
connection and Lovable services remain intact. The owner will decide when polish
and cleanup are complete and the final sync/disconnection can proceed.

`docs/design/CLAUDE_CONTRAST_POLISH_BRIEF.md` records the actionable task,
current surface overrides, identity constraints, verification and shared-data
boundaries. Preparing this brief did not implement a new palette or UI. It did
not perform a commit/push, deployment, source sync or service disconnection.

## Final local housekeeping fixes — 2026-11-04

After the owner accepted the implemented D1–D3 visual direction and their own
exercised flow/current photo presentation, a read-only cleanup review identified
tooling exclusions, pre-existing formatting debt and stale status notes. The
owner then authorized applying those local fixes before any final source sync.

- ESLint and Prettier now exclude current native output, caches, ignored local
  fixture/recovery folders, generated route code and archived branding experiments
  (including third-party font tooling). Existing artifacts were preserved.
- `.gitattributes` and `.prettierrc` set project-local LF text handling; Windows
  `.bat`/`.cmd` files retain CRLF. No global Git/system configuration changed.
- Only lint-flagged source files were formatted/normalized, plus the edited lint
  config. Before/after transpiled JavaScript structure matched for each formatter
  change, including JSX text. Recovery copies and verification manifests are in
  ignored `.partrove-cleanup-fixes.local`. Runtime behaviour was not redesigned.
- Restore/readiness/README notes distinguish the original isolated restore,
  current owned runtime, accepted local visual pass and earlier hosted artifact.
- Whole-project `bun run lint` now passes with **0 errors and 9 existing Fast
  Refresh warnings**. Type checking, the native build, 5 unsaved-change tests and
  11 service-worker tests pass. Generated route tree remains unchanged. Prior
  source lint failed only for pre-existing formatting/line-ending issues.

### Remaining read-only Lovable inspection

The connector can read source files and revision metadata, but does not expose
the project's selected Git branch or injected hosting environment settings.
`list_files` resolves to `HEAD`, not a named branch. Reading source `.env`
confirmed the old backend reference `ivfsxowewtubfjmtzrjt` and legacy Maps connector
variable names. Only names/public backend references were recorded, not key values.
Source-file contents do not establish whether a host injects overriding values.

The signed-in Brave profile was tried through browser control; opening/binding
the project failed in that tool. No account, browser-security or system setting
was changed to work around it. The owner was asked to read the actual branch in
PartsPH → More → Settings → Git. The previously verified matching SHA on
`feat/meron-brand-integration` was evidence of revision alignment, not proof of
the selected branch by itself.

Owner screenshot follow-up (2026-11-04): the project-level Repository connection
screen explicitly shows repository `koyawel27/partsbuddy-ph`, selected branch
`feat/meron-brand-integration`, Connected, and "In sync with GitHub". This confirms
the selected source branch. It does not include the uncommitted local changes on
`feat/partrove-rebrand`, prove absence of saved unpublished Lovable work, or expose
injected hosting overrides. No branch was switched. Host override reconciliation
is required before claiming an updated Lovable preview/publication uses the owned
backend; source `.env` alone cannot establish it. See the source-only sync
preparation below for the distinction from preserving code.

No commit, push, deployment, source-record mutation, connector revocation,
unpublishing, billing change, disconnection or old-database retirement was
performed in this housekeeping work. Final source reconciliation and hosted
acceptance of the visual build remain separate, explicitly controlled steps.

## Final source-sync preparation — 2026-11-04

The owner requested the remaining checks after confirming the connected branch.
The preparation below does not execute a sync or change either backend.

### Fresh read-only evidence

- Lovable still reports source revision
  `caa816c0c49ba7391861c4dceeaf8f65bb7de2f3`, ready and published. Its returned
  edit-history page contains completed edits; this is not proof that no saved
  unpublished work exists.
- A fresh GitHub branch-list read confirms `feat/meron-brand-integration` still
  points to that revision. Local `git merge-base --is-ancestor` succeeded for
  that revision against local HEAD `d682f1a6a58feb86eb722497672d41ba638c395d`.
  Therefore the reviewed local work can extend the connected branch with normal
  forward history, subject to a fresh remote check immediately before pushing.
- Browser control could list the owner's project tab but binding it failed
  again. No signed-in hosting settings were read and no workaround changed
  browser security, account settings or system configuration.

### Environment finding and bounded disposition

[Lovable's Secrets documentation](https://docs.lovable.dev/features/secrets)
distinguishes backend secrets from browser-facing `VITE_*` values in committed
`.env` files. Its [workspace build secrets](https://docs.lovable.dev/features/build-secrets)
are a separate Enterprise feature; neither source files nor the connector prove
whether this workspace has overriding values.
[Vite's environment priority rules](https://vite.dev/guide/env-and-mode#env-files)
also mean existing process variables can override file values.

The local tracked `.env` contains the owned project's public URL/reference but
no browser credentials. `.env.local` holds the browser credentials and remains
ignored. A Git sync alone does not copy that local file, alter Lovable's built-in
backend, migrate its records or establish working Auth/Maps in a Lovable preview.
Do not copy private credentials into the repository or request secret values.

The proposed final sync preserves source code before the planned departure from
Lovable. Reconfiguring and keeping Lovable hosting operational is a separate
task, not an additional prerequisite for source preservation. Updated Lovable
preview/publication acceptance must remain unclaimed unless separately tested.
The existing Vercel deployment is also unchanged and predates the visual pass.

### Prepared sequence, not executed

1. Obtain explicit approval for a forward Git checkpoint of the reviewed owned
   runtime, accepted D1–D3 visuals, housekeeping and accompanying documentation,
   and for pushing it to `koyawel27/partsbuddy-ph` branch
   `feat/meron-brand-integration`. Preserve the existing local branch and history.
2. Immediately before the push, re-read the remote revision and check for saved
   Lovable work. Reconcile any newer work; never force-push or rewrite history.
3. Verify that Lovable reports the new exact commit on the connected branch.
   Record source sync separately from preview, publication and database parity.
4. Keep the existing source services/Git connection until the owner authorizes
   disconnection. Reconcile final source writes before any service retirement.
   Unpublishing, deleting a database/project, revoking credentials and billing
   changes are distinct actions; a Git disconnection does not imply those actions.

Ignored recovery copies, backups, local fixtures, private environment files and
generated outputs are excluded from the proposed checkpoint. The restoration
SQL paths contain schema/function/bucket definitions, not account/data exports.
No stage, commit, push, branch change, publication or disconnection was performed
while preparing this sequence.

Owner-assisted saved-work check completed (2026-11-04): the owner selected
**Check for saved Lovable work**. Their screenshot of the Restore your Lovable
work dialog states **"There's no saved backup for this branch."** The connected
branch remains `feat/meron-brand-integration`. No saved backup was offered for
reconciliation in that check; this does not establish anything about other
branches or projects. No restoration or branch change was performed.

Local checkpoint status verified after this screenshot: HEAD remains `d682f1a`,
tagged `checkpoint/partrove-ui-before-migration-2026-11-03`. The subsequent
migration, accepted contrast pass and housekeeping remain uncommitted. A new
local checkpoint requires explicit approval under `AGENTS.md`; approval to
checkpoint does not by itself authorize a push, publication or disconnection.

## Approved local checkpoint — 2026-11-05

The owner explicitly approved a local checkpoint commit, then asked to continue.
The checkpoint scope is the reviewed owned runtime migration, accepted D1–D3
contrast pass, project-local tooling/formatting cleanup and accompanying docs.
It uses the existing local branch `feat/partrove-rebrand` and normal forward
history after `d682f1a`. Commit title: **Checkpoint owned Partrove runtime,
contrast polish, and cleanup**. This section is included in that checkpoint;
the exact resulting revision is available from local Git history.

Private/local environment files, database/account backups, fixtures, recovery
copies and generated outputs remain excluded. Schema-only restoration SQL and
the incremental function/bucket migration are included as source records, not
executed by committing them. No new backend change is part of this operation.
Earlier dated statements that changes were uncommitted describe those earlier
states. Push, Lovable sync, publication and disconnection remain deferred.

## Accepted checkpoint publication — 2026-11-05

The owner explicitly authorized publishing the committed version to the existing
Partrove Vercel presentation site. This supersedes the earlier publication
deferral for this checkpoint only; Git push, Lovable sync/disconnection and source
service retirement remain deferred.

| Field | Verified result |
| --- | --- |
| Public address | https://partrove.vercel.app |
| Source | `d60cf79f7541a2263023fd776253b8b504b54132`, clean working tree at build time |
| Team / project | WEL (`wel4`), `team_PCqvY6AMHUN92cpmKYN5hXFK` / `partrove`, `prj_KX64Eat5lr8FlcrOI2C3pne84Q6q` |
| Deployment | `dpl_C7RZoBHZPbMzJRHmFXof56HhGtdU` |
| Immutable address | https://partrove-4do3gzldt-wel4.vercel.app |
| Target / status | Production environment for the existing presentation site / READY, promoted to the existing public address |
| Runtime / region | Node.js 24 / `sin1` |
| Previous release retained | `dpl_BVHMh4b5sfUhBGscsogoTWskb4cG` |

The Vercel-target build passed. All 293 generated files (6,297,733 bytes) were
staged in a new ignored directory and compared with the build by SHA-256. Only
generated config/static/function output was uploaded; source/private environment
files, backups, account exports, fixtures and CLI credentials were excluded.
All 113 browser JS files were clear of the selected legacy Lovable/backend,
private-key and fixture patterns. The existing project-local CLI and login were
reused, with its project context verified before upload; no global installation,
Git connection, environment-value update or billing change was performed.

The deployment was uploaded with domain assignment withheld, reached READY, and
was promoted through the Vercel connector. A subsequent alias read confirmed the
public domain resolves to the new deployment ID. Protected staged-page reads
were rejected by automatic approval review because that connector action would
create/reuse a share link expanding access for up to 23 hours. No exception or
protection change was requested; verification used the authorized public address
after promotion instead.

### Focused hosted checks

- Root, Auth, forgot/reset password, offline fallback, worker and manifest
  returned 200; an intentionally missing path returned 404. Offline content
  matched the source bytes; offline/worker headers remained `no-cache`.
- The public index/Auth/MapView JS matched staged hashes. Auth HTML referenced
  the tested chunks, establishing that the public site serves this release.
- The existing approved Owner session restored Nep's Demo Parts and 12 items.
  Normal logout followed by fresh Google sign-in returned through owned Supabase
  to the public app; Owner role/shop/12 items remained intact after refresh.
  No account-type selection or role rewrite was performed.
- Shop profile showed the confirmed location and a rendered Google map/marker.
  No field was edited or saved. All 12 distinct public listing names/photos
  rendered and their image elements decoded successfully.
- In the in-app browser, Owner desktop at 1280px and Owner Stock/public shop at
  390px showed no horizontal overflow. Owner canvas computed to `rgb(237, 235,
  228)` with white surfaces. The phone viewport was reset after testing and
  the temporary verification tab was closed. No console errors were captured
  in the final Owner check.
- Authenticated Customer search, mobile Discover and active-tab states were not
  rerun: the approved account is a Shop Owner, and its role was preserved. Their
  earlier local evidence does not become hosted/physical-device acceptance.
  New uploads/CRUD, onboarding, email, wider account coverage and installed-PWA
  checks were not repeated; prior records retain their original scope.

Evidence is under ignored `.partrove-release-20261105.local`, including the
artifact manifest, public HTTP/hash report, CLI deployment output and desktop,
phone Stock and shop-map screenshots. Documentation updates recording this
release are local/uncommitted; no further Git commit or push was authorized or
performed. Neither backend's schema, listings, stock, shop settings or account
roles were changed by the publication checks.

### Owner acceptance — 2026-11-05

After publication, the owner reported: "Yeah I tested it bro. It looks fine."
Accept the currently published `d60cf79` presentation/visual result for the
owner's exercised flow. The owner did not specify account types, devices,
browsers or scenarios; do not mark the untested Customer/installed-PWA or wider
production gates complete from this report. No additional broad audit is needed
for this accepted presentation milestone. Final source sync and the separate
project Git disconnection remain the next controlled steps; neither occurred
as a consequence of recording acceptance.

### Final source-sync authorization — 2026-11-05

The owner explicitly approved committing the six release/acceptance documents
and pushing the accepted source to `koyawel27/partsbuddy-ph` branch
`feat/meron-brand-integration`, followed by exact-commit verification in Lovable.
The fresh remote branch and Lovable revision both remain
`caa816c0c49ba7391861c4dceeaf8f65bb7de2f3`, an ancestor of local checkpoint
`d60cf79`. The earlier owner-assisted saved-work check offered no saved backup
for this branch. The update must use normal forward history, never a force push.

This documentation-only follow-up preserves the published application's source
at `d60cf79`; no runtime rebuild or deployment is needed for the note changes.
Private/local files remain excluded. Source sync does not configure Lovable's
preview environment, republish its old URL, reconcile later database writes or
authorize project Git disconnection, unpublishing, database removal, credential
revocation or billing changes. Record the resulting commit and actual connector
verification separately; authorization itself is not a completed sync.

## Source sync completed; Lovable connection retained — 2026-11-05

The authorized release/acceptance documentation commit is
`6dfdcee861d5bc455de75bac60f85358c54cdde4`. The normal forward push to
`koyawel27/partsbuddy-ph:feat/meron-brand-integration` succeeded from `caa816c`.
Independent post-push GitHub branch and Lovable project reads both returned the
exact new SHA; Lovable reported ready and agentFinished. The local working tree
was clean after that push. Evidence is in ignored
`.partrove-final-sync-20261105.local/result.json` and `RESULT.md`.

The published application remains checkpoint `d60cf79`; the follow-up only
changes documentation. Source sync does not establish Lovable preview/runtime
acceptance or migrate database writes. No new Vercel deployment was needed.

The owner initially authorized project Git disconnection, but browser control
failed and the connector had no action for it. No disconnection occurred. The
owner then decided to keep the connection and continue updating Vercel directly.
This supersedes the earlier disconnection authorization and pending UI handoff.
Do not treat disconnection as a blocked migration requirement or act on that
old authorization. The project repository link is intentionally retained;
reconcile Lovable-originated Git changes before integrating them locally.

The accepted presentation milestone now covers the owned runtime migration,
polish, cleanup, publication and final source sync. Remaining production gates
and any future source-service retirement remain separate. Next is roadmap 1.6:
read-only review of the existing two-page TrajectifyHub funnel, the update-versus-
new decision, and a Partrove promo/walkthrough brief. The owner supplied
`https://autoshop.trajectifyhub.com/landing-page-page` and accepted its temporary
OJT domain. The funnel content/second page, video format and external-write
scope still need to be established. The owner requested this documentation
checkpoint before the funnel review. No funnel change, video publication or
automation change is implied by this handoff.

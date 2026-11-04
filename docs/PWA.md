# PWA behavior and verification

Partrove remains online-first. The Partrove rebrand (2026-10-29) changed the manifest name, icons,
theme colour (white) and the offline page; it kept the manifest `id` (`/`), `start_url` and `scope`
unchanged so an installed Meron PWA updates in place as the same app.

## Cache boundary

`public/sw.js` caches only the self-contained `offline.html` (Cloudflare serves it at `/offline`; the standalone Nitro config maps that same URL internally to the HTML file) and same-origin,
content-hashed `/assets/*-HASH.js` and `.css` requested as scripts/styles. Asset
fetches omit credentials. Only successful, nonredirected JavaScript/CSS responses
without private/no-store/no-cache or Vary headers are stored. Storage failure does
not break a successful network load. The runtime cache is limited to 100 entries.

No documents, Supabase/API/server-function responses, authentication/session data,
stock/inventory, Maps data, images/uploads, or query-bearing URLs are added to Cache
Storage. Navigations use `cache: no-store` and fall back only on network failure;
HTTP errors pass through. The worker does not provide an offline app shell.
An already-open app keeps its existing state/forms and shows a global warning that
parts, stock and shop information may be outdated when the browser reports offline.
Browser connectivity detection is not proof that Supabase or another backend is reachable.
Existing query error handling still applies to individual backend failures.

## Lifecycle and deployment

Registration runs after load in production only, with `/` scope and
`updateViaCache: none`. Failed registration does not break the app. No dependencies
or build plugin were added. Vite copies the worker, offline page and `_headers`
into Nitro's public assets; the generated Cloudflare configuration serves those assets.
`_headers` requests revalidation for `/sw.js` and `/offline`. The standalone
`vite.partrove.config.ts` also sets those headers through Nitro route rules,
because a Node server does not apply Cloudflare's `_headers` file. The `/offline`
mapping must return the HTML directly, without a redirect, for worker installation.
For the standalone Vercel target, Nitro's Build Output API config maps the static
`offline.html` file to `/offline` through `overrides`; Vercel serves static files
outside the server function. The artifact includes the existing no-cache route
headers. On 2026-11-04, actual HTTP requests to `https://partrove.vercel.app`
confirmed `/offline` returns 200 without a redirect, byte-identical to
`public/offline.html`, with `Cache-Control: no-cache`; `/sw.js` also returns 200
with `no-cache`. Calling the server function alone does not exercise that static
mapping. Hosted worker installation, offline navigation and updates still need
browser/device acceptance.

A new worker installs its fallback before becoming eligible to activate. It waits
until all tabs/installed windows controlled by the previous worker close. A reload
alone may not activate it. There is no skipWaiting, forced reload, or update message
handler. Activation removes only this app's old caches: `partrove-precache-*` / `partrove-runtime-*`
from earlier versions and the Meron-era `meron-precache-*` / `meron-runtime-*` names it replaces.
Unrelated caches are never touched. The current version is `partrove-1`.
Bump `CACHE_VERSION` whenever the fallback or cache policy changes. Hashed build
assets need no version bump. Do not cache the application HTML to make it work offline.

## Repeatable checks

- `node --test tests/service-worker.test.mjs`
- `node node_modules/typescript/bin/tsc --noEmit`
- `bun run lint`
- `bun run build`
- Default Node output: run `bun run preview` after `bun run build`.
- For a local Cloudflare check, explicitly build with `NITRO_PRESET=cloudflare-module`
  and select `.output-partrove-cloudflare.local/server/wrangler.json` in Wrangler.
  Keep preview persistence outside the build output directory.

## Chrome / real-device release checks

1. On HTTPS, use a fresh profile, visit Partrove online, and verify the active worker
   under Application > Service Workers. Inspect Cache Storage: only offline HTML
   and qualifying static JS/CSS should be present. No document/API/auth/stock data.
2. Open a public shop, Customer detail and Owner stock screen; disconnect. Confirm
   the visible freshness warning. Reload/deep-link while offline: the branded
   fallback must replace the app with no stock claims. Try again offline remains
   safe; reconnect and retry to fetch the original URL.
3. With a newer worker available, keep two old tabs open, including an unsaved
   editor. Confirm the new worker waits, neither tab reloads, and edits remain.
   Close **all** old tabs/installed windows; reopen to activate the new worker.
4. Check Android Chrome installation/icon, standalone navigation/back, safe areas,
   reconnect behavior and multi-window updates. Check iPhone Safari/Add to Home
   Screen separately. Desktop browser tests are not real-device acceptance.
5. Check published Google OAuth and Maps normally after reconnecting. No hosted
   deployment or account mutation is part of this workstream.

## Partrove rebrand verification — 2026-10-29

- Eleven Node regression tests passed (`node --test tests/service-worker.test.mjs`), including a new
  test that activation removes Meron-era caches and keeps unrelated ones (even one named `meron-unrelated`).
- Production build passed; a local Wrangler 4.153.0 preview of `.output` with headless Microsoft Edge
  (Playwright 1.63.0) confirmed: worker served with `Cache-Control: no-cache`; manifest name
  Partrove, `id`/`start_url`/`scope` `/`, white theme, every icon (any, maskable, monochrome) and
  favicon returning 200; the browser parsed the manifest with no errors and reported no
  installability errors other than `in-incognito` (the test context is incognito); automatic
  registration with `updateViaCache: none`; pre-seeded `meron-precache-meron-2` and
  `meron-runtime-meron-2` caches purged on activation while an unrelated cache stayed; Cache Storage
  held only `/offline` and hashed JS/CSS; offline freshness warning; deep-link fallback showing the
  Partrove logo; retry offline keeping the URL; reconnect; a newer worker waiting with two tabs open
  (unsaved form kept, no reload), still waiting after one tab closed, and activating after both
  closed, purging the previous `partrove-precache-partrove-1`. No page errors.
- Not covered: real-device install (Android, iOS Add to Home Screen), how quickly each operating
  system refreshes an already-installed app's name and icon, and the published HTTPS deployment.

## Local verification — 2026-10-28 (Meron)

- Ten Node regression tests passed: cache exclusions, network-only documents,
  HTTP errors, fallback, update install failure, ownership cleanup, cache bounds,
  redirects/MIME/privacy restrictions, and unavailable/full storage.
- TypeScript and ESLint on all changed code files passed.
- Full source lint (excluding generated preview/tool directories) failed with
  8,025 existing findings: 8,011 formatting errors, five other errors and nine
  warnings. Unrelated source and brand-generation files were left unchanged.
- Production Cloudflare/Nitro build passed using a disposable configuration with
  only output paths changed to `.output-pwa.local`. The normal output directory
  was locked by an existing Wrangler cache; that process was left untouched.
- Local Wrangler 4.153.0 + headless Microsoft Edge, driven by stable Playwright
  1.63.0: automatic registration, root scope, `updateViaCache: none`, offline
  notice, deep-link fallback/retry, reconnect, and static-only Cache Storage all
  passed. Worker response: JavaScript, HTTP 200, `Cache-Control: no-cache`.
- A disposable second worker version waited with two controlled tabs and preserved
  an unsaved auth form field; closing one tab kept it waiting; closing both allowed
  activation and old-cache cleanup while preserving an unrelated cache. The test
  changed only the built worker, then restored it. No page errors were recorded.
- The 390px-wide offline fallback screenshot was visually inspected. No real-phone,
  authenticated inventory, published Maps/OAuth or hosted-deployment acceptance
  is claimed. See the manual checks above.

The Cloudflare preview revealed that static HTML is served at its extensionless
URL: `/offline.html` redirects to `/offline`. The worker precaches the canonical
`/offline` URL so the redirect rejection does not break installation.

References: [service-worker lifecycle](https://developer.chrome.com/docs/workbox/service-worker-lifecycle),
[updateViaCache](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerRegistration/updateViaCache),
[Cloudflare static-asset headers](https://developers.cloudflare.com/workers/static-assets/headers/).

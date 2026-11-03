/**
 * Partrove: network-only documents and data; cache only public static assets.
 * Bump this version when offline.html or the caching policy changes.
 * Updates wait for every old controlled tab/window to close: no skipWaiting,
 * forced reload, or message handler that could interrupt an inventory edit.
 */
const CACHE_VERSION = "partrove-2";
const PRECACHE = `partrove-precache-${CACHE_VERSION}`;
const RUNTIME = `partrove-runtime-${CACHE_VERSION}`;
// Caches this app owns: the current Partrove names, plus the Meron-era names it replaces (the
// manifest id and scope are unchanged, so an installed app updates in place). Anything else
// in Cache Storage belongs to someone else and is never touched.
const OWNED_CACHE = /^(partrove|meron)-(precache|runtime)-/;
const OFFLINE_URL = "/offline";
const RUNTIME_MAX_ENTRIES = 100;

// Only Vite's content-hashed JS/CSS output, never arbitrary /assets/ content.
const BUILD_ASSET = /^\/assets\/[^/]+-[A-Za-z0-9_-]{8,}\.(js|css)$/;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const response = await fetch(OFFLINE_URL, { cache: "reload", credentials: "omit" });
      if (
        !response.ok ||
        response.redirected ||
        !response.headers.get("content-type")?.includes("text/html")
      ) {
        throw new Error("Partrove offline fallback is unavailable");
      }
      const cache = await caches.open(PRECACHE);
      await cache.put(OFFLINE_URL, response);
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([PRECACHE, RUNTIME]);
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => OWNED_CACHE.test(name) && !keep.has(name))
          .map((name) => caches.delete(name)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(serveNavigation(request));
    return;
  }

  // APIs, auth, maps, images (including signed/user uploads), query-bearing URLs,
  // and all non-build resources are untouched. No dynamic fallback to a cache.
  if (url.search || request.headers.has("authorization") || request.headers.has("range")) return;
  const match = BUILD_ASSET.exec(url.pathname);
  if (!match || !["script", "style"].includes(request.destination)) return;

  const response = serveImmutableAsset(request, match[1]);
  event.respondWith(response.then(({ response }) => response));
  // Keep writes/pruning alive, without turning quota failures into broken loads.
  event.waitUntil(response.then(({ stored }) => stored).catch(() => {}));
});

async function serveNavigation(request) {
  try {
    // Bypass HTTP cache as well as Cache Storage. HTTP errors pass through.
    return await fetch(request, { cache: "no-store" });
  } catch {
    const cache = await caches.open(PRECACHE);
    return (await cache.match(OFFLINE_URL)) ?? Response.error();
  }
}

async function serveImmutableAsset(request, extension) {
  let cache;
  try {
    cache = await caches.open(RUNTIME);
    const cached = await cache.match(request);
    if (cached) return { response: cached };
  } catch {
    // Storage may be disabled or full. Network delivery still works.
  }
  const response = await fetch(request, { credentials: "omit" });
  const type = response.headers.get("content-type") ?? "";
  const expectedType = extension === "css" ? /^text\/css\b/i : /^(text|application)\/javascript\b/i;
  const restricted = /\b(private|no-store|no-cache)\b/i.test(
    response.headers.get("cache-control") ?? "",
  );
  if (
    cache &&
    response.status === 200 &&
    response.type === "basic" &&
    !response.redirected &&
    expectedType.test(type) &&
    !restricted &&
    !response.headers.has("vary")
  ) {
    return {
      response,
      stored: cache
        .put(request, response.clone())
        .then(() => trimRuntimeCache(cache))
        .catch(() => {}),
    };
  }
  return { response };
}

async function trimRuntimeCache(cache) {
  const keys = await cache.keys();
  await Promise.all(
    keys.slice(0, Math.max(0, keys.length - RUNTIME_MAX_ENTRIES)).map((key) => cache.delete(key)),
  );
}

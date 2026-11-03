import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const source = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");
function harness({ failStorage = false, fetcher = async () => response() } = {}) {
  const handlers = {};
  const stores = new Map();
  const calls = [];
  const key = (request) =>
    new URL(typeof request === "string" ? request : request.url, "https://partrove.test").href;
  const caches = {
    async open(name) {
      if (failStorage) throw new Error("storage unavailable");
      if (!stores.has(name)) stores.set(name, new Map());
      const entries = stores.get(name);
      return {
        match: async (request) => entries.get(key(request))?.clone(),
        put: async (request, value) => entries.set(key(request), value),
        keys: async () => [...entries.keys()],
        delete: async (request) => entries.delete(key(request)),
      };
    },
    keys: async () => [...stores.keys()],
    delete: async (name) => stores.delete(name),
  };
  runInNewContext(source, {
    URL,
    Response,
    Set,
    Promise,
    self: {
      location: { origin: "https://partrove.test" },
      clients: { claim: async () => {} },
      addEventListener: (name, callback) => (handlers[name] = callback),
    },
    caches,
    fetch: async (request, options) => {
      calls.push({ request, options });
      return fetcher(request, options);
    },
  });
  return {
    stores,
    calls,
    caches,
    async lifecycle(name) {
      let work;
      handlers[name]({ waitUntil: (value) => (work = value) });
      await work;
    },
    async request(path, overrides = {}) {
      let result;
      const work = [];
      handlers.fetch({
        request: {
          url: new URL(path, "https://partrove.test").href,
          method: "GET",
          mode: "cors",
          destination: "script",
          headers: new Headers(),
          ...overrides,
        },
        respondWith: (value) => (result = value),
        waitUntil: (value) => work.push(value),
      });
      const value = await result;
      await Promise.all(work);
      return value;
    },
  };
}
function response(
  body = "asset",
  headers = { "content-type": "application/javascript" },
  status = 200,
) {
  const value = new Response(body, { status, headers });
  Object.defineProperty(value, "type", { value: "basic" });
  return value;
}

test("install caches only self-contained offline HTML; activation preserves unrelated caches", async () => {
  const h = harness({ fetcher: async () => response("offline", { "content-type": "text/html" }) });
  await h.caches.open("another-app");
  await h.caches.open("partrove-runtime-partrove-1");
  await h.lifecycle("install");
  await h.lifecycle("activate");
  assert.deepEqual([...h.stores.keys()].sort(), ["another-app", "partrove-precache-partrove-2"]);
  assert.equal(h.calls[0].options.cache, "reload");
  assert.equal(h.calls[0].options.credentials, "omit");
});

test("activation removes the Meron-era caches it replaces, and nothing else", async () => {
  const h = harness({ fetcher: async () => response("offline", { "content-type": "text/html" }) });
  for (const name of [
    "meron-precache-meron-2",
    "meron-runtime-meron-2",
    "meron-runtime-meron-1",
    "another-app",
    "meron-unrelated",
  ]) {
    await h.caches.open(name);
  }
  await h.lifecycle("install");
  await h.lifecycle("activate");
  assert.deepEqual([...h.stores.keys()].sort(), [
    "another-app",
    "meron-unrelated",
    "partrove-precache-partrove-2",
  ]);
});

test("dynamic, authenticated, Maps, Supabase and unqualified requests are not intercepted", async () => {
  const h = harness();
  for (const path of [
    "/api/stock",
    "/_serverFn/test",
    "/customer",
    "/assets/stock.json",
    "/assets/plain.js",
    "/assets/app-12345678.js?token=secret",
    "https://example.supabase.co/rest/v1/parts",
    "https://maps.googleapis.com/maps/api/js",
  ]) {
    assert.equal(await h.request(path), undefined, path);
  }
  for (const overrides of [
    { method: "POST" },
    { destination: "empty" },
    { headers: new Headers({ authorization: "Bearer test" }) },
    { headers: new Headers({ range: "bytes=0-2" }) },
  ]) {
    assert.equal(await h.request("/assets/app-12345678.js", overrides), undefined);
  }
  assert.equal(h.calls.length, 0);
  assert.equal(h.stores.size, 0);
});

test("documents bypass HTTP cache, are never stored, and HTTP errors pass through", async () => {
  const h = harness({
    fetcher: async () => response("server failure", { "content-type": "text/html" }, 503),
  });
  const result = await h.request("/customer/part/123", { mode: "navigate" });
  assert.equal(result.status, 503);
  assert.equal(h.calls[0].options.cache, "no-store");
  assert.equal(h.stores.size, 0);
});

test("failed document navigation returns offline fallback, never cached inventory", async () => {
  const h = harness({
    fetcher: async () => {
      throw new TypeError("offline");
    },
  });
  const cache = await h.caches.open("partrove-precache-partrove-2");
  await cache.put("/offline", response("offline"));
  assert.equal(await (await h.request("/stock", { mode: "navigate" })).text(), "offline");
});

test("hashed static assets are cached without credentials; storage failures leave network delivery intact", async () => {
  const h = harness();
  await h.request("/assets/app-12345678.js");
  await h.request("/assets/app-12345678.js");
  assert.equal(h.calls.length, 1);
  assert.equal(h.calls[0].options.credentials, "omit");
  const disabled = harness({ failStorage: true });
  assert.equal(await (await disabled.request("/assets/app-12345678.js")).text(), "asset");
});

test("HTML, JSON, private/no-store, varying and error responses never enter static cache", async () => {
  for (const headers of [
    { "content-type": "text/html" },
    { "content-type": "application/json" },
    { "content-type": "application/javascript", "cache-control": "private" },
    { "content-type": "application/javascript", "cache-control": "no-store" },
    { "content-type": "application/javascript", vary: "Cookie" },
  ]) {
    const h = harness({ fetcher: async () => response("dynamic", headers) });
    await h.request("/assets/app-12345678.js");
    assert.equal(h.stores.get("partrove-runtime-partrove-2").size, 0);
  }
});

test("runtime cache is bounded", async () => {
  const h = harness();
  for (let i = 0; i < 105; i++) await h.request(`/assets/app${i}-12345678.js`);
  assert.equal(h.stores.get("partrove-runtime-partrove-2").size, 100);
});

test("failed fallback install rejects; no forced update activation", async () => {
  const h = harness({
    fetcher: async () => response("missing", { "content-type": "text/html" }, 404),
  });
  await assert.rejects(h.lifecycle("install"));
  assert.equal(h.stores.size, 0);
});

test("redirected and unsuccessful static responses are delivered but not cached", async () => {
  for (const status of [200, 404, 500]) {
    const h = harness({
      fetcher: async () => {
        const result = response("response", { "content-type": "application/javascript" }, status);
        if (status === 200) Object.defineProperty(result, "redirected", { value: true });
        return result;
      },
    });
    assert.equal((await h.request("/assets/app-12345678.js")).status, status);
    assert.equal(h.stores.get("partrove-runtime-partrove-2").size, 0);
  }
});

test("cache write rejection does not discard a successful response", async () => {
  const h = harness();
  const open = h.caches.open;
  h.caches.open = async (name) => ({
    ...(await open(name)),
    put: async () => {
      throw new Error("quota exceeded");
    },
  });
  assert.equal(await (await h.request("/assets/app-12345678.js")).text(), "asset");
});

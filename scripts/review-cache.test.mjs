// Run with node --test scripts/review-cache.test.mjs (Node 24).
import { test } from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";

test("review refresh validates data, shares in-flight work and bounds backup age", async t => {
  const day = 86_400_000;
  let now = Date.UTC(2026, 0, 1);
  let saved, requests = 0, writes = 0;
  let mode = "offline";
  const token = process.env.GBP_REFRESH_TOKEN;
  process.env.GBP_REFRESH_TOKEN = "fixture";
  t.mock.method(Date, "now", () => now);
  const cache = {
    get: async () => saved,
    set: async (_, value, options) => {
      assert.equal(options.ttl, 28 * day / 1000);
      saved = value;
      writes++;
    },
  };
  globalThis.fixtureCache = cache;
  const mocks = new Map([
    ["@vercel/functions", "export const getCache = () => globalThis.fixtureCache"],
    ["@/lib/gbp-auth", "export const gbpClient = () => ({id:'fixture', secret:'fixture'})"],
  ]);
  const hooks = registerHooks({
    resolve(name, context, next) {
      if (!mocks.has(name)) return next(name, context);
      return { shortCircuit: true, url: "data:text/javascript," + encodeURIComponent(mocks.get(name)) };
    },
  });
  t.after(() => {
    hooks.deregister();
    delete globalThis.fixtureCache;
    if (token === undefined) delete process.env.GBP_REFRESH_TOKEN;
    else process.env.GBP_REFRESH_TOKEN = token;
  });
  t.mock.method(globalThis, "fetch", async input => {
    const url = new URL(input);
    if (url.pathname === "/token") {
      requests++;
      if (mode === "offline") throw Error("offline");
      return Response.json({ access_token: "fixture" });
    }
    if (url.pathname.endsWith("/accounts")) return Response.json({ accounts: [{ name: "accounts/1" }] });
    if (url.pathname.endsWith("/locations"))
      return Response.json({ locations: [{ title: "Speedy Move", name: "locations/2" }] });
    assert.ok(url.pathname.endsWith("/reviews"));
    return Response.json({
      averageRating: 4.9,
      totalReviewCount: mode === "new" ? 11 : 10,
      reviews: Array.from({ length: mode === "partial" ? 1 : 6 }, (_, i) => ({
        comment: "Example " + i, starRating: "FIVE", createTime: new Date(now).toISOString(),
      })),
    });
  });
  const { loadReviewSnapshot: load, usableSnapshot } = await import("../lib/gbp-reviews.ts");
  assert.equal(await load(), null);
  mode = "ok";
  now += 900_000;
  const first = await Promise.all(Array.from({ length: 6 }, () => load()));
  assert.equal(requests, 2);
  assert.equal(writes, 1);
  assert.ok(first.every(x => x === saved));
  assert.equal(saved.data.totalReviewCount, 10);
  assert.equal(usableSnapshot({ ...saved, saved: now + 1 }), false);
  now += day - 1;
  assert.equal(await load(), saved);
  assert.equal(requests, 2);
  now++;
  mode = "partial";
  const original = saved;
  assert.equal(await load(), original);
  assert.equal(writes, 1);
  mode = "new";
  now += 899_999;
  assert.equal(await load(), original);
  assert.equal(requests, 3);
  now++;
  assert.equal((await load()).data.totalReviewCount, 11);
  assert.equal(writes, 2);
  mode = "offline";
  now = saved.saved + 28 * day - 1;
  assert.equal(await load(), saved);
  now++;
  assert.equal(await load(), null);
  assert.equal(writes, 2);
});

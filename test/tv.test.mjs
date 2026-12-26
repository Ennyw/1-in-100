import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { newGame } from "./helpers.mjs";

const g = await newGame();

/** Runs the real TV page against the real database, with just enough of a pretend browser for it to work. */
async function openTv(remembered) {
  const store = { "1in100:tv": remembered };
  const element = () =>
    new Proxy(() => {}, {
      get: (t, k) =>
        k in t ? t[k] : k === Symbol.toPrimitive ? () => "" : k === "then" ? undefined : (t[k] ?? element()),
      set: (t, k, v) => ((t[k] = v), true),
      apply: () => element(),
    });
  const app = element();
  app.innerHTML = "";
  const script = [...g.files["dist/tv/index.html"].matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];
  const timers = [];
  const page = {
    document: Object.assign(element(), {
      getElementById: (id) => (id === "app" ? app : ["snow", "net", "say"].includes(id) ? element() : null),
      visibilityState: "visible",
    }),
    location: { origin: "https://example.test", search: "", pathname: "/tv" },
    sessionStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => (store[k] = v) },
    matchMedia: () => ({ matches: true }),
    navigator: {},
    crypto: globalThis.crypto,
    fetch: async (url, { body }) => {
      const data = await g.call(url.split("/rpc/")[1], JSON.parse(body));
      return { ok: true, status: 200, json: async () => data, text: async () => JSON.stringify(data) };
    },
    setTimeout: (f, ms) => timers.push(f, ms),
    clearTimeout() {},
    setInterval() {},
    requestAnimationFrame() {},
    innerWidth: 1280,
    innerHeight: 720,
    console,
  };
  page.window = page;
  page.addEventListener = () => {};
  runInNewContext(script, page);
  for (let i = 0; i < 40 && !app.innerHTML.includes('class="code'); i++) await new Promise((r) => setTimeout(r, 25));
  return app.innerHTML;
}

test("a TV shows a code to join with, first time and when its last party has been cleared away", async () => {
  assert.match(await openTv(), /class="code d">[A-Z]{4}</);
  const old = JSON.stringify({ token: g.token("tv"), code: "ZZZZ" });
  assert.match(await openTv(old), /class="code d">[A-Z]{4}</);
});

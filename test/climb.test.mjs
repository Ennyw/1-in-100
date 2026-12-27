// The climb on the result page: who stands where, and that a browser can draw it and film it.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { chromium } from "playwright-core";
import { newGame } from "./helpers.mjs";

const read = (path) => readFileSync(new URL(`../src/${path}`, import.meta.url), "utf8");
const code = read("shared/plan.js") + read("home/climb.js");
const { plan, climbPlan, rngFrom, LV } = new Function(`${code}; return { plan, climbPlan, rngFrom, LV };`)();
const { bank } = await newGame();
const seed = "c".repeat(64);
const room = (mine) => [
  { c: "Wales", out: mine, me: true },
  ...plan(seed, 1, typeof bank === "string" ? JSON.parse(bank) : bank).bots.map((b) => ({ c: b.c, out: b.out })),
];

test("everyone climbs one step per right answer and stops where they went out", () => {
  const all = room(4),
    { people, left, last } = climbPlan(all, LV.length, rngFrom(seed));
  assert.equal(people.length, 100);
  assert.equal(left[0], 100);
  for (const p of people)
    for (let t = 0; t <= LV.length; t++) assert.equal(p.at[t].l, Math.min(p.out, t), "on the step they earned");
  left.forEach((n, t) => assert.equal(n, all.filter((p) => p.out >= t).length));
  assert.ok(last === LV.length || left[last] === 0);
  assert.equal(people.filter((p) => p.me).length, 1);
});

test("nobody stands in the air: every player fits on their step", () => {
  const { people, wide } = climbPlan(room(11), LV.length, rngFrom(seed));
  for (const p of people) for (const { l, x } of p.at) assert.ok(Math.abs(x - 540) <= wide(l) / 2, `step ${l}: ${x}`);
});

test("it stops early when the whole room has gone out", () => {
  const all = Array.from({ length: 100 }, (_, i) => ({ c: "Wales", out: i % 3, me: i === 0 }));
  assert.equal(climbPlan(all, LV.length, rngFrom(seed)).last, 3);
});

const options = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" };
options.args = ["--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch(options).catch((error) => {
  if (process.env.CI) throw error;
});
test("a browser can draw it and save it as a video with sound", { skip: !browser }, async (t) => {
  t.after(() => browser.close());
  const page = await browser.newPage();
  await page.setContent("<canvas id=c></canvas>");
  const got = await page.evaluate(
    `(async () => {${code};
      const show = climb(document.getElementById("c"), { all: [{ c: "Wales", out: 1, me: true }, { c: "Japan", out: 0 }], me: "Nan",
        place: "1st", levels: LV, colours: () => "#ff8800", rand: rngFrom("${seed}"), site: "example.test" });
      show.still();
      const ac = new AudioContext(), film = show.canRecord ? await show.record(ac) : null;
      const sound = film && await ac.decodeAudioData(await film.arrayBuffer()).then((a) => a.getChannelData(0).reduce((m, v) => Math.max(m, Math.abs(v)), 0), (e) => String(e));
      return { sound, size: film && film.size, name: film && film.name, seconds: show.length / 1000 };
    })()`
  );
  assert.ok(got.seconds < 6, "two players who go out early don't take long to watch");
  assert.ok(got.size > 10_000, `a real video, not ${got.size} bytes`);
  assert.ok(got.sound > 0.02, `you can hear it: ${got.sound}`);
  assert.match(got.name, /^1in100-climb\.(mp4|webm)$/);
});

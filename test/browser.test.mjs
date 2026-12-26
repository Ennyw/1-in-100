// Plays the real pages in a real browser, against the real rules. Needs Chrome or Chromium on this computer
// (GitHub's machines have it). Without one these tests are skipped, except on GitHub, where that is a failure.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const PORT = 8791,
  SITE = `http://localhost:${PORT}`;
const launch = () => {
  const options = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: "chrome" };
  return chromium.launch(options);
};
const browser = await launch().catch((error) => {
  if (process.env.CI) throw error;
});
const skip = browser ? false : "no Chrome here (set CHROME_PATH to use another one)";
let server;

before(async () => {
  if (skip) return;
  server = spawn(process.execPath, [fileURLToPath(new URL("../server/local.mjs", import.meta.url))], {
    env: { ...process.env, PORT, SITE_URL: SITE },
    stdio: ["ignore", "pipe", "inherit"],
  });
  await new Promise((ready, no) => {
    server.stdout.on("data", (text) => String(text).includes("is running") && ready());
    server.on("exit", (code) => no(new Error(`the local game stopped (${code})`)));
  });
});
after(async () => {
  await browser?.close();
  server?.removeAllListeners("exit").kill();
});

/** A screen of its own, like a separate phone. Any error on the page fails the test. */
async function open(t, path, [width, height], phone = true) {
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: phone,
    hasTouch: phone,
    reducedMotion: "reduce",
  });
  await context.route(/fonts\.g/, (route) => route.abort());
  await context.route(/globe\.js/, (route) => route.abort()); // the planet is slow without a graphics card, and optional
  const page = await context.newPage(),
    errors = [];
  page.setDefaultTimeout(20_000);
  page.on("pageerror", (error) => errors.push(error.message));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, [], `errors on ${path}`);
  });
  await page.goto(SITE + path);
  return page;
}
async function joinParty(t, code, name, size) {
  const page = await open(t, `/play?c=${code}`, size);
  await page.fill("#nm", name);
  await page.click("#jb");
  await page.getByText(`You’re in, ${name}!`).waitFor();
  return page;
}
/** Nothing sticks out sideways, and every answer can be reached without scrolling. */
async function answersFit(page) {
  const { wide, lowest, height } = await page.evaluate(() => ({
    wide: document.documentElement.scrollWidth - innerWidth,
    lowest: Math.max(...[...document.querySelectorAll(".opt")].map((o) => o.getBoundingClientRect().bottom)),
    height: innerHeight,
  }));
  assert.ok(wide <= 0, `${wide}px too wide`);
  assert.ok(lowest <= height, `the last answer ends at ${lowest} on a screen ${height} high`);
}

test("a party: a TV and two phones, one name taken off, bad wifi, and a reveal", { skip }, async (t) => {
  const tv = await open(t, "/tv", [1280, 720], false),
    code = await tv.locator(".code").textContent();
  const [nana, leo] = await Promise.all([
    joinParty(t, code, "Nana", [320, 568]),
    joinParty(t, code, "Leo", [390, 844]),
  ]);

  // the TV takes Leo off the list, in two presses. His phone says so, and he can type his way back in
  await tv.locator(".chip", { hasText: "Leo" }).click();
  await tv.getByRole("button", { name: /Leo/ }).click();
  await leo.getByText("You’re not in this party any more").waitFor();
  await leo.fill("#nm", "Leopold");
  await leo.waitForTimeout(1600);
  assert.equal(await leo.inputValue("#nm"), "Leopold", "the form isn't wiped while typing");
  assert.equal(await leo.inputValue("#code"), code);
  await leo.click("#jb");
  await tv.locator(".chip", { hasText: "Leopold" }).waitFor();

  await nana.getByRole("button", { name: "Start with 2 players" }).click();
  await Promise.all([nana, leo, tv].map((page) => page.locator(".opt").first().waitFor()));
  await answersFit(nana);
  await answersFit(tv);

  // Nana's wifi drops as she answers. She gets another go, and it counts
  await nana.route(/wp_party_answer/, (route) => route.abort());
  await nana.locator(".opt").first().click();
  await nana.getByText("Tap your answer again").waitFor();
  await nana.unroute(/wp_party_answer/);
  await nana.locator(".opt").first().click();
  await leo.locator(".opt").first().click();
  await Promise.all([nana, leo].map((page) => page.locator(".verdict", { hasText: /Right|Wrong/ }).waitFor()));
  assert.equal(await nana.locator(".verdict").textContent(), await leo.locator(".verdict").textContent());
  assert.equal(await tv.locator(".board li").count(), 2);
});

test("the world game: fits a small phone, and a lost reply doesn't knock you out", { skip }, async (t) => {
  // On the home network (http://192.168...) a browser has no built-in SHA-256, so take it away here too
  const page = await open(t, "/", [320, 568]);
  await page.evaluate(() => Object.defineProperty(crypto, "subtle", { value: undefined }));
  await page.selectOption("#cty", "Japan");
  let lost = 0;
  await page.route(/wp_answer/, async (route) => {
    if (lost++) return route.continue();
    await route.fetch(); // the server gets the first answer, but its reply never arrives
    await route.abort();
  });
  await page.click("#go");
  // up to 60 s: rooms start every 30 s, and someone on their own is held for one more
  await page.locator(".duel.ask .opt").first().waitFor({ timeout: 80_000 });
  await answersFit(page);
  const answer = { "Which animal says moo?": "A cow", "How many wheels does a unicycle have?": "1" };
  await page.getByRole("button", { name: answer[await page.locator("h3").textContent()], exact: true }).click();
  await page.locator("#st", { hasText: "Locked in at" }).waitFor();
  assert.ok(lost > 1, "it tried again");
  await page.locator("#st", { hasText: /^Right\./ }).waitFor();
  await page.getByText("matches the key sealed before the game").waitFor();
});

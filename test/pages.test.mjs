import assert from "node:assert/strict";
import { test } from "node:test";
import { parse } from "acorn";
import jsQR from "jsqr";
import { readFileSync } from "node:fs";
import { checkQuestions } from "../scripts/build.mjs";
import { newGame } from "./helpers.mjs";

const { files, bank, bankText } = await newGame();
const sample = JSON.parse(readFileSync(new URL("../questions/sample.json", import.meta.url), "utf8"));
const script = (page) => [...files[page].matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];

test("the public files don't say which answer is right", () => {
  const salts = [...files["secret/seed.sql"].matchAll(/'([0-9a-f]{32})'/g)].map((m) => m[1]);
  assert.equal(salts.length, bank.q.length);
  for (const [name, text] of Object.entries(files)) {
    if (name.startsWith("secret/")) continue;
    for (const salt of salts) assert.equal(text.includes(salt), false, `${name} holds a salt`);
  }
  for (const q of bank.q)
    assert.deepEqual(q[5], [...q[5]].sort(), "options are in alphabetical order, not answer first");
  assert.equal(bankText.includes("answer"), false);
  for (const q of sample.party)
    if (q.pack === "xmas") assert.equal(files["dist/tv/index.html"].includes(q.text) && q.kind === "q", false);
});

test("the party pages use only JavaScript that older TV browsers understand", () => {
  for (const page of ["dist/tv/index.html", "dist/play/index.html"]) parse(script(page), { ecmaVersion: 2017 });
  parse(script("dist/index.html"), { ecmaVersion: 2022 });
  parse(files["dist/globe.js"], { ecmaVersion: 2022 });
});

test("our own QR codes can be read by a scanner", () => {
  const code = script("dist/tv/index.html"),
    start = code.indexOf("function qr(text)"),
    end = code.indexOf("window.qrText");
  assert.ok(start > 0 && end > start);
  const qr = new Function(`${code.slice(start, end)}; return qr`)(),
    size = 8,
    width = (29 + 8) * size;
  for (const party of ["BCDF", "ZXWV", "NDPJ", "KQML", "TTTT", "GHJK"]) {
    const link = `https://1in100.vercel.app/play?c=${party}`,
      pixels = new Uint8ClampedArray(width * width * 4).fill(255);
    for (const [, x0, y0] of qr(link).matchAll(/M(\d+) (\d+)h1/g))
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          const i = (((+y0 + 4) * size + y) * width + (+x0 + 4) * size + x) * 4;
          pixels[i] = pixels[i + 1] = pixels[i + 2] = 0;
        }
    assert.equal(jsQR(pixels, width, width)?.data, link);
  }
});

test("every tune is written correctly and fits inside its question", () => {
  for (const q of sample.party.filter((q) => q.kind === "tune")) {
    const [bpm, notes] = q.spec[1].split("|"),
      beats = notes.split(" ").map((n) => n.match(/^[A-G][#b]?[2-6]:([\d.]+)$/));
    assert.ok(beats.every(Boolean), q.options[0]);
    assert.ok((beats.reduce((sum, b) => sum + Number(b[1]), 0) * 60) / bpm < 18, q.options[0]);
  }
});

test("a question can't ask for a sculpture that doesn't exist", () => {
  const wrong = structuredClone(sample);
  wrong.questions[0].look = "a very big dragon";
  assert.throws(() => checkQuestions(wrong), /sculpture/);
  for (const q of [...sample.questions, ...sample.party]) assert.ok(q.look, `${q.id} has no sculpture`);
});

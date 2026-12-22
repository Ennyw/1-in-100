import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { plan, roomRows } from "../server/game-db.mjs";
import { newGame } from "./helpers.mjs";

const { bank } = await newGame();
const seed = (i) => createHash("sha256").update(`room ${i}`).digest("hex");

test("the same random number always deals the same room", () => {
  assert.deepEqual(plan(seed(1), 3, bank), plan(seed(1), 3, bank));
  assert.notDeepEqual(plan(seed(1), 3, bank), plan(seed(2), 3, bank));
});

test("every room climbs from 90% to 1% and holds exactly 100 players", () => {
  const level = Object.fromEntries(bank.q.map((q) => [q[0], q[1]])),
    used = new Set();
  for (let i = 0; i < 500; i++) {
    const real = i % 101,
      room = plan(seed(i), real, bank);
    assert.deepEqual(
      room.qs.map((q) => level[q.id]),
      [90, 80, 70, 60, 50, 40, 30, 20, 10, 5, 1]
    );
    assert.equal(room.bots.length + real, 100);
    room.qs.forEach((q) => used.add(q.id));
  }
  assert.equal(used.size, bank.q.length, "every question gets its turn");
});

test("the bots add up: whoever is knocked out is missing from the next question", () => {
  const room = plan(seed(7), 0, bank);
  const rows = roomRows(room, Object.fromEntries(room.qs.map((q) => [q.id, q.opts[2]])));
  rows.forEach((row, k) => {
    const out = Object.values(row.bot_out).reduce((a, b) => a + b, 0);
    assert.equal(
      row.bot_counts.reduce((a, b) => a + b, 0),
      row.bots_in
    );
    assert.equal(row.bot_counts[2], row.bots_in - out);
    if (rows[k + 1]) assert.equal(rows[k + 1].bots_in, row.bots_in - out);
  });
});

test("bots find hard questions harder", () => {
  let first = 0,
    last = 0;
  for (let i = 0; i < 300; i++)
    for (const b of plan(seed(i), 0, bank).bots) ((first += b.out > 0), (last += b.out === 11));
  assert.ok(first / 30000 > 0.7, "most get past the 90% question");
  assert.ok(last / 30000 < 0.03, "very few win");
});

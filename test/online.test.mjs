import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { before, test } from "node:test";
import { newGame } from "./helpers.mjs";

let g, room, amy, ben;
const REAL_NAMES = [
  "Yoshitaka",
  "Harshita",
  "Akshit",
  "Fukuda",
  "Siriporn",
  "Milford",
  "Scunthorpe",
  "Badminton Bob",
  "Atwater",
];
/** The front page checks names as you type, with its own copy of the rules. */
const pageCheck = (() => {
  const code = readFileSync(new URL("../src/home/app.js", import.meta.url), "utf8");
  return new Function(
    `${code.slice(code.indexOf("const NSUB"), code.indexOf("const D0 = new Date()"))}; return nameErr`
  )();
})();
const RANDOM = {
  round: 1,
  randomness: "00",
  seedText: "test",
  seed: createHash("sha256").update("test").digest("hex"),
};
/** Move the room's start so that question k opened `ago` seconds ago. Quicker than waiting for it. */
const jumpTo = (k, ago) =>
  g.db.query("update wp_rooms set starts_at = clock_timestamp() - make_interval(secs => $1) where id = $2", [
    5 + k * 19 + ago,
    room,
  ]);
const rightAnswer = async (k) =>
  (await g.one("select right_idx from wp_room_private where room_id = $1 and k = $2", [room, k])).right_idx;

before(async () => {
  g = await newGame();
  amy = await g.call("wp_join", { p_token: g.token("amy"), p_country: "Japan", p_nick: "Amy" });
  ben = await g.call("wp_join", { p_token: g.token("ben"), p_country: "Brazil", p_nick: "Ben" });
  room = amy.room;
});

test("two people who join together share a room", () => assert.equal(amy.room, ben.room));

test("the browser can't read any table, or call the server's own functions", async () => {
  const { rows } = await g.db.query("select tablename from pg_tables where schemaname = 'public'");
  assert.equal(rows.length, 14);
  for (const { tablename } of rows) {
    await assert.rejects(
      g.db.transaction(async (tx) => {
        await tx.exec("set local role anon");
        await tx.query(`select * from ${tablename}`);
      }),
      /permission denied/,
      tablename
    );
  }
  await assert.rejects(g.call("wp_seed_room", { p_x: "{}" }));
  await assert.rejects(g.call("wp_party_settle", { p_id: 1 }), /permission denied/);
  await assert.rejects(g.call("wp_party_deal", { p_id: 1 }), /permission denied/);
});

test("the questions stay hidden until the room starts", async () => {
  const early = await g.call("wp_room", { p_room: room });
  assert.equal(early.seeded, false);
  assert.equal(early.qids, undefined);
});

test("answers count only while the question is open, and only once", async () => {
  await g.startRoom(room, RANDOM);
  await jumpTo(0, -2);
  const right = await rightAnswer(0),
    amys = { p_player: amy.player, p_token: g.token("amy"), p_k: 0 };
  assert.equal((await g.call("wp_answer", { ...amys, p_pick: right })).why, "closed", "too early");
  await jumpTo(0, 3);
  assert.equal((await g.call("wp_reveal", { p_room: room, p_k: 0 })).ready, false, "no peeking while it's open");
  assert.equal((await g.call("wp_answer", { ...amys, p_pick: right })).ok, true);
  assert.equal((await g.call("wp_answer", { ...amys, p_pick: (right + 1) % 4 })).why, "already");
  const bens = await g.call("wp_answer", {
    p_player: ben.player,
    p_token: g.token("ben"),
    p_k: 0,
    p_pick: (right + 1) % 4,
  });
  assert.deepEqual(Object.keys(bens).sort(), ["ms", "ok"], "a wrong answer isn't given away early");
});

test("trying again doesn't tell you whether you were right", async () => {
  const again = (who, name) => g.call("wp_answer", { p_player: who.player, p_token: g.token(name), p_k: 0, p_pick: 0 });
  const [a, b] = [await again(amy, "amy"), await again(ben, "ben")]; // Amy was right, Ben was wrong
  assert.deepEqual([a.ok, a.why, Object.keys(a).sort()], [b.ok, b.why, Object.keys(b).sort()]);
  // each is told their own first pick, not the second one, and nothing about whether it was right
  const right = await rightAnswer(0);
  assert.deepEqual([a.pick, b.pick], [right, (right + 1) % 4]);
});

test("nobody can answer for someone else", async () => {
  await assert.rejects(
    g.call("wp_answer", { p_player: amy.player, p_token: g.token("ben"), p_k: 0, p_pick: 0 }),
    /unknown player/
  );
});

test("the reveal adds up, and matches the fingerprint that was public all along", async () => {
  await jumpTo(0, 13.5);
  const r = await g.call("wp_reveal", { p_room: room, p_k: 0 });
  assert.equal(r.n_in, 100);
  assert.equal(r.outs.Brazil >= 1, true);
  assert.equal(createHash("sha256").update(`${r.id}|${r.answer}|${r.salt}`).digest("hex"), g.bank.commit[r.id]);
});

test("one wrong answer and you're out", async () => {
  await jumpTo(1, 2);
  const pick = await rightAnswer(1);
  assert.equal(
    (await g.call("wp_answer", { p_player: ben.player, p_token: g.token("ben"), p_k: 1, p_pick: pick })).why,
    "out"
  );
  assert.equal(
    (await g.call("wp_answer", { p_player: amy.player, p_token: g.token("amy"), p_k: 1, p_pick: pick })).ok,
    true
  );
});

test("the final table is right, and bots never count for a country", async () => {
  await jumpTo(10, 14);
  const final = await g.call("wp_final", { p_room: room, p_player: amy.player });
  assert.deepEqual(
    final.real.map((p) => [p.nm, p.cleared, p.me]),
    [
      ["Amy", 2, true],
      ["Ben", 0, false],
    ]
  );
  assert.equal(final.bots.length, 98);
  const board = await g.call("wp_board", { p_period: "all" });
  assert.equal(board.players, 2);
  assert.deepEqual(
    board.table.map((t) => t.c),
    ["Japan", "Brazil"]
  );
});

test("names: normal ones pass, rude ones and disguised rude ones don't", async () => {
  const check = (name) => g.one("select wp_name_check($1) as name", [name]);
  for (const ok of ["Dickens", "José", "Nigeria Fan", "Therapist Tom", "日本 Tiger", "Cassie", ...REAL_NAMES]) {
    assert.equal((await check(ok)).name, ok);
    assert.equal(pageCheck(ok), "", `the page and the server agree about ${ok}`);
  }
  for (const bad of [
    "sh1t",
    "b1tch",
    "f_u_c_k",
    "admin",
    "x",
    "hi.com",
    "12345",
    "yo shit",
    "Fukuda shit",
    "bullshit",
  ]) {
    await assert.rejects(check(bad), undefined, bad);
    assert.notEqual(pageCheck(bad), "", `the page and the server agree about ${bad}`);
  }
});

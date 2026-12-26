import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { newGame } from "./helpers.mjs";

let g, code;
const people = {};
const view = (name) => g.call("wp_party", { p_code: code, p_player: people[name] ?? null });
const act = (p_act, by = "tv", more = {}) =>
  g.call("wp_party_act", { p_code: code, p_token: g.token(by), p_act, ...more });
const player = async (name) => (await view(name)).players.find((p) => p.nm === name);
const setClock = (opens, closes) =>
  g.db.query(
    "update wp_parties set opens = clock_timestamp() + make_interval(secs => $1), closes = clock_timestamp() + make_interval(secs => $2) where code = $3",
    [opens, closes, code]
  );
const rightAnswer = async () =>
  (
    await g.one(
      "select o - 1 as i from wp_parties p join wp_pq q on q.id = p.qids[p.k + 1], jsonb_array_elements_text(p.opts->p.k) with ordinality e(v, o) where p.code = $1 and v = q.answer",
      [code]
    )
  ).i;

async function join(name, kid = false) {
  people[name] = (
    await g.call("wp_party_join", { p_code: code, p_token: g.token(name), p_nick: name, p_kid: kid })
  ).player;
  // nobody loses a life for a question that opened before they arrived, so these two arrived an hour ago
  await g.db.query("update wp_party_players set joined_at = joined_at - interval '1 hour' where id = $1", [
    people[name],
  ]);
}

/** Play one whole question. `answers` says who gets it right (true), wrong (false) or doesn't answer (left out). */
async function round(answers) {
  await setClock(-1, 19);
  const { k } = await view(),
    right = Number(await rightAnswer());
  for (const [name, ok] of Object.entries(answers)) {
    await g.call("wp_party_answer", {
      p_player: people[name],
      p_token: g.token(name),
      p_k: k,
      p_pick: ok ? right : (right + 1) % 4,
    });
  }
  await setClock(-25, -5);
  assert.equal((await view()).phase, "reveal");
  return () => act("next");
}

beforeEach(async () => {
  g ??= await newGame();
  code = (await g.call("wp_party_create", { p_token: g.token("tv"), p_pack: "xmas" })).code;
  await join("Nana");
  await join("Leo", true);
});

test("a party can't be started by a stranger, or by the second person in", async () => {
  assert.equal((await act("start", "stranger")).ok, false);
  assert.equal((await act("start", "Leo")).ok, false);
  assert.equal((await act("start", "Nana")).ok, true);
});

test("two people can't have the same name, and a wrong code gets a clear message", async () => {
  await assert.rejects(
    g.call("wp_party_join", { p_code: code, p_token: g.token("other"), p_nick: "nana" }),
    /already has that name/
  );
  await assert.rejects(
    g.call("wp_party_join", { p_code: "ZZZZ", p_token: g.token("other"), p_nick: "Pat" }),
    /No party with that code/
  );
});

test("nothing sent out before the close says which answer is right", async () => {
  await act("start");
  await setClock(-1, 19);
  const seen = await view("Nana");
  assert.equal(seen.phase, "ask");
  for (const secret of ["answer", "right", "counts", "id", "salt", "look"]) assert.equal(secret in seen, false, secret);
});

test("under-10s have two wrong answers taken away, never the right one", async () => {
  await act("start");
  for (let k = 0; k < 10; k++) {
    await setClock(-1, 19);
    const { hide } = await view("Leo");
    assert.equal(new Set(hide).size, 2);
    assert.equal(hide.includes(Number(await rightAnswer())), false);
    assert.equal((await view("Nana")).hide, undefined);
    await setClock(-25, -5);
    await act("next");
  }
});

test("three lives: miss three and you're out, two in a row wins one back", async () => {
  await act("start");
  const lives = [];
  for (const [nana, leo] of [
    [true, false],
    [true, false],
    [true, undefined],
    [true, true],
    [false, true],
    [true, false],
  ]) {
    const next = await round({ Nana: nana, ...(leo === undefined ? {} : { Leo: leo }) });
    lives.push([(await player("Nana")).l, (await player("Leo")).l]);
    await next();
  }
  assert.deepEqual(lives, [
    [3, 2],
    [3, 1],
    [3, 0],
    [3, 0],
    [2, 1],
    [2, 0],
  ]);
  assert.equal((await player("Leo")).bk, 1, "one comeback");
});

test("wrong answers score nothing, and neither do right ones once you're out", async () => {
  await act("start");
  for (let i = 0; i < 3; i++) await (await round({ Nana: true, Leo: false }))();
  assert.equal((await player("Leo")).l, 0);
  await round({ Nana: true, Leo: true });
  assert.equal((await player("Leo")).s, 0);
  assert.ok((await player("Nana")).s > 3000);
});

test("looking twice doesn't cost two lives", async () => {
  await act("start");
  await round({ Nana: false });
  await view();
  await view();
  assert.equal((await player("Nana")).l, 2);
});

test("a game is ten different questions, ends, and can be played again with fresh lives", async () => {
  await act("start");
  const asked = await g.one("select qids from wp_parties where code = $1", [code]);
  assert.equal(new Set(asked.qids).size, 10);
  for (let i = 0; i < 10; i++) await (await round({ Nana: false }))();
  assert.equal((await view()).phase, "done");
  assert.equal((await act("pack", "tv", { p_pack: "world" })).ok, true);
  assert.equal((await act("start")).ok, true);
  assert.equal((await player("Nana")).l, 3);
});

test("what the planet turns into arrives with the answer, not before", async () => {
  await act("start");
  await (
    await round({ Nana: true })
  )();
  const reveal = await (async () => {
    await setClock(-25, -5);
    return view("Nana");
  })();
  assert.equal(reveal.phase, "reveal");
  assert.ok(reveal.look, "every question has a sculpture");
});

test("only the screen that made the party can stop a game, and everyone goes back to the lobby", async () => {
  await act("start");
  assert.equal((await act("stop", "Leo")).ok, false);
  assert.equal((await act("stop", "Nana")).ok, false);
  assert.equal((await act("stop")).ok, true);
  const lobby = await view("Nana");
  assert.equal(lobby.phase, "lobby");
  assert.equal(lobby.players.length, 2);
  assert.equal((await act("start")).ok, true);
  assert.equal((await player("Nana")).l, 3);
});

test("a stranger can't run a party that nobody has joined yet", async () => {
  const empty = (await g.call("wp_party_create", { p_token: g.token("tv"), p_pack: "xmas" })).code;
  const by = (who) => g.call("wp_party_act", { p_code: empty, p_token: g.token(who), p_act: "pack", p_pack: "world" });
  assert.equal((await by("stranger")).ok, false);
  assert.equal((await by("tv")).ok, true);
});

test("answering wrong and then leaving still costs a life", async () => {
  await act("start");
  await setClock(-1, 19);
  const { k } = await view(),
    right = Number(await rightAnswer());
  await g.call("wp_party_answer", { p_player: people.Leo, p_token: g.token("Leo"), p_k: k, p_pick: (right + 1) % 4 });
  await act("leave", "Leo");
  await setClock(-25, -5);
  await view();
  assert.equal((await player("Leo")).l, 2);
});

test("nobody can become an under-10 in the middle of a game", async () => {
  const rejoin = () => g.call("wp_party_join", { p_code: code, p_token: g.token("Nana"), p_nick: "Nana", p_kid: true });
  await act("start");
  await setClock(-1, 19);
  await rejoin();
  assert.equal((await view("Nana")).hide, undefined);
  await act("stop");
  await rejoin();
  await act("start");
  await setClock(-1, 19);
  assert.equal((await view("Nana")).hide.length, 2);
});

test("only the screen that made the party can take someone off the list, and only between games", async () => {
  const leo = String((await player("Leo")).n),
    kick = (by) => act("kick", by, { p_pack: leo });
  assert.equal((await kick("Nana")).ok, false);
  assert.equal((await kick("stranger")).ok, false);
  await act("start");
  assert.equal((await kick("tv")).ok, false, "not during a game");
  await act("stop");
  assert.equal((await kick("tv")).ok, true);
  assert.equal(await player("Leo"), undefined);
  assert.equal((await act("kick", "tv", { p_pack: "x; drop" })).ok, false);
  await g.call("wp_party_join", { p_code: code, p_token: g.token("new phone"), p_nick: "Leo" }); // the name is free again
});

test("a party still being played after a day isn't cleared away", async () => {
  await act("start");
  await g.db.query("update wp_parties set created_at = created_at - interval '2 days' where code = $1", [code]);
  await g.call("wp_party_create", { p_token: g.token("other tv"), p_pack: "xmas" });
  assert.notEqual((await view()).phase, "none");
  await setClock(-90000, -90000);
  await g.call("wp_party_create", { p_token: g.token("other tv"), p_pack: "xmas" });
  assert.equal((await view()).phase, "none");
});

test("the rules can be updated on a database that already has games in it", async () => {
  await g.db.exec(g.files["secret/update.sql"]);
  await g.db.exec("set check_function_bodies = on");
  assert.equal((await view()).phase, "lobby");
  await assert.rejects(g.call("wp_party_deal", { p_id: 1 }), /permission denied/);
});

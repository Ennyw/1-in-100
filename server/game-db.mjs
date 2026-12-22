// The game's real database rules (db/schema.sql), running inside Node. PGlite is Postgres compiled to WebAssembly,
// so the local game and the tests obey exactly the same SQL as the live one, with nothing to install or sign up for.
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const schema = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8");
const sharedCode = ["plan", "room-rows"]
  .map((f) => readFileSync(new URL(`../src/shared/${f}.js`, import.meta.url), "utf8"))
  .join("\n");
export const { plan, roomRows, roundAt, DRAND } = new Function(
  `${sharedCode}\nreturn { plan, roomRows, roundAt, DRAND };`
)();

export async function openGame(seed) {
  const db = new PGlite();
  await db.exec("create role anon; create role authenticated; create role service_role;"); // Supabase has these already
  await db.exec(schema);
  await db.exec("set check_function_bodies = on;");
  await db.exec(seed);
  return db;
}

/** Call a game function the way a browser does: as "anon", who may do nothing except call the functions we allow. */
export async function callAsBrowser(db, name, args = {}) {
  if (!/^wp_[a-z_]+$/.test(name) || !Object.keys(args).every((k) => /^p_[a-z_]+$/.test(k)))
    throw new Error("no such function");
  const names = Object.keys(args);
  return db.transaction(async (tx) => {
    await tx.exec("set local role anon");
    const { rows } = await tx.query(
      `select ${name}(${names.map((k, i) => `${k} => $${i + 1}`).join(", ")}) as answer`,
      names.map((k) => args[k])
    );
    return rows[0].answer;
  });
}

/** What the room starter does on the live site: pick the questions from the random number and store the secret half. */
export async function startRoom(db, bank, room, { round, randomness, seedText, seed }) {
  const {
    rows: [{ n }],
  } = await db.query("select count(*)::int as n from wp_players where room_id = $1", [room]);
  const p = plan(seed, n, bank),
    ids = p.qs.map((q) => q.id);
  const { rows: keys } = await db.query("select id, answer from wp_bank_key where id = any($1)", [ids]);
  const rows = roomRows(p, Object.fromEntries(keys.map((k) => [k.id, k.answer])));
  const payload = {
    room,
    seed,
    seed_text: seedText,
    round,
    randomness,
    qids: ids,
    opts: p.qs.map((q) => q.opts),
    n_real: n,
    private: rows,
    bots: p.bots,
  };
  await db.query("select wp_seed_room($1)", [payload]);
  return p;
}

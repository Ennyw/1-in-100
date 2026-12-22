import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { build } from "../scripts/build.mjs";
import { callAsBrowser, openGame, startRoom } from "../server/game-db.mjs";

/** A fresh game with the sample questions, built in a temporary folder and holding its own empty database. */
export async function newGame() {
  const game = build({ out: mkdtempSync(join(tmpdir(), "1in100-")), site: "https://example.test" });
  const db = await openGame(game.seed);
  const call = (name, args) => callAsBrowser(db, name, args);
  const one = async (sql, args) => (await db.query(sql, args)).rows[0];
  const token = (name) => name.padEnd(32, "-"); // real players use 32 random bytes
  return { ...game, db, call, one, token, startRoom: (room, random) => startRoom(db, game.bank, room, random) };
}

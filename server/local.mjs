// The whole game on your own computer:  npm start
// Serves the site and answers the same web addresses Supabase does, so the pages can't tell the difference.
import { createHash, randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { networkInterfaces } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "../scripts/build.mjs";
import { DRAND, callAsBrowser, openGame, roundAt, startRoom } from "./game-db.mjs";

const PORT = Number(process.env.PORT ?? 8787);
// its own folder, so a local game can never overwrite a build that is about to go online
const LOCAL = resolve(fileURLToPath(new URL("../.local", import.meta.url)));
const DIST = join(LOCAL, "dist");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

// Phones reach this computer by its address on the home network, so that's what the QR code has to point to.
const lan = Object.values(networkInterfaces())
  .flat()
  .find(
    (n) => n.family === "IPv4" && !n.internal && /^(192\.168|10|172\.(1[6-9]|2\d|3[01]))\./.test(n.address)
  )?.address;
const site = process.env.SITE_URL ?? `http://${lan ?? "localhost"}:${PORT}`;
// QUESTIONS=my-quiz.json npm start  plays your own questions
const own = process.env.QUESTIONS;
const game = build({ site, out: LOCAL, ...(own && { questionFile: resolve(own) }) });
const db = await openGame(game.seed);

/** The public random number for a moment in time. Offline, a private one will do: this is only a local game. */
async function randomNumber(round) {
  try {
    const answer = await fetch(`https://api.drand.sh/${DRAND.chain}/public/${round}`, {
      signal: AbortSignal.timeout(4000),
    });
    const { randomness } = await answer.json();
    if (!/^[0-9a-f]{64}$/.test(randomness)) throw new Error("not a random number");
    return randomness;
  } catch {
    return randomBytes(32).toString("hex");
  }
}

async function roomStarter({ room }) {
  if (!Number.isSafeInteger(room)) return { error: "bad room" };
  const {
    rows: [found],
  } = await db.query("select starts_at, seed from wp_rooms where id = $1", [room]);
  if (!found) return { error: "no such room" };
  if (found.seed) return { ok: true, already: true };
  const start = Math.round(new Date(found.starts_at) / 1000);
  if (Date.now() / 1000 < start) return { error: "too early" };
  const round = roundAt(start),
    randomness = await randomNumber(round);
  const seedText = `1in100|drand-quicknet|round-${round}|${randomness}|room-${room}`;
  await startRoom(db, game.bank, room, {
    round,
    randomness,
    seedText,
    seed: createHash("sha256").update(seedText).digest("hex"),
  });
  return { ok: true, seeded: true };
}

async function body(request) {
  let text = "";
  for await (const chunk of request) if ((text += chunk).length > 10_000) throw new Error("too big");
  return JSON.parse(text || "{}");
}

async function sendFile(path, response) {
  const wanted = normalize(join(DIST, decodeURIComponent(path)));
  if (wanted !== DIST && !wanted.startsWith(DIST + (process.platform === "win32" ? "\\" : "/")))
    return response.writeHead(404).end();
  for (const file of extname(wanted) ? [wanted] : [join(wanted, "index.html"), `${wanted}.html`]) {
    try {
      const data = await readFile(file);
      return response
        .writeHead(200, {
          "Content-Type": TYPES[extname(file)] ?? "application/octet-stream",
          "Cache-Control": "no-store",
        })
        .end(data);
    } catch {
      /* try the next one */
    }
  }
  response.writeHead(404).end("Not found");
}

createServer(async (request, response) => {
  const send = (status, value) =>
    response.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(value));
  try {
    const { pathname } = new URL(request.url, "http://local"); // inside the try: a nonsense address must not stop the game
    if (request.method === "GET") return await sendFile(pathname, response);
    if (request.method !== "POST") return send(405, { message: "method not allowed" });
    if (pathname === "/functions/v1/wp-seed") return send(200, await roomStarter(await body(request)));
    if (pathname.startsWith("/rest/v1/rpc/"))
      return send(200, await callAsBrowser(db, pathname.slice(13), await body(request)));
    send(404, { message: "not found" });
  } catch (error) {
    send(400, { message: error.message });
  }
}).listen(PORT, () => {
  console.log(`\n  1 in 100 is running with ${own ? "your own" : "the sample"} questions.\n
  Play the world        http://localhost:${PORT}
  Party on this screen  http://localhost:${PORT}/tv
  Phones on your wifi   ${site}/play\n`);
});

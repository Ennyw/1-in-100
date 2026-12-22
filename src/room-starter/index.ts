// wp-seed: starts a room. At the room's start time it takes drand's public random number for that moment,
// picks the questions and practice players from it, and stores them. Anyone can call it; it only ever acts once per room.
import { createClient } from "npm:@supabase/supabase-js@2";
/*SHARED*/
/*ROWS*/
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "apikey, authorization, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const SEAL = "__SEAL__",
  BANK_URL = "__SITE__/bank.json"; // the public bank lives on the website; it must match the seal
let BANKC: any = null;
async function loadBank() {
  if (BANKC) return BANKC;
  const t = (await (await fetch(BANK_URL)).text()).trim();
  if ((await sha(t)) !== SEAL) throw new Error("bank does not match the seal");
  return (BANKC = JSON.parse(t));
}
const sha = async (s: string) =>
  [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))]
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
async function drand(round: number) {
  for (const host of [
    "https://api.drand.sh",
    "https://api2.drand.sh",
    "https://api3.drand.sh",
    "https://drand.cloudflare.com",
  ]) {
    for (let tries = 0; tries < 3; tries++) {
      try {
        const r = await fetch(`${host}/${DRAND.chain}/public/${round}`);
        if (r.ok) {
          const j = await r.json();
          if (j.round === round && /^[0-9a-f]{64}$/.test(j.randomness)) return j.randomness as string;
        }
      } catch (_) {
        /* try again */
      }
      await new Promise((ok) => setTimeout(ok, 700));
    }
  }
  throw new Error("drand unreachable");
}
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const { room } = await req.json();
    if (!Number.isSafeInteger(room)) return reply({ error: "bad room" }, 400);
    const { data: rm } = await sb.from("wp_rooms").select("id, starts_at, seed").eq("id", room).maybeSingle();
    if (!rm) return reply({ error: "no such room" }, 404);
    if (rm.seed) return reply({ ok: true, already: true });
    const start = Math.round(Date.parse(rm.starts_at) / 1000);
    if (Date.now() / 1000 < start) return reply({ error: "too early" }, 425);
    const { count } = await sb.from("wp_players").select("id", { count: "exact", head: true }).eq("room_id", room);
    const nReal = count ?? 0;
    const round = roundAt(start),
      randomness = await drand(round);
    const seed_text = `1in100|drand-quicknet|round-${round}|${randomness}|room-${room}`,
      seed = await sha(seed_text);
    const p = plan(seed, nReal, await loadBank());
    const ids = p.qs.map((q) => q.id);
    const { data: keys, error } = await sb.from("wp_bank_key").select("id, answer").in("id", ids);
    if (error) throw error;
    const ans = Object.fromEntries(keys!.map((k) => [k.id, k.answer]));
    const priv = roomRows(p, ans);
    const { data: ok, error: e2 } = await sb.rpc("wp_seed_room", {
      p: {
        room,
        seed,
        seed_text,
        round,
        randomness,
        qids: ids,
        opts: p.qs.map((q) => q.opts),
        n_real: nReal,
        private: priv,
        bots: p.bots,
      },
    });
    if (e2) throw e2;
    return reply({ ok: true, seeded: ok });
  } catch (e) {
    return reply({ error: String((e as Error).message || e) }, 500);
  }
});

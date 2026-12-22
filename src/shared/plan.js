// ---- shared by the room starter and the page, so anyone can rerun a room's pick ----
const LV = [90, 80, 70, 60, 50, 40, 30, 20, 10, 5, 1],
  ROOM = 100,
  SPREAD = 1.7;
const DRAND = {
  chain: "52db9ba70e0cc0f6eaf7803dd07447a1f5477735fd3f661792ba94600c84e971",
  genesis: 1692803367,
  period: 3,
}; // drand quicknet
const roundAt = (sec) => Math.floor((sec - DRAND.genesis) / DRAND.period) + 1; // the latest drand round out at that moment
function rngFrom(seedHex) {
  let [a, b, c, d] = [0, 8, 16, 24].map((i) => parseInt(seedHex.slice(i, i + 8), 16) >>> 0);
  return () => {
    a >>>= 0;
    b >>>= 0;
    c >>>= 0;
    d >>>= 0;
    let t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    t = (t + d) | 0;
    c = (c + t) | 0;
    return (t >>> 0) / 4294967296;
  };
}
const shuffle = (arr, r) => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const logit = (p) => Math.log(p / (1 - p)),
  sig = (x) => 1 / (1 + Math.exp(-x));
// plan: the room's 11 questions, their answer order, and the practice players who fill empty seats. Uses only public data.
function plan(seedHex, nReal, bank) {
  const r = rngFrom(seedHex);
  const qs = LV.map((lv) => {
    const pool = bank.q.filter((x) => x[1] === lv).sort((a, b) => (a[0] < b[0] ? -1 : 1));
    const q = shuffle(pool, r)[0];
    return { id: q[0], opts: shuffle(q[5], r) };
  });
  const nb = Math.max(0, ROOM - nReal),
    cs = shuffle(bank.botCountries, r).slice(0, 20),
    bots = [];
  for (let i = 0; i < nb; i++) {
    const c = cs[Math.floor(r() * cs.length)],
      skill = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    let out = LV.length,
      t = 0;
    const miss = [];
    for (let k = 0; k < LV.length; k++) {
      const good = r() < sig(logit(LV[k] / 100) + SPREAD * skill),
        ms = Math.round(1800 + r() * 9500),
        m = Math.floor(r() * 3);
      if (out < LV.length) continue;
      t += ms;
      miss.push(good ? -1 : m);
      if (!good) out = k;
    }
    bots.push({ c, out, t, miss });
  }
  return { qs, bots };
}
const botPick = (b, k, right) =>
  b.miss[k] === undefined ? null : b.miss[k] < 0 ? right : [0, 1, 2, 3].filter((x) => x !== right)[b.miss[k]];

// Turns src/ and a question file into the finished site.
//
//   node scripts/build.mjs [questions.json]      (the sample questions if none are given)
//
// Out come two folders:
//   dist/    the website. Safe to put online: it holds the questions but never which answer is right.
//   secret/  seed.sql (the answers, for the database) and room-starter.ts. Never put seed.sql online.
import { createHash, randomBytes } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const read = (path) => readFileSync(join(ROOT, path), "utf8").replace(/\r\n/g, "\n");
const sha256 = (text) => createHash("sha256").update(text).digest("hex");
const LEVELS = [90, 80, 70, 60, 50, 40, 30, 20, 10, 5, 1];
const TITLES = { tv: "Quiz party on the TV: 1 in 100", play: "Join the party: 1 in 100" };

/** Swap every placeholder for its value. A placeholder that isn't there is a mistake, so it stops the build. */
function fill(template, values) {
  for (const [name, value] of Object.entries(values)) {
    if (!template.includes(name)) throw new Error(`placeholder ${name} is missing`);
    template = template.replaceAll(name, () => value);
  }
  return template;
}

/** Stop early on question files that would break a game. */
export function checkQuestions({ questions, party }) {
  const ids = new Set();
  const sculptures = new Set([...read("src/planet/sculptures.js").matchAll(/^  (\w+): /gm)].map((m) => m[1]));
  for (const q of [...questions, ...party]) {
    const key = (q.pack ? "party " : "") + q.id;
    if (ids.has(key)) throw new Error(`two questions share the id ${key}`);
    ids.add(key);
    if (q.look && !sculptures.has(q.look.split("|")[0]))
      throw new Error(`${key} wants a sculpture that doesn't exist: ${q.look}`);
    if (!q.text?.trim()) throw new Error(`${key} has no question text`);
    if (q.options?.length !== 4 || new Set(q.options.map((o) => String(o).trim().toLowerCase())).size !== 4)
      throw new Error(`${key} needs four different options`);
    if (q.options.some((o) => typeof o !== "string" || !o.trim()))
      throw new Error(`${key} has an option that isn't text`);
    if (q.kind === "tune" && !/^\d+\|[A-G][#b]?[2-6]:[\d.]+( [A-G][#b]?[2-6]:[\d.]+)*$/.test(q.spec?.[1] ?? ""))
      throw new Error(`${key} has a tune that can't be played`);
  }
  for (const level of LEVELS)
    if (!questions.some((q) => q.level === level)) throw new Error(`no question at the ${level}% level`);
  // A party deals ten questions (see wp_party_deal). Too few at any step and the game would start without them.
  const count = (pack, level, plain) =>
    party.filter((q) => q.pack === pack && q.level === level && (q.kind === "q") === plain).length;
  for (const level of LEVELS.filter((l) => l !== 1))
    if (!count("world", level, true) && !count("world", level, false))
      throw new Error(`the world party has no question at the ${level}% level`);
  for (const level of [90, 70, 30])
    if (!count("xmas", level, true) || !count("xmas", level, false))
      throw new Error(`the Christmas party needs a question and a tune or drawing at the ${level}% level`);
  for (const level of [50, 10])
    if (count("xmas", level, true) < 2 || count("xmas", level, false))
      throw new Error(
        `the Christmas party needs two plain questions, and no tunes or drawings, at the ${level}% level`
      );
  for (const q of party)
    if (!(q.pack === "xmas" ? [90, 70, 50, 30, 10] : LEVELS.slice(0, -1)).includes(q.level))
      throw new Error(`party ${q.id} is at ${q.level}%, a level its game never uses`);
}

/** Each question gets a random salt, made once and kept, so the public fingerprints stay the same between builds. */
function loadSalts(file, questions) {
  const salts = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  for (const q of questions) salts[q.id] ??= randomBytes(16).toString("hex");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(salts));
  return salts;
}

/** The public question bank: options in alphabetical order, plus a fingerprint of each answer that can be checked later. */
export function publicBank(questions, salts, world) {
  return {
    v: 3,
    levels: LEVELS,
    q: questions.map((q) => [q.id, q.level, q.category, q.text, q.flag ?? null, [...q.options].sort()]),
    commit: Object.fromEntries(questions.map((q) => [q.id, sha256(`${q.id}|${q.options[0]}|${salts[q.id]}`)])),
    ...world,
  };
}

function seedSql({ questions, party }, salts, world) {
  const s = (value) => `'${String(value).replaceAll("'", "''")}'`;
  const json = (value) => (value === undefined ? "null" : `${s(JSON.stringify(value))}::jsonb`);
  const rows = (list, row) => list.map((x) => `  (${row(x).join(", ")})`).join(",\n");
  const flags = Object.fromEntries(world.flags.map(([, name, ...design]) => [name, design]));
  // "flag" alone means the flag of the country in the answer, so its design goes along with it
  const look = (q) => (q.look ? s(q.look === "flag" ? `flag|${JSON.stringify(flags[q.options[0]])}` : q.look) : "null");
  return `-- SECRET: this file holds the answers.
insert into wp_countries values\n${rows(world.countries, (c) => [s(c)])}\n  on conflict do nothing;
insert into wp_bank_key (id, answer, salt, look) values\n${rows(questions, (q) => [s(q.id), s(q.options[0]), s(salts[q.id]), look(q)])}
  on conflict (id) do update set answer = excluded.answer, salt = excluded.salt, look = excluded.look;
insert into wp_qcat (id, cat) values\n${rows(questions, (q) => [s(q.id), s(q.category)])}
  on conflict (id) do update set cat = excluded.cat;
delete from wp_pq where id is not null;
insert into wp_pq (id, pack, lv, q, opts, answer, spec, kind, look) values
${rows(party, (q) => [s(q.id), s(q.pack), q.level, s(q.text), json(q.options), s(q.options[0]), json(q.spec), s(q.kind), look(q)])};
insert into wp_secret (k, v) values ('ip_salt', encode(sha256(gen_random_uuid()::text::bytea), 'hex')) on conflict do nothing;
`;
}

export function build({
  questionFile = join(ROOT, "questions/sample.json"),
  out = ROOT,
  url = "",
  key = "local",
  site = "http://localhost:8787",
} = {}) {
  const data = JSON.parse(readFileSync(questionFile, "utf8"));
  checkQuestions(data);
  const world = JSON.parse(read("src/data/world.json"));
  const salts = loadSalts(join(dirname(questionFile), "salts.json"), data.questions);
  const bank = JSON.stringify(publicBank(data.questions, salts, world));
  const seal = sha256(bank);
  const plan = read("src/shared/plan.js"),
    pieces = read("src/shared/pieces.js").trim();

  const globe = fill(read("src/planet/globe.js"), {
    __MAP__: read("src/planet/map.txt").trim(),
    "/*SCULPTURES*/": read("src/planet/sculptures.js"),
  });
  const settings = { __URL__: url, __KEY__: key, __SITE__: site, __GLOBEV__: sha256(globe).slice(0, 10) };
  const page = (name, extra) => {
    const whole = fill(read(`src/${name}/index.html`), {
      "/*STYLE*/": read(`src/${name}/style.css`),
      "/*APP*/": read(`src/${name}/app.js`),
    });
    return fill(whole, { "/*PIECES*/": pieces, ...extra, ...settings });
  };

  const files = {
    "dist/index.html": page("home", {
      "/*SHARED*/": plan + read("src/shared/sha256.js") + read("src/home/climb.js"),
      __SEAL__: seal,
      __BANK__: bank,
    }),
    "dist/globe.js": globe,
    "dist/bank.json": bank,
    "secret/seed.sql": seedSql(data, salts, world),
    // the rules without the tables: safe to run on a database that already has games in it
    "secret/update.sql": read("db/schema.sql").split(/^(?=-- -+ functions -+$)/m)[1],
    "secret/room-starter.ts": fill(read("src/room-starter/index.ts"), {
      "/*SHARED*/": plan,
      "/*ROWS*/": read("src/shared/room-rows.js"),
      __SEAL__: seal,
      __SITE__: site,
    }),
  };
  for (const [mode, title] of Object.entries(TITLES))
    files[`dist/${mode}/index.html`] = page("party", { __MODE__: mode, __TITLE__: title });

  cpSync(join(ROOT, "public"), join(out, "dist"), { recursive: true });
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(dirname(join(out, name)), { recursive: true });
    writeFileSync(join(out, name), text);
  }
  return { bank: JSON.parse(bank), bankText: bank, seal, seed: files["secret/seed.sql"], files };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { bank, seal } = build({
    questionFile: resolve(process.argv[2] ?? join(ROOT, "questions/sample.json")),
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_KEY,
    site: process.env.SITE_URL,
  });
  console.log(`Built dist/ with ${bank.q.length} questions. Seal ${seal}`);
}

# 1 in 100

**A quiz where every question is harder than the last. Play 99 others online, or put it on the TV and let the whole family answer on their phones.**

### [Play it now](https://1in100.vercel.app)

[![Launch video: the family gathers round the TV, and the planet turns into the answers](docs/launch.webp)](https://1in100.vercel.app)

[Download it with sound](https://github.com/Ennyw/1-in-100/raw/main/docs/launch.mp4)

## Why it exists

Half my family are young and glued to their phones. The other half love Trivial Pursuit and The 1% Club. Put them in one room at Christmas and you get two separate parties.

So the TV asks the questions, and the phones everyone is already holding become the buzzers. Nan can win. So can the ten-year-old.

Then there's the version for people who want to prove something: 100 seats, 11 questions, one wrong answer and you're out. It starts with something 90% of people should know and ends with something only 1% should. Last one standing puts points on the board for their country.

## Two games

![The front page: pick the world game or the Christmas quiz](docs/home.jpg)

|                  | Christmas quiz (at home)                                                                     | World game (online)     |
| ---------------- | -------------------------------------------------------------------------------------------- | ----------------------- |
| **Players**      | Whoever is in the room                                                                       | 100 seats               |
| **Screen**       | A TV or laptop, plus phones. Phones alone work too                                           | Any phone or computer   |
| **Questions**    | 10: trivia, tunes to name, drawings to guess                                                 | 11, from 90% down to 1% |
| **Get it wrong** | Lose one of three lives. Lose all three and you're out, but two right in a row wins one back | You're out              |
| **Winning**      | Fast right answers score more                                                                | Be there at the end     |

Under-10s can have two wrong answers taken away. Nobody gets points for taking part.

After a world game you can watch the whole room climb: a step for every question, and everyone stops where they went out. Save it as a video and send it to whoever you beat, sound and all. It never shows a question or an answer.

![The climb: 100 players on a mountain with a step for each question, one at the top](docs/climb.jpg)

When a question closes, the planet melts into the answer. There are 139 shapes it can turn into.

![Ten of the shapes the planet turns into](docs/sculptures.jpg)

## Run it

You need [Node.js](https://nodejs.org) 22 or newer. No accounts, no database to install, no keys.

```
git clone https://github.com/Ennyw/1-in-100.git
cd 1-in-100
npm install
npm start
```

It prints two addresses: one for this computer and one for phones on the same Wi-Fi. Open `/tv` on the big screen, scan the code, press Start. If phones can't connect, your firewall is probably blocking Node.

**Ask your own questions.** Copy `questions/sample.json`, change what you like, then:

```
QUESTIONS=my-quiz.json npm start
```

(In PowerShell: `$env:QUESTIONS="my-quiz.json"; npm start`.) The first option in each question is the right one. The game shuffles them. If something in the file would break a game, it stops and tells you which question.

The repo comes with 54 sample questions. The live game has its own, and they aren't here, because this page is public and that would be cheating.

![The TV waiting for players](docs/tv-lobby.jpg)

## How it works

```mermaid
flowchart LR
  P[Phones] -->|answers| DB
  TV[TV] -->|what's on now?| DB
  DB[(Postgres<br/>rules, clock, answers)] -->|only what you may know yet| P
  DB --> TV
  R[drand<br/>public random numbers] --> S[Room starter]
  S -->|which questions, which order| DB
```

**The database is the referee.** The rules live in [`db/schema.sql`](db/schema.sql). A browser can't read a single table. It can only call a short list of functions, and those decide what it may know and when. The right answer leaves the server once the question has closed, never before. Looking inside the web page won't help you.

What it can't stop is someone looking things up. The questions (not the answers) are public so that games can be checked, and an answer is public once its game is over, so a patient person could collect them. New questions are the cure for that.

**One clock.** Phones disagree about the time, so the server's clock decides when a question opens and closes and how fast you were.

**You can check it wasn't rigged.** Every answer in the online game has a fingerprint (a salted SHA-256 hash) that is public before anyone plays. After a game, the page shows the answer and its salt, and your own browser checks they match. The questions are picked by a public random number from [drand](https://drand.love) that nobody can know in advance.

**Bots are honest.** Empty seats online are filled by bots. The game says so, tells you how many real people are in, and bots never score for a country.

**The planet is maths.** There are no 3D models. A small program on your graphics card works out the distance to the shape for every pixel, and blending two shapes is what makes the melt.

### Where things are

| Folder              | What's in it                                                           |
| ------------------- | ---------------------------------------------------------------------- |
| `db/`               | Tables, rules and permissions                                          |
| `src/home/`         | Front page and online game                                             |
| `src/party/`        | TV and phone pages (one program, two modes)                            |
| `src/planet/`       | The planet and its 139 shapes                                          |
| `src/shared/`       | Code used in several places: picking a room, the little playing pieces |
| `src/room-starter/` | The one server function: fetches the random number and sets up a room  |
| `scripts/build.mjs` | Puts it all together into plain web pages                              |
| `server/`           | The whole game on your own computer                                    |
| `test/`             | Tests                                                                  |

There's no framework. The pages are plain JavaScript with no libraries to download, because an old smart TV has to run them.

## Tests

```
npm test
```

The tests run the real database rules inside Node (using [PGlite](https://pglite.dev), which is Postgres compiled to run anywhere), so they check the same SQL that runs live. They play whole games and also try to cheat: answering twice, answering for someone else, reading the tables, stopping someone else's party, hunting for the answers in the public files. Others play in a real browser: a TV with two phones, a small screen, and wifi that drops at the worst moment. Those need Chrome (or set `CHROME_PATH` to another Chromium) and are skipped without it. GitHub runs them all on every push.

## Put your own copy online

It fits in the free plans of [Supabase](https://supabase.com) and [Vercel](https://vercel.com).

1. Make a Supabase project. In its SQL editor, run `db/schema.sql`.
2. Copy `.env.example` to `.env`, fill in the three values, then build: `node --env-file=.env scripts/build.mjs questions/sample.json`
3. In the SQL editor, run `secret/seed.sql`. That file holds the answers, so keep it to yourself.
4. Deploy `secret/room-starter.ts` as an edge function named `wp-seed`, with "Verify JWT" switched off. It's safe to be open: it only ever sets up a room once, at that room's start time.
5. Deploy the `dist` folder: `npx vercel deploy dist --prod`

**Changed the rules?** Build again and run `secret/update.sql`. It replaces the rules and leaves the games and players alone. Do this before deploying new pages.

Changed the questions? Build again and redo steps 3 to 5 together. The room starter refuses to work if the public questions don't match the ones it was built with.

## What I'd do next

- **Try it on more real TVs.** TV browsers are old and strange. The code sticks to JavaScript they should understand, but should isn't tested.
- **Use real results to set the levels.** "90%" and "1%" are starting guesses. The first few players got every "20%" question right, so the levels were redone once already. With more games the numbers can come from what people really get right.
- **Send updates instead of asking.** Screens ask the server what's new every few seconds or faster. That's simple and survives bad Wi-Fi, but a live connection would be lighter with a lot of players.
- **Split up the biggest files.** `src/home/app.js` does too much.
- **More packs.** Birthdays, football, decades.

## Good to know

- [RESEARCH.md](RESEARCH.md): what had to be figured out, and what didn't work
- [AI.md](AI.md): how much AI was used (a lot) and how it was kept honest
- No sign-up. The game stores the nickname and country you pick and your answers. Your network address is only kept scrambled, to stop spam.
- World map from [Natural Earth](https://www.naturalearthdata.com) (public domain). Fonts: Archivo and Inter Tight.
- The tables start with `wp_` because the first version was called Worldproof.
- [MIT licence](LICENSE). Take it, change it, run your own quiz night.

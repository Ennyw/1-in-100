# Research notes

What had to be figured out to make this, where the answers came from, and what went wrong on the way. The game went from first idea to this repo on 21 and 22 December 2026.

Most of the technical know-how came from working with an AI assistant ([AI.md](AI.md) covers that), so "where did you look?" often means "asked, then tested whether it was true". The tests mattered more than the explanations.

## What had to be learned, and why

| Question                                                        | Why it mattered                                             | How it was settled                                                                                                                                                              |
| --------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| How do you stop people reading the answers out of the web page? | A quiz with the answers in the page source is over in a day | Keep them in the database, block every table, and only allow a short list of functions. Then test it by logging in as a browser and trying                                      |
| How do you prove a game wasn't rigged?                          | Country leaderboards start arguments                        | Publish a fingerprint of each answer first, reveal it later (a "commit and reveal" scheme), and pick questions with [drand](https://drand.love), a public random number service |
| Whose clock counts?                                             | Speed scores points, and phone clocks are wrong             | The server's. Each page works out how far off its own clock is so the countdown looks right                                                                                     |
| How can a planet turn into a penguin?                           | It's the best bit                                           | Signed distance fields: instead of a 3D model, a formula that says how far each point is from the shape. Blend two formulas and one shape melts into the other                  |
| How does a phone join a TV without an app?                      | Nobody installs an app on Christmas Day                     | A QR code and a four-letter code. The QR drawing code is our own, so 300 generated codes were read back with a separate scanner library: 300 out of 300                         |
| What JavaScript does an old smart TV understand?                | One new bit of syntax and the TV shows nothing              | Party pages stick to the 2017 version of the language, and a test fails if anything newer sneaks in                                                                             |

### Sources, and how far to trust them

- **drand's own documentation and live service** for the random numbers. The page recalculates a room from the public number, so this doesn't rest on trust.
- **[Natural Earth](https://www.naturalearthdata.com)** for the map. Public domain and widely used.
- **Trivia facts** are where being wrong is most embarrassing. Two odd Christmas ones were looked up: roller-skating to church in Caracas ([Atlas Obscura](https://www.atlasobscura.com/articles/las-patinatas-christmas-venezuela)) and the first commercial Christmas card ([V&A](https://www.vam.ac.uk/articles/the-first-christmas-card), a museum writing about its own collection, so a strong source). Sums and number puzzles were recalculated by a script. **Most of the other facts have not been checked one by one against a source.** If you spot a wrong one, please open an issue.
- **Real players** were the best source on difficulty. See below.

## What didn't work

**Everyone out on question one.** One wrong answer and you're gone is right online, and miserable for a seven-year-old at Christmas. Points for taking part were suggested and thrown out, because everyone can smell a participation trophy. Three lives, with a way to win one back, keeps it tense without ending anyone's night in the first minute.

**The levels were guesses.** The first real players got 92% of the "60%" questions right (25 answers) and 100% of the "20%" ones (only 5 answers, so barely evidence, but not encouraging). The questions were re-ranked and the bank grew from 184 to 311.

**The tests found a way to cheat.** If you answered a question twice, the second reply was different depending on whether your first answer was right. So you could find out early. Now both replies are the same, and a test keeps it that way.

**"Check this game" said honest games were fake.** Postgres stores JSON with its keys in its own order, so comparing the text failed even though the contents matched. The fix was to put both sides in the same order before comparing.

**The planet disappeared on Windows.** Turning a planet into a shape needs a small program compiled on the graphics card. On Windows the first one took between 1 and 10 seconds, and the game only waited 1.9, so it gave up. Restructuring the program brought it to about 0.4 seconds, and it now compiles in the background while the question is on screen.

**Smoother was worse.** Flags looked lumpy wrapped round a globe, so everything got smoothed out, and the fun shapes went with it. Fixing the flags was right. Losing the shapes wasn't. They came back, and now nearly every question has one.

**The phone spoiled the TV.** Phones showed the answer a moment before the TV's big reveal, so nobody looked up. Phones now say "Eyes on the TV" for the first three seconds.

**The rude-name filter hated Nigeria.** Simple word matching also blocked Nazir, Semenov, "therapist" and "grape". The filter was rewritten and those names are now tests.

**Countries went missing.** The browser's built-in list includes codes for countries that no longer exist. Upper Volta's old code overwrote Burkina Faso. The final list has 243 countries and territories.

**Flag emojis don't work on Windows.** It shows two letters instead. The game draws its own flags.

**A TV left open got stuck.** If a TV's old party had been cleared away, the page made a new one but never showed it. It sat on "Setting up your party…" forever. This turned up while taking screenshots for the README. There's now a test that opens the real TV page and waits for a code.

## What this taught

- Never send a secret to the browser and hope nobody looks. Decide on the server what each person may know, and when.
- Tests that try to cheat find more than tests that play fair.
- "It works" means "it works on the machine I tried". Windows graphics, small phones and old TVs each broke something different.
- The rules were the easy part. Making it obvious what to press took longer.
- Watch people play. Two dozen real answers changed more than any amount of guessing.

## Still unknown

- How it behaves across lots of real TVs.
- How the tunes sound out of real TV speakers.
- How many people can play at once. 205 people joining at the same moment were split correctly into rooms of 100, 100 and 5. Nothing bigger has been tried.

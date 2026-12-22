# How AI was used

Short version: a lot. Claude (through Claude Code) wrote nearly all of the code, the tests, most of the questions and the first draft of these documents. I came up with the game, decided what it should be, played it, and said what was wrong with it.

## Who did what

**Me:** the idea and who it's for. The TV and phones version for my family, the Christmas theme, tunes and drawings as questions, letting players name themselves, being upfront about bots, short waits, the planet turning into things, three lives instead of points for taking part, and drawn pieces instead of emojis. Then playing it and sending it back when it wasn't right.

**Claude:** the database rules, the web pages, the graphics, the build, the tests, the sample questions, and suggestions along the way, some good and some not.

**Tools:** Claude Code for the building. A built-in browser it could drive to play the game and take screenshots. Web search for a few facts. Claude also made the launch video with code: the planet, characters and screens in it are the real game's, and the music is an old carol played on the game's own bell sound. There is no AI in the game itself: nothing is generated while you play.

## When it was wrong

- **It misunderstood me.** I asked for a smoother planet. It smoothed away the shapes that made it fun. I had to say so and get them back.
- **It suggested participation points** for people who were knocked out. I hate those. That's how the three lives came about.
- **It left a way to cheat.** Its first version of the answer function gave away whether you were right if you answered twice. Its own tests caught it later.
- **It guessed how hard questions were.** Real players proved the guesses wrong.
- **It assumed its own computer was everyone's.** The planet's wait was too short for slow graphics cards, some questions didn't fit on small phones, and flag emojis don't exist on Windows.
- **It called things finished too early.** A TV that got stuck on "Setting up your party…" was found after a full check had already been done.

## How it was checked

AI writes wrong things in the same confident tone as right things, so nothing counted until it had been run.

- **Tests on the real rules.** They run the same SQL as the live game, play full games and try to cheat. For the newest one, the bug was put back on purpose to make sure the test noticed.
- **Playing it.** Full games in a browser at TV, laptop and small phone sizes, with scripted phones as the other players.
- **Lots of repeats.** 5,000 simulated rooms to check every one climbs from 90% to 1%, and 300 QR codes read back with a separate scanner.
- **Letting players check.** The online game shows its working, so you don't have to trust me or the AI.
- **Keeping secrets out.** The live answers aren't in this repo, and a test makes sure the public files don't give away which option is right.

**Not checked:** most trivia facts haven't been looked up one by one, and it hasn't been tried on many real TVs.

## About the history of this repo

The game was built quickly, outside this repo, then cleaned up and added here. So the first commits are big and all from the same day. Everything after that is normal history.

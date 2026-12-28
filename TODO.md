# After the first family game

- [ ] Play it on the real Board, then run `./play-log.py` and see where people got stuck.
- [ ] Adjust the numbers at the top of `game/game.js`.

# Before publishing

- [ ] **Record the 11 spoken lines with real people.** The game uses a computer voice for now.
- [ ] Get an OK from everyone whose voice is used. A published game is public, so decide first whether the kids' voices should be in it.
- [ ] Listen to every line on the Board, with the game's other sounds.
- [ ] Play a full family game with the recorded voices.

## How to record

1. Record each line as its own file, on a phone, in a quiet room. Leave a short pause before and after. Silence is trimmed and loudness evened out for you.
2. Name each file after the line, such as `setup.m4a`, and put it in `voice/family/`. Phone formats (m4a, mp3, wav, ogg) all work. That folder is committed with the game, so leave a recording out if you don't want it on GitHub.
3. Run `./make-voice.sh`. It uses your recordings and keeps the computer voice for any line you haven't done, so you can do a few at a time. It also lists what's left.
4. Run `./pack-for-board.sh`, then install the game again (see README).

To change what a line says, just say something different. Keep it short, because the game waits for one line to finish before the next.

| Done | File name | Say | When |
|---|---|---|---|
| [ ] | `setup` | Pick a robot or a spaceship, and put it on your spot! | Setup screen |
| [ ] | `which` | Which piece is that? Tap the picture. | A piece the game doesn't know |
| [ ] | `ready` | Everybody's ready! Press play. | All pieces are down |
| [ ] | `start` | Shh! The monsters are hiding. Shine your light! | The round begins |
| [ ] | `end` | Goodnight, monsters! | The round is over |
| [ ] | `pair` | You found one! Now find its friend. | Level 2: first monster of a pair |
| [ ] | `notme` | Not that one! Look at your picture. | Level 3: the wrong monster |
| [ ] | `shy` | Look! A big shy monster. Everybody shine your light on it! | The big shy monster comes |
| [ ] | `laugh` | Hee hee hee! That tickles! | The big monster laughs (giggle!) |
| [ ] | `more` | More monsters are hiding. Go and find them! | The second half begins |
| [ ] | `party` | Lights on! Monster party! Tap the monsters! | The party |

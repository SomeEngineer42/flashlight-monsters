# Flashlight Monsters

A light-in-the-dark game for the whole family, for one to five players on [Board](https://board.fun). Everyone plays at once and on the same side. Each player has their own level, so a 3-year-old and a grown-up can share a round of two to three minutes.

## How it goes
- **Setting up**: pick who's playing, tap the stars to set each person's level, then everyone puts any robot or spaceship on a spot. The piece sets their color.
- **Your piece is a flashlight**: Turn it and the light turns. Hold the light on a hiding monster until it laughs, and it runs home to the toy box.
- **Look for eyes**: Eyes blink in the dark. They show where a monster is, but not which one.
- **Levels**: Level 1: any monster will do. Level 2: monsters come in pairs, so after you find one, remember where you saw its friend. Level 3: find the monster on your poster, which only shows its shape.
- **The big shy one**: Halfway through, everyone shines a light on the middle together.
- **The party**: At the end the lights come on and the monsters dance. Tap them!

## What's here
- `game/index.html`: the whole game. Open it in a browser to try it with a mouse (drag a piece, and turn it with the mouse wheel).
- `game/game.js`: this game's rules and pictures. The numbers to tune are at the top: how wide and far the light reaches, how long a monster takes to laugh, and how long each part lasts.
- `game/kit.js`: seats, setup, pieces, hints, sound and the play log. Beaver River, Dino Dig, Flashlight Monsters and Leaky Boat each have a copy of the same file, so a fix in one needs copying to the others.
- `test.sh`: plays 12 whole rounds with simulated players and checks how long they take and that nobody gets stuck. It can't tell whether a real child understands the game.
- `board-app/`: turns the game into a Board app (`src/board.js` connects real pieces). Has a devcontainer.
- `pack-for-board.sh`: builds `board-app/flashlight-monsters.webapp.zip`.

## Put it on your Board
Board and computer need to be on the same Wi-Fi. Nothing gets installed on the computer; Board Connect runs in a container.
1. Once: download **Arcade** from https://dev.board.fun/downloads into Downloads, and run `./pack-for-board.sh` (again after any change to the game).
2. Once: turn the Board on, run `./board pair`, and tap **Approve** on the Board. If it isn't found, use the address from Settings > System > Pair a computer: `./board pair <address>`. If `bedtime-at-the-zoo` sits next to this folder and is already paired, skip this: its pairing is used.
3. `./board install board-app/flashlight-monsters.webapp.zip --launch`

`./board --help` lists the rest, such as `./board screenshot`. The pairing token is in `board-tool/config`: don't share that folder. Keep `board-app/board.config.json`: it is the app's identity on the Board.

## Play log
The game records each round: how long it took, what each player got done, how long they went without getting anything done, speed, errors, and whether the spoken lines worked. Run `./play-log.py` soon after playing to pull new rounds and print a summary (`--last 3` for the newest three). They collect in `play-logs/rounds.jsonl` and include the players' profile names, so that folder is never committed.

## Spoken lines
Board has no speech of its own, so the lines are sound files. `./make-voice.sh` builds them into `game/voice.js` in a container, using recordings from `voice/family` where there are any and a computer voice elsewhere (Piper with the LJSpeech voice, made from public domain recordings). The lines are in `voice/lines.json`. `TODO.md` lists what to record before publishing.

## License
[MIT](LICENSE)

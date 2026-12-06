# Compass Words

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/haiqkllm/compass-words/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/haiqkllm/compass-words/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**A word game in 90 seconds — trace words the wind points to.**

A make.fun bounty entry for ["Build a Word Game People Want to Play"](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) ($100, free entry).

## How to play

1. **Watch the compass.** It points the way the next word must run — one of the 8 winds (N, NE, E, SE, S, SW, W, NW).
2. **Trace a straight line** of 3–6 letters in that direction. Drag with the mouse, click the first tile then the last tile, or use the keyboard.
3. **Real words score.** Common letters are worth 1, rare letters pay more: J and X are worth 8, Q and Z are worth 10, plus a bonus for longer words.
4. **Beat the clock.** 90 seconds, as many words as you can. Every word you find spins the compass to a new wind — and the board always hides at least one word running the way the compass points.

## Controls

- **Mouse:** drag along the line, or click the first tile then the last tile.
- **Keyboard:** arrow keys move the cursor, Enter starts a word and submits it, Backspace shortens it, Esc cancels. For a diagonal wind, either of its two arrow keys extends the word.

## Run locally

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` directly in a browser (use the server for the
intended experience). No install, no network, no outside files: the whole
game is `game/` — one HTML page, one stylesheet, and small ES modules with
one job each (`board.js`, `compass.js`, `game.js`, `input.js`, `render.js`,
`shots.js`, `words.js`, `random.js`).

## Screenshots

Taken in a headless browser from the real game, same seed (7) for all three:

- `screenshots/1-start.png` — title screen with the rules
- `screenshots/2-play.png` — a round in progress: 3 words found, a fourth traced
- `screenshots/3-end.png` — the end screen: 142 points, 12 words found

The shots are staged with `?shot=start|play|end&seed=N` (see `game/src/shots.js`
and `shots.json`); each one plays the real rules forward with an autopilot.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/`
to `/output` and writes `/output/dossier.json` with the vendored
`vendor/makefun-game.ts` library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.

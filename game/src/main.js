// Compass Words: the entry point. Wires the board, the compass, the
// input and the screens together, then either plays normally or stages a
// screenshot scene (?shot=start|play|end&seed=N).
import { newGame, startRound } from "./game.js";
import { bindElements, buildDial, renderAll, renderClock } from "./render.js";
import { bindInput } from "./input.js";
import { stageShot } from "./shots.js";

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get("seed") ?? "") || Math.floor(Math.random() * 100000);
const shot = params.get("shot");

const game = newGame(seed);
window.__game = game;

buildDial();
bindElements();
bindInput(game);

// Start (or restart) a round from the title or end screen.
window.__compassStart = () => {
  startRound(game, renderClock, () => renderAll(game));
  renderAll(game);
};

if (shot !== null) {
  stageShot(shot, game);
  renderAll(game);
} else {
  renderAll(game);
}

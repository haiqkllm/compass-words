// The screenshot scenes behind ?shot=start|play|end&seed=N.
// Each one plays the real rules forward from a fresh board with a simple
// autopilot (take the longest word the compass allows, then the next), so
// every frame is what a short game really looks like, and the same seed
// always gives the same frame.
import { findWordsInDirection } from "./board.js";
import { submitSelection } from "./game.js";

/** The autopilot's move: the longest valid word in the compass direction. */
function autopilotWord(game) {
  const words = findWordsInDirection(game.grid, game.direction);
  return words.length === 0 ? null : words[0];
}

/** Submit one autopilot word; false when none is on the board. */
function autopilotSubmit(game) {
  const found = autopilotWord(game);
  if (found === null) return false;
  game.selected = found.cells;
  game.anchored = found.cells[0];
  return submitSelection(game) === "ok";
}

/**
 * Set `game` to the named scene (start, play or end; any other name is
 * start). No timer runs in a shot: the frames are stills.
 */
export function stageShot(name, game) {
  if (name === "play") {
    game.screen = "play";
    let submitted = 0;
    for (let i = 0; i < 3; i += 1) {
      if (!autopilotSubmit(game)) break;
      submitted += 1;
    }
    // Leave a fourth word traced but not yet submitted, so the frame shows
    // a live selection with its letters lit up.
    const next = autopilotWord(game);
    if (next !== null) {
      game.selected = next.cells;
      game.anchored = next.cells[0];
      game.cursor = next.cells[next.cells.length - 1];
    }
    game.timeLeft = 52;
    game.message = game.found.length > 0
      ? game.found[game.found.length - 1].word + "! +" + game.found[game.found.length - 1].points + " points — now trace to the " + game.direction.name + "."
      : "Trace a word to the " + game.direction.name + ".";
    game.messageKind = "good";
    return;
  }
  if (name === "end") {
    game.screen = "play";
    let submitted = 0;
    for (let i = 0; i < 12; i += 1) {
      if (!autopilotSubmit(game)) break;
      submitted += 1;
    }
    game.timeLeft = 0;
    game.screen = "end";
    game.selected = [];
    game.anchored = null;
    return;
  }
  // start (or anything else): the title screen over a fresh board.
  game.screen = "title";
}

// The game itself: one 90-second round of Compass Words.
// State machine: title -> play -> end. All rules live here; render.js
// only draws what this module holds, input.js only calls into it.
import { createBoard, refillBoard, findWordsInDirection, cellsWord, lineCells, onBoard, MIN_WORD, MAX_WORD } from "./board.js";
import { spinDirection, directionFor } from "./compass.js";
import { isWord, wordPoints } from "./words.js";
import { mulberry32 } from "./random.js";

export const ROUND_SECONDS = 90;

/** A fresh game state, seeded so a screenshot seed always plays the same. */
export function newGame(seed) {
  const rng = mulberry32(seed);
  const direction = spinDirection(rng, null);
  return {
    seed,
    rng,
    screen: "title",
    grid: createBoard(rng, direction),
    direction,
    score: 0,
    found: [],
    bestWord: null,
    timeLeft: ROUND_SECONDS,
    selected: [],
    anchored: null,
    cursor: { row: 2, col: 2 },
    message: "Press Start, then trace a word to the " + direction.name + ".",
    messageKind: "info",
    timerId: null,
  };
}

/** The letters the current selection spells. */
export function selectedWord(game) {
  return cellsWord(game.grid, game.selected);
}

/** Start a round: fresh board, fresh compass, timer running. */
export function startRound(game, onTick, onEnd) {
  stopTimer(game);
  const fresh = newGame(game.seed);
  Object.assign(game, fresh, { screen: "play", message: "Trace a word to the " + fresh.direction.name + "!", messageKind: "info" });
  game.timerId = setInterval(() => {
    game.timeLeft = Math.max(0, Math.round((game.timeLeft - 0.1) * 10) / 10);
    onTick(game);
    if (game.timeLeft <= 0) endRound(game, onEnd);
  }, 100);
}

export function stopTimer(game) {
  if (game.timerId !== null) {
    clearInterval(game.timerId);
    game.timerId = null;
  }
}

/** End the round: stop the clock, show the end screen. */
export function endRound(game, onEnd) {
  stopTimer(game);
  game.screen = "end";
  game.selected = [];
  game.anchored = null;
  if (typeof onEnd === "function") onEnd(game);
}

/** Begin a selection at (row, col); the first tile may be anywhere. */
export function anchorAt(game, row, col) {
  if (game.screen !== "play" || !onBoard(row, col)) return false;
  game.anchored = { row, col };
  game.selected = [{ row, col }];
  game.cursor = { row, col };
  return true;
}

/**
 * Extend the selection one step in the compass direction from its last
 * tile. Returns false when the step leaves the board or the word is full.
 */
export function extendSelection(game) {
  if (game.screen !== "play" || game.selected.length === 0) return false;
  if (game.selected.length >= MAX_WORD) return false;
  const last = game.selected[game.selected.length - 1];
  const row = last.row + game.direction.dy;
  const col = last.col + game.direction.dx;
  if (!onBoard(row, col)) return false;
  game.selected.push({ row, col });
  game.cursor = { row, col };
  return true;
}

/** Shrink the selection by one tile (never below the anchor). */
export function shrinkSelection(game) {
  if (game.selected.length > 1) {
    game.selected.pop();
    game.cursor = game.selected[game.selected.length - 1];
    return true;
  }
  return false;
}

/** Drop the whole selection. */
export function cancelSelection(game) {
  game.selected = [];
  game.anchored = null;
}

/**
 * The cells of a straight line from `start` in the compass direction with
 * `len` tiles, or null when it runs off the board.
 */
export function lineFrom(game, start, len) {
  return lineCells(start.row, start.col, game.direction, len);
}

/** Submit the current selection as a word. Returns "short" | "not-word" | "ok". */
export function submitSelection(game) {
  if (game.screen !== "play") return "short";
  if (game.selected.length < MIN_WORD) {
    game.message = "Too short — trace at least 3 letters to the " + game.direction.name + ".";
    game.messageKind = "bad";
    cancelSelection(game);
    return "short";
  }
  const word = selectedWord(game);
  if (!isWord(word)) {
    game.message = word + " is not in the word list — try another line.";
    game.messageKind = "bad";
    cancelSelection(game);
    return "not-word";
  }
  const points = wordPoints(word);
  const used = game.selected.slice();
  game.score += points;
  game.found.push({ word, points });
  if (game.bestWord === null || points > game.bestWord.points) {
    game.bestWord = { word, points };
  }
  game.message = word + "! +" + points + " points — now trace to the " + game.direction.name + ".";
  game.messageKind = "good";
  // Spin the compass first: the refill plants a word in the NEW direction.
  game.direction = spinDirection(game.rng, game.direction);
  refillBoard(game.rng, game.grid, used, game.direction);
  game.message = word + "! +" + points + " points — now trace to the " + game.direction.name + ".";
  cancelSelection(game);
  return "ok";
}

/** The direction a drag from `from` to `to` runs in, or null. */
export function dragDirection(from, to) {
  const dr = to.row - from.row;
  const dc = to.col - from.col;
  if (dr === 0 && dc === 0) return null;
  const stepR = Math.sign(dr);
  const stepC = Math.sign(dc);
  // A straight line: one axis moves, or both move together (a diagonal).
  if (stepR !== 0 && stepC !== 0 && Math.abs(dr) !== Math.abs(dc)) return null;
  return directionFor(stepC, stepR);
}

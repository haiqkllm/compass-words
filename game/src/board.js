// The letter board: a 6 by 6 grid that always hides at least one word
// running in the compass direction, so the next word is always findable.
import { DIRECTIONS } from "./compass.js";
import { WORD_LIST, isWord } from "./words.js";
import { pick, randInt, randomLetter } from "./random.js";

export const SIZE = 6;
export const MIN_WORD = 3;
export const MAX_WORD = 6;

/** True when (row, col) is on the board. */
export function onBoard(row, col) {
  return row >= 0 && row < SIZE && col >= 0 && col < SIZE;
}

/** The cells of a straight line: start, direction, length. */
export function lineCells(row, col, dir, len) {
  const cells = [];
  for (let i = 0; i < len; i += 1) {
    const r = row + dir.dy * i;
    const c = col + dir.dx * i;
    if (!onBoard(r, c)) return null;
    cells.push({ row: r, col: c });
  }
  return cells;
}

/** The word the cells spell on `grid`. */
export function cellsWord(grid, cells) {
  return cells.map(({ row, col }) => grid[row][col]).join("");
}

/** Every line of `len` letters on the board running in `dir`. */
export function linesInDirection(grid, dir, len) {
  const found = [];
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      const cells = lineCells(row, col, dir, len);
      if (cells === null) continue;
      found.push({ cells, word: cellsWord(grid, cells) });
    }
  }
  return found;
}

/** Every valid word on the board running in `dir`, longest first. */
export function findWordsInDirection(grid, dir) {
  const found = [];
  for (let len = MAX_WORD; len >= MIN_WORD; len -= 1) {
    for (const line of linesInDirection(grid, dir, len)) {
      if (isWord(line.word)) found.push(line);
    }
  }
  return found;
}

/** Write `word` onto the grid along a line starting at (row, col) in `dir`. */
function plantWord(grid, word, row, col, dir) {
  for (let i = 0; i < word.length; i += 1) {
    grid[row + dir.dy * i][col + dir.dx * i] = word[i].toUpperCase();
  }
}

/** A random line on the board where `word` fits in `dir`, or null. */
function randomLineFor(rng, grid, word, dir) {
  const len = word.length;
  for (let tries = 0; tries < 60; tries += 1) {
    const row = randInt(rng, SIZE);
    const col = randInt(rng, SIZE);
    if (lineCells(row, col, dir, len) !== null) return { row, col };
  }
  return null;
}

/** Plant one word from the list along a line in `dir` (any line if `dir` is null). */
function plantOne(rng, grid, dir) {
  const words = WORD_LIST.filter((w) => w.length >= MIN_WORD && w.length <= MAX_WORD);
  for (let tries = 0; tries < 12; tries += 1) {
    const word = pick(rng, words);
    const useDir = dir ?? pick(rng, DIRECTIONS);
    const spot = randomLineFor(rng, grid, word, useDir);
    if (spot !== null) {
      plantWord(grid, word, spot.row, spot.col, useDir);
      return true;
    }
  }
  if (dir !== null) {
    // Last resort: force a short word onto the first fitting line, so the
    // compass direction always has a word, whatever the board looks like.
    for (let row = 0; row < SIZE; row += 1) {
      for (let col = 0; col < SIZE; col += 1) {
        if (lineCells(row, col, dir, 3) !== null) {
          plantWord(grid, "SEA", row, col, dir);
          return true;
        }
      }
    }
  }
  return false;
}

/**
 * Build a fresh board: plant three words (one of them in `dir`, so the
 * first word is always findable), then fill the rest with random letters.
 */
export function createBoard(rng, dir) {
  const grid = Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => ""));
  plantOne(rng, grid, null);
  plantOne(rng, grid, null);
  // Plant the compass direction's word LAST: nothing after it overwrites
  // it, so the first word is always findable.
  plantOne(rng, grid, dir);
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      if (grid[row][col] === "") grid[row][col] = randomLetter(rng);
    }
  }
  return grid;
}

/**
 * After a word is taken, refill its cells with fresh letters and plant a
 * new word in `dir`, so the next word is always findable too.
 */
export function refillBoard(rng, grid, cells, dir) {
  for (const { row, col } of cells) grid[row][col] = randomLetter(rng);
  plantOne(rng, grid, dir);
  // Any cell still blank (a planted word overwrote only its own line) is filled.
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      if (grid[row][col] === "") grid[row][col] = randomLetter(rng);
    }
  }
}

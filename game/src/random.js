// Seeded randomness, so a screenshot seed always builds the same board.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random integer from 0 to `max` (exclusive) using `rng`. */
export function randInt(rng, max) {
  return Math.floor(rng() * max);
}

/** One element of `array`, picked with `rng`. */
export function pick(rng, array) {
  return array[randInt(rng, array.length)];
}

// Weighted English letter frequencies (percent-ish weights).
const LETTER_WEIGHTS = [
  ["E", 12], ["T", 9], ["A", 8], ["O", 8], ["I", 7], ["N", 7], ["S", 6], ["H", 6],
  ["R", 6], ["D", 4], ["L", 4], ["U", 3], ["C", 3], ["M", 3], ["W", 2], ["F", 2],
  ["G", 2], ["Y", 2], ["P", 2], ["B", 1.5], ["V", 1], ["K", 1], ["J", 0.5],
  ["X", 0.5], ["Q", 0.3], ["Z", 0.3],
];
const LETTER_BAG = [];
for (const [letter, weight] of LETTER_WEIGHTS) {
  const count = Math.round(weight * 10);
  for (let i = 0; i < count; i += 1) LETTER_BAG.push(letter);
}

/** One random letter, weighted toward the letters English words use most. */
export function randomLetter(rng) {
  return pick(rng, LETTER_BAG);
}

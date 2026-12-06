// The compass: eight directions, one per word. The compass names the
// direction the next word must run in, then spins to a new one.
export const DIRECTIONS = [
  { name: "NORTH", short: "N", dx: 0, dy: -1, deg: 0, arrow: "↑" },
  { name: "NORTH-EAST", short: "NE", dx: 1, dy: -1, deg: 45, arrow: "↗" },
  { name: "EAST", short: "E", dx: 1, dy: 0, deg: 90, arrow: "→" },
  { name: "SOUTH-EAST", short: "SE", dx: 1, dy: 1, deg: 135, arrow: "↘" },
  { name: "SOUTH", short: "S", dx: 0, dy: 1, deg: 180, arrow: "↓" },
  { name: "SOUTH-WEST", short: "SW", dx: -1, dy: 1, deg: 225, arrow: "↙" },
  { name: "WEST", short: "W", dx: -1, dy: 0, deg: 270, arrow: "←" },
  { name: "NORTH-WEST", short: "NW", dx: -1, dy: -1, deg: 315, arrow: "↖" },
];

/** A random direction, never the one just used. */
export function spinDirection(rng, exclude) {
  const choices = DIRECTIONS.filter((d) => d !== exclude);
  return choices[Math.floor(rng() * choices.length)];
}

/** The direction whose step is (dx, dy), or null. */
export function directionFor(dx, dy) {
  return DIRECTIONS.find((d) => d.dx === dx && d.dy === dy) ?? null;
}

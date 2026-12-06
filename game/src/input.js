// Input: mouse drag, click-click, and keyboard — every way to play.
// A selection is always a straight line in the compass direction, so the
// player can never trace the wrong way; the game only judges the word.
//
// One gesture is either a drag (press, move, release) or a click (press and
// release on one tile). The two never fire twice for the same gesture:
// mouseup handles the drag, the click event handles the click, and a flag
// keeps the click from running after a drag.
import { anchorAt, extendSelection, shrinkSelection, cancelSelection, submitSelection, lineFrom } from "./game.js";
import { renderAll, renderBoard, renderMessage } from "./render.js";

/** Which tile an event is on, or null. */
function tileFromEvent(event) {
  const tile = event.target.closest("[data-row]");
  if (tile === null) return null;
  return { row: Number(tile.dataset.row), col: Number(tile.dataset.col) };
}

/** The cells of a drag from `start` to `to`, or null when it is not a
 *  straight line in the compass direction. */
function dragSelection(game, start, to) {
  const dr = to.row - start.row;
  const dc = to.col - start.col;
  const stepR = Math.sign(dr);
  const stepC = Math.sign(dc);
  if (stepR !== game.direction.dy || stepC !== game.direction.dx) return null;
  const len = Math.max(Math.abs(dr), Math.abs(dc)) + 1;
  if (len < 1 || len > 6) return null;
  return lineFrom(game, start, len);
}

/** Wire mouse and keyboard to `game`. */
export function bindInput(game) {
  const board = document.getElementById("board");
  let dragging = false;
  let dragStart = null;
  let moved = false;
  let suppressClick = false;

  board.addEventListener("mousedown", (event) => {
    if (game.screen !== "play") return;
    const tile = tileFromEvent(event);
    if (tile === null) return;
    dragging = true;
    moved = false;
    dragStart = tile;
    anchorAt(game, tile.row, tile.col);
    renderBoard(game);
    event.preventDefault();
  });

  board.addEventListener("mouseover", (event) => {
    if (!dragging || dragStart === null || game.screen !== "play") return;
    const tile = tileFromEvent(event);
    if (tile === null) return;
    const cells = dragSelection(game, dragStart, tile);
    if (cells !== null && cells.length !== game.selected.length) {
      moved = true;
      game.selected = cells;
      game.cursor = tile;
      renderBoard(game);
    }
  });

  /** Finish a drag: a moved gesture submits or cancels; a still press is a click. */
  function finishDrag() {
    if (!dragging) return;
    dragging = false;
    suppressClick = moved;
    if (game.screen !== "play") {
      dragStart = null;
      return;
    }
    if (!moved) {
      dragStart = null;
      return; // plain click: the click event takes it from here
    }
    if (game.selected.length >= 3) {
      submitSelection(game);
    } else {
      game.message = "Too short — trace at least 3 letters to the " + game.direction.name + ".";
      game.messageKind = "bad";
      cancelSelection(game);
    }
    dragStart = null;
    renderAll(game);
  }

  board.addEventListener("mouseup", () => finishDrag());
  document.addEventListener("mouseup", () => finishDrag());

  // Click-click: click a start tile, then click the end tile of the line.
  board.addEventListener("click", (event) => {
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    if (game.screen !== "play") return;
    const tile = tileFromEvent(event);
    if (tile === null) return;
    if (game.anchored === null) {
      anchorAt(game, tile.row, tile.col);
      renderBoard(game);
      return;
    }
    const cells = dragSelection(game, game.anchored, tile);
    if (cells === null) {
      // A click elsewhere re-anchors instead of doing nothing.
      anchorAt(game, tile.row, tile.col);
      renderBoard(game);
      return;
    }
    game.selected = cells;
    if (game.selected.length >= 3) submitSelection(game);
    renderAll(game);
  });

  document.addEventListener("keydown", (event) => {
    if (game.screen !== "play" && (event.key === "Enter" || event.key === " ")) {
      window.__compassStart();
      event.preventDefault();
      return;
    }
    if (game.screen !== "play") return;
    const dirKeys = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (event.key in dirKeys) {
      const [dr, dc] = dirKeys[event.key];
      // The compass arrow extends the word. For a diagonal wind, either of
      // its two component arrows extends the word one step diagonally, so
      // every direction is playable from the keyboard.
      const alongRow = dr === game.direction.dy && dc === 0;
      const alongCol = dr === 0 && dc === game.direction.dx;
      if (game.anchored !== null && (alongRow || alongCol)) {
        extendSelection(game);
      } else if (game.anchored === null) {
        // No word started: the arrows move the cursor.
        const row = Math.max(0, Math.min(5, game.cursor.row + dr));
        const col = Math.max(0, Math.min(5, game.cursor.col + dc));
        game.cursor = { row, col };
      }
      renderBoard(game);
      event.preventDefault();
      return;
    }
    if (event.key === "Enter") {
      if (game.anchored === null) {
        anchorAt(game, game.cursor.row, game.cursor.col);
      } else if (game.selected.length >= 3) {
        submitSelection(game);
      } else {
        game.message = "Too short — trace at least 3 letters to the " + game.direction.name + ".";
        game.messageKind = "bad";
        cancelSelection(game);
      }
      renderAll(game);
      event.preventDefault();
      return;
    }
    if (event.key === "Backspace") {
      if (!shrinkSelection(game)) cancelSelection(game);
      renderBoard(game);
      event.preventDefault();
      return;
    }
    if (event.key === "Escape") {
      cancelSelection(game);
      renderBoard(game);
      renderMessage(game);
      event.preventDefault();
    }
  });
}

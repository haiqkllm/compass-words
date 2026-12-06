// Drawing: every pixel on screen comes from here. game.js owns the rules;
// this module only turns the state into DOM, and updates the clock.
import { SIZE } from "./board.js";
import { DIRECTIONS } from "./compass.js";
import { ROUND_SECONDS } from "./game.js";

let els = null;

/** Grab the page's elements once, then render into them. */
export function bindElements() {
  els = {
    time: document.getElementById("time"),
    timeBar: document.getElementById("timebar-fill"),
    score: document.getElementById("score"),
    count: document.getElementById("count"),
    compassArrow: document.getElementById("compass-arrow"),
    compassLabel: document.getElementById("compass-label"),
    compassWord: document.getElementById("compass-word"),
    board: document.getElementById("board"),
    message: document.getElementById("message"),
    found: document.getElementById("found"),
    overlay: document.getElementById("overlay"),
    startBtn: document.getElementById("start-btn"),
    againBtn: document.getElementById("again-btn"),
  };
  return els;
}

/** The whole screen, after any state change bigger than a clock tick. */
export function renderAll(game) {
  renderHud(game);
  renderCompass(game);
  renderBoard(game);
  renderMessage(game);
  renderFound(game);
  renderOverlay(game);
}

/** Score, timer, word count — the numbers in the header. */
export function renderHud(game) {
  els.score.textContent = String(game.score);
  els.count.textContent = String(game.found.length);
  renderClock(game);
}

/** Only the clock: called ten times a second while a round runs. */
export function renderClock(game) {
  const seconds = Math.ceil(game.timeLeft);
  els.time.textContent = String(seconds);
  const pct = Math.max(0, Math.min(100, (game.timeLeft / ROUND_SECONDS) * 100));
  els.timeBar.style.width = pct + "%";
  els.timeBar.classList.toggle("low", game.timeLeft <= 10);
}

/** The compass dial: arrow pointing the way, name of the direction.
 *  The arrow is always the same up-arrow glyph, turned by the direction's
 *  degrees — the glyph itself must not also point a way. */
export function renderCompass(game) {
  const dir = game.direction;
  els.compassArrow.style.transform = `rotate(${dir.deg}deg)`;
  els.compassArrow.textContent = "↑";
  els.compassLabel.textContent = dir.name;
  els.compassWord.textContent = "Next word runs " + dir.name;
}

/** The 6 by 6 board of letter tiles. */
export function renderBoard(game) {
  const selected = new Set(game.selected.map((c) => c.row + "," + c.col));
  const onLine = new Set();
  if (game.anchored !== null && game.screen === "play") {
    let r = game.anchored.row;
    let c = game.anchored.col;
    while (r >= 0 && r < SIZE && c >= 0 && c < SIZE) {
      onLine.add(r + "," + c);
      r += game.direction.dy;
      c += game.direction.dx;
    }
  }
  let html = "";
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      const key = row + "," + col;
      const classes = ["tile"];
      if (selected.has(key)) classes.push("selected");
      else if (onLine.has(key)) classes.push("online");
      if (game.cursor.row === row && game.cursor.col === col) classes.push("cursor");
      html += `<button type="button" class="${classes.join(" ")}" data-row="${row}" data-col="${col}" aria-label="Row ${row + 1}, column ${col + 1}, letter ${game.grid[row][col]}">${game.grid[row][col]}</button>`;
    }
  }
  els.board.innerHTML = html;
}

/** The feedback line under the board: what just happened, and what to do next. */
export function renderMessage(game) {
  els.message.textContent = game.message;
  els.message.className = "message " + game.messageKind;
}

/** The list of words found this round, newest first. */
export function renderFound(game) {
  if (game.found.length === 0) {
    els.found.innerHTML = `<li class="empty">No words yet — trace your first one!</li>`;
    return;
  }
  els.found.innerHTML = game.found
    .slice(-8)
    .reverse()
    .map((entry) => `<li><span class="word">${entry.word}</span><span class="pts">+${entry.points}</span></li>`)
    .join("");
}

/** The title screen before a round, and the results screen after one. */
export function renderOverlay(game) {
  if (game.screen === "title") {
    els.overlay.className = "overlay show";
    els.overlay.innerHTML = `
      <div class="panel">
        <p class="kicker">A WORD GAME IN 90 SECONDS</p>
        <h1>COMPASS<br>WORDS</h1>
        <p class="tagline">Trace words the wind points to.</p>
        <ol class="rules">
          <li><b>Watch the compass.</b> It points the way the next word must run: north, south-east, any of the 8 winds.</li>
          <li><b>Trace a straight line</b> of 3–6 letters in that direction — drag with the mouse, or use the arrow keys and Enter.</li>
          <li><b>Real words score.</b> Rare letters pay more: J and X are worth 8, Q and Z are worth 10.</li>
          <li><b>Find as many as you can</b> before the 90 seconds run out. Every word you find spins the compass to a new wind.</li>
        </ol>
        <button type="button" class="big-btn" id="start-btn">▶&nbsp; Start the round</button>
        <p class="hint">Mouse: drag along the line &nbsp;·&nbsp; Keyboard: arrows move, Enter starts &amp; submits, Esc cancels</p>
      </div>`;
    document.getElementById("start-btn").addEventListener("click", () => window.__compassStart());
    return;
  }
  if (game.screen === "end") {
    const best = game.bestWord === null ? "—" : game.bestWord.word + " (+" + game.bestWord.points + ")";
    const words = game.found.length === 0
      ? "<li class=\"empty\">No words this time — the wind was unkind.</li>"
      : game.found.map((entry) => `<li><span class="word">${entry.word}</span><span class="pts">+${entry.points}</span></li>`).join("");
    els.overlay.className = "overlay show";
    els.overlay.innerHTML = `
      <div class="panel">
        <p class="kicker">TIME'S UP — YOUR ROUND</p>
        <h1 class="final-score">${game.score} <span>points</span></h1>
        <p class="tagline">${game.found.length} word${game.found.length === 1 ? "" : "s"} found &nbsp;·&nbsp; Best word: <b>${best}</b></p>
        <ol class="found-list">${words}</ol>
        <button type="button" class="big-btn" id="again-btn">↻&nbsp; Play again</button>
        <p class="hint">Tip: long words with rare letters pay the most — a 6-letter word with a Q or Z can be worth 20+ points.</p>
      </div>`;
    document.getElementById("again-btn").addEventListener("click", () => window.__compassStart());
    return;
  }
  els.overlay.className = "overlay";
  els.overlay.innerHTML = "";
}

/** The eight compass points around the dial, placed once at load. */
export function buildDial() {
  const dial = document.getElementById("compass-dial");
  let html = `<div class="dial-ring"></div><div class="dial-arrow" id="compass-arrow">↑</div>`;
  for (const dir of DIRECTIONS) {
    const angle = ((dir.deg - 90) * Math.PI) / 180;
    const x = 50 + 42 * Math.cos(angle);
    const y = 50 + 42 * Math.sin(angle);
    html += `<span class="dial-label" style="left:${x}%;top:${y}%">${dir.short}</span>`;
  }
  dial.innerHTML = html;
}

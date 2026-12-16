// The Clockwork Conservatory — a spot-the-difference tour of sixteen
// glasshouse rooms. Boot, game state, input routing and the frame loop.
// The hook: a wrong click winds the conservatory clock back five seconds,
// but one still-hidden difference glints for a blink. Mistakes teach.

import { SCENES, TOTAL_DIFFS } from "./scenes.js";
import { buildRoom, panelObject } from "./differences.js";
import { VIEW, PANELS, drawHud, drawPanels, drawFooter, drawGallery, drawWinCard } from "./hud-screens.js";
import { Sound } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const params = new URLSearchParams(location.search);

const roomCache = new Map();
function roomAt(index) {
  if (!roomCache.has(index)) {
    const room = buildRoom(index);
    room.index = index;
    room.shownObject = (obj, side) => panelObject(room, obj, side);
    roomCache.set(index, room);
  }
  return roomCache.get(index);
}

const game = {
  screen: "play",           // play | gallery | win
  level: 0,
  room: roomAt(0),
  found: new Set(),
  score: 0,
  roomScore: 0,
  streak: 0,
  mistakes: 0,
  hintsUsed: 0,
  elapsed: 0,
  startedAt: performance.now(),
  penaltySeconds: 0,
  hint: null,               // {id, until}
  hintReadyAt: 0,
  glint: null,              // {id, until}
  wrongMarks: [],
  particles: [],
  completed: {},            // level -> stars
  lastStars: 0,
  now: performance.now(),
  cursor: { x: 0.5, y: 0.5, visible: false },
  demo: params.has("demo"),
};
let buttons = [];

function announce(text) { statusEl.textContent = text; }

function startRoom(level, keepScore = true) {
  game.level = level;
  game.room = roomAt(level);
  game.found = new Set();
  game.streak = 0;
  game.mistakes = 0;
  game.hintsUsed = 0;
  game.roomScore = 0;
  game.penaltySeconds = 0;
  game.hint = null;
  game.glint = null;
  game.wrongMarks = [];
  game.particles = [];
  game.hintReadyAt = 0;
  game.startedAt = performance.now();
  game.elapsed = 0;
  if (!keepScore) { game.score = 0; game.completed = {}; }
  game.screen = "play";
  announce(`${game.room.scene.name}. Find ${game.room.diffs.length} differences.`);
}

function starsForRoom() {
  let stars = 1;
  if (game.elapsed <= game.room.scene.par) stars++;
  if (game.mistakes <= 2 && game.hintsUsed === 0) stars++;
  return stars;
}

function completeRoom() {
  const timeBonus = Math.max(0, Math.round((game.room.scene.par - game.elapsed) * 2));
  game.roomScore += timeBonus;
  game.score += timeBonus;
  game.lastStars = starsForRoom();
  game.completed[game.level] = Math.max(game.completed[game.level] || 0, game.lastStars);
  game.screen = "win";
  Sound.roomComplete();
  announce(`${game.room.scene.name} cleared with ${game.lastStars} stars.`);
}

function burst(diff) {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    game.particles.push({
      x: diff.x, y: diff.y,
      vx: Math.cos(a) * 0.055, vy: Math.sin(a) * 0.075,
      hue: 42 + (i % 4) * 14, born: game.now,
    });
  }
}

function unfoundDiffs() {
  return game.room.diffs.filter((d) => !game.found.has(d.id));
}

function tryFind(nx, ny) {
  const hit = unfoundDiffs().find(
    (d) => Math.hypot(d.x - nx, (d.y - ny) * 1.06) <= Math.max(d.r, 0.052),
  );
  if (hit) {
    game.found.add(hit.id);
    game.streak++;
    const gain = 100 + Math.min(game.streak - 1, 8) * 25;
    game.score += gain;
    game.roomScore += gain;
    burst(hit);
    Sound.found(game.streak);
    const left = game.room.diffs.length - game.found.size;
    announce(left ? `Found. ${left} remaining.` : "All differences found.");
    if (left === 0) setTimeout(completeRoom, 650);
    return true;
  }
  // A mistake: the clock winds back, the streak breaks — and one hidden
  // difference glints, so the error itself teaches the eye where to look.
  game.mistakes++;
  game.streak = 0;
  game.penaltySeconds += 5;
  game.score = Math.max(0, game.score - 50);
  game.roomScore -= 50;
  game.wrongMarks.push({ x: nx, y: ny, until: game.now + 700 });
  const secrets = unfoundDiffs();
  if (secrets.length) {
    const pick = secrets[Math.floor(Math.random() * secrets.length)];
    game.glint = { id: pick.id, until: game.now + 1100 };
  }
  Sound.mistake();
  announce("Not a difference. The clock winds back five seconds; something glinted.");
  return false;
}

function useHint() {
  if (game.screen !== "play" || game.now < game.hintReadyAt) return;
  const secrets = unfoundDiffs();
  if (!secrets.length) return;
  const pick = secrets[Math.floor(Math.random() * secrets.length)];
  game.hint = { id: pick.id, until: game.now + 2600 };
  game.hintReadyAt = game.now + 20000;
  game.hintsUsed++;
  game.score = Math.max(0, game.score - 150);
  game.roomScore -= 150;
  Sound.hint();
  announce("A hint rings one hidden difference.");
}

function pressButton(id, level) {
  Sound.unlock();
  if (id === "hint") useHint();
  else if (id === "gallery") { game.screen = "gallery"; Sound.click(); }
  else if (id === "room") startRoom(level);
  else if (id === "next") {
    if (game.level < 15) startRoom(game.level + 1);
    else game.screen = "gallery";
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
  };
}

canvas.addEventListener("pointerdown", (event) => {
  Sound.unlock();
  const p = canvasPoint(event);
  const button = buttons.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
  if (button) { pressButton(button.id, button.level); return; }
  if (game.screen !== "play") return;
  for (const panel of PANELS) {
    if (p.x >= panel.x && p.x <= panel.x + panel.w && p.y >= panel.y && p.y <= panel.y + panel.h) {
      tryFind((p.x - panel.x) / panel.w, (p.y - panel.y) / panel.h);
      return;
    }
  }
});

window.addEventListener("keydown", (event) => {
  Sound.unlock();
  const key = event.key.toLowerCase();
  if (key === "h") useHint();
  else if (key === "g") game.screen = game.screen === "gallery" ? "play" : "gallery";
  else if (key === "m") announce(Sound.toggleMute() ? "Muted." : "Sound on.");
  else if (key === "n" && game.screen === "win") pressButton("next");
  else if (key === "r" && game.screen === "play") startRoom(game.level);
  else if (key.startsWith("arrow")) {
    game.cursor.visible = true;
    const step = event.shiftKey ? 0.02 : 0.055;
    if (key === "arrowleft") game.cursor.x = Math.max(0.02, game.cursor.x - step);
    if (key === "arrowright") game.cursor.x = Math.min(0.98, game.cursor.x + step);
    if (key === "arrowup") game.cursor.y = Math.max(0.02, game.cursor.y - step);
    if (key === "arrowdown") game.cursor.y = Math.min(0.98, game.cursor.y + step);
    event.preventDefault();
  } else if ((key === "enter" || key === " ") && game.screen === "play") {
    tryFind(game.cursor.x, game.cursor.y);
    event.preventDefault();
  }
});

function fitCanvas() {
  const scale = Math.min(innerWidth / VIEW.w, innerHeight / VIEW.h);
  canvas.style.width = `${Math.floor(VIEW.w * scale)}px`;
  canvas.style.height = `${Math.floor(VIEW.h * scale)}px`;
}
window.addEventListener("resize", fitCanvas);
fitCanvas();

// Screenshot/demo states (?demo=cover|hint|gallery|win): real game code,
// pre-played to the moment worth showing.
function applyDemo() {
  const demo = params.get("demo");
  if (!demo) return;
  const preFind = (level, count, score, elapsed, streak) => {
    startRoom(level);
    game.room.diffs.slice(0, count).forEach((d) => game.found.add(d.id));
    game.score = score;
    game.roomScore = score;
    game.streak = streak;
    game.elapsed = elapsed;
    game.startedAt = performance.now() - elapsed * 1000;
  };
  if (demo === "cover") preFind(0, 3, 1450, 74, 3);
  else if (demo === "hint") {
    preFind(11, 5, 6820, 131, 2);
    const secret = unfoundDiffs()[1] || unfoundDiffs()[0];
    game.hint = { id: secret.id, until: performance.now() + 60000 };
    game.hintReadyAt = performance.now() + 14000;
    game.hintsUsed = 1;
  } else if (demo === "gallery") {
    startRoom(6);
    game.score = 8940;
    [3, 3, 2, 3, 2, 3].forEach((stars, i) => { game.completed[i] = stars; });
    game.screen = "gallery";
  } else if (demo === "win") {
    preFind(7, SCENES[7].diffs, 7240, 168, 6);
    game.roomScore = 1240;
    game.mistakes = 1;
    game.hintsUsed = 0;
    game.lastStars = 3;
    game.completed[7] = 3;
    game.screen = "win";
  }
}
applyDemo();

function drawCursor() {
  if (!game.cursor.visible || game.screen !== "play") return;
  for (const panel of PANELS) {
    const cx = panel.x + game.cursor.x * panel.w;
    const cy = panel.y + game.cursor.y * panel.h;
    ctx.strokeStyle = "rgba(140,240,255,0.95)";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, 20, 0, 7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 28, cy); ctx.lineTo(cx - 12, cy);
    ctx.moveTo(cx + 12, cy); ctx.lineTo(cx + 28, cy);
    ctx.moveTo(cx, cy - 28); ctx.lineTo(cx, cy - 12);
    ctx.moveTo(cx, cy + 12); ctx.lineTo(cx, cy + 28);
    ctx.stroke();
  }
}

function frame() {
  game.now = performance.now();
  if (game.screen === "play" && !game.demo) {
    game.elapsed = (game.now - game.startedAt) / 1000 + game.penaltySeconds;
  }
  buttons = [];
  ctx.fillStyle = "#101a16";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  if (game.screen === "gallery") {
    drawGallery(ctx, game, buttons, roomAt);
  } else {
    drawHud(ctx, game, buttons);
    drawPanels(ctx, game);
    drawFooter(ctx, game);
    drawCursor();
    if (game.screen === "win") drawWinCard(ctx, game, buttons);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

console.log(`The Clockwork Conservatory: ${SCENES.length} rooms, ${TOTAL_DIFFS} differences.`);

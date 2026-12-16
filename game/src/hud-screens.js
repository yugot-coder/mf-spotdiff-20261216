// Everything drawn around the two pictures: the top HUD (room name, the big
// remaining counter, score, clock, streak, hint button), difference markers
// and glints, the gallery map of all sixteen rooms, and the room-complete
// card. Buttons register their rectangles so main.js can route clicks.

import { SCENES, TOTAL_DIFFS } from "./scenes.js";
import { paintBackdrop } from "./paint-backdrop.js";
import { paintRoomPanel } from "./paint-objects.js";

export const VIEW = { w: 1280, h: 800 };
export const PANELS = [
  { x: 24, y: 96, w: 600, h: 636 },
  { x: 656, y: 96, w: 600, h: 636 },
];

const INK = "#f3ecd9";
const GOLD = "#ffd97a";
const FONT = "Georgia, 'Times New Roman', serif";
const SANS = "'Segoe UI', system-ui, sans-serif";

export function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function pill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
}

export function drawHud(ctx, game, buttons) {
  ctx.fillStyle = "#16241d";
  ctx.fillRect(0, 0, VIEW.w, 84);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 84, VIEW.w, 3);

  ctx.textAlign = "left";
  ctx.fillStyle = GOLD;
  ctx.font = `700 15px ${SANS}`;
  ctx.fillText(`THE CLOCKWORK CONSERVATORY · ROOM ${game.level + 1} OF 16`, 26, 30);
  ctx.fillStyle = INK;
  ctx.font = `700 30px ${FONT}`;
  ctx.fillText(game.room.scene.name, 26, 64);

  // The counter the whole hunt hangs on: huge, centred, unmissable.
  const remaining = game.room.diffs.length - game.found.size;
  pill(ctx, 490, 8, 300, 50, remaining === 0 ? "#2e7d4f" : "#24382c");
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(490, 8, 300, 50, 25); ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = GOLD;
  ctx.font = `800 32px ${SANS}`;
  ctx.fillText(`${remaining} REMAINING`, 640, 43);

  ctx.textAlign = "right";
  ctx.fillStyle = INK;
  ctx.font = `700 24px ${SANS}`;
  ctx.fillText(`★ ${game.score}`, 1010, 38);
  ctx.font = `600 19px ${SANS}`;
  ctx.fillStyle = game.elapsed > game.room.scene.par ? "#ff9d7a" : "#bcd6c4";
  ctx.fillText(`⏱ ${formatClock(game.elapsed)} / par ${formatClock(game.room.scene.par)}`, 1010, 66);
  if (game.streak > 1) {
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffb37a";
    ctx.font = `800 17px ${SANS}`;
    ctx.fillText(`🔥 streak ×${game.streak} · +${100 + Math.min(game.streak, 8) * 25} next find`, 640, 78);
  }

  // Hint button with its cooldown sweep and score cost.
  const hintReady = game.now >= game.hintReadyAt && remaining > 0;
  const bx = 1030, by = 14, bw = 104, bh = 56;
  pill(ctx, bx, by, bw, bh, hintReady ? "#8a6a2f" : "#33413a");
  if (!hintReady && remaining > 0) {
    const frac = 1 - (game.hintReadyAt - game.now) / 20000;
    ctx.fillStyle = "rgba(255,217,122,0.35)";
    ctx.beginPath(); ctx.roundRect(bx, by + bh * (1 - frac), bw, bh * frac, 12); ctx.fill();
  }
  ctx.fillStyle = INK;
  ctx.textAlign = "center";
  ctx.font = `700 20px ${SANS}`;
  ctx.fillText("💡 Hint", bx + bw / 2, by + 26);
  ctx.font = `600 13px ${SANS}`;
  ctx.fillText(remaining === 0 ? "room cleared" : hintReady ? "H · −150 pts" : `wait ${Math.max(1, Math.ceil((game.hintReadyAt - game.now) / 1000))}s`, bx + bw / 2, by + 46);
  buttons.push({ id: "hint", x: bx, y: by, w: bw, h: bh });

  const gx = 1146;
  pill(ctx, gx, by, 110, bh, "#24382c");
  ctx.strokeStyle = "rgba(255,217,122,0.6)"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(gx, by, 110, bh, 28); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = `700 19px ${SANS}`;
  ctx.fillText("🗺 Gallery", gx + 55, by + 26);
  ctx.font = `600 13px ${SANS}`;
  ctx.fillText("G · 16 rooms", gx + 55, by + 46);
  buttons.push({ id: "gallery", x: gx, y: by, w: 110, h: bh });
}

export function drawPanels(ctx, game) {
  for (let side = 0; side < 2; side++) {
    const p = PANELS[side];
    ctx.fillStyle = "#0d1712";
    ctx.beginPath(); ctx.roundRect(p.x - 4, p.y - 4, p.w + 8, p.h + 8, 14); ctx.fill();
    paintRoomPanel(ctx, game.room, side, p.x, p.y, p.w, p.h, paintBackdrop);
    ctx.strokeStyle = "rgba(243,236,217,0.75)";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(p.x, p.y, p.w, p.h, 10); ctx.stroke();
    ctx.fillStyle = "rgba(13,23,18,0.72)";
    pill(ctx, p.x + 12, p.y + 12, side === 0 ? 118 : 132, 30, "rgba(13,23,18,0.72)");
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.font = `700 16px ${SANS}`;
    ctx.fillText(side === 0 ? "◀ ORIGINAL" : "REARRANGED ▶", p.x + 12 + (side === 0 ? 59 : 66), p.y + 33);
    drawMarkers(ctx, game, p);
  }
  // centre divider with the keeper's key
  ctx.fillStyle = "#16241d";
  ctx.beginPath(); ctx.arc(640, 414, 26, 0, 7); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = GOLD;
  ctx.textAlign = "center";
  ctx.font = `700 24px ${SANS}`;
  ctx.fillText("🔑", 640, 423);
}

function markerRing(ctx, cx, cy, r, colour, width, dashed = false) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  if (dashed) ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  ctx.restore();
}

function drawMarkers(ctx, game, p) {
  for (const diff of game.room.diffs) {
    const cx = p.x + diff.x * p.w, cy = p.y + diff.y * p.h;
    const r = Math.max(26, diff.r * p.w);
    if (game.found.has(diff.id)) {
      markerRing(ctx, cx, cy, r, GOLD, 5);
      markerRing(ctx, cx, cy, r + 6, "rgba(255,217,122,0.45)", 2.5);
      ctx.fillStyle = GOLD;
      ctx.beginPath(); ctx.arc(cx + r * 0.72, cy - r * 0.72, 11, 0, 7); ctx.fill();
      ctx.fillStyle = "#3a2c10";
      ctx.font = `800 14px ${SANS}`;
      ctx.textAlign = "center";
      ctx.fillText("✓", cx + r * 0.72, cy - r * 0.72 + 5);
    } else if (game.glint && game.glint.id === diff.id && game.now < game.glint.until) {
      // The glint-on-mistake hook: a brief cyan shimmer betrays one secret.
      const pulse = 1 + Math.sin(game.now / 90) * 0.16;
      markerRing(ctx, cx, cy, r * pulse, "rgba(140,240,255,0.95)", 4, true);
      ctx.fillStyle = "rgba(190,250,255,0.95)";
      ctx.font = `700 20px ${SANS}`;
      ctx.textAlign = "center";
      ctx.fillText("✦", cx, cy - r - 8);
    } else if (game.hint && game.hint.id === diff.id && game.now < game.hint.until) {
      const t = Math.min(1, Math.max(0, (game.hint.until - game.now) / 2600));
      markerRing(ctx, cx, cy, r * (1.25 + Math.sin(game.now / 130) * 0.14), "#ff9de2", 5);
      markerRing(ctx, cx, cy, r * (2.1 - t * 0.8), "rgba(255,157,226,0.5)", 3, true);
      ctx.fillStyle = "#ffd3f2";
      ctx.font = `800 17px ${SANS}`;
      ctx.textAlign = "center";
      ctx.fillText("💡 HERE", cx, cy - r * 1.5);
    }
  }
  for (const mark of game.wrongMarks) {
    if (game.now > mark.until) continue;
    const a = (mark.until - game.now) / 700;
    const cx = p.x + mark.x * p.w, cy = p.y + mark.y * p.h;
    ctx.strokeStyle = `rgba(255,96,84,${a})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 13); ctx.lineTo(cx + 13, cy + 13);
    ctx.moveTo(cx + 13, cy - 13); ctx.lineTo(cx - 13, cy + 13);
    ctx.stroke();
    ctx.fillStyle = `rgba(255,170,150,${a})`;
    ctx.font = `800 16px ${SANS}`;
    ctx.textAlign = "center";
    ctx.fillText("clock −5s", cx, cy - 22);
  }
  for (const pt of game.particles) {
    const age = (game.now - pt.born) / 900;
    if (age > 1) continue;
    const cx = p.x + (pt.x + pt.vx * age) * p.w;
    const cy = p.y + (pt.y + pt.vy * age - age * age * 0.05) * p.h;
    ctx.fillStyle = `hsla(${pt.hue} 90% 72% / ${1 - age})`;
    ctx.beginPath(); ctx.arc(cx, cy, 4.5 * (1 - age) + 1, 0, 7); ctx.fill();
  }
}

export function drawFooter(ctx, game) {
  ctx.fillStyle = "#16241d";
  ctx.fillRect(0, 744, VIEW.w, 56);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 744, VIEW.w, 2);
  ctx.textAlign = "left";
  ctx.fillStyle = "#d9e6d2";
  ctx.font = `italic 17px ${FONT}`;
  ctx.fillText(`📖 ${game.room.scene.journal}`, 26, 770);
  ctx.textAlign = "right";
  ctx.fillStyle = "#9fb8a6";
  ctx.font = `600 14px ${SANS}`;
  ctx.fillText("click a difference · H hint · G gallery · arrows + Enter · M mute", 1254, 792);
  // found-progress pips under the counter's room
  const total = game.room.diffs.length;
  for (let i = 0; i < total; i++) {
    ctx.fillStyle = i < game.found.size ? GOLD : "rgba(243,236,217,0.25)";
    ctx.beginPath();
    ctx.arc(26 + i * 22, 790, 6, 0, 7);
    ctx.fill();
  }
}

export function drawGallery(ctx, game, buttons, buildRoom) {
  ctx.fillStyle = "#12201a";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.textAlign = "center";
  ctx.fillStyle = GOLD;
  ctx.font = `700 16px ${SANS}`;
  ctx.fillText("THE KEEPER'S TOUR · 16 ROOMS · " + TOTAL_DIFFS + " DIFFERENCES IN ALL", 640, 40);
  ctx.fillStyle = INK;
  ctx.font = `700 40px ${FONT}`;
  ctx.fillText("Gallery Map of the Clockwork Conservatory", 640, 82);
  const done = Object.keys(game.completed).length;
  ctx.font = `600 18px ${SANS}`;
  ctx.fillStyle = "#bcd6c4";
  ctx.fillText(`${done} of 16 rooms cleared · ★ ${game.score} · click any room to hunt there`, 640, 112);

  const cellW = 298, cellH = 148, gapX = 14, gapY = 12, x0 = 24, y0 = 128;
  SCENES.forEach((scene, i) => {
    const cx = x0 + (i % 4) * (cellW + gapX);
    const cy = y0 + Math.floor(i / 4) * (cellH + gapY);
    const room = buildRoom(i);
    ctx.save();
    ctx.beginPath(); ctx.roundRect(cx, cy, cellW, cellH - 34, 10); ctx.clip();
    // undistorted crop of the room's middle shelves, like a postcard
    paintRoomPanel(ctx, room, 0, cx, cy - 102, cellW, cellW * (636 / 600), paintBackdrop);
    ctx.restore();
    const stars = game.completed[i] || 0;
    const isCurrent = i === game.level && game.screen === "gallery";
    ctx.strokeStyle = stars ? GOLD : isCurrent ? "#8ce8c8" : "rgba(243,236,217,0.35)";
    ctx.lineWidth = stars || isCurrent ? 3 : 1.5;
    ctx.beginPath(); ctx.roundRect(cx, cy, cellW, cellH - 34, 10); ctx.stroke();
    ctx.textAlign = "left";
    ctx.fillStyle = INK;
    ctx.font = `700 17px ${FONT}`;
    ctx.fillText(`${i + 1}. ${scene.name}`, cx + 4, cy + cellH - 12);
    ctx.textAlign = "right";
    ctx.font = `600 14px ${SANS}`;
    ctx.fillStyle = stars ? GOLD : "#9fb8a6";
    ctx.fillText(stars ? `${"★".repeat(stars)}${"☆".repeat(3 - stars)} · ${scene.diffs} found` : `${scene.diffs} differences`, cx + cellW - 4, cy + cellH - 12);
    buttons.push({ id: "room", level: i, x: cx, y: cy, w: cellW, h: cellH });
  });
  ctx.textAlign = "center";
  ctx.fillStyle = "#9fb8a6";
  ctx.font = `600 15px ${SANS}`;
  ctx.fillText("Wrong clicks wind the clock back 5s — but one hidden difference glints. Mistakes teach.", 640, 788);
}

export function drawWinCard(ctx, game, buttons) {
  ctx.fillStyle = "rgba(8,16,12,0.62)";
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const cw = 620, ch = 470, cx = (VIEW.w - cw) / 2, cy = (VIEW.h - ch) / 2 - 10;
  ctx.fillStyle = "#1c2f24";
  ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 22); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = "center";
  const stars = game.lastStars;
  ctx.font = `64px ${SANS}`;
  ctx.fillStyle = GOLD;
  ctx.fillText("★".repeat(stars) + "☆".repeat(3 - stars), 640, cy + 92);
  ctx.fillStyle = INK;
  ctx.font = `700 42px ${FONT}`;
  ctx.fillText(`${game.room.scene.name} — Cleared!`, 640, cy + 148);
  ctx.font = `italic 18px ${FONT}`;
  ctx.fillStyle = "#cfe3d2";
  const next = SCENES[Math.min(game.level + 1, 15)];
  ctx.fillText(game.level < 15 ? `Next: ${next.name}` : "The whole glasshouse is in order again.", 640, cy + 182);

  const rows = [
    ["Differences found", `${game.room.diffs.length} / ${game.room.diffs.length}`],
    ["Time", `${formatClock(game.elapsed)}  (par ${formatClock(game.room.scene.par)})`],
    ["Mistakes · hints", `${game.mistakes} · ${game.hintsUsed}`],
    ["Room score", `+${game.roomScore}`],
    ["Tour score", `★ ${game.score}`],
  ];
  ctx.font = `600 20px ${SANS}`;
  rows.forEach(([label, value], i) => {
    const ry = cy + 228 + i * 36;
    ctx.textAlign = "left"; ctx.fillStyle = "#9fb8a6";
    ctx.fillText(label, cx + 90, ry);
    ctx.textAlign = "right"; ctx.fillStyle = INK;
    ctx.fillText(value, cx + cw - 90, ry);
  });

  const nextLabel = game.level < 15 ? "Next Room ▶  (N)" : "Gallery Map  (G)";
  pill(ctx, cx + 70, cy + ch - 76, 300, 52, "#8a6a2f");
  ctx.fillStyle = INK; ctx.textAlign = "center";
  ctx.font = `700 21px ${SANS}`;
  ctx.fillText(nextLabel, cx + 220, cy + ch - 42);
  buttons.push({ id: "next", x: cx + 70, y: cy + ch - 76, w: 300, h: 52 });
  pill(ctx, cx + 390, cy + ch - 76, 160, 52, "#24382c");
  ctx.strokeStyle = "rgba(255,217,122,0.6)"; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(cx + 390, cy + ch - 76, 160, 52, 26); ctx.stroke();
  ctx.fillStyle = INK;
  ctx.fillText("🗺 Gallery", cx + 470, cy + ch - 42);
  buttons.push({ id: "gallery", x: cx + 390, y: cy + ch - 76, w: 160, h: 52 });
}

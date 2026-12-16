// Paints a room's glasshouse shell: arched windows onto a painted sky,
// shelf planks the objects stand on, a tiled floor with a pond-rug, string
// lights and corner vines. Identical on both panels; only objects differ.

export function paintBackdrop(ctx, scene, roomIndex, x, y, w, h) {
  ctx.fillStyle = scene.wall;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "rgba(255,246,220,0.05)";
  ctx.fillRect(x, y, w, h * 0.34);
  ctx.fillStyle = "rgba(0,0,0,0.12)";
  ctx.fillRect(x, y + h * 0.68, w, h * 0.32);

  paintWindows(ctx, scene, roomIndex, x, y, w, h);
  paintFloor(ctx, scene, x, y, w, h);
  paintShelves(ctx, scene, x, y, w, h);
  paintStringLights(ctx, scene, x, y, w, h);
  paintVines(ctx, scene, roomIndex, x, y, w, h);
}

function archPath(ctx, cx, top, halfW, bottom) {
  ctx.beginPath();
  ctx.moveTo(cx - halfW, bottom);
  ctx.lineTo(cx - halfW, top + halfW);
  ctx.arc(cx, top + halfW, halfW, Math.PI, 0);
  ctx.lineTo(cx + halfW, bottom);
  ctx.closePath();
}

function paintWindows(ctx, scene, roomIndex, x, y, w, h) {
  const top = y + h * 0.045, bottom = y + h * 0.68, halfW = w * 0.135;
  for (let i = 0; i < 3; i++) {
    const cx = x + w * (0.2 + i * 0.3);
    ctx.save();
    archPath(ctx, cx, top, halfW, bottom);
    ctx.clip();
    // poster-flat sky in four bands: reads boldly when shrunk
    for (let band = 0; band < 4; band++) {
      ctx.fillStyle = band % 2 ? scene.sky[1] : scene.sky[0];
      ctx.globalAlpha = band === 0 ? 1 : 0.55 + band * 0.15;
      ctx.fillRect(cx - halfW, top + ((bottom - top) * band) / 4, halfW * 2, (bottom - top) / 4 + 1);
    }
    ctx.globalAlpha = 1;
    // sun or moon, offset per room so rooms feel like different hours
    const orbX = cx + halfW * (0.35 - (roomIndex % 3) * 0.3);
    const orbY = top + h * (0.1 + (roomIndex % 4) * 0.035);
    ctx.fillStyle = scene.accent;
    ctx.beginPath(); ctx.arc(orbX, orbY, w * 0.032, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.35;
    ctx.beginPath(); ctx.arc(orbX, orbY, w * 0.052, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
    // distant domes and hills in two silhouette layers
    for (const [lift, alpha] of [[0.16, 0.35], [0.07, 0.55]]) {
      ctx.fillStyle = scene.wall;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, bottom);
      for (let px = -1; px <= 1.01; px += 0.25) {
        const hillY = bottom - h * lift - Math.abs(Math.sin(px * 2.4 + roomIndex + i)) * h * 0.09;
        ctx.lineTo(cx + px * halfW, hillY);
      }
      ctx.lineTo(cx + halfW, bottom);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }
    // mullions
    ctx.strokeStyle = "rgba(20,26,22,0.55)";
    ctx.lineWidth = Math.max(2, w * 0.006);
    for (const fx of [-0.5, 0, 0.5]) {
      ctx.beginPath();
      ctx.moveTo(cx + fx * halfW, top);
      ctx.lineTo(cx + fx * halfW, bottom);
      ctx.stroke();
    }
    for (const fy of [0.3, 0.55]) {
      ctx.beginPath();
      ctx.moveTo(cx - halfW, top + (bottom - top) * fy);
      ctx.lineTo(cx + halfW, top + (bottom - top) * fy);
      ctx.stroke();
    }
    ctx.restore();
    archPath(ctx, cx, top, halfW, bottom);
    ctx.strokeStyle = "rgba(238,230,205,0.85)";
    ctx.lineWidth = Math.max(3, w * 0.009);
    ctx.stroke();
  }
}

function paintFloor(ctx, scene, x, y, w, h) {
  const floorY = y + h * 0.7;
  ctx.fillStyle = scene.floor;
  ctx.fillRect(x, floorY, w, h * 0.3);
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  ctx.fillRect(x, y + h * 0.87, w, h * 0.13);
  ctx.strokeStyle = "rgba(255,246,220,0.16)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {           // tile seams fanning out
    ctx.beginPath();
    ctx.moveTo(x + (w * i) / 8, floorY);
    ctx.lineTo(x + w * (0.5 + (i / 8 - 0.5) * 1.5), y + h);
    ctx.stroke();
  }
  for (const fy of [0.78, 0.87, 0.96]) {
    ctx.beginPath();
    ctx.moveTo(x, y + h * fy);
    ctx.lineTo(x + w, y + h * fy);
    ctx.stroke();
  }
  // the pond-rug: a still ellipse the front row stands around
  ctx.fillStyle = "rgba(120,190,205,0.5)";
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h * 0.9, w * 0.3, h * 0.055, 0, 0, 7);
  ctx.fill();
  ctx.strokeStyle = scene.accent;
  ctx.globalAlpha = 0.7;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.globalAlpha = 1;
}

function paintShelves(ctx, scene, x, y, w, h) {
  for (const fy of [0.415, 0.635]) {
    const sy = y + h * fy;
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.fillRect(x + w * 0.03, sy + h * 0.012, w * 0.94, h * 0.014);
    ctx.fillStyle = "#8a6844";
    ctx.fillRect(x + w * 0.03, sy, w * 0.94, h * 0.016);
    ctx.fillStyle = "#a67c52";
    ctx.fillRect(x + w * 0.03, sy, w * 0.94, h * 0.006);
    ctx.fillStyle = "#6e5236";
    for (const fx of [0.08, 0.5, 0.92]) {
      ctx.beginPath();
      ctx.moveTo(x + w * fx - w * 0.018, sy + h * 0.016);
      ctx.lineTo(x + w * fx + w * 0.018, sy + h * 0.016);
      ctx.lineTo(x + w * fx, sy + h * 0.055);
      ctx.closePath(); ctx.fill();
    }
  }
}

function paintStringLights(ctx, scene, x, y, w, h) {
  ctx.strokeStyle = "rgba(24,30,26,0.7)";
  ctx.lineWidth = 2;
  for (const [sag, lift] of [[0.075, 0.012], [0.06, 0.055]]) {
    ctx.beginPath();
    for (let t = 0; t <= 1.001; t += 0.05) {
      const px = x + w * (0.04 + t * 0.92);
      const py = y + h * (lift + Math.sin(t * Math.PI) * sag);
      t === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const t = 0.04 + i * 0.092;
      const px = x + w * (0.04 + t * 0.92);
      const py = y + h * (lift + Math.sin(t * Math.PI) * sag) + h * 0.014;
      ctx.fillStyle = i % 2 ? scene.accent : "#fff6da";
      ctx.beginPath(); ctx.arc(px, py, Math.max(2.5, w * 0.006), 0, 7); ctx.fill();
    }
  }
}

function paintVines(ctx, scene, roomIndex, x, y, w, h) {
  let seed = 1234 + roomIndex * 777;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const side of [0, 1]) {
    const baseX = side ? x + w * 0.985 : x + w * 0.015;
    for (let v = 0; v < 3; v++) {
      ctx.strokeStyle = "rgba(46,92,58,0.9)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      let px = baseX, py = y;
      ctx.moveTo(px, py);
      const len = h * (0.3 + rnd() * 0.3);
      for (let s2 = 1; s2 <= 6; s2++) {
        px = baseX + (side ? -1 : 1) * Math.sin(s2 * 1.3 + v) * w * 0.02;
        py = y + (len * s2) / 6;
        ctx.lineTo(px, py);
      }
      ctx.stroke();
      for (let leaf = 0; leaf < 7; leaf++) {
        const ly = y + (len * leaf) / 7 + rnd() * 8;
        const lx = baseX + (side ? -1 : 1) * (w * 0.012 + rnd() * w * 0.02);
        ctx.fillStyle = `hsl(${125 + rnd() * 30} 42% ${30 + rnd() * 18}%)`;
        ctx.beginPath();
        ctx.ellipse(lx, ly, w * 0.016, w * 0.008, (side ? -0.7 : 0.7) + rnd() * 0.5, 0, 7);
        ctx.fill();
      }
    }
  }
}

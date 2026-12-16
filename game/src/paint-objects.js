// Painters for every object that can stand, hang or flutter in a room.
// Each takes (ctx, obj, cx, cy, u): centre point and a unit size. Hue and
// variant come from the object, so a difference mutation (recolour, new
// variant, resize, flip) is visible exactly where the design says it is.

const C = (hue, sat, light, alpha = 1) => `hsla(${hue} ${sat}% ${light}% / ${alpha})`;

function leaf(ctx, x, y, len, angle, hue, light = 34) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = C(hue, 45, light);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.22, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.22, 0, 0);
  ctx.fill();
  ctx.strokeStyle = C(hue, 45, light - 12, 0.7);
  ctx.lineWidth = Math.max(1, len * 0.03);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(len * 0.95, 0); ctx.stroke();
  ctx.restore();
}

function pot(ctx, cx, baseY, u, hue) {
  ctx.fillStyle = C(hue, 52, 42);
  ctx.beginPath();
  ctx.moveTo(cx - u * 0.3, baseY - u * 0.34);
  ctx.lineTo(cx + u * 0.3, baseY - u * 0.34);
  ctx.lineTo(cx + u * 0.22, baseY);
  ctx.lineTo(cx - u * 0.22, baseY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = C(hue, 55, 52);
  ctx.fillRect(cx - u * 0.34, baseY - u * 0.44, u * 0.68, u * 0.12);
  ctx.fillStyle = C(hue, 40, 30, 0.55);
  ctx.fillRect(cx - u * 0.26, baseY - u * 0.2, u * 0.52, u * 0.07);
}

function flowerHead(ctx, cx, cy, r, hue, petals) {
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ctx.fillStyle = C(hue, 72, 66);
    ctx.beginPath();
    ctx.ellipse(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, r * 0.52, r * 0.3, a, 0, 7);
    ctx.fill();
  }
  ctx.fillStyle = C(45, 90, 58);
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.34, 0, 7); ctx.fill();
  ctx.fillStyle = C(35, 85, 45);
  ctx.beginPath(); ctx.arc(cx, cy, r * 0.16, 0, 7); ctx.fill();
}

const PAINTERS = {
  fern(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (i - 4) * 0.34;
      leaf(ctx, cx, baseY - u * 0.3, u * (0.75 - Math.abs(i - 4) * 0.07), a, 128 + o.variant * 14, 32 + (i % 3) * 6);
    }
    pot(ctx, cx, baseY, u, 18);
  },
  flowerPot(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    ctx.strokeStyle = C(130, 40, 30);
    ctx.lineWidth = u * 0.045;
    const heads = 3 + o.variant;
    for (let i = 0; i < heads; i++) {
      const hx = cx + (i - (heads - 1) / 2) * u * 0.3;
      const hy = cy - u * (0.28 + (i % 2) * 0.16);
      ctx.beginPath(); ctx.moveTo(cx, baseY - u * 0.35); ctx.quadraticCurveTo(hx, cy, hx, hy); ctx.stroke();
      leaf(ctx, cx + (hx - cx) * 0.5, cy + u * 0.05, u * 0.3, hx < cx ? 2.7 : 0.45, 132, 36);
      flowerHead(ctx, hx, hy, u * 0.2, o.hue, 5 + o.variant * 2);
    }
    pot(ctx, cx, baseY, u, o.hue + 160);
  },
  orchid(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    ctx.strokeStyle = C(135, 38, 32);
    ctx.lineWidth = u * 0.04;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - u * 0.35);
    ctx.quadraticCurveTo(cx + o.flip * u * 0.1, cy - u * 0.3, cx + o.flip * u * 0.34, cy - u * 0.52);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      const hx = cx + o.flip * u * (0.06 + t * 0.3);
      const hy = cy - u * (0.3 + t * 0.24);
      flowerHead(ctx, hx, hy, u * (0.17 - t * 0.03), o.hue, 5);
    }
    leaf(ctx, cx, baseY - u * 0.32, u * 0.55, -0.5, 140, 30);
    leaf(ctx, cx, baseY - u * 0.32, u * 0.5, Math.PI + 0.5, 140, 36);
    pot(ctx, cx, baseY, u * 0.92, 265);
  },
  cactus(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    ctx.fillStyle = C(142, 38, 34);
    const body = (bx, by, bw, bh) => {
      ctx.beginPath();
      ctx.roundRect(bx - bw / 2, by - bh, bw, bh, bw / 2);
      ctx.fill();
    };
    body(cx, baseY - u * 0.3, u * 0.34, u * 0.85);
    body(cx - u * 0.3, baseY - u * 0.62, u * 0.17, u * 0.42);
    body(cx + u * 0.3, baseY - u * 0.5, u * 0.17, u * 0.34);
    ctx.strokeStyle = C(142, 40, 48, 0.8);
    ctx.lineWidth = u * 0.03;
    for (const fx of [-0.09, 0, 0.09]) {
      ctx.beginPath();
      ctx.moveTo(cx + u * fx, baseY - u * 1.08);
      ctx.lineTo(cx + u * fx, baseY - u * 0.36);
      ctx.stroke();
    }
    if (o.variant !== 1) flowerHead(ctx, cx, baseY - u * 1.18, u * 0.15, o.hue, 6);
    pot(ctx, cx, baseY, u, 28);
  },
  mushroom(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    const shroom = (sx, sy, s) => {
      ctx.fillStyle = C(40, 45, 86);
      ctx.beginPath();
      ctx.moveTo(sx - u * 0.11 * s, sy);
      ctx.quadraticCurveTo(sx, sy - u * 0.34 * s, sx + u * 0.11 * s, sy);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = C(o.hue, 62, 52);
      ctx.beginPath();
      ctx.arc(sx, sy - u * 0.3 * s, u * 0.3 * s, Math.PI, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,250,238,0.92)";
      for (const [dx, dy, r] of [[-0.15, -0.42, 0.055], [0.02, -0.52, 0.07], [0.17, -0.4, 0.045]]) {
        ctx.beginPath();
        ctx.arc(sx + u * dx * s, sy + u * dy * s, u * r * s, 0, 7);
        ctx.fill();
      }
    };
    shroom(cx, baseY, 1.15);
    shroom(cx - u * 0.34, baseY, 0.7);
    if (o.variant === 2) shroom(cx + u * 0.36, baseY, 0.55);
    ctx.fillStyle = C(120, 40, 30);
    ctx.beginPath(); ctx.ellipse(cx, baseY + u * 0.02, u * 0.48, u * 0.09, 0, 0, 7); ctx.fill();
  },
  lantern(ctx, o, cx, cy, u) {
    ctx.strokeStyle = "rgba(30,34,30,0.85)";
    ctx.lineWidth = u * 0.035;
    ctx.beginPath(); ctx.moveTo(cx, cy - u * 0.95); ctx.lineTo(cx, cy - u * 0.42); ctx.stroke();
    ctx.fillStyle = C(o.hue, 95, 72, 0.16);
    ctx.beginPath(); ctx.arc(cx, cy, u * 0.72, 0, 7); ctx.fill();
    ctx.fillStyle = C(o.hue, 95, 72, 0.2);
    ctx.beginPath(); ctx.arc(cx, cy, u * 0.48, 0, 7); ctx.fill();
    ctx.fillStyle = C(o.hue, 85, 62);
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.3, u * 0.4, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = C(o.hue, 70, 42);
    ctx.lineWidth = u * 0.03;
    for (const fx of [-0.18, 0, 0.18]) {
      ctx.beginPath();
      ctx.ellipse(cx + u * fx, cy, u * 0.12, u * 0.4, 0, 0, 7);
      ctx.stroke();
    }
    ctx.fillStyle = "#3a3226";
    ctx.fillRect(cx - u * 0.16, cy - u * 0.5, u * 0.32, u * 0.1);
    ctx.fillRect(cx - u * 0.16, cy + u * 0.4, u * 0.32, u * 0.1);
    ctx.strokeStyle = C(o.hue, 80, 50);
    ctx.beginPath(); ctx.moveTo(cx, cy + u * 0.5); ctx.lineTo(cx, cy + u * 0.72); ctx.stroke();
  },
  hangingPlant(ctx, o, cx, cy, u) {
    ctx.strokeStyle = "rgba(30,34,30,0.85)";
    ctx.lineWidth = u * 0.03;
    for (const fx of [-0.28, 0, 0.28]) {
      ctx.beginPath(); ctx.moveTo(cx, cy - u * 0.95); ctx.lineTo(cx + u * fx, cy - u * 0.12); ctx.stroke();
    }
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (0.15 + i * 0.12) + (o.variant - 1) * 0.15;
      leaf(ctx, cx, cy - u * 0.18, u * 0.55, -a, 126 + o.variant * 16, 34 + (i % 2) * 8);
    }
    for (let i = 0; i < 4; i++) {           // trailing strands
      const sx = cx + (i - 1.5) * u * 0.16;
      ctx.strokeStyle = C(130, 42, 32);
      ctx.lineWidth = u * 0.03;
      ctx.beginPath();
      ctx.moveTo(sx, cy + u * 0.05);
      ctx.quadraticCurveTo(sx + u * 0.08, cy + u * 0.35, sx, cy + u * (0.5 + (i % 2) * 0.18));
      ctx.stroke();
      leaf(ctx, sx, cy + u * 0.34, u * 0.2, 1.1, 132, 38);
    }
    pot(ctx, cx, cy + u * 0.18, u * 0.95, o.hue);
  },
  windchime(ctx, o, cx, cy, u) {
    ctx.strokeStyle = "rgba(30,34,30,0.85)";
    ctx.lineWidth = u * 0.03;
    ctx.beginPath(); ctx.moveTo(cx, cy - u * 0.95); ctx.lineTo(cx, cy - u * 0.4); ctx.stroke();
    ctx.fillStyle = C(28, 45, 38);
    ctx.beginPath(); ctx.ellipse(cx, cy - u * 0.38, u * 0.36, u * 0.09, 0, 0, 7); ctx.fill();
    const tubes = 4 + o.variant;
    for (let i = 0; i < tubes; i++) {
      const tx = cx + (i - (tubes - 1) / 2) * u * 0.16;
      const len = u * (0.5 + Math.abs(i - (tubes - 1) / 2) * -0.07);
      ctx.fillStyle = C(o.hue, 55, 62);
      ctx.fillRect(tx - u * 0.045, cy - u * 0.32, u * 0.09, len);
      ctx.fillStyle = C(o.hue, 60, 78);
      ctx.fillRect(tx - u * 0.045, cy - u * 0.32, u * 0.035, len);
    }
    ctx.fillStyle = C(o.hue, 70, 50);
    ctx.beginPath(); ctx.arc(cx, cy + u * 0.32, u * 0.09, 0, 7); ctx.fill();
  },
  seedJar(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    ctx.fillStyle = "rgba(214,232,238,0.55)";
    ctx.beginPath(); ctx.roundRect(cx - u * 0.26, cy - u * 0.42, u * 0.52, u * 0.84, u * 0.09); ctx.fill();
    ctx.fillStyle = C(o.hue, 55, 45);
    ctx.beginPath(); ctx.roundRect(cx - u * 0.21, cy - u * 0.02, u * 0.42, u * 0.39, u * 0.06); ctx.fill();
    for (let i = 0; i < 9; i++) {
      ctx.fillStyle = C(o.hue + 40, 60, 62);
      ctx.beginPath();
      ctx.ellipse(cx + Math.sin(i * 2.7) * u * 0.14, cy + u * (0.06 + (i % 3) * 0.11), u * 0.045, u * 0.03, i, 0, 7);
      ctx.fill();
    }
    ctx.fillStyle = C(30, 40, 36);
    ctx.fillRect(cx - u * 0.28, cy - u * 0.54, u * 0.56, u * 0.14);
    ctx.fillStyle = "#f4ead2";
    ctx.fillRect(cx - u * 0.17, cy - u * 0.34, u * 0.34, u * 0.24);
    ctx.strokeStyle = C(o.hue, 60, 40);
    ctx.lineWidth = u * 0.03;
    for (let i = 0; i < 2 + o.variant; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - u * 0.12, cy - u * (0.27 - i * 0.07));
      ctx.lineTo(cx + u * 0.12, cy - u * (0.27 - i * 0.07));
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(240,248,250,0.8)";
    ctx.lineWidth = u * 0.035;
    ctx.beginPath(); ctx.moveTo(cx - u * 0.18, cy - u * 0.36); ctx.lineTo(cx - u * 0.18, cy + u * 0.3); ctx.stroke();
  },
  bookStack(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    const books = 3 + o.variant;
    for (let i = 0; i < books; i++) {
      const bw = u * (0.72 - i * 0.07), bh = u * 0.17;
      const by = baseY - bh * (i + 1);
      const bx = cx + Math.sin(i * 2.1 + o.hue) * u * 0.04;
      ctx.fillStyle = C((o.hue + i * 55) % 360, 52, 44);
      ctx.beginPath(); ctx.roundRect(bx - bw / 2, by, bw, bh, u * 0.03); ctx.fill();
      ctx.fillStyle = "#f2e8d2";
      ctx.fillRect(bx - bw / 2 + u * 0.05, by + bh * 0.22, bw - u * 0.1, bh * 0.56);
      ctx.fillStyle = C(45, 80, 62);
      ctx.fillRect(bx - bw / 2 + u * 0.02, by + bh * 0.3, u * 0.035, bh * 0.4);
    }
    flowerHead(ctx, cx + u * 0.18, baseY - u * 0.17 * books - u * 0.12, u * 0.13, o.hue + 90, 5);
  },
  clock(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    ctx.fillStyle = C(28, 42, 34);
    ctx.beginPath(); ctx.roundRect(cx - u * 0.3, cy - u * 0.55, u * 0.6, u * 0.97, u * 0.16); ctx.fill();
    ctx.fillStyle = "#f6efdb";
    ctx.beginPath(); ctx.arc(cx, cy - u * 0.22, u * 0.24, 0, 7); ctx.fill();
    ctx.strokeStyle = C(45, 70, 48);
    ctx.lineWidth = u * 0.035;
    ctx.beginPath(); ctx.arc(cx, cy - u * 0.22, u * 0.24, 0, 7); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.fillStyle = "#4a3b28";
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * u * 0.19, cy - u * 0.22 + Math.sin(a) * u * 0.19, u * 0.016, 0, 7);
      ctx.fill();
    }
    const hourA = -Math.PI / 2 + (o.variant + 1) * 1.05;
    const minA = -Math.PI / 2 + o.hue * 0.017;
    ctx.strokeStyle = "#33291c";
    ctx.lineWidth = u * 0.045;
    ctx.beginPath(); ctx.moveTo(cx, cy - u * 0.22);
    ctx.lineTo(cx + Math.cos(hourA) * u * 0.13, cy - u * 0.22 + Math.sin(hourA) * u * 0.13); ctx.stroke();
    ctx.lineWidth = u * 0.03;
    ctx.beginPath(); ctx.moveTo(cx, cy - u * 0.22);
    ctx.lineTo(cx + Math.cos(minA) * u * 0.19, cy - u * 0.22 + Math.sin(minA) * u * 0.19); ctx.stroke();
    ctx.strokeStyle = C(45, 75, 55);
    ctx.lineWidth = u * 0.03;
    ctx.beginPath(); ctx.moveTo(cx, cy + u * 0.06); ctx.lineTo(cx + o.flip * u * 0.1, cy + u * 0.3); ctx.stroke();
    ctx.fillStyle = C(45, 85, 60);
    ctx.beginPath(); ctx.arc(cx + o.flip * u * 0.11, cy + u * 0.33, u * 0.07, 0, 7); ctx.fill();
    ctx.fillStyle = C(28, 42, 26);
    ctx.fillRect(cx - u * 0.36, baseY - u * 0.05, u * 0.72, u * 0.07);
  },
  crystal(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    const shard = (sx, hgt, lean, light) => {
      ctx.fillStyle = C(o.hue, 65, light, 0.92);
      ctx.beginPath();
      ctx.moveTo(sx - u * 0.13, baseY);
      ctx.lineTo(sx + lean - u * 0.05, baseY - hgt * 0.72);
      ctx.lineTo(sx + lean, baseY - hgt);
      ctx.lineTo(sx + lean + u * 0.09, baseY - hgt * 0.68);
      ctx.lineTo(sx + u * 0.13, baseY);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = C(o.hue, 80, light + 18, 0.75);
      ctx.beginPath();
      ctx.moveTo(sx, baseY);
      ctx.lineTo(sx + lean, baseY - hgt);
      ctx.lineTo(sx + u * 0.13, baseY);
      ctx.closePath(); ctx.fill();
    };
    shard(cx - u * 0.24, u * 0.55, -u * 0.08, 52);
    shard(cx + u * 0.05, u * (0.85 + o.variant * 0.12), u * 0.04, 62);
    shard(cx + u * 0.3, u * 0.42, u * 0.09, 46);
    ctx.fillStyle = C(260, 18, 34);
    ctx.beginPath(); ctx.ellipse(cx, baseY, u * 0.46, u * 0.1, 0, 0, 7); ctx.fill();
  },
  teapot(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    ctx.fillStyle = C(o.hue, 58, 50);
    ctx.beginPath(); ctx.ellipse(cx, baseY - u * 0.3, u * 0.36, u * 0.3, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C(o.hue, 62, 62);
    ctx.beginPath(); ctx.ellipse(cx - u * 0.1, baseY - u * 0.42, u * 0.2, u * 0.13, -0.5, 0, 7); ctx.fill();
    ctx.strokeStyle = C(o.hue, 58, 42);
    ctx.lineWidth = u * 0.09;
    ctx.beginPath();
    ctx.moveTo(cx + o.flip * u * 0.3, baseY - u * 0.38);
    ctx.quadraticCurveTo(cx + o.flip * u * 0.58, baseY - u * 0.55, cx + o.flip * u * 0.6, baseY - u * 0.28);
    ctx.stroke();
    ctx.lineWidth = u * 0.07;
    ctx.beginPath();
    ctx.arc(cx - o.flip * u * 0.42, baseY - u * 0.34, u * 0.17, -1.2, 1.5, o.flip < 0);
    ctx.stroke();
    ctx.fillStyle = C(o.hue, 58, 40);
    ctx.beginPath(); ctx.ellipse(cx, baseY - u * 0.58, u * 0.17, u * 0.07, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, baseY - u * 0.67, u * 0.06, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,250,240,0.9)";
    for (let i = 0; i < 3 + o.variant * 2; i++) {
      ctx.beginPath();
      ctx.arc(cx + Math.cos(i * 1.7) * u * 0.2, baseY - u * (0.26 + (i % 2) * 0.14), u * 0.035, 0, 7);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.65)";
    ctx.lineWidth = u * 0.035;
    ctx.beginPath();
    ctx.moveTo(cx + o.flip * u * 0.6, baseY - u * 0.72);
    ctx.quadraticCurveTo(cx + o.flip * u * 0.52, baseY - u * 0.88, cx + o.flip * u * 0.62, baseY - u * 1.0);
    ctx.stroke();
  },
  bonsai(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    ctx.strokeStyle = C(26, 42, 32);
    ctx.lineWidth = u * 0.11;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - u * 0.28);
    ctx.quadraticCurveTo(cx + o.flip * u * 0.18, cy - u * 0.1, cx + o.flip * u * 0.08, cy - u * 0.42);
    ctx.stroke();
    ctx.lineWidth = u * 0.06;
    ctx.beginPath();
    ctx.moveTo(cx + o.flip * u * 0.12, cy - u * 0.22);
    ctx.quadraticCurveTo(cx - o.flip * u * 0.2, cy - u * 0.3, cx - o.flip * u * 0.34, cy - u * 0.44);
    ctx.stroke();
    const canopy = (bx, by, r, light) => {
      ctx.fillStyle = C(128 + o.variant * 12, 44, light);
      for (const [dx, dy, rr] of [[0, 0, 1], [-0.55, 0.18, 0.7], [0.55, 0.15, 0.75], [0.1, -0.4, 0.7]]) {
        ctx.beginPath(); ctx.arc(bx + dx * r, by + dy * r, r * rr, 0, 7); ctx.fill();
      }
    };
    canopy(cx + o.flip * u * 0.1, cy - u * 0.55, u * 0.3, 36);
    canopy(cx - o.flip * u * 0.36, cy - u * 0.5, u * 0.22, 42);
    canopy(cx + o.flip * u * 0.38, cy - u * 0.34, u * 0.2, 31);
    ctx.fillStyle = C(o.hue, 45, 40);
    ctx.beginPath(); ctx.roundRect(cx - u * 0.4, baseY - u * 0.3, u * 0.8, u * 0.3, u * 0.05); ctx.fill();
    ctx.fillStyle = C(o.hue, 50, 52);
    ctx.fillRect(cx - u * 0.44, baseY - u * 0.36, u * 0.88, u * 0.09);
  },
  wateringCan(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    ctx.fillStyle = C(o.hue, 48, 48);
    ctx.beginPath(); ctx.roundRect(cx - u * 0.3, baseY - u * 0.55, u * 0.6, u * 0.55, u * 0.08); ctx.fill();
    ctx.fillStyle = C(o.hue, 52, 60);
    ctx.fillRect(cx - u * 0.3, baseY - u * 0.55, u * 0.6, u * 0.1);
    ctx.strokeStyle = C(o.hue, 48, 42);
    ctx.lineWidth = u * 0.09;
    ctx.beginPath();
    ctx.moveTo(cx + o.flip * u * 0.26, baseY - u * 0.42);
    ctx.lineTo(cx + o.flip * u * 0.62, baseY - u * 0.72);
    ctx.stroke();
    ctx.fillStyle = C(o.hue, 55, 56);
    ctx.beginPath();
    ctx.ellipse(cx + o.flip * u * 0.66, baseY - u * 0.74, u * 0.11, u * 0.07, o.flip * 0.7, 0, 7);
    ctx.fill();
    ctx.strokeStyle = C(o.hue, 48, 40);
    ctx.lineWidth = u * 0.06;
    ctx.beginPath();
    ctx.arc(cx - o.flip * u * 0.36, baseY - u * 0.32, u * 0.16, -1.4, 1.6, o.flip < 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, baseY - u * 0.55, u * 0.22, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,250,240,0.85)";
    flowerHead(ctx, cx, baseY - u * 0.28, u * 0.11, o.hue + 180, 5);
  },
  frog(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    ctx.fillStyle = C(110, 42, 34);
    ctx.beginPath(); ctx.ellipse(cx, baseY - u * 0.02, u * 0.5, u * 0.1, 0, 0, 7); ctx.fill();
    leaf(ctx, cx - u * 0.42, baseY - u * 0.04, u * 0.5, 0.15, 125, 40);
    ctx.fillStyle = C(o.hue, 48, 44);
    ctx.beginPath(); ctx.ellipse(cx, baseY - u * 0.24, u * 0.32, u * 0.26, 0, 0, 7); ctx.fill();
    ctx.fillStyle = C(o.hue, 45, 62);
    ctx.beginPath(); ctx.ellipse(cx, baseY - u * 0.14, u * 0.2, u * 0.15, 0, 0, 7); ctx.fill();
    for (const fx of [-0.16, 0.16]) {
      ctx.fillStyle = C(o.hue, 48, 44);
      ctx.beginPath(); ctx.arc(cx + u * fx, baseY - u * 0.48, u * 0.1, 0, 7); ctx.fill();
      ctx.fillStyle = "#fffdf4";
      ctx.beginPath(); ctx.arc(cx + u * fx, baseY - u * 0.49, u * 0.065, 0, 7); ctx.fill();
      ctx.fillStyle = "#22301f";
      ctx.beginPath(); ctx.arc(cx + u * fx + o.flip * u * 0.02, baseY - u * 0.49, u * 0.032, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = C(o.hue, 50, 30);
    ctx.lineWidth = u * 0.035;
    ctx.beginPath(); ctx.arc(cx, baseY - u * 0.3, u * 0.13, 0.25, Math.PI - 0.25); ctx.stroke();
    for (const fx of [-0.34, 0.34]) {
      ctx.fillStyle = C(o.hue, 48, 38);
      ctx.beginPath(); ctx.ellipse(cx + u * fx, baseY - u * 0.06, u * 0.14, u * 0.07, fx, 0, 7); ctx.fill();
    }
    if (o.variant === 2) flowerHead(ctx, cx + u * 0.3, baseY - u * 0.52, u * 0.1, 330, 5);
  },
  snail(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    ctx.fillStyle = C(95, 35, 62);
    ctx.beginPath();
    ctx.ellipse(cx, baseY - u * 0.1, u * 0.44, u * 0.15, 0, 0, 7);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(cx + o.flip * u * 0.38, baseY - u * 0.26, u * 0.13, u * 0.2, o.flip * -0.4, 0, 7);
    ctx.fill();
    ctx.strokeStyle = C(95, 35, 55);
    ctx.lineWidth = u * 0.035;
    for (const dx of [0.3, 0.44]) {
      ctx.beginPath();
      ctx.moveTo(cx + o.flip * u * dx, baseY - u * 0.4);
      ctx.lineTo(cx + o.flip * u * (dx + 0.06), baseY - u * 0.62);
      ctx.stroke();
      ctx.fillStyle = "#2c3626";
      ctx.beginPath(); ctx.arc(cx + o.flip * u * (dx + 0.06), baseY - u * 0.64, u * 0.04, 0, 7); ctx.fill();
    }
    const shellX = cx - o.flip * u * 0.08, shellY = baseY - u * 0.42;
    ctx.fillStyle = C(o.hue, 62, 52);
    ctx.beginPath(); ctx.arc(shellX, shellY, u * 0.34, 0, 7); ctx.fill();
    ctx.strokeStyle = C(o.hue, 65, 38);
    ctx.lineWidth = u * 0.045;
    for (const r of [0.24, 0.15, 0.07]) {
      ctx.beginPath(); ctx.arc(shellX, shellY, u * r, 0.4, 5.6); ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,250,240,0.85)";
    for (let i = 0; i < o.variant + 1; i++) {
      ctx.beginPath();
      ctx.arc(shellX + Math.cos(i * 2.2) * u * 0.2, shellY + Math.sin(i * 2.2) * u * 0.2, u * 0.04, 0, 7);
      ctx.fill();
    }
  },
  stoneLantern(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    const stone = C(220, 10, 52), dark = C(220, 12, 40);
    ctx.fillStyle = dark;
    ctx.fillRect(cx - u * 0.24, baseY - u * 0.08, u * 0.48, u * 0.08);
    ctx.fillStyle = stone;
    ctx.fillRect(cx - u * 0.09, baseY - u * 0.5, u * 0.18, u * 0.42);
    ctx.fillRect(cx - u * 0.26, baseY - u * 0.56, u * 0.52, u * 0.08);
    ctx.fillStyle = C(o.hue, 90, 68);
    ctx.fillRect(cx - u * 0.17, baseY - u * 0.86, u * 0.34, u * 0.3);
    ctx.strokeStyle = dark;
    ctx.lineWidth = u * 0.04;
    ctx.strokeRect(cx - u * 0.17, baseY - u * 0.86, u * 0.34, u * 0.3);
    ctx.beginPath();
    ctx.moveTo(cx, baseY - u * 0.86); ctx.lineTo(cx, baseY - u * 0.56);
    ctx.moveTo(cx - u * 0.17, baseY - u * 0.71); ctx.lineTo(cx + u * 0.17, baseY - u * 0.71);
    ctx.stroke();
    ctx.fillStyle = stone;
    ctx.beginPath();
    ctx.moveTo(cx - u * 0.4, baseY - u * 0.86);
    ctx.quadraticCurveTo(cx, baseY - u * 1.18, cx + u * 0.4, baseY - u * 0.86);
    ctx.quadraticCurveTo(cx, baseY - u * 0.98, cx - u * 0.4, baseY - u * 0.86);
    ctx.fill();
    ctx.beginPath(); ctx.arc(cx, baseY - u * 1.1, u * 0.07, 0, 7); ctx.fill();
    if (o.variant !== 1) {
      ctx.fillStyle = C(125, 40, 36);
      ctx.beginPath(); ctx.ellipse(cx - u * 0.3, baseY - u * 0.02, u * 0.18, u * 0.06, 0.2, 0, 7); ctx.fill();
    }
  },
  butterfly(ctx, o, cx, cy, u) {
    const wing = (dir, upper) => {
      ctx.fillStyle = C(o.hue, 75, upper ? 62 : 52);
      ctx.beginPath();
      ctx.ellipse(cx + dir * u * 0.26, cy + (upper ? -u * 0.16 : u * 0.14),
        u * 0.3, u * (upper ? 0.2 : 0.16), dir * (upper ? -0.6 : 0.7), 0, 7);
      ctx.fill();
      ctx.fillStyle = C(o.hue + 60, 80, 72);
      ctx.beginPath();
      ctx.arc(cx + dir * u * 0.34, cy + (upper ? -u * 0.22 : u * 0.16), u * 0.07, 0, 7);
      ctx.fill();
      if (o.variant === 2) {
        ctx.beginPath();
        ctx.arc(cx + dir * u * 0.18, cy + (upper ? -u * 0.08 : u * 0.06), u * 0.045, 0, 7);
        ctx.fill();
      }
    };
    wing(-1, true); wing(1, true); wing(-1, false); wing(1, false);
    ctx.fillStyle = "#33291f";
    ctx.beginPath(); ctx.ellipse(cx, cy, u * 0.07, u * 0.3, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy - u * 0.32, u * 0.08, 0, 7); ctx.fill();
    ctx.strokeStyle = "#33291f";
    ctx.lineWidth = u * 0.03;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy - u * 0.38);
      ctx.quadraticCurveTo(cx + dir * u * 0.16, cy - u * 0.55, cx + dir * u * 0.24, cy - u * 0.52);
      ctx.stroke();
    }
  },
  bird(ctx, o, cx, cy, u) {
    ctx.strokeStyle = C(28, 40, 34);
    ctx.lineWidth = u * 0.05;
    ctx.beginPath();
    ctx.moveTo(cx - u * 0.5, cy + u * 0.34);
    ctx.quadraticCurveTo(cx, cy + u * 0.24, cx + u * 0.5, cy + u * 0.3);
    ctx.stroke();
    leaf(ctx, cx - u * 0.44, cy + u * 0.3, u * 0.34, -0.5, 130, 38);
    leaf(ctx, cx + u * 0.4, cy + u * 0.28, u * 0.3, -2.6, 130, 34);
    ctx.fillStyle = C(o.hue, 62, 52);
    ctx.beginPath();
    ctx.ellipse(cx, cy, u * 0.3, u * 0.24, o.flip * -0.25, 0, 7);
    ctx.fill();
    ctx.fillStyle = C(o.hue, 55, 72);
    ctx.beginPath();
    ctx.ellipse(cx + o.flip * u * 0.1, cy + u * 0.1, u * 0.18, u * 0.14, o.flip * -0.25, 0, 7);
    ctx.fill();
    ctx.fillStyle = C(o.hue + 40, 65, 46);
    ctx.beginPath();
    ctx.ellipse(cx - o.flip * u * 0.05, cy - u * 0.05, u * 0.2, u * 0.11, o.flip * 0.5, 0, 7);
    ctx.fill();
    ctx.fillStyle = C(o.hue, 62, 56);
    ctx.beginPath(); ctx.arc(cx + o.flip * u * 0.28, cy - u * 0.2, u * 0.16, 0, 7); ctx.fill();
    if (o.variant === 1) {                  // crest
      ctx.strokeStyle = C(o.hue + 40, 70, 50);
      ctx.lineWidth = u * 0.045;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + o.flip * u * 0.26, cy - u * 0.34);
        ctx.lineTo(cx + o.flip * u * (0.14 + i * 0.08), cy - u * 0.52);
        ctx.stroke();
      }
    }
    ctx.fillStyle = C(38, 90, 55);
    ctx.beginPath();
    ctx.moveTo(cx + o.flip * u * 0.42, cy - u * 0.22);
    ctx.lineTo(cx + o.flip * u * 0.58, cy - u * 0.16);
    ctx.lineTo(cx + o.flip * u * 0.42, cy - u * 0.12);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#241d16";
    ctx.beginPath(); ctx.arc(cx + o.flip * u * 0.32, cy - u * 0.24, u * 0.035, 0, 7); ctx.fill();
    ctx.fillStyle = C(o.hue + 40, 60, 42);
    ctx.beginPath();
    ctx.moveTo(cx - o.flip * u * 0.26, cy + u * 0.05);
    ctx.lineTo(cx - o.flip * u * 0.55, cy + u * 0.28);
    ctx.lineTo(cx - o.flip * u * 0.38, cy + u * 0.3);
    ctx.lineTo(cx - o.flip * u * 0.18, cy + u * 0.16);
    ctx.closePath(); ctx.fill();
  },
  tallPalm(ctx, o, cx, cy, u) {
    const baseY = cy + u * 0.42;
    ctx.strokeStyle = C(30, 38, 34);
    ctx.lineWidth = u * 0.09;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - u * 0.3);
    ctx.quadraticCurveTo(cx + o.flip * u * 0.12, cy - u * 0.7, cx + o.flip * u * 0.2, cy - u * 1.15);
    ctx.stroke();
    const topX = cx + o.flip * u * 0.2, topY = cy - u * 1.15;
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * (0.05 + i * 0.13);
      leaf(ctx, topX, topY, u * 0.72, -a + (o.variant - 1) * 0.12, o.hue, 32 + (i % 3) * 6);
    }
    ctx.fillStyle = C(32, 55, 42);
    for (const dx of [-0.08, 0.06]) {
      ctx.beginPath(); ctx.arc(topX + u * dx, topY + u * 0.1, u * 0.07, 0, 7); ctx.fill();
    }
    pot(ctx, cx, baseY, u * 1.05, 16);
  },
};

export function paintObject(ctx, obj, cx, cy, unit) {
  const painter = PAINTERS[obj.type];
  if (painter) painter(ctx, obj, cx, cy, unit * obj.s);
}

export function paintRoomPanel(ctx, room, side, x, y, w, h, paintBackdrop) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  paintBackdrop(ctx, room.scene, room.index, x, y, w, h);
  const unit = w * 0.115;
  const ordered = room.objects.slice().sort((a, b) => a.y - b.y);
  for (const obj of ordered) {
    const shown = room.shownObject(obj, side);
    if (!shown) continue;
    // soft contact shadow under grounded objects
    if (obj.y > 0.3) {
      ctx.fillStyle = "rgba(10,18,14,0.25)";
      ctx.beginPath();
      ctx.ellipse(x + shown.x * w, y + shown.y * h + unit * shown.s * 0.44, unit * shown.s * 0.42, unit * 0.09, 0, 0, 7);
      ctx.fill();
    }
    paintObject(ctx, shown, x + shown.x * w, y + shown.y * h, unit);
  }
  ctx.restore();
}

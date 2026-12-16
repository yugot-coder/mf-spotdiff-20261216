// Builds one room's population of objects and chooses its differences.
// Objects sit on four shelves (hanging, back, middle, front) plus a few
// fliers, so both panels are dense. A difference is one object mutated on
// the right-hand panel only: recoloured, missing, extra, resized, given a
// different variant (petal count, stripe, wing pattern), flipped, or nudged.

import { SCENES, roomRandom } from "./scenes.js";

const ROWS = [
  { y: 0.115, slots: 6, scale: 0.72, types: ["lantern", "hangingPlant", "windchime", "lantern", "hangingPlant"] },
  { y: 0.335, slots: 7, scale: 0.78, types: ["seedJar", "bookStack", "clock", "crystal", "teapot", "bonsai", "mushroom"] },
  { y: 0.555, slots: 7, scale: 0.95, types: ["flowerPot", "orchid", "cactus", "fern", "wateringCan", "flowerPot", "orchid"] },
  { y: 0.825, slots: 6, scale: 1.18, types: ["fern", "mushroom", "frog", "snail", "flowerPot", "stoneLantern"] },
];
const FLIERS = ["butterfly", "bird", "butterfly"];
const MUTATIONS = ["hue", "missing", "variant", "scale", "extra", "hue", "variant", "shift", "missing", "scale", "hue", "variant"];

function shuffled(list, rnd) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function buildRoom(roomIndex) {
  const scene = SCENES[roomIndex];
  const rnd = roomRandom(roomIndex);
  const objects = [];
  let id = 0;
  for (const row of ROWS) {
    const types = shuffled(row.types, rnd);
    for (let s = 0; s < row.slots; s++) {
      const x = 0.09 + (0.82 * s) / (row.slots - 1) + (rnd() - 0.5) * 0.03;
      objects.push({
        id: id++, type: types[s % types.length], x,
        y: row.y + (rnd() - 0.5) * 0.02,
        s: row.scale * (0.9 + rnd() * 0.25),
        hue: Math.floor(rnd() * 360), variant: Math.floor(rnd() * 3),
        flip: rnd() < 0.5 ? -1 : 1,
      });
    }
  }
  for (let f = 0; f < 4; f++) {
    objects.push({
      id: id++, type: FLIERS[f % FLIERS.length],
      x: 0.14 + rnd() * 0.72, y: 0.19 + rnd() * 0.1,
      s: 0.62 + rnd() * 0.25, hue: Math.floor(rnd() * 360),
      variant: Math.floor(rnd() * 3), flip: rnd() < 0.5 ? -1 : 1,
    });
  }
  // Two tall framing plants anchor the edges of every room.
  objects.push({ id: id++, type: "tallPalm", x: 0.045, y: 0.86, s: 1.5, hue: 130 + roomIndex * 4, variant: roomIndex % 3, flip: 1 });
  objects.push({ id: id++, type: "tallPalm", x: 0.955, y: 0.86, s: 1.42, hue: 145 + roomIndex * 3, variant: (roomIndex + 1) % 3, flip: -1 });

  // Choose difference hosts spread across the panel so the hunt roams.
  const candidates = shuffled(objects.filter((o) => o.type !== "tallPalm"), rnd);
  const hosts = [];
  for (const cand of candidates) {
    if (hosts.length >= scene.diffs) break;
    if (hosts.every((h) => Math.hypot(h.x - cand.x, (h.y - cand.y) * 1.15) > 0.17)) hosts.push(cand);
  }
  for (const cand of candidates) {           // top up if spacing starved us
    if (hosts.length >= scene.diffs) break;
    if (!hosts.includes(cand)) hosts.push(cand);
  }
  const kinds = shuffled(MUTATIONS, rnd);
  const diffs = hosts.map((host, i) => ({
    id: i, hostId: host.id, kind: kinds[i % kinds.length],
    x: host.x, y: host.y, r: 0.062 * host.s + 0.02,
  }));
  return { scene, objects, diffs };
}

// What one object looks like on one panel. side 0 = left (the original),
// side 1 = right (where differences live). Returns null when absent.
export function panelObject(room, obj, side) {
  if (side === 0) {
    const extra = room.diffs.find((d) => d.hostId === obj.id && d.kind === "extra");
    return extra ? null : obj;
  }
  const diff = room.diffs.find((d) => d.hostId === obj.id);
  if (!diff) return obj;
  switch (diff.kind) {
    case "missing": return null;
    case "hue":     return { ...obj, hue: (obj.hue + 115) % 360 };
    case "variant": return { ...obj, variant: (obj.variant + 1) % 3, flip: -obj.flip };
    case "scale":   return { ...obj, s: obj.s * 1.38 };
    case "shift":   return { ...obj, x: obj.x + (obj.x < 0.5 ? 0.055 : -0.055) };
    default:        return obj; // "extra": present here, absent on the left
  }
}

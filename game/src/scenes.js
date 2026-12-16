// The sixteen rooms of the Clockwork Conservatory, in walking order.
// Each room carries its own palette, a par time, a difference count that
// climbs as the keeper's tour goes deeper, and one line from the keeper's
// journal that is read aloud between rooms (the story thread of the hunt).

export const SCENES = [
  { name: "Fern Gallery",      diffs: 7,  par: 150, sky: ["#bfe3c8", "#5f9e78"], wall: "#2e4a3a", floor: "#3c5a44", accent: "#ffd97a",
    journal: "Day 1. The ferns lean toward the glass as if listening. Something here has shifted since dawn." },
  { name: "Orchid Dome",       diffs: 7,  par: 150, sky: ["#f6d9e8", "#b97ba8"], wall: "#4a2f47", floor: "#5a3d55", accent: "#ffe3f1",
    journal: "The orchids bloom in rows of nine. Count them twice; the dome loves a quiet rearrangement." },
  { name: "Koi Pond Steps",    diffs: 8,  par: 165, sky: ["#c4e6f2", "#6aa8c4"], wall: "#274b5c", floor: "#2f5d6b", accent: "#ffb37a",
    journal: "The koi circle the lily pads in a slow clock. One pad, I swear, was not there at breakfast." },
  { name: "Herb Spiral",       diffs: 8,  par: 165, sky: ["#eef0c0", "#a8b86a"], wall: "#43502e", floor: "#55663c", accent: "#fff3b0",
    journal: "Rosemary, sage, and a teapot nobody admits to moving. The spiral keeps its own counsel." },
  { name: "Butterfly House",   diffs: 9,  par: 180, sky: ["#ffe9c4", "#e0a86a"], wall: "#5c4028", floor: "#6b4e33", accent: "#ffd0e8",
    journal: "A hundred wings, and every one a small flag. The house rearranges its flags while I blink." },
  { name: "Cactus Court",      diffs: 9,  par: 180, sky: ["#f8e3b8", "#d99a5b"], wall: "#5e4630", floor: "#7a5c3d", accent: "#ff9d7a",
    journal: "The cacti stand like patient chess pieces. One of them has grown a flower overnight. Or lost one." },
  { name: "Vine Arcade",       diffs: 9,  par: 180, sky: ["#d2ecc8", "#7cb47e"], wall: "#2f4d33", floor: "#3d6142", accent: "#ffe9a8",
    journal: "Vines braid the arches tighter each week. Today the braid spells something I almost read." },
  { name: "Tea Pavilion",      diffs: 10, par: 195, sky: ["#f2dfc8", "#c49a72"], wall: "#4d3a2c", floor: "#61493a", accent: "#ffd9a8",
    journal: "Two cups poured, one chair warm. Whoever takes tea here tidies up almost perfectly. Almost." },
  { name: "Seed Vault",        diffs: 10, par: 195, sky: ["#d8e2f0", "#7d94b8"], wall: "#33415c", floor: "#42536f", accent: "#ffe9b8",
    journal: "Every jar is labelled in my hand. One label is in a hand very like mine, but not mine." },
  { name: "Rain Atrium",       diffs: 10, par: 195, sky: ["#c8dcea", "#6d8fb0"], wall: "#2c4256", floor: "#38536b", accent: "#bfe8ff",
    journal: "It rains indoors on Tuesdays, gently, over the ferns only. The droplets keep a rhythm." },
  { name: "Topiary Maze",      diffs: 11, par: 210, sky: ["#e4f2c8", "#93bd72"], wall: "#38512f", floor: "#47663c", accent: "#fff0b0",
    journal: "The topiary peacock turned its head. The topiary fox denies everything, as foxes do." },
  { name: "Moon Garden",       diffs: 11, par: 210, sky: ["#2c3560", "#141a38"], wall: "#232a4a", floor: "#2c3557", accent: "#f4ead0",
    journal: "Night blooms open for the moon alone. Tonight the moon seems to be counting them back." },
  { name: "Lotus Steps",       diffs: 11, par: 210, sky: ["#f6dcc8", "#d98f7a"], wall: "#54382f", floor: "#6b4a3d", accent: "#ffd9e0",
    journal: "Lanterns on the steps, lotus on the water. The reflection disagrees with the shore, politely." },
  { name: "Ember Orchid Room", diffs: 12, par: 225, sky: ["#f0c8a8", "#b06a4a"], wall: "#4c2f26", floor: "#5f3d31", accent: "#ffc98a",
    journal: "The ember orchids glow like coals that remember being flowers. One coal burns a different colour." },
  { name: "Clock Tower Glass", diffs: 12, par: 225, sky: ["#d8d2ec", "#8a84b8"], wall: "#3a3660", floor: "#4a4674", accent: "#ffe9b8",
    journal: "The great clock ticks above the palms. When I err, it ticks backward, and something glints." },
  { name: "Dawn Observatory",  diffs: 12, par: 240, sky: ["#ffe3c0", "#e89a7a"], wall: "#4a3644", floor: "#5c4654", accent: "#fff3d0",
    journal: "Last room, first light. Whatever has been rearranging my glasshouse is nearly done. Find it all." },
];

export const TOTAL_DIFFS = SCENES.reduce((sum, s) => sum + s.diffs, 0);

// Deterministic per-room random source: the same room always grows the same
// plants, so a difference is a designed change, never a reshuffle.
export function roomRandom(roomIndex) {
  let state = (0x9e3779b9 ^ (roomIndex + 1) * 0x85ebca6b) >>> 0;
  return function next() {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5;  state >>>= 0;
    return state / 4294967296;
  };
}

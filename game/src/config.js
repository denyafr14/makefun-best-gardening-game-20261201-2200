// EMBERLEAF configuration: canvas size, crops, seasons, economy and layout.
// Everything the world and the renderer share lives here, in one place.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const DAY_LENGTH = 40; // seconds of real time in one garden day
export const STEP = 1 / 30; // fixed simulation step, seconds

export const WATER_MAX = 10; // the can's capacity, in plots watered
export const START_COINS = 40;
export const GOAL_COINS = 300; // coins needed when the last day ends

export const GRID_COLS = 6;
export const GRID_ROWS = 4;

// The garden runs two seasons of five days: Spring, then Summer. A crop grows
// fastest in its own season (1.5 growth points a watered day instead of 1).
export const SEASONS = [
  { name: 'Spring', days: 5 },
  { name: 'Summer', days: 5 },
];
export const TOTAL_DAYS = SEASONS.reduce((sum, s) => sum + s.days, 0);

// One crop definition per seed type. `days` is watered days to maturity in
// season; out of season it takes one day longer. `water` is not used per
// watering (every watering costs 1 from the can) — it is shown as the crop's
// thirst in the shop, a hint of how often it wants a drink.
export const CROPS = [
  { id: 'lettuce', name: 'Lettuce', season: 'Spring', seed: 3, sell: 6, days: 2, water: 1, leaf: '#7ec850', fruit: '#a8e063' },
  { id: 'carrot', name: 'Carrot', season: 'Spring', seed: 5, sell: 10, days: 3, water: 1, leaf: '#4da34d', fruit: '#e8843a' },
  { id: 'tomato', name: 'Tomato', season: 'Summer', seed: 7, sell: 14, days: 3, water: 2, leaf: '#3f9142', fruit: '#e84a4a' },
  { id: 'sunflower', name: 'Sunflower', season: 'Summer', seed: 9, sell: 18, days: 4, water: 1, leaf: '#5da24a', fruit: '#f2c230' },
  { id: 'strawberry', name: 'Strawberry', season: 'Spring', seed: 12, sell: 22, days: 4, water: 2, leaf: '#4da34d', fruit: '#e85a7a' },
  { id: 'pumpkin', name: 'Pumpkin', season: 'Autumn', seed: 16, sell: 32, days: 5, water: 2, leaf: '#4d8a3f', fruit: '#e8801a' },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

// ---- layout: every region the renderer draws and the input reads ----
export const LAYOUT = {
  header: { x: 0, y: 0, w: 1280, h: 60 },
  panel: { x: 0, y: 60, w: 248, h: 660 },
  garden: { x: 264, y: 76, w: 1000, h: 560 },
  footer: { x: 0, y: 684, w: 1280, h: 36 },
};

// Plot size is derived from the garden region and the grid, so the two stay
// in step if either changes.
export function plotRect(col, row) {
  const g = LAYOUT.garden;
  const gap = 8;
  const w = (g.w - gap * (GRID_COLS - 1)) / GRID_COLS;
  const h = (g.h - gap * (GRID_ROWS - 1)) / GRID_ROWS;
  return { x: g.x + col * (w + gap), y: g.y + row * (h + gap), w, h };
}

export function plotAt(px, py) {
  for (let row = 0; row < GRID_ROWS; row += 1) {
    for (let col = 0; col < GRID_COLS; col += 1) {
      const r = plotRect(col, row);
      if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) return row * GRID_COLS + col;
    }
  }
  return -1;
}

// ---- clickable regions in the left panel and footer (shared by render/input) ----
export const PANEL = {
  seedRow: (i) => ({ x: 8, y: 90 + i * 50, w: 232, h: 46 }),
  seedBuy: (i) => ({ x: 192, y: 98 + i * 50, w: 44, h: 30 }),
  basketChip: (i) => ({ x: 8 + (i % 3) * 78, y: 420 + Math.floor(i / 3) * 26, w: 74, h: 22 }),
  sellButton: { x: 8, y: 478, w: 232, h: 28 },
  orderRow: (i) => ({ x: 8, y: 538 + i * 38, w: 232, h: 34 }),
  orderDeliver: (i) => ({ x: 176, y: 542 + i * 38, w: 60, h: 26 }),
  well: { x: 8, y: 650, w: 232, h: 32 },
};

export const FOOTER = {
  endDay: { x: 1052, y: 690, w: 110, h: 24 },
  pause: { x: 1172, y: 690, w: 92, h: 24 },
};

export function inRect(px, py, r) {
  return px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h;
}

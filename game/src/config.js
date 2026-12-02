// Kebun Empat Musim — konstanta, definisi tanaman/musim, dan layout canvas.
// Ditulis dari nol untuk bounty best-gardening-game-20261201-2200.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASON_COUNT; // 28

export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BED_COUNT = BED_COLS * BED_ROWS; // 12

export const START_COINS = 40;

export const SEASONS = [
  { id: 'semi', name: 'Semi', short: 'SEM', color: '#58b368', dark: '#2f7d3d', sky: '#cfeec2', evap: 25, rain: 0.20 },
  { id: 'kemarau', name: 'Kemarau', short: 'KEM', color: '#f2a541', dark: '#b97a1e', sky: '#fdeec2', evap: 35, rain: 0.10 },
  { id: 'gugur', name: 'Gugur', short: 'GUG', color: '#d97b4f', dark: '#96481f', sky: '#f6ddc4', evap: 25, rain: 0.25 },
  { id: 'dingin', name: 'Dingin', short: 'DIN', color: '#6fa8dc', dark: '#3d6ea5', sky: '#d3e5f5', evap: 15, rain: 0.30 },
];

export const WEATHERS = {
  cerah: { id: 'cerah', name: 'Cerah', icon: 'sun' },
  berawan: { id: 'berawan', name: 'Berawan', icon: 'cloud' },
  hujan: { id: 'hujan', name: 'Hujan', icon: 'rain' },
};

// Tanaman orisinal. days = hari sampai panen. bonus = koin ekstra bila
// dipanen pada musim bonusnya.
export const CROPS = [
  { id: 'kangkung', name: 'Kangkung Kilat', days: 2, seedPrice: 5, value: 12, bonusSeason: null, bonus: 0, leaf: '#3fae4a', stem: '#2e7d32', fruit: '#7ed957', fruitName: 'daun' },
  { id: 'cabai', name: 'Cabai Rawit', days: 3, seedPrice: 8, value: 20, bonusSeason: null, bonus: 0, leaf: '#2f9e44', stem: '#2b7a2e', fruit: '#e33d2e', fruitName: 'cabai' },
  { id: 'stroberi', name: 'Stroberi Senja', days: 3, seedPrice: 12, value: 30, bonusSeason: 'semi', bonus: 10, leaf: '#3d9950', stem: '#2e7d32', fruit: '#ff5a7a', fruitName: 'stroberi' },
  { id: 'tomat', name: 'Tomat Ceria', days: 4, seedPrice: 10, value: 26, bonusSeason: null, bonus: 0, leaf: '#3a9e4b', stem: '#2e7d32', fruit: '#ff6b35', fruitName: 'tomat' },
  { id: 'jagung', name: 'Jagung Manis', days: 4, seedPrice: 14, value: 34, bonusSeason: 'kemarau', bonus: 12, leaf: '#57a639', stem: '#c9a227', fruit: '#ffd23f', fruitName: 'jagung' },
  { id: 'labu', name: 'Labu Kuning', days: 5, seedPrice: 18, value: 48, bonusSeason: 'gugur', bonus: 16, leaf: '#2f8f46', stem: '#2e7d32', fruit: '#ff9f1c', fruitName: 'labu' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));
export const SEASON_BY_ID = Object.fromEntries(SEASONS.map((s) => [s.id, s]));

export const TOOLS = [
  { id: 'hoe', name: 'Cangkul', key: '1' },
  { id: 'water', name: 'Penyiram', key: '2' },
  { id: 'seed', name: 'Benih', key: '3' },
  { id: 'harvest', name: 'Panen', key: '4' },
];

export const TOOL_BY_ID = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

// ---- Layout canvas 1280x720 (dipakai render.js dan input.js) ----
export function layout() {
  const beds = [];
  const bw = 196, bh = 158, gx = 20, gy = 78, gapX = 14, gapY = 14;
  for (let r = 0; r < BED_ROWS; r++) {
    for (let c = 0; c < BED_COLS; c++) {
      beds.push({ x: gx + c * (bw + gapX), y: gy + r * (bh + gapY), w: bw, h: bh });
    }
  }
  const panel = { x: 884, y: 66, w: 380, h: 634 };
  const seedRows = CROPS.map((_, i) => ({ x: panel.x + 10, y: panel.y + 34 + i * 46, w: panel.w - 20, h: 42 }));
  const harvestRows = CROPS.map((_, i) => ({ x: panel.x + 10, y: panel.y + 348 + i * 30, w: panel.w - 20, h: 27 }));
  return {
    topBar: { x: 0, y: 0, w: CANVAS_W, h: 54 },
    beds, panel, seedRows, harvestRows,
    garden: { x: 12, y: 66, w: 856, h: 540 },
    bottomBar: { x: 12, y: 618, w: 856, h: 82 },
    gardener: { x: 28, y: 626, w: 120, h: 66 },
    buttons: {
      endDay: { x: 600, y: 636, w: 140, h: 44 },
      shop: { x: 750, y: 636, w: 110, h: 44 },
    },
    shopModal: { x: 290, y: 110, w: 700, h: 480 },
    summaryModal: { x: 340, y: 170, w: 600, h: 340 },
    titleCard: { x: 240, y: 90, w: 800, h: 540 },
  };
}

export function seasonOf(day) {
  return SEASONS[Math.min(SEASON_COUNT - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

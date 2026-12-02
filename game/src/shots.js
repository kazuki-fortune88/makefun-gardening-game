// Kebun Empat Musim — staging screenshot.
// Setiap scene disimulasikan dengan ATURAN NYATA game (till/plant/water/
// pullWeed/advanceDay/harvest/buySeed) dari seed tetap, bukan state karangan.
// Simulasi merawat kebun tiap hari (cabut gulma + siram) seperti pemain.

import { CROP_BY_ID, SEASONS } from './config.js';
import { resetState } from './state.js';
import { tillBed, plantSeed, waterBed, harvestBed, advanceDay, buySeed, pullWeed, isMature } from './crops.js';

function tillAll(state) {
  for (let i = 0; i < 12; i++) tillBed(state, i);
}

function tendGarden(state) {
  for (let i = 0; i < 12; i++) {
    const b = state.beds[i];
    if (b.weed) pullWeed(state, i);
    if (b.cropId && b.moisture < 80) waterBed(state, i);
  }
}

function harvestAllMature(state) {
  for (let i = 0; i < 12; i++) if (isMature(state.beds[i])) harvestBed(state, i);
}

function ensureAndPlant(state, i, id) {
  if ((state.seeds[id] | 0) <= 0) buySeed(state, id, 2);
  plantSeed(state, i, id);
}

function plantPattern(state, pattern) {
  for (let i = 0; i < 12; i++) ensureAndPlant(state, i, pattern[i % pattern.length]);
}

function stagePlant(state) {
  // Awal Semi, hari 1: menanam + menyiram.
  tillAll(state);
  const plan = ['kangkung', 'kangkung', 'cabai', 'stroberi', 'tomat', 'jagung'];
  for (let i = 0; i < 6; i++) plantSeed(state, i, plan[i]);
  waterBed(state, 0); waterBed(state, 1); waterBed(state, 2);
  state.tool = 'water';
  state.selectedCrop = 'kangkung';
  state.message = 'Awal Semi — tanam benih, lalu siram sampai tanah basah!';
}

function stageCover(state) {
  // Mid-game ramai: hari 10 (Kemarau hari 3), campuran tahap tumbuh.
  tillAll(state);
  buySeed(state, 'labu', 3); buySeed(state, 'stroberi', 3); buySeed(state, 'jagung', 3);
  plantPattern(state, ['kangkung', 'cabai', 'stroberi', 'tomat', 'jagung', 'labu']);
  for (let d = 0; d < 9; d++) {
    tendGarden(state);
    if (d === 3) {
      harvestAllMature(state);
      for (let i = 0; i < 12; i++) if (!state.beds[i].cropId) ensureAndPlant(state, i, 'labu');
    }
    if (d === 6) {
      harvestAllMature(state);
      for (let i = 0; i < 12; i++) if (!state.beds[i].cropId) ensureAndPlant(state, i, ['cabai', 'stroberi'][i % 2]);
    }
    if (d === 8) {
      harvestAllMature(state);
      for (let i = 0; i < 12; i += 2) if (!state.beds[i].cropId) ensureAndPlant(state, i, 'kangkung');
    }
    advanceDay(state);
  }
  // Siram selang-seling agar bar kelembapan bervariasi di gambar.
  for (let i = 0; i < 12; i += 2) {
    const b = state.beds[i];
    if (b.cropId && b.moisture < 80) waterBed(state, i);
  }
  // Pastikan ada satu gulma terlihat + satu bed siap panen di gambar.
  if (!state.beds.some((b) => b.weed)) { state.beds[10].weed = true; state.beds[10].weedX = 60; state.beds[10].weedY = 95; }
  state.tool = 'water';
  state.selectedCrop = 'stroberi';
  state.message = 'Kemarau hari ke-3 — siram tiap hari, tanah cepat kering!';
}

function stageHarvest(state) {
  // Banyak tanaman siap panen: siklus panjang lalu tanam ulang tanaman pendek.
  tillAll(state);
  buySeed(state, 'labu', 4); buySeed(state, 'tomat', 4);
  plantPattern(state, ['labu', 'tomat', 'jagung', 'stroberi', 'cabai', 'kangkung']);
  for (let d = 0; d < 11; d++) { tendGarden(state); advanceDay(state); }
  harvestAllMature(state);
  buySeed(state, 'kangkung', 6); buySeed(state, 'cabai', 6); buySeed(state, 'stroberi', 4);
  const short = ['kangkung', 'cabai', 'stroberi', 'kangkung', 'cabai', 'stroberi'];
  for (let i = 0; i < 12; i++) {
    if (!state.beds[i].cropId) plantSeed(state, i, short[i % short.length]);
  }
  for (let d = 0; d < 3; d++) { tendGarden(state); advanceDay(state); }
  state.tool = 'harvest';
  state.selectedCrop = 'kangkung';
  state.message = 'Banyak tanaman siap panen — pakai alat Panen (4) untuk meraup koin!';
}

function stageMarket(state) {
  // Toko benih terbuka + koin banyak dari siklus panen nyata.
  tillAll(state);
  for (let cycle = 0; cycle < 4; cycle++) {
    buySeed(state, 'kangkung', 12);
    for (let i = 0; i < 12; i++) if (!state.beds[i].cropId) plantSeed(state, i, 'kangkung');
    tendGarden(state);
    advanceDay(state);
    tendGarden(state);
    advanceDay(state);
    harvestAllMature(state);
  }
  buySeed(state, 'stroberi', 2); buySeed(state, 'labu', 2);
  state.shopOpen = true;
  state.tool = 'seed';
  state.selectedCrop = 'stroberi';
  state.message = 'Toko Benih — beli benih terbaik untuk musim berikutnya!';
}

export function stageShot(state, name, seed) {
  resetState(state, seed);
  state.screen = 'game';
  if (name === 'plant') stagePlant(state);
  else if (name === 'harvest') stageHarvest(state);
  else if (name === 'market') stageMarket(state);
  else stageCover(state); // cover = default
  state.summary = null;
  return state;
}

export const SHOT_NAMES = ['cover', 'plant', 'harvest', 'market'];
export { SEASONS, CROP_BY_ID };

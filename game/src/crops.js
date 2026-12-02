// Kebun Empat Musim — aturan tanaman: cangkul, tanam, siram, tumbuh, panen, gulma.

import { CROP_BY_ID, TOTAL_DAYS, seasonOf } from './config.js';
import { weatherFor } from './state.js';

export function cropOf(bed) {
  return bed.cropId ? CROP_BY_ID[bed.cropId] : null;
}

// Tahap tumbuh visual 0..4 dari progres (0 = benih baru ditanam).
export function growthStage(bed) {
  const crop = cropOf(bed);
  if (!crop) return -1;
  const f = bed.progress / crop.days;
  if (f <= 0) return 0;
  if (f < 0.3) return 1;
  if (f < 0.6) return 2;
  if (f < 1) return 3;
  return 4;
}

export function isMature(bed) {
  const crop = cropOf(bed);
  return !!crop && bed.progress >= crop.days;
}

// Nilai panen: harga dasar + bonus bila dipanen di musim bonusnya.
export function harvestValue(state, crop) {
  const season = seasonOf(state.day);
  let v = crop.value;
  let bonus = 0;
  if (crop.bonusSeason && crop.bonusSeason === season.id) bonus = crop.bonus;
  return { value: v + bonus, bonus };
}

export function tillBed(state, i) {
  const bed = state.beds[i];
  if (bed.tilled) return { ok: false, msg: 'Bed ini sudah dicangkul.' };
  bed.tilled = true;
  bed.moisture = 20;
  state.message = `Bed ${i + 1} dicangkul — siap ditanam.`;
  return { ok: true };
}

export function plantSeed(state, i, cropId) {
  const bed = state.beds[i];
  const crop = CROP_BY_ID[cropId || state.selectedCrop];
  if (!crop) return { ok: false, msg: 'Pilih benih dulu di panel kanan.' };
  if (!bed.tilled) return { ok: false, msg: 'Cangkul dulu bed ini (alat 1).' };
  if (bed.cropId) return { ok: false, msg: 'Bed ini sudah ada tanamannya.' };
  if ((state.seeds[crop.id] | 0) <= 0) return { ok: false, msg: `${crop.name} habis — beli di Toko Benih.` };
  state.seeds[crop.id]--;
  bed.cropId = crop.id;
  bed.progress = 0;
  state.stats.planted++;
  state.message = `${crop.name} ditanam di bed ${i + 1} (panen ${crop.days} hari lagi).`;
  return { ok: true, sfx: 'plant' };
}

export function waterBed(state, i) {
  const bed = state.beds[i];
  if (!bed.tilled) return { ok: false, msg: 'Cangkul dulu sebelum menyiram.' };
  if (bed.moisture >= 100) return { ok: false, msg: 'Tanah bed ini sudah basah kuyup.' };
  bed.moisture = Math.min(100, bed.moisture + 55);
  state.stats.watered++;
  state.message = `Bed ${i + 1} disiram — kelembapan ${Math.round(bed.moisture)}%.`;
  return { ok: true, sfx: 'water' };
}

export function harvestBed(state, i) {
  const bed = state.beds[i];
  const crop = cropOf(bed);
  if (!crop) return { ok: false, msg: 'Tidak ada tanaman di bed ini.' };
  if (!isMature(bed)) {
    return { ok: false, msg: `${crop.name} belum siap — ${Math.max(0, crop.days - Math.floor(bed.progress))} hari lagi.` };
  }
  const { value, bonus } = harvestValue(state, crop);
  state.coins += value;
  state.coinsEarned += value;
  state.harvest[crop.id]++;
  state.harvestedTotal++;
  bed.cropId = null;
  bed.progress = 0;
  state.message = bonus > 0
    ? `Panen ${crop.name}! +${value} koin (termasuk bonus musim +${bonus}).`
    : `Panen ${crop.name}! +${value} koin.`;
  return { ok: true, sfx: 'harvest', value };
}

export function pullWeed(state, i) {
  const bed = state.beds[i];
  if (!bed.weed) return { ok: false };
  bed.weed = false;
  state.stats.weedsPulled++;
  state.message = `Gulma di bed ${i + 1} dicabut — tanaman bisa bernapas lagi.`;
  return { ok: true, sfx: 'weed' };
}

export function buySeed(state, cropId, n = 1) {
  const crop = CROP_BY_ID[cropId];
  if (!crop) return { ok: false, msg: 'Benih tidak dikenal.' };
  const cost = crop.seedPrice * n;
  if (state.coins < cost) return { ok: false, msg: `Koin kurang — ${crop.name} butuh ${cost} koin.` };
  state.coins -= cost;
  state.coinsSpent += cost;
  state.seeds[crop.id] += n;
  state.message = `Beli ${n}× ${crop.name} (${cost} koin). Sisa koin ${state.coins}.`;
  return { ok: true, sfx: 'coin' };
}

// ---- Pergantian hari: aturan nyata yang dipakai game DAN staging shot ----
export function advanceDay(state) {
  const season = seasonOf(state.day);
  let grown = 0, matured = 0, weeds = 0;
  const rained = state.weather === 'hujan';
  for (const bed of state.beds) {
    const crop = cropOf(bed);
    if (crop) {
      // Kering (<30%) = tumbuh setengah; gulma = tidak tumbuh sama sekali.
      let rate = bed.moisture >= 30 ? 1 : 0.5;
      if (bed.weed) rate = 0;
      if (rained) rate += 0.25;
      const before = bed.progress;
      bed.progress = Math.min(crop.days, bed.progress + rate);
      if (bed.progress > before) grown++;
      if (before < crop.days && bed.progress >= crop.days) matured++;
    }
    // Kelembapan terbawa antar hari, menguap sesuai musim.
    bed.moisture = Math.max(0, bed.moisture - season.evap);
    // Gulma acak: lebih sering di bed kosong yang sudah dicangkul.
    if (bed.tilled && !bed.weed) {
      const p = bed.cropId ? 0.10 : 0.18;
      if (state.rng() < p) {
        bed.weed = true;
        bed.weedX = 15 + state.rng() * 130;
        bed.weedY = 80 + state.rng() * 50;
        weeds++;
      }
    }
  }
  state.stats.daysPlayed++;
  const wasLast = state.day >= TOTAL_DAYS;
  if (!wasLast) {
    state.day++;
    state.weather = weatherFor(state.seed, state.day);
    if (state.weather === 'hujan') {
      for (const bed of state.beds) bed.moisture = 100;
    }
  }
  return { grown, matured, weeds, rained, wasLast };
}

export function readyCount(state) {
  return state.beds.filter(isMature).length;
}

export function plantedCount(state) {
  return state.beds.filter((b) => b.cropId).length;
}

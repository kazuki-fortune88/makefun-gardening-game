// Kebun Empat Musim — state taman + RNG deterministik (mulberry32).

import { BED_COUNT, CROPS, START_COINS } from './config.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Cuaca murni fungsi (seed, hari): deterministik apa pun urutan panggilannya.
export function weatherFor(seed, day) {
  let h = (seed >>> 0) ^ Math.imul(day, 2654435761);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  const r = ((h ^= h >>> 16) >>> 0) / 4294967296;
  // Musim menentukan peluang hujan lewat bobot sederhana per kuartal hari.
  const seasonIdx = Math.min(3, Math.floor((day - 1) / 7));
  const rainP = [0.20, 0.10, 0.25, 0.30][seasonIdx];
  const cloudP = [0.30, 0.25, 0.35, 0.40][seasonIdx];
  if (r < rainP) return 'hujan';
  if (r < rainP + cloudP) return 'berawan';
  return 'cerah';
}

export function createState(seed) {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) {
    beds.push({ tilled: false, cropId: null, progress: 0, moisture: 0, weed: false, weedX: 0, weedY: 0 });
  }
  const seeds = {};
  const harvest = {};
  for (const c of CROPS) { seeds[c.id] = 0; harvest[c.id] = 0; }
  seeds.kangkung = 3; seeds.cabai = 2; seeds.stroberi = 1; seeds.tomat = 1; seeds.jagung = 1; seeds.labu = 0;
  return {
    seed,
    rng: mulberry32(seed),
    day: 1,
    coins: START_COINS,
    beds,
    seeds,
    harvest,
    harvestedTotal: 0,
    coinsEarned: 0,
    coinsSpent: 0,
    tool: 'hoe',
    selectedCrop: 'kangkung',
    weather: weatherFor(seed, 1),
    screen: 'title', // title | game | pause | end
    shopOpen: false,
    summary: null, // {title, lines[]} overlay ringkasan akhir hari
    message: 'Selamat datang di Kebun Empat Musim! Cangkul bed, tanam, siram, panen.',
    messageAt: 0,
    mouse: { x: -100, y: -100, inside: false },
    stats: { watered: 0, planted: 0, weedsPulled: 0, daysPlayed: 0 },
  };
}

export function resetState(state, seed) {
  const fresh = createState(seed);
  for (const k of Object.keys(fresh)) state[k] = fresh[k];
  return state;
}

export function seasonIndexOf(day) {
  return Math.min(3, Math.floor((day - 1) / 7));
}

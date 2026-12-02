// Kebun Empat Musim — loop utama, layar, dan mode screenshot (?shot=&seed=).

import { CANVAS_W, CANVAS_H, CROPS, TOTAL_DAYS, seasonOf } from './config.js';
import { createState, weatherFor } from './state.js';
import { advanceDay, readyCount } from './crops.js';
import { draw } from './render.js';
import { bindInput } from './input.js';
import { Sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') || '7', 10);
const seed = Number.isSafeInteger(seedParam) ? seedParam : 7;

const state = createState(seed);
const sfx = new Sfx();

function cycleCrop(dir) {
  const idx = CROPS.findIndex((c) => c.id === state.selectedCrop);
  const next = CROPS[(idx + dir + CROPS.length) % CROPS.length];
  state.selectedCrop = next.id;
  state.tool = 'seed';
  state.message = `${next.name} dipilih — klik bed yang sudah dicangkul untuk menanam.`;
}

function endDay() {
  if (state.screen !== 'game' || state.summary || state.shopOpen) return;
  const res = advanceDay(state);
  sfx.play('day');
  if (res.wasLast) {
    state.screen = 'end';
    sfx.play('fanfare');
    return;
  }
  const season = seasonOf(state.day);
  const lines = [
    `Hari ${state.day - 1} selesai — sekarang ${season.name}, hari ${((state.day - 2) % 7) + 1}/7.`,
    `${res.grown} tanaman tumbuh${res.matured ? `, ${res.matured} baru siap panen` : ''}.`,
    res.rained ? 'Hujan semalam menyiram semua bed sampai basah.' : `Cuaca hari ini: ${state.weather === 'cerah' ? 'Cerah' : 'Berawan'}.`,
    res.weeds ? `${res.weeds} gulma baru muncul — cabut sebelum menghambat tumbuh!` : 'Tidak ada gulma baru hari ini.',
    `${readyCount(state)} tanaman siap panen · Koin: ${state.coins}`,
  ];
  state.summary = { title: `Hari ${state.day - 1} Selesai`, lines };
}

const actions = {
  startGame() {
    if (state.screen === 'title') { state.screen = 'game'; sfx.ensure(); sfx.play('click'); }
  },
  togglePause() {
    if (state.screen === 'game') state.screen = 'pause';
    else if (state.screen === 'pause') state.screen = 'game';
  },
  endDay,
  toggleShop() { state.shopOpen = !state.shopOpen; },
  closeSummary() { state.summary = null; },
  cycleCrop,
};

bindInput(canvas, state, sfx, actions);

function frame() {
  draw(ctx, state);
  requestAnimationFrame(frame);
}

if (shotName) {
  // Mode screenshot: staging deterministik, langsung layar game.
  stageShot(state, shotName, seed);
  // Posisikan kursor alat di atas kebun agar watering can terlihat di gambar.
  state.mouse = { x: 560, y: 300, inside: true };
  document.title = `Kebun Empat Musim — ${shotName}`;
} else {
  state.weather = weatherFor(seed, 1);
}

requestAnimationFrame(frame);
window.__shotReady = true;
window.__state = state;

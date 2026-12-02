// Kebun Empat Musim — input mouse + keyboard.
// Semua klik bed memakai alat terpilih; klik gulma selalu mencabutnya dulu.

import { CANVAS_W, CANVAS_H, CROPS, layout } from './config.js';
import { tillBed, plantSeed, waterBed, harvestBed, pullWeed, buySeed } from './crops.js';

function toGameCoords(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((clientX - r.left) / r.width) * CANVAS_W,
    y: ((clientY - r.top) / r.height) * CANVAS_H,
  };
}

function inside(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

export function bindInput(canvas, state, sfx, actions) {
  const L = layout();

  function handleBedClick(i, sfxName) {
    const bed = state.beds[i];
    // Klik tepat pada gulma selalu mencabut, alat apa pun.
    if (bed.weed) {
      const p = state.mouse;
      const b = L.beds[i];
      const wx = b.x + bed.weedX, wy = b.y + bed.weedY;
      if (Math.hypot(p.x - wx, p.y - wy) < 34) {
        const res = pullWeed(state, i);
        if (res.ok) sfx.play(res.sfx);
        return;
      }
    }
    let res;
    if (state.tool === 'hoe') { res = tillBed(state, i); if (res.ok) sfx.play('till'); }
    else if (state.tool === 'water') res = waterBed(state, i);
    else if (state.tool === 'seed') res = plantSeed(state, i, state.selectedCrop);
    else res = harvestBed(state, i);
    if (res && res.ok && res.sfx) sfx.play(res.sfx);
    else if (res && !res.ok && res.msg) state.message = res.msg;
  }

  function onClick(ev) {
    sfx.ensure();
    const p = toGameCoords(canvas, ev.clientX, ev.clientY);
    state.mouse = { x: p.x, y: p.y, inside: true };
    if (state.screen === 'title') { actions.startGame(); return; }
    if (state.screen === 'end') return;
    if (state.screen === 'pause') { actions.togglePause(); return; }
    // Ringkasan akhir hari: klik mana pun menutupnya.
    if (state.summary) { actions.closeSummary(); return; }
    // Modal toko: klik di dalam modal = beli/tutup; di luar = tutup.
    if (state.shopOpen) {
      const m = L.shopModal;
      if (inside(p, { x: m.x + m.w - 46, y: m.y + 10, w: 36, h: 30 })) { actions.toggleShop(); return; }
      for (let k = 0; k < CROPS.length; k++) {
        const row = { x: m.x + 24, y: m.y + 64 + k * 58, w: m.w - 48, h: 50 };
        if (inside(p, row)) {
          const buyBtn = { x: row.x + row.w - 110, y: row.y + 8, w: 96, h: 34 };
          if (inside(p, buyBtn)) {
            const res = buySeed(state, CROPS[k].id, 1);
            if (res.ok) sfx.play(res.sfx); else state.message = res.msg;
          } else {
            state.selectedCrop = CROPS[k].id; state.tool = 'seed';
            state.message = `${CROPS[k].name} dipilih — klik bed yang sudah dicangkul.`;
          }
          return;
        }
      }
      if (!inside(p, m)) actions.toggleShop();
      return;
    }
    // Tombol bawah.
    if (inside(p, L.buttons.endDay)) { actions.endDay(); return; }
    if (inside(p, L.buttons.shop)) { actions.toggleShop(); sfx.play('click'); return; }
    // Panel benih: klik nama = pilih tanaman; klik "+" = beli 1.
    for (let k = 0; k < CROPS.length; k++) {
      const row = L.seedRows[k];
      if (inside(p, row)) {
        const plus = { x: row.x + row.w - 34, y: row.y + 6, w: 28, h: 30 };
        if (inside(p, plus)) {
          const res = buySeed(state, CROPS[k].id, 1);
          if (res.ok) sfx.play(res.sfx); else state.message = res.msg;
        } else {
          state.selectedCrop = CROPS[k].id;
          state.tool = 'seed';
          state.message = `${CROPS[k].name} dipilih — klik bed yang sudah dicangkul untuk menanam.`;
          sfx.play('click');
        }
        return;
      }
    }
    // Bed kebun.
    for (let i = 0; i < L.beds.length; i++) {
      if (inside(p, L.beds[i])) { handleBedClick(i); return; }
    }
  }

  function onMove(ev) {
    const p = toGameCoords(canvas, ev.clientX, ev.clientY);
    state.mouse = { x: p.x, y: p.y, inside: true };
  }

  function onKey(ev) {
    if (state.screen === 'title' && (ev.code === 'Space' || ev.code === 'Enter')) {
      ev.preventDefault(); actions.startGame(); return;
    }
    if (ev.code === 'Escape') {
      if (state.screen === 'game' || state.screen === 'pause') actions.togglePause();
      return;
    }
    if (state.screen !== 'game') return;
    if (state.summary) {
      if (ev.code === 'Space' || ev.code === 'Enter') { ev.preventDefault(); actions.closeSummary(); }
      return;
    }
    if (state.shopOpen) {
      if (ev.code === 'KeyB' || ev.code === 'Escape') actions.toggleShop();
      return;
    }
    switch (ev.code) {
      case 'Digit1': state.tool = 'hoe'; sfx.play('click'); break;
      case 'Digit2': state.tool = 'water'; sfx.play('click'); break;
      case 'Digit3': state.tool = 'seed'; sfx.play('click'); break;
      case 'Digit4': state.tool = 'harvest'; sfx.play('click'); break;
      case 'KeyB': actions.toggleShop(); break;
      case 'Space': ev.preventDefault(); actions.endDay(); break;
      case 'KeyZ': actions.cycleCrop(-1); break;
      case 'KeyX': actions.cycleCrop(1); break;
      default: break;
    }
  }

  canvas.addEventListener('click', onClick);
  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mouseleave', () => { state.mouse.inside = false; });
  window.addEventListener('keydown', onKey);
}

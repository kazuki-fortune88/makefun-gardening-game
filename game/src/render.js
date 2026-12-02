// Kebun Empat Musim — semua gambar digambar di canvas, tanpa aset eksternal.

import {
  CANVAS_W, CANVAS_H, CROPS, CROP_BY_ID, SEASONS, TOOLS, TOOL_BY_ID,
  layout, seasonOf, dayInSeason, TOTAL_DAYS,
} from './config.js';
import { growthStage, isMature, harvestValue, plantedCount, readyCount } from './crops.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = '600') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function coinIcon(ctx, x, y, r) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#f7c948'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#b8860b'; ctx.stroke();
  ctx.fillStyle = '#8a6508'; ctx.font = `700 ${r}px system-ui, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('C', x, y + 1);
}

function weatherIcon(ctx, kind, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'cerah') {
    ctx.fillStyle = '#f7c948';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f7c948'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * s * 0.6, Math.sin(a) * s * 0.6);
      ctx.lineTo(Math.cos(a) * s * 0.8, Math.sin(a) * s * 0.8);
      ctx.stroke();
    }
  } else if (kind === 'berawan') {
    ctx.fillStyle = '#e8eef2';
    ctx.beginPath();
    ctx.arc(-s * 0.25, 0, s * 0.32, 0, Math.PI * 2);
    ctx.arc(s * 0.2, -s * 0.08, s * 0.4, 0, Math.PI * 2);
    ctx.arc(s * 0.45, s * 0.1, s * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c8d2da';
    ctx.fillRect(-s * 0.55, s * 0.12, s * 1.1, s * 0.22);
  } else {
    ctx.fillStyle = '#9fb3c8';
    ctx.beginPath();
    ctx.arc(-s * 0.2, -s * 0.1, s * 0.32, 0, Math.PI * 2);
    ctx.arc(s * 0.25, -s * 0.15, s * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4a90d9'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * s * 0.35, s * 0.3);
      ctx.lineTo(i * s * 0.35 - s * 0.08, s * 0.62);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawCrop(ctx, crop, stage, cx, cy, scale) {
  // cy = permukaan tanah; tanaman tumbuh ke atas.
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  const stem = crop.stem, leaf = crop.leaf, fruit = crop.fruit;
  if (stage === 0) {
    // Benih: dua kecambah mungil.
    ctx.strokeStyle = '#7ec850'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.quadraticCurveTo(-6, -8, -9, -11); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, 0); ctx.quadraticCurveTo(6, -8, 9, -11); ctx.stroke();
    ctx.fillStyle = '#8fd14f';
    ctx.beginPath(); ctx.ellipse(-9, -12, 5, 3, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9, -12, 5, 3, 0.5, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = stem; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -16); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [dx, dy, rot] of [[-9, -10, -0.6], [9, -12, 0.6], [0, -18, 0]]) {
      ctx.save(); ctx.translate(dx, dy); ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  } else if (stage === 2) {
    ctx.strokeStyle = stem; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -18, 0, -32); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [dx, dy, rot, rx] of [[-13, -16, -0.7, 11], [13, -20, 0.7, 11], [-8, -28, -0.4, 9], [9, -30, 0.4, 9]]) {
      ctx.save(); ctx.translate(dx, dy); ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, rx, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  } else if (stage === 3) {
    ctx.strokeStyle = stem; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(3, -22, 0, -40); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [dx, dy, rot] of [[-15, -20, -0.7], [15, -24, 0.7], [-10, -34, -0.4], [11, -36, 0.4]]) {
      ctx.save(); ctx.translate(dx, dy); ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, 11, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    // Kuncup bunga / buah muda.
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, -44, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.arc(-12, -38, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -40, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    // Matang: rimbun + buah besar + kilau.
    ctx.strokeStyle = stem; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -26, 0, -46); ctx.stroke();
    ctx.fillStyle = leaf;
    for (const [dx, dy, rot] of [[-18, -22, -0.8], [18, -26, 0.8], [-12, -38, -0.5], [13, -40, 0.5], [0, -48, 0]]) {
      ctx.save(); ctx.translate(dx, dy); ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, 13, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = fruit;
    for (const [dx, dy, r] of [[-14, -44, 8], [12, -48, 8], [0, -34, 7], [-4, -52, 6]]) {
      ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.arc(dx - 2.5, dy - 2.5, 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = fruit;
    }
    // Kilau siap panen.
    ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -30, 34, -0.6, 0.6); ctx.stroke();
  }
  ctx.restore();
}

function drawWeed(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(i * 5, 0);
    ctx.quadraticCurveTo(i * 7, -14, i * 10, -20 - Math.abs(i)); ctx.stroke();
  }
  ctx.fillStyle = '#ff5252';
  ctx.beginPath(); ctx.arc(0, -24, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawToolIcon(ctx, tool, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  if (tool === 'hoe') {
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.4, s * 0.5); ctx.lineTo(s * 0.3, -s * 0.4); ctx.stroke();
    ctx.fillStyle = '#90a4ae';
    ctx.beginPath(); ctx.moveTo(s * 0.3, -s * 0.4); ctx.lineTo(s * 0.62, -s * 0.1); ctx.lineTo(s * 0.42, s * 0.08); ctx.closePath(); ctx.fill();
  } else if (tool === 'water') {
    // Watering can: badan biru, cerat, gagang — harus jelas terlihat.
    ctx.fillStyle = '#2f9be8';
    rr(ctx, -s * 0.42, -s * 0.28, s * 0.72, s * 0.62, 6); ctx.fill();
    ctx.fillStyle = '#1d6fb8';
    ctx.fillRect(-s * 0.46, -s * 0.34, s * 0.8, s * 0.12);
    ctx.strokeStyle = '#1d6fb8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(s * 0.28, -s * 0.05); ctx.lineTo(s * 0.62, -s * 0.3); ctx.stroke();
    ctx.fillStyle = '#7cc4f5';
    ctx.beginPath(); ctx.arc(s * 0.64, -s * 0.32, s * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-s * 0.42, 0, s * 0.26, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
    ctx.fillStyle = '#4a90d9';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(s * 0.66 + i * 3, -s * 0.14 + i * 9, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (tool === 'seed') {
    ctx.fillStyle = '#c9a227';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.5); ctx.quadraticCurveTo(s * 0.42, -s * 0.1, s * 0.3, s * 0.4);
    ctx.quadraticCurveTo(0, s * 0.55, -s * 0.3, s * 0.4); ctx.quadraticCurveTo(-s * 0.42, -s * 0.1, 0, -s * 0.5); ctx.fill();
    ctx.fillStyle = '#7ed957';
    for (const [dx, dy] of [[-8, -2], [6, 4], [0, 12]]) { ctx.beginPath(); ctx.arc(dx, dy, 3, 0, Math.PI * 2); ctx.fill(); }
  } else {
    ctx.fillStyle = '#b08954';
    ctx.beginPath(); ctx.moveTo(-s * 0.45, -s * 0.1); ctx.lineTo(s * 0.45, -s * 0.1); ctx.lineTo(s * 0.32, s * 0.45); ctx.lineTo(-s * 0.32, s * 0.45); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-s * 0.45, -s * 0.1); ctx.lineTo(s * 0.45, -s * 0.1); ctx.stroke();
    ctx.fillStyle = '#ff6b35';
    ctx.beginPath(); ctx.arc(-s * 0.12, -s * 0.22, s * 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath(); ctx.arc(s * 0.16, -s * 0.24, s * 0.12, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawGardener(ctx, state, g) {
  const cx = g.x + 34, ground = g.y + g.h - 4;
  ctx.save();
  // Bayangan.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(cx, ground, 30, 6, 0, 0, Math.PI * 2); ctx.fill();
  // Kaki + overalls.
  ctx.fillStyle = '#3b5bdb';
  ctx.fillRect(cx - 13, ground - 24, 11, 24);
  ctx.fillRect(cx + 2, ground - 24, 11, 24);
  ctx.fillStyle = '#5c7cfa';
  rr(ctx, cx - 15, ground - 44, 30, 24, 5); ctx.fill();
  // Lengan memegang alat ke depan.
  ctx.strokeStyle = '#f2c89b'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 8, ground - 38); ctx.lineTo(cx + 34, ground - 30); ctx.stroke();
  // Kepala + topi jerami.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(cx, ground - 52, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath(); ctx.ellipse(cx, ground - 60, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(cx - 9, ground - 70, 18, 10);
  ctx.fillStyle = '#8d6e63';
  ctx.fillRect(cx - 9, ground - 62, 18, 3);
  // Alat di tangan — watering can digambar besar & jelas.
  const tool = state.tool;
  if (tool === 'water') {
    drawToolIcon(ctx, 'water', cx + 48, ground - 28, 46);
  } else if (tool === 'hoe') {
    drawToolIcon(ctx, 'hoe', cx + 46, ground - 30, 44);
  } else if (tool === 'seed') {
    drawToolIcon(ctx, 'seed', cx + 44, ground - 30, 40);
  } else {
    drawToolIcon(ctx, 'harvest', cx + 46, ground - 28, 42);
  }
  ctx.restore();
  const toolName = TOOL_BY_ID[state.tool].name;
  const tx = g.x + 150;
  text(ctx, `Alat: ${toolName}`, tx, g.y + 22, 14, '#2d4a22');
  const crop = CROP_BY_ID[state.selectedCrop];
  text(ctx, `Benih: ${crop.name}`, tx, g.y + 46, 12, '#4a6b3a');
}

function drawTopBar(ctx, state) {
  const season = seasonOf(state.day);
  ctx.fillStyle = '#2f5233';
  ctx.fillRect(0, 0, CANVAS_W, 54);
  ctx.fillStyle = '#3c6b40';
  ctx.fillRect(0, 50, CANVAS_W, 4);
  // Koin.
  coinIcon(ctx, 30, 27, 13);
  text(ctx, `${state.coins}`, 50, 28, 24, '#ffe066', 'left', '800');
  text(ctx, 'koin', 50 + String(state.coins).length * 14 + 8, 29, 13, '#cfe8c0');
  // Kalender 4 musim.
  let x = 250;
  for (const s of SEASONS) {
    const active = s.id === season.id;
    ctx.fillStyle = active ? s.color : 'rgba(255,255,255,0.14)';
    rr(ctx, x, 10, 96, 34, 8); ctx.fill();
    if (active) { ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke(); }
    text(ctx, s.name, x + 48, 22, 14, active ? '#12210f' : '#d9ead2', 'center', '700');
    text(ctx, active ? `Hari ${dayInSeason(state.day)}/7` : '·', x + 48, 37, 10, active ? '#12210f' : '#9db89a', 'center');
    x += 104;
  }
  // Progres 28 hari.
  const px = 690, pw = 180;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  rr(ctx, px, 20, pw, 12, 6); ctx.fill();
  ctx.fillStyle = '#ffe066';
  rr(ctx, px, 20, Math.max(14, pw * (state.day / TOTAL_DAYS)), 12, 6); ctx.fill();
  text(ctx, `Hari ${state.day}/${TOTAL_DAYS}`, px + pw / 2, 38, 11, '#d9ead2', 'center');
  // Cuaca.
  weatherIcon(ctx, state.weather, 930, 27, 26);
  const wName = state.weather === 'cerah' ? 'Cerah' : state.weather === 'berawan' ? 'Berawan' : 'Hujan';
  text(ctx, wName, 950, 28, 14, '#eaf5e4');
  // Target.
  text(ctx, 'Target: koin terbanyak di Hari 28', 1030, 28, 13, '#ffe066', 'left', '700');
}

function drawBed(ctx, state, bed, rect, i) {
  const { x, y, w, h } = rect;
  // Rumput latar bed.
  ctx.fillStyle = '#79b264';
  rr(ctx, x, y, w, h, 12); ctx.fill();
  // Tanah.
  const wet = bed.moisture >= 50;
  ctx.fillStyle = bed.tilled ? (wet ? '#5a3d24' : '#7a5230') : '#8a9a5b';
  rr(ctx, x + 6, y + 6, w - 12, h - 12, 10); ctx.fill();
  if (bed.tilled) {
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
    for (let r = 1; r <= 3; r++) {
      ctx.beginPath(); ctx.moveTo(x + 14, y + 6 + (r * (h - 12)) / 4);
      ctx.lineTo(x + w - 14, y + 6 + (r * (h - 12)) / 4); ctx.stroke();
    }
  } else {
    text(ctx, 'Belum dicangkul', x + w / 2, y + h / 2 - 8, 13, '#f4f1de', 'center');
    text(ctx, 'pakai Cangkul (1)', x + w / 2, y + h / 2 + 12, 11, '#e6e2c8', 'center');
  }
  // Tanaman.
  const crop = bed.cropId ? CROP_BY_ID[bed.cropId] : null;
  if (crop) {
    const stage = growthStage(bed);
    drawCrop(ctx, crop, stage, x + w / 2, y + h - 42, stage >= 4 ? 1.15 : 1);
    if (stage >= 4) {
      text(ctx, 'SIAP PANEN!', x + w / 2, y + 24, 13, '#ffe066', 'center', '800');
    } else {
      text(ctx, crop.name, x + w / 2, y + 22, 12, '#fff', 'center', '700');
      text(ctx, `tahap ${stage + 1}/5 · ${Math.max(0, crop.days - Math.floor(bed.progress))} hari lagi`, x + w / 2, y + 38, 10, '#e8f5d8', 'center');
    }
  }
  // Gulma: rumpun di tanah + lencana merah di sudut bed (tanpa menutup teks).
  if (bed.weed) {
    drawWeed(ctx, x + bed.weedX, y + bed.weedY);
    ctx.fillStyle = '#e53935';
    ctx.beginPath(); ctx.arc(x + w - 18, y + 18, 11, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = '#fff'; ctx.stroke();
    text(ctx, '!', x + w - 18, y + 19, 14, '#fff', 'center', '800');
  }
  // Bar kelembapan.
  const bw = w - 24, bx = x + 12, by = y + h - 20;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  rr(ctx, bx, by, bw, 8, 4); ctx.fill();
  ctx.fillStyle = bed.moisture >= 30 ? '#4a90d9' : '#e07b39';
  if (bed.moisture > 0) { rr(ctx, bx, by, Math.max(8, bw * (bed.moisture / 100)), 8, 4); ctx.fill(); }
  text(ctx, `Air ${Math.round(bed.moisture)}%`, x + w - 12, by - 12, 10, '#dbeafe', 'right');
  // Nomor bed.
  text(ctx, `${i + 1}`, x + 12, y + 16, 11, 'rgba(255,255,255,0.75)');
}

function drawSidePanel(ctx, state) {
  const L = layout();
  const p = L.panel;
  ctx.fillStyle = '#f7f3e3';
  rr(ctx, p.x, p.y, p.w, p.h, 14); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#c9bd93'; ctx.stroke();
  text(ctx, 'BENIH — klik nama untuk memilih, + untuk beli', p.x + 14, p.y + 18, 13, '#4a5d23', 'left', '800');
  for (let k = 0; k < CROPS.length; k++) {
    const c = CROPS[k];
    const row = L.seedRows[k];
    const selected = state.selectedCrop === c.id;
    ctx.fillStyle = selected ? '#dcefb9' : '#fff';
    rr(ctx, row.x, row.y, row.w, row.h, 8); ctx.fill();
    if (selected) { ctx.lineWidth = 2; ctx.strokeStyle = '#58b368'; ctx.stroke(); }
    ctx.fillStyle = c.fruit;
    ctx.beginPath(); ctx.arc(row.x + 16, row.y + 21, 8, 0, Math.PI * 2); ctx.fill();
    text(ctx, c.name, row.x + 32, row.y + 15, 13, '#26331a', 'left', '700');
    const bonus = c.bonusSeason ? ` · bonus ${SEASONS.find((s) => s.id === c.bonusSeason).name} +${c.bonus}` : '';
    text(ctx, `${c.days} hari · ${c.value} koin${bonus}`, row.x + 32, row.y + 31, 10, '#6b7a55');
    text(ctx, `x${state.seeds[c.id]}`, row.x + row.w - 78, row.y + 21, 14, '#26331a', 'right', '800');
    ctx.fillStyle = '#2f9be8';
    rr(ctx, row.x + row.w - 34, row.y + 6, 28, 30, 6); ctx.fill();
    text(ctx, '+', row.x + row.w - 20, row.y + 22, 16, '#fff', 'center', '800');
    text(ctx, `${c.seedPrice} koin`, row.x + row.w - 40, row.y + 21, 10, '#6b7a55', 'right');
  }
  text(ctx, 'HASIL PANEN', p.x + 14, p.y + 332, 13, '#4a5d23', 'left', '800');
  let totalValue = 0;
  for (let k = 0; k < CROPS.length; k++) {
    const c = CROPS[k];
    const row = L.harvestRows[k];
    const n = state.harvest[c.id] | 0;
    totalValue += n * c.value;
    text(ctx, c.name, row.x + 6, row.y + 13, 12, '#26331a');
    text(ctx, `x${n}`, row.x + 180, row.y + 13, 12, '#26331a', 'right', '700');
    text(ctx, `${n * c.value} koin`, row.x + row.w - 6, row.y + 13, 12, '#6b7a55', 'right');
  }
  text(ctx, `Total panen: ${state.harvestedTotal} tanaman · nilai ${totalValue} koin`, p.x + 14, p.y + 536, 12, '#4a5d23');
  text(ctx, `Disiram: ${state.stats.watered} · Ditanam: ${state.stats.planted} · Gulma dicabut: ${state.stats.weedsPulled}`, p.x + 14, p.y + 556, 11, '#6b7a55');
  // Bantuan kontrol.
  ctx.fillStyle = '#eef3df';
  rr(ctx, p.x + 10, p.y + 572, p.w - 20, 52, 8); ctx.fill();
  text(ctx, '1 Cangkul · 2 Penyiram · 3 Benih · 4 Panen', p.x + 20, p.y + 588, 12, '#33471e', 'left', '700');
  text(ctx, 'Spasi: akhiri hari · B: toko · Esc: jeda · Z/X: ganti benih', p.x + 20, p.y + 608, 11, '#5b6b45');
}

function drawBottomBar(ctx, state) {
  const L = layout();
  const b = L.bottomBar;
  ctx.fillStyle = '#eef3df';
  rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fill();
  drawGardener(ctx, state, L.gardener);
  // Tombol.
  for (const [key, label, sub] of [
    ['endDay', 'Akhiri Hari (Spasi)', `${readyCount(state)} siap panen`],
    ['shop', 'Toko Benih (B)', `${state.coins} koin`],
  ]) {
    const r = L.buttons[key];
    ctx.fillStyle = key === 'endDay' ? '#58b368' : '#2f9be8';
    rr(ctx, r.x, r.y, r.w, r.h, 9); ctx.fill();
    text(ctx, label, r.x + r.w / 2, r.y + 17, 13, '#fff', 'center', '800');
    text(ctx, sub, r.x + r.w / 2, r.y + 33, 10, 'rgba(255,255,255,0.9)', 'center');
  }
  // Indikator alat aktif.
  let tx = 310;
  for (const t of TOOLS) {
    const active = state.tool === t.id;
    ctx.fillStyle = active ? '#2f5233' : '#fff';
    rr(ctx, tx, 636, 62, 44, 8); ctx.fill();
    if (active) { ctx.lineWidth = 2; ctx.strokeStyle = '#ffe066'; ctx.stroke(); }
    drawToolIcon(ctx, t.id, tx + 31, 650, 26);
    text(ctx, t.key, tx + 31, 672, 10, active ? '#ffe066' : '#5b6b45', 'center', '700');
    tx += 68;
  }
}

function drawShopModal(ctx, state) {
  const L = layout();
  const m = L.shopModal;
  ctx.fillStyle = 'rgba(20,40,20,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fffdf2';
  rr(ctx, m.x, m.y, m.w, m.h, 16); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#c9bd93'; ctx.stroke();
  text(ctx, 'TOKO BENIH — Kebun Empat Musim', m.x + 24, m.y + 30, 20, '#2f5233', 'left', '800');
  coinIcon(ctx, m.x + m.w - 200, m.y + 30, 12);
  text(ctx, `${state.coins} koin`, m.x + m.w - 182, m.y + 30, 18, '#8a6508', 'left', '800');
  ctx.fillStyle = '#e07b39';
  rr(ctx, m.x + m.w - 46, m.y + 10, 36, 30, 7); ctx.fill();
  text(ctx, '✕', m.x + m.w - 28, m.y + 26, 15, '#fff', 'center', '800');
  for (let k = 0; k < CROPS.length; k++) {
    const c = CROPS[k];
    const y = m.y + 64 + k * 58;
    ctx.fillStyle = k % 2 ? '#f7f3e3' : '#fff';
    rr(ctx, m.x + 24, y, m.w - 48, 50, 9); ctx.fill();
    ctx.fillStyle = c.fruit;
    ctx.beginPath(); ctx.arc(m.x + 48, y + 25, 11, 0, Math.PI * 2); ctx.fill();
    text(ctx, c.name, m.x + 68, y + 18, 15, '#26331a', 'left', '700');
    const bonus = c.bonusSeason ? ` · Bonus panen ${SEASONS.find((s) => s.id === c.bonusSeason).name}: +${c.bonus} koin` : '';
    text(ctx, `Panen ${c.days} hari · nilai ${c.value} koin${bonus}`, m.x + 68, y + 37, 11, '#6b7a55');
    text(ctx, `Punya x${state.seeds[c.id]}`, m.x + m.w - 150, y + 25, 12, '#26331a', 'right');
    ctx.fillStyle = state.coins >= c.seedPrice ? '#58b368' : '#b0b0a8';
    rr(ctx, m.x + m.w - 134, y + 8, 96, 34, 8); ctx.fill();
    text(ctx, `Beli ${c.seedPrice} koin`, m.x + m.w - 86, y + 26, 13, '#fff', 'center', '800');
  }
  text(ctx, 'Klik baris untuk memilih benih · klik Beli untuk membeli 1 benih · klik di luar untuk menutup', m.x + 24, m.y + m.h - 22, 12, '#6b7a55');
}

function drawSummaryModal(ctx, state) {
  const L = layout();
  const m = L.summaryModal;
  const s = state.summary;
  ctx.fillStyle = 'rgba(20,40,20,0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fffdf2';
  rr(ctx, m.x, m.y, m.w, m.h, 16); ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#c9bd93'; ctx.stroke();
  text(ctx, s.title, m.x + m.w / 2, m.y + 36, 22, '#2f5233', 'center', '800');
  let y = m.y + 84;
  for (const line of s.lines) {
    text(ctx, line, m.x + m.w / 2, y, 15, '#33471e', 'center');
    y += 30;
  }
  ctx.fillStyle = '#58b368';
  rr(ctx, m.x + m.w / 2 - 90, m.y + m.h - 62, 180, 40, 9); ctx.fill();
  text(ctx, 'Lanjut (Spasi)', m.x + m.w / 2, m.y + m.h - 42, 14, '#fff', 'center', '800');
}

function drawTitle(ctx, state) {
  const L = layout();
  const c = L.titleCard;
  ctx.fillStyle = '#2f5233';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Langit + tanah hiasan.
  ctx.fillStyle = '#8ec97f';
  ctx.fillRect(0, 0, CANVAS_W, 420);
  ctx.fillStyle = '#6aa84f';
  ctx.fillRect(0, 420, CANVAS_W, 300);
  weatherIcon(ctx, 'cerah', 1120, 90, 70);
  for (let i = 0; i < 5; i++) drawCrop(ctx, CROPS[i % CROPS.length], 4, 120 + i * 260, 690, 1.6);
  ctx.fillStyle = 'rgba(255,253,242,0.96)';
  rr(ctx, c.x, c.y, c.w, c.h, 20); ctx.fill();
  text(ctx, 'KEBUN EMPAT MUSIM', c.x + c.w / 2, c.y + 62, 44, '#2f5233', 'center', '800');
  text(ctx, 'Tanam · Siram · Panen — lewati 4 musim dalam 28 hari', c.x + c.w / 2, c.y + 108, 17, '#5b6b45', 'center');
  text(ctx, '12 bed · 6 tanaman orisinal · cuaca & gulma acak', c.x + c.w / 2, c.y + 136, 14, '#6b7a55', 'center');
  text(ctx, 'Kangkung Kilat 2 hari · Cabai Rawit 3 · Stroberi Senja 3 (bonus Semi)', c.x + c.w / 2, c.y + 178, 14, '#33471e', 'center');
  text(ctx, 'Tomat Ceria 4 · Jagung Manis 4 (bonus Kemarau) · Labu Kuning 5 (bonus Gugur)', c.x + c.w / 2, c.y + 202, 14, '#33471e', 'center');
  text(ctx, 'Kering = tumbuh lambat · Hujan menyiram semua bed · Gulma menghambat tumbuh', c.x + c.w / 2, c.y + 236, 13, '#6b7a55', 'center');
  text(ctx, 'Target: koin terbanyak di akhir Hari 28!', c.x + c.w / 2, c.y + 266, 16, '#b97a1e', 'center', '800');
  text(ctx, 'Klik / Spasi untuk mulai', c.x + c.w / 2, c.y + 322, 20, '#2f5233', 'center', '800');
  text(ctx, 'Mouse: klik bed dengan alat terpilih · 1 Cangkul · 2 Penyiram · 3 Benih · 4 Panen', c.x + c.w / 2, c.y + 366, 13, '#5b6b45', 'center');
  text(ctx, 'Spasi: akhiri hari · B: toko benih · Z/X: ganti benih · Esc: jeda', c.x + c.w / 2, c.y + 392, 13, '#5b6b45', 'center');
  drawToolIcon(ctx, 'water', c.x + c.w / 2 - 120, c.y + 452, 64);
  drawToolIcon(ctx, 'hoe', c.x + c.w / 2 - 40, c.y + 452, 64);
  drawToolIcon(ctx, 'seed', c.x + c.w / 2 + 40, c.y + 452, 64);
  drawToolIcon(ctx, 'harvest', c.x + c.w / 2 + 120, c.y + 452, 64);
}

function drawPause(ctx) {
  ctx.fillStyle = 'rgba(20,40,20,0.6)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, 'JEDA', CANVAS_W / 2, 300, 48, '#fff', 'center', '800');
  text(ctx, 'Tekan Esc / klik untuk lanjut berkebun', CANVAS_W / 2, 350, 16, '#eaf5e4', 'center');
}

function drawEnd(ctx, state) {
  ctx.fillStyle = '#2f5233';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#8ec97f';
  ctx.fillRect(0, 0, CANVAS_W, 300);
  for (let i = 0; i < 6; i++) drawCrop(ctx, CROPS[i], 4, 110 + i * 215, 280, 1.5);
  const score = state.coins + state.harvestedTotal * 5;
  ctx.fillStyle = 'rgba(255,253,242,0.96)';
  rr(ctx, 290, 180, 700, 400, 20); ctx.fill();
  text(ctx, 'PANEN RAYA SELESAI!', 640, 232, 38, '#2f5233', 'center', '800');
  text(ctx, 'Empat musim telah berlalu — inilah hasil kebunmu.', 640, 272, 15, '#5b6b45', 'center');
  text(ctx, `SKOR AKHIR: ${score}`, 640, 330, 34, '#b97a1e', 'center', '800');
  text(ctx, `Koin akhir: ${state.coins}  ·  Tanaman dipanen: ${state.harvestedTotal}`, 640, 378, 16, '#33471e', 'center');
  text(ctx, `Koin dari panen: ${state.coinsEarned}  ·  Benih dibeli: ${state.coinsSpent} koin`, 640, 406, 14, '#5b6b45', 'center');
  text(ctx, `Disiram ${state.stats.watered}× · Ditanam ${state.stats.planted} · Gulma dicabut ${state.stats.weedsPulled}`, 640, 434, 14, '#5b6b45', 'center');
  const best = [...CROPS].sort((a, b) => (state.harvest[b.id] | 0) - (state.harvest[a.id] | 0))[0];
  text(ctx, `Tanaman terbanyak dipanen: ${best.name} (x${state.harvest[best.id] | 0})`, 640, 466, 14, '#33471e', 'center', '700');
  text(ctx, 'Terima kasih sudah berkebun! Muat ulang untuk bermain lagi.', 640, 516, 13, '#6b7a55', 'center');
}

export function draw(ctx, state) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  if (state.screen === 'title') { drawTitle(ctx, state); return; }
  if (state.screen === 'end') { drawEnd(ctx, state); return; }
  // Latar kebun.
  const season = seasonOf(state.day);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 54, CANVAS_W, CANVAS_H - 54);
  ctx.fillStyle = '#79b264';
  ctx.fillRect(0, 54, CANVAS_W, CANVAS_H - 54);
  drawTopBar(ctx, state);
  const L = layout();
  // Label area kebun + pesan permainan (rata kanan, dipotong bila terlalu panjang).
  text(ctx, `Kebun — ${season.name} · ${plantedCount(state)} tanaman tumbuh · ${readyCount(state)} siap panen`, 20, 70, 13, '#f4f1de', 'left', '700');
  const msg = state.message.length > 58 ? `${state.message.slice(0, 58)}…` : state.message;
  text(ctx, msg, 868, 70, 12, '#fff', 'right');
  for (let i = 0; i < L.beds.length; i++) drawBed(ctx, state, state.beds[i], L.beds[i], i);
  drawBottomBar(ctx, state);
  drawSidePanel(ctx, state);
  if (state.shopOpen) drawShopModal(ctx, state);
  if (state.summary) drawSummaryModal(ctx, state);
  if (state.screen === 'pause') drawPause(ctx);
  // Kursor alat (selalu di atas segalanya saat di dalam canvas).
  if (state.mouse.inside && state.screen === 'game' && !state.summary) {
    drawToolIcon(ctx, state.tool, state.mouse.x, state.mouse.y - 6, 34);
    ctx.fillStyle = 'rgba(20,40,20,0.75)';
    rr(ctx, state.mouse.x + 14, state.mouse.y + 8, 92, 20, 6); ctx.fill();
    text(ctx, TOOL_BY_ID[state.tool].name, state.mouse.x + 60, state.mouse.y + 19, 11, '#fff', 'center', '700');
  }
}

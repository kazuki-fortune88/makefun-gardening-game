// Kebun Empat Musim — suara sintetis WebAudio, tanpa file audio eksternal.

export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (this.muted) return null;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return this.ctx;
    } catch {
      return null;
    }
  }

  tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = null) {
    const ctx = this.ensure();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + when;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch { /* suara opsional */ }
  }

  noise(dur, vol = 0.08, when = 0, freq = 1200) {
    const ctx = this.ensure();
    if (!ctx) return;
    try {
      const t0 = ctx.currentTime + when;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start(t0);
    } catch { /* suara opsional */ }
  }

  click() { this.tone(660, 0.06, 'triangle', 0.06); }
  plant() { this.tone(520, 0.09, 'sine', 0.12, 0, 780); this.tone(780, 0.12, 'sine', 0.08, 0.07); }
  water() { this.noise(0.28, 0.10, 0, 2400); this.noise(0.22, 0.07, 0.08, 1800); }
  harvest() { this.tone(523, 0.12, 'triangle', 0.11); this.tone(659, 0.12, 'triangle', 0.11, 0.09); this.tone(784, 0.18, 'triangle', 0.11, 0.18); }
  coin() { this.tone(988, 0.09, 'sine', 0.10); this.tone(1319, 0.16, 'sine', 0.10, 0.08); }
  weed() { this.noise(0.12, 0.09, 0, 500); this.tone(300, 0.10, 'triangle', 0.07, 0, 180); }
  till() { this.noise(0.14, 0.10, 0, 300); }
  // Jingle pergantian hari: naik tangga nada mayor.
  dayJingle() {
    const notes = [523, 587, 659, 784, 880];
    notes.forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.10, i * 0.11));
  }
  // Fanfare layar akhir.
  fanfare() {
    const seq = [523, 659, 784, 1047, 784, 1047];
    seq.forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.11, i * 0.14));
  }

  play(name) {
    if (name === 'plant') this.plant();
    else if (name === 'water') this.water();
    else if (name === 'harvest') { this.harvest(); this.coin(); }
    else if (name === 'coin') this.coin();
    else if (name === 'weed') this.weed();
    else if (name === 'till') this.till();
    else if (name === 'day') this.dayJingle();
    else if (name === 'fanfare') this.fanfare();
    else this.click();
  }
}

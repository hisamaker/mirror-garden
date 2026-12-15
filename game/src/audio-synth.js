// Tiny synthesized sound kit. Every tone is made with oscillators at
// play time, so the game ships no audio files and stays fully offline.

export class SoundKit {
  constructor() {
    this.context = null;
    this.muted = false;
  }

  ensure() {
    if (this.context) {
      if (this.context.state === "suspended") this.context.resume();
      return this.context;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    this.context = new AudioCtor();
    return this.context;
  }

  tone(frequency, seconds, type, volume, delay) {
    if (this.muted) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const start = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume || 0.12, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }

  found(combo) {
    const base = 660 + Math.min(combo || 1, 8) * 40;
    this.tone(base, 0.16, "sine", 0.14, 0);
    this.tone(base * 1.5, 0.22, "sine", 0.12, 0.07);
  }

  wrong() {
    this.tone(180, 0.22, "triangle", 0.12, 0);
    this.tone(140, 0.28, "triangle", 0.1, 0.08);
  }

  already() {
    this.tone(440, 0.1, "sine", 0.07, 0);
  }

  hint() {
    this.tone(880, 0.14, "sine", 0.1, 0);
    this.tone(1174, 0.18, "sine", 0.1, 0.1);
  }

  tick() {
    this.tone(1046, 0.06, "square", 0.04, 0);
  }

  clear() {
    [523, 659, 784, 1046].forEach((note, i) => this.tone(note, 0.3, "sine", 0.13, i * 0.11));
  }

  failed() {
    [392, 330, 262].forEach((note, i) => this.tone(note, 0.32, "triangle", 0.12, i * 0.14));
  }

  click() {
    this.tone(740, 0.07, "sine", 0.08, 0);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }
}

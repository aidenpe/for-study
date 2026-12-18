/**
 * Pure Web Audio API procedural sound engine + optional Arabic SpeechSynthesis.
 * Zero external MP3 files needed.
 */

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType = 'sine', volume = 0.08, delay = 0) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const audioEngine = {
  correct(enabled: boolean, combo = 1) {
    if (!enabled) return;
    const base = 523.25 + Math.min(combo, 7) * 35;
    playTone(base, 0.16, 'triangle', 0.09, 0);
    playTone(base * 1.25, 0.2, 'triangle', 0.09, 0.08);
    playTone(base * 1.5, 0.28, 'sine', 0.07, 0.15);
  },

  wrong(enabled: boolean) {
    if (!enabled) return;
    playTone(240, 0.2, 'sawtooth', 0.055, 0);
    playTone(175, 0.28, 'sawtooth', 0.06, 0.12);
  },

  spill(enabled: boolean) {
    if (!enabled) return;
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.35);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  },

  teaPour(enabled: boolean) {
    if (!enabled) return;
    // Soft bubble sequence imitating tea pouring
    const notes = [390, 460, 420, 520, 490, 580, 550];
    notes.forEach((n, i) => {
      playTone(n, 0.09, 'sine', 0.045, i * 0.11);
    });
  },

  steamBlow(enabled: boolean) {
    if (!enabled) return;
    const ctx = getCtx();
    if (!ctx) return;
    const bufferSize = ctx.sampleRate * 0.55;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.2;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, ctx.currentTime);
    filter.Q.setValueAtTime(1.5, ctx.currentTime);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  },

  levelUp(enabled: boolean) {
    if (!enabled) return;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((f, i) => playTone(f, 0.35, 'triangle', 0.08, i * 0.09));
  },

  secretOpen(enabled: boolean) {
    if (!enabled) return;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((f, i) => playTone(f, 0.15, 'sine', 0.06, i * 0.07));
  },

  click(enabled: boolean) {
    if (!enabled) return;
    playTone(680, 0.055, 'sine', 0.035, 0);
  },

  speak(text: string, enabled: boolean) {
    if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ar-SA';
      utter.rate = 1.02;
      utter.pitch = 1.1;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore speech errors
    }
  },
};

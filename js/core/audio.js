// Gentle sound effects and calm Christmas music: a slow music-box "Silent Night"
// (public domain, 1818) over warm pads, soft bass and a little starlight shimmer,
// with a gentle reverb. All synthesised with the Web Audio API: no audio files to load.
import { store } from './util.js';

let ctx, master, sfxBus, musicBus;
let sfxOn = store.get('sfx', true);
let musicOn = false;
let timer = null;
let nextTime = 0;
let step = 0;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.32;
    sfxBus.connect(master);
    // music -> soft low-pass -> dry + reverb
    musicBus = ctx.createGain();
    musicBus.gain.value = 0;
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 2600;
    tone.Q.value = 0.4;
    const dry = ctx.createGain();
    dry.gain.value = 0.72;
    const verb = ctx.createConvolver();
    verb.buffer = impulse(3.6);
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    musicBus.connect(tone);
    tone.connect(dry).connect(master);
    tone.connect(verb).connect(wet).connect(master);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

// A soft, decaying hall made from noise.
function impulse(seconds) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2;
  }
  return buf;
}

function bell(freq, t, dur, bus, vol = 0.5, type = 'sine') {
  const o = ctx.createOscillator();
  const o2 = ctx.createOscillator();
  const g = ctx.createGain();
  const g2 = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  o2.type = 'sine';
  o2.frequency.value = freq * 3.01;
  g2.gain.value = 0.12;
  o.connect(g);
  o2.connect(g2).connect(g);
  g.connect(bus);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.start(t);
  o2.start(t);
  o.stop(t + dur + 0.05);
  o2.stop(t + dur + 0.05);
}

function sweep(f0, f1, t, dur, vol, type = 'triangle') {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(sfxBus);
  o.start(t);
  o.stop(t + dur + 0.05);
}

const SFX = {
  chime: (t) => { bell(hz(88), t, 0.6, sfxBus, 0.35); bell(hz(93), t + 0.08, 0.8, sfxBus, 0.3); },
  sparkle: (t) => [84, 88, 91, 96].forEach((m, i) => bell(hz(m), t + i * 0.06, 0.5, sfxBus, 0.25)),
  pop: (t) => { sweep(300, 900, t, 0.18, 0.4); bell(hz(91), t + 0.12, 0.7, sfxBus, 0.25); },
  flip: (t) => sweep(700, 500, t, 0.08, 0.18, 'sine'),
  match: (t) => { bell(hz(79), t, 0.5, sfxBus, 0.3); bell(hz(84), t + 0.1, 0.7, sfxBus, 0.3); },
  win: (t) => [72, 76, 79, 84, 88].forEach((m, i) => bell(hz(m), t + i * 0.1, 0.9, sfxBus, 0.28)),
  soft: (t) => { sweep(392, 330, t, 0.25, 0.18, 'sine'); },
  tick: (t) => sweep(1400, 900, t, 0.04, 0.12, 'square'),
  catch: (t) => bell(hz(86 + Math.floor(Math.random() * 3) * 2), t, 0.35, sfxBus, 0.22),
};

export function sfx(name) {
  if (!sfxOn || !SFX[name]) return;
  if (!ensure()) return;
  SFX[name](ctx.currentTime + 0.01);
}

export const isSfxOn = () => sfxOn;
export function setSfx(on) {
  sfxOn = on;
  store.set('sfx', on);
}

// ---- Calm music: Silent Night in C, 6/8. [midi note, length in eighths]
const G4 = 67, A4 = 69, B4 = 71, C5 = 72, D5 = 74, E5 = 76, F5 = 77, E4 = 64, F4 = 65, D4 = 62, C4 = 60;
const MELODY = [
  [G4, 3], [A4, 1], [G4, 2], [E4, 6],
  [G4, 3], [A4, 1], [G4, 2], [E4, 6],
  [D5, 4], [D5, 2], [B4, 6],
  [C5, 4], [C5, 2], [G4, 6],
  [A4, 4], [A4, 2], [C5, 3], [B4, 1], [A4, 2],
  [G4, 3], [A4, 1], [G4, 2], [E4, 6],
  [A4, 4], [A4, 2], [C5, 3], [B4, 1], [A4, 2],
  [G4, 3], [A4, 1], [G4, 2], [E4, 6],
  [D5, 4], [D5, 2], [F5, 3], [D5, 1], [B4, 2],
  [C5, 6], [E5, 6],
  [C5, 3], [G4, 1], [E4, 2], [G4, 3], [F4, 1], [D4, 2],
  [C4, 12],
].map(([m, d]) => [m + 12, d]); // music-box register

// One chord per bar (24 bars of song + 2 quiet bars to breathe before it repeats).
const CHORDS = 'C C C C G G C C F F C C F F C C G G7 C C C G7 C C C C'.split(' ');
const VOICING = {
  C: { bass: 36, pad: [55, 60, 64] },
  F: { bass: 41, pad: [53, 57, 60] },
  G: { bass: 43, pad: [55, 59, 62] },
  G7: { bass: 43, pad: [53, 59, 62] },
};
const EIGHTH = 0.46; // slow and unhurried
const BAR = EIGHTH * 6;
const SHIMMER = [84, 86, 88, 91, 93, 96]; // C major pentatonic, high and quiet

const EVENTS = (() => {
  const ev = new Map();
  let pos = 0;
  for (const [m, d] of MELODY) { ev.set(pos, [m, d]); pos += d; }
  return ev;
})();
const LOOP_LEN = CHORDS.length * 6;

// Celesta-like note: soft attack, long gentle ring.
function celesta(freq, t, dur, vol) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  g.connect(musicBus);
  [[1, 1], [2, 0.16], [4.01, 0.03]].forEach(([mult, amp]) => {
    const o = ctx.createOscillator();
    const og = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = freq * mult;
    og.gain.value = amp;
    o.connect(og).connect(g);
    o.start(t);
    o.stop(t + dur + 0.1);
  });
}

// Warm pad: two slightly detuned voices that swell in and fade out.
function pad(freq, t, dur, vol) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + 1.1);
  g.gain.setValueAtTime(vol, t + dur - 0.2);
  g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.4);
  g.connect(musicBus);
  [-5, 5].forEach((cents) => {
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = freq;
    o.detune.value = cents;
    o.connect(g);
    o.start(t);
    o.stop(t + dur + 1.5);
  });
}

function schedule() {
  const ahead = ctx.currentTime + 0.3;
  // After the tab sleeps, skip ahead instead of playing a pile of late notes.
  if (nextTime < ctx.currentTime - 0.1) nextTime = ctx.currentTime + 0.05;
  while (nextTime < ahead) {
    const pos = step % LOOP_LEN;
    const t = nextTime;
    if (pos % 6 === 0) {
      const v = VOICING[CHORDS[pos / 6]];
      v.pad.forEach((m) => pad(hz(m), t, BAR, 0.022));
      celesta(hz(v.bass), t, BAR * 1.4, 0.07);
    }
    const note = EVENTS.get(pos);
    if (note) celesta(hz(note[0]), t, Math.min(3.2, note[1] * EIGHTH + 1.6), 0.11);
    // a little starlight now and then
    if (pos % 6 === 4 && Math.random() < 0.28) celesta(hz(SHIMMER[Math.floor(Math.random() * SHIMMER.length)]), t, 2.4, 0.025);
    nextTime += EIGHTH;
    step++;
  }
}

export const isMusicOn = () => musicOn;
export function setMusic(on) {
  if (on === musicOn) return musicOn;
  if (on) {
    if (!ensure()) return false;
    musicOn = true;
    const now = ctx.currentTime;
    musicBus.gain.cancelScheduledValues(now);
    musicBus.gain.setValueAtTime(musicBus.gain.value, now);
    musicBus.gain.linearRampToValueAtTime(0.85, now + 3);
    nextTime = now + 0.15;
    step = 0;
    timer = setInterval(schedule, 100);
    schedule();
  } else {
    musicOn = false;
    if (ctx) {
      const now = ctx.currentTime;
      musicBus.gain.cancelScheduledValues(now);
      musicBus.gain.setValueAtTime(musicBus.gain.value, now);
      musicBus.gain.linearRampToValueAtTime(0, now + 1.2);
    }
    clearInterval(timer);
    timer = null;
  }
  return musicOn;
}

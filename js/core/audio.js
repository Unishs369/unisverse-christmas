// Gentle sound effects and a music-box "Silent Night" (public domain, 1818),
// all synthesised with the Web Audio API, so there are no audio files to load.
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
    musicBus = ctx.createGain();
    musicBus.gain.value = 0;
    musicBus.connect(master);
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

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

// ---- Music box: Silent Night in C, 6/8. [midi note, length in eighths]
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
].map(([m, d]) => [m + 12, d]); // up an octave: music-box register

// One chord root per bar (24 bars).
const CHORDS = 'C C C C G G C C F F C C F F C C G G C C C G C C'.split(' ');
const ROOTS = { C: [48, 55, 64], F: [53, 60, 69], G: [43, 50, 59] };
const EIGHTH = 0.3;

// Flatten into events on an eighth-note grid.
const EVENTS = (() => {
  const ev = [];
  let pos = 0;
  for (const [m, d] of MELODY) {
    ev.push({ at: pos, m, d });
    pos += d;
  }
  return ev;
})();
const LOOP_LEN = 144;

function schedule() {
  const ahead = ctx.currentTime + 0.25;
  // After the tab sleeps, skip ahead instead of playing a pile of late notes.
  if (nextTime < ctx.currentTime - 0.1) nextTime = ctx.currentTime + 0.05;
  while (nextTime < ahead) {
    const pos = step % LOOP_LEN;
    for (const e of EVENTS) if (e.at === pos) bell(hz(e.m), nextTime, Math.min(2.4, e.d * EIGHTH + 0.9), musicBus, 0.22);
    if (pos % 6 === 0 || pos % 6 === 3) {
      const chord = ROOTS[CHORDS[Math.floor(pos / 6)]];
      const note = pos % 6 === 0 ? chord[0] : chord[1 + ((pos / 3) % 2)];
      bell(hz(note), nextTime, 1.6, musicBus, 0.12, 'triangle');
    }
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
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setValueAtTime(musicBus.gain.value, ctx.currentTime);
    musicBus.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 1.5);
    nextTime = ctx.currentTime + 0.1;
    step = 0;
    timer = setInterval(schedule, 90);
    schedule();
  } else {
    musicOn = false;
    if (ctx) {
      musicBus.gain.cancelScheduledValues(ctx.currentTime);
      musicBus.gain.setValueAtTime(musicBus.gain.value, ctx.currentTime);
      musicBus.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
    }
    clearInterval(timer);
    timer = null;
  }
  return musicOn;
}

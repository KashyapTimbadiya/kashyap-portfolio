// Interface sounds. Every pitched cue uses the soundtrack's scale and current chord.
import { store } from '../core/state';
import { closestFrom } from '../core/env';
import { existingRig, getRig, hiss, tone, type Rig } from './rig';
import { currentChord, startMusic, stopMusic } from './music';
import { STEP_SECONDS, midiToHz, scaleNote } from './theory';

let lastHover = 0;
let hoverStep = 0;

/** Land the cue on the next half-step of the beat so it feels played, not triggered. */
function onGrid(r: Rig): number {
  const grid = STEP_SECONDS / 2;
  return Math.ceil((r.ctx.currentTime + 0.005) / grid) * grid;
}

const note = (r: Rig, midi: number, at: number, duration: number, peak: number, type: OscillatorType = 'sine') =>
  tone(r, r.sfx, midiToHz(midi), at, duration, { type, peak });

const chordRun = (r: Rig, at: number, gap: number, octave: number, peak: number) =>
  currentChord().forEach((midi, i) => note(r, midi + octave, at + i * gap, 0.5, peak, 'triangle'));

/** Every cue is short and soft. No sweeps and no held tones. */
const cues = {
  hover: (r: Rig, at: number) => {
    hoverStep = (hoverStep + 1) % 8;
    note(r, scaleNote(hoverStep + 5), at, 0.09, 0.035);
  },
  click: (r: Rig, at: number) => {
    note(r, scaleNote(5), at, 0.12, 0.08, 'triangle');
    note(r, scaleNote(8), at + 0.05, 0.14, 0.05, 'triangle');
  },
  /** Moving between tabs: two gentle notes. */
  whoosh: (r: Rig, at: number) => {
    note(r, scaleNote(5), at, 0.25, 0.08);
    note(r, scaleNote(10), at + 0.1, 0.35, 0.07);
  },
  /** A new section: two notes of the current chord. */
  section: (r: Rig, at: number) => currentChord().slice(0, 2).forEach((midi, i) => note(r, midi + 12, at + i * 0.07, 0.28, 0.05)),
  shutter: (r: Rig, at: number) => hiss(r, r.sfx, at, 0.045, 3200, 1600, 0.09),
  chime: (r: Rig, at: number) => chordRun(r, at, 0.08, 12, 0.05),
};

export type Cue = keyof typeof cues;

export function play(name: Cue) {
  if (!store.get().sound) return;
  const r = existingRig();
  if (!r || r.ctx.state !== 'running') return;
  if (name === 'hover') {
    const now = performance.now();
    if (now - lastHover < 90) return;
    lastHover = now;
  }
  cues[name](r, onGrid(r));
}

/** A single scale note, for things that map position or force to pitch (scrubbing, throwing). */
export function playStep(n: number, peak = 0.08) {
  const r = existingRig();
  if (!store.get().sound || !r || r.ctx.state !== 'running') return;
  note(r, scaleNote(n), onGrid(r), 0.18, peak, 'triangle');
}

/** Must first be called from a user gesture so the browser allows audio. */
export function setSound(on: boolean) {
  store.set({ sound: on });
  if (!on) {
    stopMusic();
    void existingRig()?.ctx.suspend();
    return;
  }
  const r = getRig();
  if (!r) return;
  void r.ctx.resume().then(startMusic);
}

export function bindUiSounds() {
  const selector = 'a, button, [data-hover]';
  document.addEventListener('pointerover', (e) => {
    const el = closestFrom(e.target, selector);
    const from = e.relatedTarget;
    if (el && !(from instanceof Node && el.contains(from)) && e.pointerType === 'mouse') play('hover');
  });
  document.addEventListener('click', (e) => {
    if (closestFrom(e.target, selector)) play('click');
  });
  document.addEventListener('pointerdown', () => {
    const r = existingRig();
    if (r && store.get().sound && r.ctx.state !== 'running') void r.ctx.resume();
  });
  document.addEventListener('visibilitychange', () => {
    const r = existingRig();
    if (!r || !store.get().sound) return;
    void (document.hidden ? r.ctx.suspend() : r.ctx.resume());
  });
}

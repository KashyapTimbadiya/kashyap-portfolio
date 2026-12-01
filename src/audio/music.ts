// Music that exists only while the visitor moves: soft short plucks in time. Still page, silence.
import { existingRig, tone, type Rig } from './rig';
import { STEP_SECONDS, STEPS_PER_BAR, THEMES, chordAt, midiToHz, strengthFor, type ThemeId } from './theory';

const LOOKAHEAD_MS = 25;
const SCHEDULE_AHEAD = 0.12;
const MUSIC_LEVEL = 0.5;
const DUCKED_LEVEL = 0.05;
/** How quickly the notes die away once scrolling stops. */
const DECAY = 0.9;

type BeatListener = (strength: number) => void;

let timer: number | undefined;
let nextTime = 0;
let step = 0;
let theme: ThemeId = 'home';
let chordIndex = 0;
let activity = 0;
let isDucked = false;
const beatListeners = new Set<BeatListener>();

export const currentTheme = () => THEMES[theme];
export const currentChord = () => chordAt(chordIndex);

export function onBeat(listener: BeatListener) {
  beatListeners.add(listener);
  return () => { beatListeners.delete(listener); };
}

function announceBeat(r: Rig, at: number, strength: number) {
  const delay = Math.max(0, (at - r.ctx.currentTime) * 1000);
  window.setTimeout(() => beatListeners.forEach((fn) => fn(strength)), delay);
}

function playStepAt(r: Rig, at: number, index: number, strength: number) {
  const t = THEMES[theme];
  const chord = chordAt(chordIndex);
  const root = chord[0] ?? 57;
  if (t.taps.includes(index)) {
    tone(r, r.music, 110, at, 0.14, { peak: 0.22 * strength, glide: 55 });
    announceBeat(r, at, strength);
  }
  if (index % t.noteEvery === 0) {
    const slot = t.pattern[(index / t.noteEvery) % t.pattern.length] ?? 0;
    const midi = chord[slot] ?? root;
    tone(r, r.music, midiToHz(midi + 12), at, 0.3, { type: t.wave, peak: 0.11 * strength });
  }
}

function schedule() {
  const r = existingRig();
  activity *= DECAY;
  if (!r || r.ctx.state !== 'running') return;
  if (nextTime < r.ctx.currentTime) nextTime = r.ctx.currentTime + 0.05;
  while (nextTime < r.ctx.currentTime + SCHEDULE_AHEAD) {
    const strength = strengthFor(activity);
    if (strength > 0) playStepAt(r, nextTime, step % STEPS_PER_BAR, strength);
    nextTime += STEP_SECONDS;
    step += 1;
  }
}

function applyLevel(r: Rig) {
  r.music.gain.setTargetAtTime(isDucked ? DUCKED_LEVEL : MUSIC_LEVEL, r.ctx.currentTime, 0.2);
}

export function startMusic() {
  if (timer !== undefined) return;
  step = 0;
  nextTime = 0;
  activity = 0;
  // A video may have started before sound was ever switched on.
  duckMusic(isDucked);
  timer = window.setInterval(schedule, LOOKAHEAD_MS);
}

export function stopMusic() {
  window.clearInterval(timer);
  timer = undefined;
}

export function setMusicTheme(next: ThemeId) {
  theme = next;
  chordIndex = 0;
  // Landing on a new tab must not count as scrolling.
  activity = 0;
}

/** Called every frame with the scroll velocity. */
export function feedScroll(velocity: number) {
  activity = Math.max(activity, Math.abs(velocity));
}

export function setMusicChord(index: number) {
  chordIndex = index;
}

/** Lower the music while a screen recording is playing with sound. */
export function duckMusic(ducked: boolean) {
  isDucked = ducked;
  const r = existingRig();
  if (r) applyLevel(r);
}

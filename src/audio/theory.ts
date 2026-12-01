// Pure music maths (no Web Audio) so it can be unit tested.
// Everything is in A minor at one tempo, so scroll notes and interface sounds never clash.
// There are deliberately no held notes: a long chord reads as a siren on laptop speakers.
export const BPM = 96;
export const STEPS_PER_BAR = 16;
export const STEP_SECONDS = 60 / BPM / 4;

export type ThemeId = 'home' | 'web';

/** Am7, Fmaj7, Cmaj7, G6 as MIDI notes. */
export const CHORDS: readonly (readonly number[])[] = [
  [57, 60, 64, 67],
  [53, 57, 60, 64],
  [48, 55, 59, 64],
  [55, 59, 62, 64],
];

const PENTATONIC = [0, 3, 5, 7, 10];
const A4_MIDI = 69;

const KNEE = 0.7;
const CEILING = 0.97;

/** Leaves normal levels untouched and rounds off loud peaks so they never distort. */
export function softLimit(x: number): number {
  const size = Math.abs(x);
  if (size <= KNEE) return x;
  const room = CEILING - KNEE;
  return Math.sign(x) * (KNEE + room * Math.tanh((size - KNEE) / room));
}

export const midiToHz = (midi: number): number => 440 * 2 ** ((midi - A4_MIDI) / 12);

/** The n-th note of the A minor pentatonic scale, counting up from A3. */
export function scaleNote(n: number): number {
  const index = Math.max(0, Math.floor(n));
  return 57 + Math.floor(index / PENTATONIC.length) * 12 + (PENTATONIC[index % PENTATONIC.length] ?? 0);
}

export function chordAt(index: number): readonly number[] {
  const size = CHORDS.length;
  return CHORDS[((Math.floor(index) % size) + size) % size] ?? [57, 60, 64, 67];
}

/** Scroll speed below this counts as standing still. */
const MOVING = 1.2;

export const isMoving = (activity: number): boolean => activity > MOVING;

/** How strongly to play, 0..1, from how fast the page is moving. */
export function strengthFor(activity: number): number {
  return isMoving(activity) ? Math.min(1, 0.45 + Math.abs(activity) / 60) : 0;
}

export interface Theme {
  name: string;
  wave: 'sine' | 'triangle';
  /** A soft note on every n-th sixteenth. */
  noteEvery: number;
  /** Order in which the chord's notes are plucked. */
  pattern: readonly number[];
  /** Sixteenths that get a soft low tap. */
  taps: readonly number[];
}

export const THEMES: Record<ThemeId, Theme> = {
  home: { name: 'Open Frame', wave: 'sine', noteEvery: 4, pattern: [0, 2, 1, 3], taps: [0, 8] },
  web: { name: 'Compile Night', wave: 'triangle', noteEvery: 2, pattern: [0, 1, 2, 3], taps: [0, 4, 8, 12] },
};

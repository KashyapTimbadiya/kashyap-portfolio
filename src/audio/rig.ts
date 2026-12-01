// The shared audio graph and the three voices everything is built from.
import { softLimit } from './theory';

/** The shaper only accepts -1..1, so the signal is halved going in and the curve doubles it back. */
const LIMIT_RANGE = 2;
export interface Rig {
  ctx: AudioContext;
  /** Music goes through a fixed low-pass filter that keeps it soft. */
  filter: BiquadFilterNode;
  music: GainNode;
  sfx: GainNode;
  analyser: AnalyserNode;
  noise: AudioBuffer;
}

let rig: Rig | null = null;

function build(): Rig {
  const ctx = new AudioContext();
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -18;
  compressor.ratio.value = 6;
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 64;
  // Make-up gain after the compressor brings the whole mix to a comfortable level.
  const output = ctx.createGain();
  output.gain.value = 1.6;
  const trim = ctx.createGain();
  trim.gain.value = 1 / LIMIT_RANGE;
  const limiter = ctx.createWaveShaper();
  limiter.curve = Float32Array.from({ length: 2049 }, (_, i) => softLimit((i / 1024 - 1) * LIMIT_RANGE));
  compressor.connect(output).connect(trim).connect(limiter).connect(analyser).connect(ctx.destination);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 2600;
  const music = ctx.createGain();
  music.gain.value = 0.55;
  music.connect(filter).connect(compressor);

  const sfx = ctx.createGain();
  sfx.gain.value = 0.6;
  sfx.connect(compressor);

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;

  return { ctx, filter, music, sfx, analyser, noise };
}

export function getRig(): Rig | null {
  if (!rig && 'AudioContext' in window) rig = build();
  return rig;
}

export const existingRig = (): Rig | null => rig;

interface ToneOptions {
  type?: OscillatorType;
  peak?: number;
  attack?: number;
  /** Frequency to glide to over the note. */
  glide?: number;
  /** Hold at full level until the release instead of fading straight away. */
  hold?: boolean;
}

function envelope(r: Rig, out: AudioNode, at: number, duration: number, peak: number, attack: number, hold = false) {
  const gain = r.ctx.createGain();
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(peak, at + attack);
  if (hold) gain.gain.setValueAtTime(peak, at + duration * 0.75);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + duration);
  gain.connect(out);
  return gain;
}

export function tone(r: Rig, out: AudioNode, hz: number, at: number, duration: number, options: ToneOptions = {}) {
  const { type = 'sine', peak = 0.1, attack = 0.008, glide, hold } = options;
  const osc = r.ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(hz, at);
  if (glide) osc.frequency.exponentialRampToValueAtTime(glide, at + duration);
  osc.connect(envelope(r, out, at, duration, peak, attack, hold));
  osc.start(at);
  osc.stop(at + duration + 0.05);
}

export function hiss(r: Rig, out: AudioNode, at: number, duration: number, from: number, to: number, peak: number, attack = 0.004) {
  const source = r.ctx.createBufferSource();
  const band = r.ctx.createBiquadFilter();
  source.buffer = r.noise;
  source.loop = true;
  band.type = 'bandpass';
  band.Q.value = 1.2;
  band.frequency.setValueAtTime(from, at);
  band.frequency.exponentialRampToValueAtTime(to, at + duration);
  source.connect(band).connect(envelope(r, out, at, duration, peak, attack));
  source.start(at);
  source.stop(at + duration + 0.05);
}

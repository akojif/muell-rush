import { audioBus } from './context';

/** Tiny chiptune synth primitives shared by sound effects and music. */

export interface NoteOptions {
  type?: OscillatorType;
  /** Peak gain before the master bus (0–1). */
  vol?: number;
  /** Glide to this frequency over the note (pitch bends, zaps). */
  slideTo?: number;
  attack?: number;
  /** Low-pass cutoff; softens harsh square waves on phone speakers. */
  cutoff?: number;
  destination?: AudioNode;
}

export function note(freq: number, start: number, duration: number, opts: NoteOptions = {}): void {
  const b = audioBus();
  if (!b) return;
  const { ctx, master } = b;
  const { type = 'square', vol = 0.22, slideTo, attack = 0.005, cutoff = 4200, destination = master } = opts;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(filter).connect(gain).connect(destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
    if (import.meta.env.DEV) {
      const g = globalThis as { __muellNotes?: number };
      g.__muellNotes = (g.__muellNotes ?? 0) + 1;
    }
  } catch {
    /* Audio graph errors must never break the game. */
  }
}

let noiseBuffer: AudioBuffer | null = null;

/** Short filtered noise burst: hi-hats, whooshes, "crunch". */
export function noise(start: number, duration: number, vol = 0.12, cutoff = 7000, destination?: AudioNode): void {
  const b = audioBus();
  if (!b) return;
  const { ctx, master } = b;
  try {
    if (!noiseBuffer) {
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    src.buffer = noiseBuffer;
    filter.type = 'highpass';
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    src.connect(filter).connect(gain).connect(destination ?? master);
    src.start(start);
    src.stop(start + duration + 0.02);
  } catch {
    /* Ignore. */
  }
}

/** MIDI note number → frequency (A4 = 69 = 440 Hz). */
export const midi = (n: number): number => 440 * Math.pow(2, (n - 69) / 12);

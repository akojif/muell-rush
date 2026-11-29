import { audioBus } from './context';
import { midi, noise, note } from './synth';

/**
 * A small chiptune loop for the title screen: bass, arpeggio lead and hi-hats
 * over an Am–F–C–G progression. Uses the standard lookahead scheduler, so
 * timing stays tight even when the main thread is busy.
 */

const BPM = 138;
const STEP = 60 / BPM / 4; // 16th notes
const LOOKAHEAD = 0.12;
const CHORDS = [
  [57, 60, 64], // Am
  [53, 57, 60], // F
  [48, 52, 55], // C
  [55, 59, 62], // G
];
const ARP = [0, 1, 2, 1, 2, 1, 0, 2];
const MELODY: (number | null)[] = [76, null, 74, 72, null, 72, 74, null, 76, null, 79, null, 76, 74, null, null];

let timer: ReturnType<typeof setInterval> | null = null;
let musicGain: GainNode | null = null;
let nextTime = 0;
let step = 0;

export function isMusicPlaying(): boolean {
  return timer !== null;
}

export function startMusic(): void {
  const b = audioBus();
  if (!b || timer) return;
  musicGain = b.ctx.createGain();
  musicGain.gain.value = 0.55;
  musicGain.connect(b.master);
  nextTime = b.ctx.currentTime + 0.05;
  step = 0;
  timer = setInterval(schedule, 25);
}

export function stopMusic(): void {
  if (timer) clearInterval(timer);
  timer = null;
  const b = audioBus();
  if (musicGain && b) {
    musicGain.gain.setTargetAtTime(0, b.ctx.currentTime, 0.05);
    const g = musicGain;
    setTimeout(() => g.disconnect(), 400);
  }
  musicGain = null;
}

function schedule(): void {
  const b = audioBus();
  if (!b || !musicGain) return;
  // Don't pile up notes while the context is suspended (tab hidden, iOS interruption).
  if (b.ctx.state !== 'running') {
    nextTime = b.ctx.currentTime + 0.05;
    return;
  }
  while (nextTime < b.ctx.currentTime + LOOKAHEAD) {
    playStep(step, nextTime, musicGain);
    nextTime += STEP;
    step = (step + 1) % 64;
  }
}

function playStep(s: number, t: number, out: AudioNode): void {
  const chord = CHORDS[Math.floor(s / 16) % CHORDS.length] as number[];
  const inBar = s % 16;
  // Bass on every 8th, octave jump on the off-beat.
  if (inBar % 2 === 0) note(midi((chord[0] as number) - 12 + (inBar % 4 === 2 ? 12 : 0)), t, STEP * 1.6, { type: 'triangle', vol: 0.3, destination: out });
  // Arpeggio lead.
  note(midi((chord[ARP[inBar % ARP.length] as number] as number) + 12), t, STEP * 0.9, { vol: 0.07, cutoff: 3000, destination: out });
  // Melody every other bar.
  const m = MELODY[inBar];
  if (m && Math.floor(s / 16) % 2 === 1) note(midi(m), t, STEP * 1.8, { vol: 0.1, type: 'square', cutoff: 3500, destination: out });
  // Hats on the off-beats, kick-ish thump on the beat.
  if (inBar % 4 === 2) noise(t, 0.04, 0.05, 8000, out);
  if (inBar % 4 === 0) note(110, t, 0.12, { type: 'sine', vol: 0.32, slideTo: 45, destination: out });
}

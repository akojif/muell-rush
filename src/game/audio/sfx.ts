import { audioBus } from './context';
import { midi, noise, note } from './synth';

export type Sound =
  | 'good' | 'bad' | 'tick' | 'power' | 'streak' | 'start' | 'countdown' | 'gameover' | 'win'
  | 'coin' | 'pop' | 'select' | 'confirm';

/**
 * Sound effects, all synthesised (no audio files). Pitches sit in the
 * 500–2000 Hz range on purpose: that's where phone speakers are loudest.
 */
export function play(sound: Sound, enabled = true): void {
  if (!enabled) return;
  const b = audioBus();
  // 'suspended' is fine: it is usually resuming inside this same tap, and notes
  // scheduled now play a few ms later. Only skip a closed/interrupted context.
  if (!b || (b.ctx.state !== 'running' && b.ctx.state !== 'suspended')) return;
  const t = b.ctx.currentTime + 0.005;
  switch (sound) {
    case 'good': // bright two-note "ding"
      note(midi(84), t, 0.09, { vol: 0.2 });
      note(midi(91), t + 0.06, 0.16, { vol: 0.18 });
      break;
    case 'bad': // descending buzz + crunch
      note(330, t, 0.28, { type: 'sawtooth', vol: 0.22, slideTo: 110, cutoff: 1800 });
      noise(t, 0.12, 0.1, 1200);
      break;
    case 'tick':
      note(midi(96), t, 0.04, { vol: 0.12 });
      break;
    case 'countdown':
      note(midi(76), t, 0.14, { vol: 0.2 });
      break;
    case 'start': // "GO!"
      note(midi(84), t, 0.1, { vol: 0.22 });
      note(midi(88), t + 0.08, 0.1, { vol: 0.22 });
      note(midi(91), t + 0.16, 0.28, { vol: 0.24 });
      break;
    case 'power': // rising arpeggio
      [72, 76, 79, 84, 88].forEach((n, i) => note(midi(n), t + i * 0.045, 0.1, { vol: 0.17 }));
      break;
    case 'streak': // fanfare for the clean streak
      [79, 84, 88, 91].forEach((n, i) => note(midi(n), t + i * 0.06, 0.14, { vol: 0.19 }));
      note(midi(96), t + 0.26, 0.3, { vol: 0.2, type: 'triangle' });
      break;
    case 'win':
      [72, 76, 79, 84, 79, 84, 88].forEach((n, i) => note(midi(n), t + i * 0.09, 0.16, { vol: 0.2 }));
      break;
    case 'gameover':
      [67, 63, 60, 55].forEach((n, i) => note(midi(n), t + i * 0.16, 0.22, { vol: 0.2, type: 'triangle' }));
      break;
    case 'coin': // classic two-tone coin
      note(midi(83), t, 0.07, { vol: 0.2 });
      note(midi(88), t + 0.07, 0.3, { vol: 0.2 });
      break;
    case 'pop': // quick blip with a little pitch randomness so rapid taps don't sound robotic
      note(midi(79 + Math.floor(Math.random() * 8)), t, 0.07, { vol: 0.17, slideTo: 1800 });
      noise(t, 0.04, 0.06, 5000);
      break;
    case 'select':
      note(midi(81), t, 0.06, { vol: 0.15 });
      break;
    case 'confirm':
      note(midi(72), t, 0.08, { vol: 0.2 });
      note(midi(79), t + 0.07, 0.08, { vol: 0.2 });
      note(midi(84), t + 0.14, 0.22, { vol: 0.22 });
      break;
  }
}

/**
 * One shared AudioContext with a master bus (gain → limiter → speakers).
 *
 * Mobile browsers only allow audio to start inside a user gesture, and iOS
 * mutes Web Audio when the ring/silent switch is on. `installAudioUnlock()`
 * handles both: it resumes the context on every gesture (cheap no-op once
 * running, and it recovers after calls/app switches) and asks iOS to treat
 * the page as media playback so sounds play even in silent mode.
 */

interface AudioBus {
  ctx: AudioContext;
  master: GainNode;
}

let bus: AudioBus | null = null;
let silentLoop: HTMLAudioElement | null = null;

type NavigatorWithAudioSession = Navigator & { audioSession?: { type: string } };

export function audioBus(): AudioBus | null {
  if (bus) return bus;
  try {
    const Ctor = globalThis.AudioContext ?? (globalThis as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    const ctx = new Ctor({ latencyHint: 'interactive' });
    const master = ctx.createGain();
    master.gain.value = 0.9;
    // Gentle limiter so overlapping sounds never clip on small speakers.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 6;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.12;
    master.connect(limiter).connect(ctx.destination);
    bus = { ctx, master };
    // Dev-only hook so browser tests can verify unlocking; stripped from production builds.
    if (import.meta.env.DEV) (globalThis as { __muellAudio?: AudioBus }).__muellAudio = bus;
    return bus;
  } catch {
    return null;
  }
}

/** Must run inside a user gesture (tap, click, key). Safe to call repeatedly. */
export function unlockAudio(): void {
  const nav = globalThis.navigator as NavigatorWithAudioSession | undefined;
  // iOS 17+: "playback" ignores the silent switch, like a video would.
  if (nav?.audioSession && nav.audioSession.type !== 'playback') {
    try {
      nav.audioSession.type = 'playback';
    } catch {
      /* Not settable in this browser. */
    }
  }
  const b = audioBus();
  if (!b) return;
  if (b.ctx.state !== 'running') {
    void b.ctx.resume().catch(() => undefined);
    // Old iOS needs a sound to start inside the gesture: play one silent sample.
    try {
      const src = b.ctx.createBufferSource();
      src.buffer = b.ctx.createBuffer(1, 1, 22050);
      src.connect(b.ctx.destination);
      src.start(0);
    } catch {
      /* Ignore. */
    }
  }
  // Older iOS without audioSession: a looping silent <audio> element switches
  // the page into media playback, which also lifts the silent-switch mute.
  if (!nav?.audioSession && !silentLoop && /iP(hone|ad|od)/.test(nav?.userAgent ?? '')) {
    silentLoop = new Audio(silentWavUrl());
    silentLoop.loop = true;
    silentLoop.volume = 0;
    void silentLoop.play().catch(() => (silentLoop = null));
  }
}

let installed = false;

/** Listen for the first (and every later) gesture anywhere on the page. */
export function installAudioUnlock(): void {
  if (installed || typeof document === 'undefined') return;
  installed = true;
  const opts = { capture: true, passive: true } as const;
  for (const type of ['pointerdown', 'touchend', 'keydown', 'click'] as const) document.addEventListener(type, unlockAudio, opts);
}

export function audioTime(): number {
  return bus?.ctx.currentTime ?? 0;
}

/** 0.5 s of silence as a WAV blob URL (no network, no asset file). */
function silentWavUrl(): string {
  const rate = 8000;
  const samples = rate / 2;
  const buffer = new ArrayBuffer(44 + samples);
  const v = new DataView(buffer);
  const str = (offset: number, s: string) => [...s].forEach((c, i) => v.setUint8(offset + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + samples, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true);
  v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, samples, true);
  for (let i = 0; i < samples; i++) v.setUint8(44 + i, 128); // 8-bit silence is the midpoint
  return URL.createObjectURL(new Blob([buffer], { type: 'audio/wav' }));
}

export type Rng = () => number;

/** Small deterministic PRNG (FNV-1a seed + mulberry32) so seeded runs repeat exactly. */
export function seededRandom(seedText: string): Rng {
  let seed = 2166136261;
  for (const char of seedText) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
  let value = seed >>> 0;
  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick<T>(list: readonly T[], rng: Rng): T {
  const value = list[Math.floor(rng() * list.length)];
  if (value === undefined) throw new Error('pick() from an empty list');
  return value;
}

export function shuffle<T>(list: readonly T[], rng: Rng): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
  }
  return copy;
}

/** Today's date in UTC as YYYY-MM-DD, the seed for the daily challenge. */
export function utcDate(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

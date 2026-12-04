import { Store } from './Store';

export { Store } from './Store';
export { migrateV1 } from './migrations';
export {
  AVATARS, STORAGE_KEY, defaultLanguage, defaultSettings, emptyProgress, emptyStats,
  type Backend, type CityProgress, type LeaderboardEntry, type Player, type PlayerStats, type SaveOutcome, type Settings,
} from './schema';

/** The app-wide store, backed by localStorage. */
export const store = new Store(() => globalThis.localStorage);

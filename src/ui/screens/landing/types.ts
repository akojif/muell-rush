import type { CityId, Lang } from '../../../data/types';

/** Returning player shown on the title screen ("CONTINUE"). */
export interface ReturningPlayer {
  name: string;
  avatar: string;
  city: CityId;
  best: number;
}

export interface LandingProps {
  lang: Lang;
  onLang(lang: Lang): void;
  player: ReturningPlayer | null;
  /** Local high score across all players and cities, for the arcade header. */
  hiScore: number;
  reducedMotion: boolean;
  /** Start: returning players continue to the menu, new players pass the chosen city. */
  onStart(city?: CityId): void;
}

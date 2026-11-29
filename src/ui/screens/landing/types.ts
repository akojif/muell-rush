import type { CityId, Lang } from '../../../data/types';

/** Returning player shown on the title screen ("Continue as …"). */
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
  reducedMotion: boolean;
  /** Returning players continue to the menu; new players pass the city they tapped. */
  onStart(city?: CityId): void;
}

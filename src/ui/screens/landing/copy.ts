import type { Localized, StreamKind } from '../../../data/types';

const l = (de: string, en: string): Localized => ({ de, en });

export const COPY = {
  headline: l('Eierschalen in die Biotonne?', 'Eggshells in the organic bin?'),
  headlineAccent: l('Kommt drauf an, wo du wohnst.', 'Depends on where you live.'),
  sub: l('Lerne die Mülltrennung deiner Stadt in 60-Sekunden-Runden.', 'Learn your city’s sorting rules in 60-second rounds.'),
  pressStart: l('START DRÜCKEN', 'PRESS START'),
  continueAs: l('Weiter als', 'Continue as'),
  best: l('Bestwert', 'Best'),
  streakKeep: l('Heute spielen, sonst ist die Serie weg', 'Play today to keep your streak'),
  free: l('Gratis · ohne Anmeldung · auf Deutsch & Englisch', 'Free · no sign-up · in German & English'),
  music: l('Musik', 'Music'),
  xmas: l('🎄 Weihnachts-Edition bis 6. Jänner', '🎄 Christmas edition until 6 January'),
  // City select
  player1: l('SPIELER 1', 'PLAYER 1'),
  selectTitle: l('WÄHLE DEINE STADT', 'SELECT YOUR CITY'),
  selectSub: l('Jede Stadt spielt nach eigenen Regeln.', 'Every city plays by its own rules.'),
  special: l('SPEZIAL', 'SPECIAL'),
  start: l('START', 'START'),
  back: l('ZURÜCK', 'BACK'),
  keysHint: l('← → wählen · ENTER starten', '← → choose · ENTER start'),
  stat: { bio: l('BIO', 'ORGANIC'), rest: l('REST', 'GENERAL'), packaging: l('GELB', 'YELLOW') } as Partial<Record<StreamKind, Localized>>,
};

import type { Localized, StreamKind } from '../../../data/types';

const l = (de: string, en: string): Localized => ({ de, en });

export const COPY = {
  kicker: l('EIN MÜLLTRENN-SPIEL AUS ÖSTERREICH', 'A WASTE-SORTING GAME FROM AUSTRIA'),
  pressStart: l('START DRÜCKEN', 'PRESS START'),
  continueAs: l('WEITER ALS', 'CONTINUE AS'),
  hi: l('HI', 'HI'),
  credit: l('CREDIT', 'CREDIT'),
  toyHint: l('Tipp auf den fallenden Müll!', 'Tap the falling rubbish!'),
  sorted: l('GEFANGEN', 'CAUGHT'),
  combo: l('KOMBO', 'COMBO'),
  music: l('MUSIK', 'MUSIC'),
  selectTitle: l('WÄHLE DEINE STADT', 'SELECT YOUR CITY'),
  selectSub: l('Jede Stadt spielt nach eigenen Regeln.', 'Every city plays by its own rules.'),
  player1: l('SPIELER 1', 'PLAYER 1'),
  special: l('SPEZIAL', 'SPECIAL'),
  bins: l('TONNEN', 'BINS'),
  items: l('TEILE', 'ITEMS'),
  start: l('START', 'START'),
  back: l('ZURÜCK', 'BACK'),
  getReady: l('BEREIT MACHEN!', 'GET READY!'),
  keysHint: l('← → wählen · ENTER starten', '← → choose · ENTER start'),
  stat: { bio: l('BIO', 'ORGANIC'), rest: l('REST', 'GENERAL'), packaging: l('GELB', 'YELLOW') } as Partial<Record<StreamKind, Localized>>,
};

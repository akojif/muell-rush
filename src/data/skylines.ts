import type { CityId } from './types';

/**
 * Stylised city silhouettes in a 400×100 viewBox (ground at y=100).
 * `fill` is drawn solid, `stroke` as lines. Used both as inline SVG on the
 * city picker and via Path2D on the game board, so they stay in sync.
 */
export interface Skyline {
  fill: string;
  stroke: string;
}

export const SKYLINES: Record<CityId, Skyline> = {
  wien: {
    fill: [
      'M0 100V84H22V78H46V88H60V100Z',
      'M150 100V80H168V72H190V82H212V76H228V100Z',
      // Stephansdom: nave and spire
      'M236 100V62L242 44L247 10L252 44L258 62V100Z',
      'M258 100V72H300V66L304 60L308 66V100Z',
      'M312 100V82H336V74H362V86H400V100Z',
    ].join(''),
    stroke: [
      // Riesenrad wheel, spokes and frame
      'M76 50a34 34 0 1 0 68 0a34 34 0 1 0-68 0',
      'M110 16V84M76 50H144M86 26L134 74M134 26L86 74',
      'M110 50L92 100M110 50L128 100',
    ].join(''),
  },
  graz: {
    fill: [
      'M0 100V84H34V78H48V100Z',
      // Schlossberg with the Uhrturm
      'M44 100C70 64 102 50 146 48C190 50 222 70 252 100Z',
      'M134 49V24H148V49Z',
      'M130 24L141 10L152 24Z',
      // Kunsthaus "friendly alien"
      'M262 100C262 70 336 68 342 100Z',
      'M286 74L283 64H291Z M310 72L310 62H317Z',
      'M348 100V82H372V76H400V100Z',
    ].join(''),
    stroke: [
      // Murinsel on the river
      'M352 98C360 88 384 88 392 98',
      'M141 30a4 4 0 1 0 0.1 0',
    ].join(''),
  },
  linz: {
    fill: [
      // Pöstlingberg with the twin-towered basilica
      'M0 100C28 72 66 54 108 52C150 54 176 74 198 100Z',
      'M94 53V32L98 22L102 32V53Z',
      'M114 53V32L118 22L122 32V53Z',
      'M102 53V40H114V53Z',
      // Ars Electronica Center
      'M232 100V70L298 60V100Z',
      // Lentos on its stilts
      'M308 100V92H316V80H394V92H400V100Z',
    ].join(''),
    stroke: [
      // Nibelungenbrücke over the Danube
      'M198 94Q215 84 232 94',
      'M240 76L292 68M240 86L292 78',
    ].join(''),
  },
};

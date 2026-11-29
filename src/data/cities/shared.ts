import type { Bin, Verdict } from '../types';

/** Austria-wide rules that are identical in every city. */

/** Einwegpfand since 1 Jan 2025: 25 cents on single-use plastic bottles and cans. */
export const DEPOSIT_BIN: Bin = {
  kind: 'deposit', color: '#38bdf8', icon: '🪙',
  name: { de: 'Pfand – zurück ins Geschäft', en: 'Deposit – back to the shop' },
  short: { de: 'Pfand', en: 'Deposit' },
  description: { de: 'Plastikflaschen & Dosen mit Pfandlogo: 25 Cent zurück. Nicht zerdrücken!', en: 'Plastic bottles & cans with the deposit logo: 25 cents back. Don’t crush them!' },
  where: { de: 'Jedes Geschäft, das sie verkauft', en: 'Any shop that sells them' },
};

export function deposit(kind: 'bottle' | 'can'): Verdict {
  return kind === 'bottle'
    ? { bin: 'deposit', tip: { de: 'Pfandlogo = 25 Cent! Unzerdrückt mit Etikett ins Geschäft zurück.', en: 'Deposit logo = 25 cents! Return it uncrushed, label on, to the shop.' } }
    : { bin: 'deposit', tip: { de: 'Seit 2025 gibt’s auf Dosen 25 Cent Pfand – nicht in die Tonne!', en: 'Cans carry a 25-cent deposit since 2025 – not in the bin!' } };
}

export const PAPER_TIPS = {
  newspaper: { bin: 'paper', tip: { de: 'Sauberes Papier → Altpapier.', en: 'Clean paper → paper bin.' } },
  cardboard: { bin: 'paper', tip: { de: 'Kartons flachdrücken, dann ins Altpapier.', en: 'Flatten boxes, then into the paper bin.' } },
  paperBag: { bin: 'paper', tip: { de: 'Papierverpackung → Altpapier.', en: 'Paper packaging → paper bin.' } },
  notebook: { bin: 'paper', tip: { de: 'Hefte gehören ins Altpapier.', en: 'Notebooks belong in the paper bin.' } },
} satisfies Record<string, Verdict>;

export const GLASS_TIPS = {
  jar: { bin: 'glass', tip: { de: 'Glasverpackung → Altglas. Deckel ab in die Gelbe Tonne.', en: 'Glass packaging → glass. Lid off into the yellow bin.' } },
  wine: { bin: 'glass', tip: { de: 'Flaschen nach Farbe: klar → Weißglas, gefärbt → Buntglas.', en: 'Bottles by colour: clear → clear glass, tinted → coloured glass.' } },
  beer: { bin: 'glass', tip: { de: 'Grünes Glas → Buntglas. Mehrwegflaschen gehören zurück ins Geschäft.', en: 'Green glass → coloured glass. Returnable bottles go back to the shop.' } },
} satisfies Record<string, Verdict>;

/** Hazardous items never go in a bin; the drop-off point has a local name. */
export const HAZARD_TIPS = {
  battery: (place: string): Verdict => ({ bin: 'dropoff', tip: { de: `Brandgefahr! Batterien → ${place} oder zurück ins Geschäft.`, en: `Fire risk! Batteries → ${place} or back to any shop selling them.` } }),
  phone: (place: string): Verdict => ({ bin: 'dropoff', tip: { de: `Elektroschrott mit Akku → ${place}. Vorher Daten löschen.`, en: `E-waste with a battery → ${place}. Wipe your data first.` } }),
  lamp: (place: string): Verdict => ({ bin: 'dropoff', tip: { de: `Energiesparlampen enthalten Quecksilber, LEDs Elektronik → ${place}.`, en: `Energy-saving bulbs contain mercury, LEDs electronics → ${place}.` } }),
  paint: (place: string): Verdict => ({ bin: 'dropoff', tip: { de: `Flüssige Farbreste sind Problemstoff → ${place}.`, en: `Liquid paint is hazardous waste → ${place}.` } }),
  medicine: (place: string): Verdict => ({ bin: 'dropoff', tip: { de: `Medikamente gefährden das Wasser → ${place} oder Apotheke.`, en: `Medicine harms the water supply → ${place} or a pharmacy.` } }),
};

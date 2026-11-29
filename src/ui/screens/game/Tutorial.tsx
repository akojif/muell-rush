import type { City, Lang } from '../../../data/types';
import type { Strings } from '../../../app/i18n';
import { signatureRule } from '../../../data/cities';
import { itemById } from '../../../data/items';
import { Button, ItemIcon } from '../../components';

interface Props {
  city: City;
  lang: Lang;
  t: Strings;
  practice: boolean;
  onStart(): void;
}

/**
 * Shown over the board before a new player's very first round: how to sort,
 * what the round is, and one rule that makes their city different.
 * The countdown only starts when they tap the button.
 */
export function Tutorial({ city, lang, t, practice, onStart }: Props) {
  const rule = signatureRule(city.id);
  const item = itemById(rule.item);
  return (
    <div class="absolute inset-0 z-40 grid place-items-center bg-[#050c18]/75 p-4 backdrop-blur-sm">
      <div role="dialog" aria-labelledby="tutorial-title" class="grid w-[min(360px,100%)] animate-sheet gap-4 rounded-[20px] border border-[#4b6584] bg-[#0d1d33] p-5">
        <h2 id="tutorial-title" class="font-display text-[.68rem] font-semibold tracking-[.18em] text-accent">{t.tutorialTitle.toUpperCase()}</h2>

        <ul class="grid gap-3 text-[.95rem] leading-snug">
          <li class="grid grid-cols-[28px_1fr] items-start gap-2">
            <span aria-hidden="true" class="text-xl">👆</span>
            <span>{t.tutorialSort} <span class="text-muted">{t.tutorialBins}{'\u00a0'}↓</span></span>
          </li>
          <li class="grid grid-cols-[28px_1fr] items-start gap-2">
            <span aria-hidden="true" class="text-xl">{practice ? '🧠' : '⏱️'}</span>
            <span>{practice ? t.tutorialPractice : t.tutorialRound}</span>
          </li>
        </ul>

        <div class="rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3">
          <p class="text-sm text-muted">{t.tutorialCity(city.name[lang])}</p>
          <p class="mt-1.5 flex items-center gap-2 font-semibold">
            <ItemIcon item={item} class="text-2xl" />
            <span>{item.name[lang]} → <span style={{ color: rule.bin.color }}>{rule.bin.short[lang]}</span></span>
          </p>
        </div>

        <Button variant="primary" wide autoFocus onClick={onStart}>{t.letsGo} ▶</Button>
      </div>
    </div>
  );
}

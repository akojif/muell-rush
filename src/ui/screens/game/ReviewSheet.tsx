import { useEffect, useRef } from 'preact/hooks';
import { binOf, cityTwists } from '../../../data/cities';
import { itemById } from '../../../data/items';
import { useApp } from '../../../app/context';
import type { Resolution } from '../../../game/session';
import { BinChip, Button, Eyebrow, cx } from '../../components';

/** Practice mode: explains the last sort and how the other cities handle the item. */
export function ReviewSheet({ review, onNext }: { review: Resolution; onNext(): void }) {
  const { city, lang, t } = useApp();
  const item = itemById(review.item.id);
  const verdict = city.verdicts[review.item.id];
  const twists = cityTwists(city.id, review.item.id);
  const nextRef = useRef<HTMLButtonElement>(null);
  useEffect(() => nextRef.current?.focus({ preventScroll: true }), []);
  const heading = review.correct ? t.correctTitle : review.chosen ? t.wrongTitle : t.missedGround;

  return (
    <div
      role="dialog"
      aria-live="polite"
      class={cx(
        'absolute inset-x-2.5 bottom-2.5 z-40 mx-auto max-h-[calc(100%-20px)] max-w-[480px] animate-sheet overflow-y-auto rounded-[18px] border bg-[#0a1828]/95 p-[18px] shadow-[0_18px_50px_#000a] backdrop-blur-md',
        review.correct ? 'border-ok/70' : 'border-danger/70',
      )}
    >
      <div class="flex items-center gap-3">
        <span class="text-[2.4rem]" aria-hidden="true">{item.emoji}</span>
        <div>
          <Eyebrow class={review.correct ? 'text-ok' : 'text-danger'}>{heading}</Eyebrow>
          <b class="font-display text-[1.15rem]">{item.name[lang]}</b>
        </div>
      </div>
      <p class="mt-3 mb-1.5 flex flex-wrap items-center gap-2 text-[.84rem] text-muted">
        {t.belongsIn} <BinChip bin={binOf(city, review.item.bin)} lang={lang} full />
      </p>
      <p class="mb-2 text-[.9rem] leading-relaxed text-[#dbe5f2]">{verdict.tip[lang]}</p>
      {twists.length > 0 && (
        <p class="mb-3 text-[.78rem] text-twist">
          🗺️ {t.otherCities}{' '}
          {twists.map((tw, i) => (
            <span key={tw.city.id}>
              {i > 0 && ' · '}
              <b>{tw.city.name[lang]}</b>: {tw.bin.short[lang]}
            </span>
          ))}
        </p>
      )}
      <Button buttonRef={nextRef} variant="primary" wide onClick={onNext}>{t.next} →</Button>
    </div>
  );
}

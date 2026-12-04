import { useMemo, useState } from 'preact/hooks';
import type { StreamKind } from '../../data/types';
import { ITEMS } from '../../data/items';
import { SEASONAL_ITEMS, isSeasonal, xmasActive } from '../../data/seasonal';
import { utcDate } from '../../game/random';
import { binOf, cityTwists } from '../../data/cities';
import { useApp } from '../../app/context';
import { store } from '../../storage';
import { BinChip, ItemIcon, Pill, PillRow, SubPage, cx } from '../components';

/** A searchable sorting guide for the player's city, doubling as the card collection. */
export function SortingAZ() {
  const { player, city, lang, t } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<StreamKind | 'all' | 'twists' | 'xmas'>('all');
  const xmas = xmasActive(utcDate());
  const collected = new Set(store.progress(player, city.id).collection);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = filter === 'xmas' ? SEASONAL_ITEMS : xmas ? [...SEASONAL_ITEMS, ...ITEMS] : ITEMS;
    return base.filter((item) => {
      const verdict = city.verdicts[item.id];
      if (filter === 'twists' && cityTwists(city.id, item.id).length === 0) return false;
      if (filter !== 'all' && filter !== 'twists' && filter !== 'xmas' && verdict.bin !== filter) return false;
      return !q || item.name.de.toLowerCase().includes(q) || item.name.en.toLowerCase().includes(q);
    }).sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
  }, [query, filter, city, lang, xmas]);

  const activeBin = filter !== 'all' && filter !== 'twists' && filter !== 'xmas' ? binOf(city, filter) : null;

  return (
    <SubPage eyebrow={`${t.azEyebrow} · ${city.name[lang].toUpperCase()}`} title={t.collection}>
      <p class="mb-3.5 text-[.88rem] text-muted">{t.azCount(collected.size, ITEMS.length)}</p>
      <input
        type="search"
        placeholder={t.search}
        aria-label={t.search}
        value={query}
        onInput={(e) => setQuery(e.currentTarget.value)}
        class="mb-2.5 h-[50px] w-full rounded-[14px] border border-[#3b506b] bg-[#09182b] px-3.5 text-fg outline-none focus:border-accent"
      />
      <PillRow>
        <Pill active={filter === 'all'} onClick={() => setFilter('all')}>{t.all}</Pill>
        {xmas && <Pill active={filter === 'xmas'} onClick={() => setFilter('xmas')}>🎄 {t.xmasEdition}</Pill>}
        <Pill active={filter === 'twists'} onClick={() => setFilter('twists')}>🗺️ {t.onlyTwists}</Pill>
        {city.bins.map((bin) => (
          <Pill key={bin.kind} active={filter === bin.kind} color={bin.color} onClick={() => setFilter(bin.kind)}>
            {bin.icon} {bin.short[lang]}
          </Pill>
        ))}
      </PillRow>

      {activeBin && (
        <p class="mt-1 mb-3 text-[.84rem] leading-relaxed text-soft">
          <b>{activeBin.name[lang]}</b> — {activeBin.description[lang]} <span class="text-muted">({activeBin.where[lang]})</span>
        </p>
      )}

      <div class="grid gap-2 min-[620px]:grid-cols-2">
        {items.length === 0 && <p class="text-[.88rem] text-muted">{t.noResults}</p>}
        {items.map((item) => {
          const verdict = city.verdicts[item.id];
          const twists = cityTwists(city.id, item.id);
          const seasonal = isSeasonal(item.id);
          const have = collected.has(item.id);
          return (
            <article
              key={item.id}
              class={cx('grid grid-cols-[48px_1fr] gap-3 rounded-[15px] border p-3', have ? 'border-[#4b6584] bg-linear-140 from-white/5 to-white/[.01]' : 'border-white/8 bg-white/[.02]')}
            >
              <div class="grid size-12 place-items-center rounded-[13px] bg-[#172d47] text-[1.6rem]" aria-hidden="true"><ItemIcon item={item} /></div>
              <div class="grid min-w-0 justify-items-start gap-1.5">
                <div class="flex w-full justify-between gap-2">
                  <b class="font-display text-[.9rem] leading-tight">{item.name[lang]}</b>
                  {seasonal ? (
                    <span title={t.seasonal} aria-label={t.seasonal}>🎄</span>
                  ) : (
                    <span class={cx('font-bold', have ? 'text-ok' : 'text-muted')} title={have ? t.collected : t.notCollected} aria-label={have ? t.collected : t.notCollected}>
                      {have ? '✓' : '·'}
                    </span>
                  )}
                </div>
                <BinChip bin={binOf(city, verdict.bin)} lang={lang} full />
                <p class="text-[.76rem] leading-snug text-muted">{verdict.tip[lang]}</p>
                {twists.length > 0 && (
                  <p class="text-[.76rem] leading-snug text-twist">🗺️ {twists.map((tw) => `${tw.city.name[lang]}: ${tw.bin.short[lang]}`).join(' · ')}</p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <details class="mt-[22px] text-[.82rem] text-muted">
        <summary class="cursor-pointer font-semibold">{t.sourcesTitle}</summary>
        <p class="my-2">{t.sourcesNote}</p>
        <ul class="grid gap-1.5">
          {city.sources.map((s) => (
            <li key={s.url}><a class="text-accent underline-offset-2 hover:underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>
          ))}
        </ul>
      </details>
    </SubPage>
  );
}

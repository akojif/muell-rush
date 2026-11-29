import type { CityId, ItemId, Lang } from '../../data/types';
import { CITIES, CITY_IDS, binOf } from '../../data/cities';
import { itemById } from '../../data/items';
import { strings } from '../../app/i18n';
import { BackButton, Brand, Eyebrow, LangSwitch, Page, Skyline, Title, TopBar, cx } from '../components';

/** Items whose bin differs most between cities – shown as a preview on each card. */
const PREVIEW: ItemId[] = ['eggshells', 'cooked-pasta', 'meat-bones'];

interface Props {
  lang: Lang;
  selected: CityId;
  changing?: boolean;
  onPick(id: CityId): void;
  onLang?(lang: Lang): void;
  onBack?(): void;
}

export function CityPicker({ lang, selected, changing = false, onPick, onLang, onBack }: Props) {
  const t = strings(lang);
  return (
    <Page width="lg">
      <TopBar>
        <Brand />
        {onLang && <LangSwitch value={lang} onChange={onLang} labels={{ de: 'DE', en: 'EN' }} ariaLabel="Language" />}
      </TopBar>
      <main class="pt-[2vh]">
        {onBack && <BackButton label={t.back} onClick={onBack} />}
        <Eyebrow>{changing ? t.changeCity.toUpperCase() : t.pickCityEyebrow}</Eyebrow>
        <Title display>{t.pickCityTitle}</Title>
        <p class="mb-6 max-w-[46ch] leading-relaxed text-soft">{t.pickCityBody}</p>

        <div class="grid gap-3 md:grid-cols-3">
          {CITY_IDS.map((id) => {
            const city = CITIES[id];
            return (
              <button
                key={id}
                onClick={() => onPick(id)}
                style={{ '--city': city.accent }}
                class={cx(
                  'group relative flex min-h-[210px] flex-col gap-2.5 overflow-hidden rounded-[20px] border p-5 pb-24 text-left transition',
                  'bg-[radial-gradient(ellipse_at_100%_0%,color-mix(in_srgb,var(--city)_18%,transparent),transparent_60%),linear-gradient(150deg,#142b47,#0e1e34)]',
                  'hover:-translate-y-0.5 hover:border-(--city) hover:shadow-[0_18px_50px] hover:shadow-(--city)/20 focus-visible:border-(--city)',
                  id === selected ? 'border-(--city)' : 'border-line',
                )}
              >
                <span class="flex items-start justify-between">
                  <span>
                    <span class="block font-display text-[2rem] leading-none font-bold tracking-[-.04em]">{city.name[lang]}</span>
                    <span class="mt-1 block text-[.76rem] text-muted">{city.region[lang]}</span>
                  </span>
                  <span class="text-2xl text-(--city) transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
                </span>
                <span class="font-display text-[.82rem] font-semibold text-(--city)">{city.tagline[lang]}</span>
                <span class="relative z-10 grid gap-1.5">
                  {PREVIEW.map((itemId) => {
                    const item = itemById(itemId);
                    const bin = binOf(city, city.verdicts[itemId].bin);
                    return (
                      <span key={itemId} class="grid grid-cols-[22px_1fr_auto] items-center gap-1.5 text-[.76rem]">
                        <span aria-hidden="true">{item.emoji}</span>
                        <span class="text-soft">{item.name[lang]}</span>
                        <span class="font-bold" style={{ color: bin.color }}>{bin.short[lang]}</span>
                      </span>
                    );
                  })}
                </span>
                <Skyline city={id} color="color-mix(in srgb, var(--city) 45%, #3a5577)" class="absolute inset-x-0 bottom-0 h-[90px] w-full opacity-55" />
              </button>
            );
          })}
        </div>
      </main>
    </Page>
  );
}

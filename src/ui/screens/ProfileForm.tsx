import { useState } from 'preact/hooks';
import type { CityId, Lang } from '../../data/types';
import { CITIES } from '../../data/cities';
import { AVATARS } from '../../storage';
import { strings } from '../../app/i18n';
import { BackButton, Brand, Button, Eyebrow, Page, Panel, Skyline, Title, TopBar, cx } from '../components';

interface Props {
  lang: Lang;
  city: CityId;
  adding: boolean;
  onBack(): void;
  onCreate(name: string, avatar: string): void;
}

const label = 'mt-[18px] mb-2 block font-display text-[.64rem] font-semibold tracking-[.14em] text-muted';

export function ProfileForm({ lang, city, adding, onBack, onCreate }: Props) {
  const t = strings(lang);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState<string>(AVATARS[0]);
  return (
    <Page width="sm">
      <TopBar>
        <Brand />
      </TopBar>
      <main class="pt-[2vh]">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onCreate(name, avatar);
          }}
        >
          <Panel as="div" class="relative overflow-hidden p-[clamp(22px,6vw,40px)] pb-[90px]">
            <BackButton label={adding ? t.cancel : t.back} onClick={onBack} />
            <Eyebrow>{adding ? CITIES[city].name[lang].toUpperCase() : t.profileEyebrow}</Eyebrow>
            <Title>{adding ? t.newPlayerTitle : t.profileTitle}</Title>
            <p class="mb-3.5 text-[.88rem] text-muted">{t.profileBody}</p>

            <label class={label} for="player-name">{t.yourName}</label>
            <input
              id="player-name"
              value={name}
              onInput={(e) => setName(e.currentTarget.value)}
              maxLength={24}
              required
              autoComplete="given-name"
              enterKeyHint="go"
              placeholder={t.namePlaceholder}
              class="h-[50px] w-full rounded-[14px] border border-[#3b506b] bg-[#09182b] px-3.5 text-fg outline-none focus:border-accent"
            />

            <span class={label}>{t.pickAvatar}</span>
            <div class="mt-2 mb-6 grid grid-cols-4 gap-2 min-[421px]:grid-cols-8">
              {AVATARS.map((a) => (
                <button
                  type="button"
                  key={a}
                  aria-pressed={a === avatar}
                  aria-label={a}
                  onClick={() => setAvatar(a)}
                  class={cx(
                    'aspect-square rounded-[14px] border text-[1.6rem]',
                    a === avatar ? 'border-accent bg-accent/12 ring-2 ring-accent/30' : 'border-[#415572] bg-white/[.03]',
                  )}
                >
                  {a}
                </button>
              ))}
            </div>

            <Button type="submit" variant="primary" wide>{adding ? t.addPlayer : t.letsGo} ↗</Button>
            <Skyline city={city} class="pointer-events-none absolute inset-x-0 bottom-0 h-[70px] w-full opacity-30" />
          </Panel>
        </form>
      </main>
    </Page>
  );
}

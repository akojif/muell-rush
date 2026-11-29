import { useApp } from '../../app/context';
import { store, type Settings as SettingsShape } from '../../storage';
import { LangSwitch, SubPage, Toggle, rowClass } from '../components';

export function Settings() {
  const { player, city, lang, t, go, refresh } = useApp();
  const s = player.settings;
  const set = (patch: Partial<SettingsShape>) => {
    store.updateSettings(patch);
    refresh();
  };
  return (
    <SubPage eyebrow={t.preferences} title={t.settings}>
      <div class="mt-1.5">
        <button class={rowClass} onClick={() => go({ name: 'city' })}>
          <span>{t.city}</span>
          <span class="text-[.84rem] text-muted">{city.name[lang]} →</span>
        </button>
        <div class={rowClass}>
          <span>{t.language}</span>
          <LangSwitch value={s.language} onChange={(language) => set({ language })} labels={{ de: 'Deutsch', en: 'English' }} ariaLabel={t.language} />
        </div>
        <Toggle label={t.sound} on={s.sound} onLabel={t.on} offLabel={t.off} onClick={() => set({ sound: !s.sound })} />
        <Toggle label={t.vibration} on={s.vibration} onLabel={t.on} offLabel={t.off} onClick={() => set({ vibration: !s.vibration })} />
        <Toggle label={t.reducedMotion} on={s.reducedMotion} onLabel={t.on} offLabel={t.off} onClick={() => set({ reducedMotion: !s.reducedMotion })} />
      </div>
      <p class="mt-[18px] text-[.76rem] text-muted">{t.savedFor(player.name)}</p>
    </SubPage>
  );
}

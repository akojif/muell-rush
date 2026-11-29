import type { City } from '../../../data/types';
import type { Strings } from '../../../app/i18n';
import type { HudSnapshot } from '../../../game/engine';
import { COMBO_TARGET } from '../../../game/session';
import { cx } from '../../components';

export function ComboMeter({ hud, city, t }: { hud: HudSnapshot | null; city: City; t: Strings }) {
  const streak = (hud?.cleanStreak ?? 0) > 0;
  const fill = streak ? 100 : ((hud?.combo ?? 0) / COMBO_TARGET) * 100;
  const buff = 'text-[.7rem] font-bold whitespace-nowrap text-accent';
  return (
    <div class="flex min-h-[18px] items-center gap-2.5 px-1 landscape-short:col-span-2">
      <div class="h-[7px] flex-1 overflow-hidden rounded-full bg-white/8">
        <span class="block h-full rounded-full bg-linear-to-r from-ok to-accent transition-[width] duration-200" style={{ width: `${fill}%` }} />
      </div>
      <span class={cx('font-display text-[.6rem] font-semibold tracking-[.12em] whitespace-nowrap', streak ? 'text-accent' : 'text-muted')}>
        {streak ? `${t.cleanStreak} · ${hud?.cleanStreak.toFixed(1)}s` : t.combo}
      </span>
      {(hud?.slow ?? 0) > 0 && <span class={buff}>{city.powerUps.slow.emoji} {hud?.slow}s</span>}
      {hud?.helperReady && <span class={buff}>{city.powerUps.helper.emoji} {t.helperReady}</span>}
    </div>
  );
}

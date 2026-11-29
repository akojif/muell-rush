import type { Strings } from '../../../app/i18n';
import { Button, Eyebrow, cx } from '../../components';
import type { Toast } from './gameUiState';

/** Floating elements drawn over the canvas board. */

export function Countdown({ value }: { value: number }) {
  return (
    <div
      key={value}
      class="pointer-events-none absolute inset-0 grid animate-pop place-items-center font-display text-[clamp(5rem,22vw,9rem)] leading-none font-bold text-accent [text-shadow:0_0_40px_color-mix(in_srgb,var(--accent)_50%,transparent)]"
    >
      {value}
    </div>
  );
}

export function ToastBubble({ toast }: { toast: Toast }) {
  return (
    <div
      key={toast.id}
      role="status"
      class={cx(
        'pointer-events-none absolute top-3 left-1/2 z-30 max-w-[calc(100%-24px)] -translate-x-1/2 animate-toast rounded-full px-4 py-2 text-center text-[.86rem] font-bold',
        toast.good ? 'bg-accent text-on-accent' : 'bg-danger text-[#1a1520]',
      )}
    >
      {toast.text}
    </div>
  );
}

export function ShuffleNotice({ text }: { text: string }) {
  return (
    <div role="status" class="pointer-events-none absolute bottom-3.5 left-1/2 z-30 -translate-x-1/2 animate-toast rounded-full border border-accent/50 bg-[#06101f]/90 px-3.5 py-1.5 font-display text-[.72rem] font-semibold whitespace-nowrap text-accent">
      ⇄ {text}
    </div>
  );
}

export function PauseOverlay({ t, onResume, onQuit }: { t: Strings; onResume(): void; onQuit(): void }) {
  return (
    <div class="absolute inset-0 z-50 grid place-items-center bg-[#050c18]/70 backdrop-blur-sm">
      <div role="dialog" aria-label={t.paused} class="grid w-[min(300px,calc(100%-32px))] gap-2.5 rounded-[18px] border border-[#4b6584] bg-[#0d1d33] p-[22px] text-center">
        <Eyebrow>{t.paused.toUpperCase()}</Eyebrow>
        <Button variant="primary" wide onClick={onResume}>▶ {t.resume}</Button>
        <Button wide onClick={onQuit}>{t.quit}</Button>
      </div>
    </div>
  );
}

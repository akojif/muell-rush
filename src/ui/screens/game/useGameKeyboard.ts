import { useEffect } from 'preact/hooks';
import type { StreamKind } from '../../../data/types';
import type { GameSession } from '../../../game/session';
import { useLatest } from '../../hooks/useLatest';
import type { GameControls } from './useGameEngine';

/** Keys 1–n sort into the bin at that on-screen position; Esc/P pauses; Enter/Space continues in practice. */
export function useGameKeyboard(session: GameSession, controls: GameControls, order: StreamKind[]): void {
  const latestOrder = useLatest(order);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const phase = session.state.phase;
      if (event.key === 'Escape' || event.key === 'p') {
        event.preventDefault();
        controls.togglePause();
      } else if (phase === 'review' && (event.key === 'Enter' || event.key === ' ')) {
        event.preventDefault();
        controls.next();
      } else if (phase === 'play' && /^[1-9]$/.test(event.key)) {
        const kind = latestOrder.current[Number(event.key) - 1];
        if (!kind) return;
        event.preventDefault();
        controls.sort(kind);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [session, controls, latestOrder]);
}

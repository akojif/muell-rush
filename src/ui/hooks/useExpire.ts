import { useEffect } from 'preact/hooks';
import { useLatest } from './useLatest';

/** Calls `onExpire(id)` after `ms` whenever a new non-null id appears. */
export function useExpire(id: number | null | undefined, ms: number, onExpire: (id: number) => void): void {
  const callback = useLatest(onExpire);
  useEffect(() => {
    if (id == null) return;
    const timer = setTimeout(() => callback.current(id), ms);
    return () => clearTimeout(timer);
  }, [id, ms, callback]);
}

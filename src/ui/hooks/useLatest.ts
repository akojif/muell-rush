import { useRef } from 'preact/hooks';

/** A ref that always holds the latest value. Lets long-lived callbacks read fresh props. */
export function useLatest<T>(value: T): { readonly current: T } {
  const ref = useRef(value);
  ref.current = value;
  return ref;
}

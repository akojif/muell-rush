import type { ItemDef } from '../../data/types';
import { ART_VIEWBOX, itemArt } from '../../data/itemArt';

/**
 * An item's picture: its hand-drawn icon when it has one, otherwise its emoji.
 * Sized by font-size (1em), so it drops in wherever the emoji used to be.
 */
export function ItemIcon({ item, class: className }: { item: Pick<ItemDef, 'id' | 'emoji'>; class?: string }) {
  const art = itemArt(item.id);
  if (!art) return <span class={className} aria-hidden="true">{item.emoji}</span>;
  return (
    <svg class={className} viewBox={`0 0 ${ART_VIEWBOX} ${ART_VIEWBOX}`} width="1.2em" height="1.2em" aria-hidden="true" style={{ display: 'inline-block', verticalAlign: "-0.25em" }}>
      {art.map((s, i) => (
        <path
          key={i}
          d={s.d}
          fill={s.fill ?? 'none'}
          stroke={s.stroke}
          stroke-width={s.sw}
          stroke-linejoin="round"
          stroke-linecap="round"
          opacity={s.opacity}
        />
      ))}
    </svg>
  );
}

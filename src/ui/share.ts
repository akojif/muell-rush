import type { City, Lang } from '../data/types';
import { itemById } from '../data/items';
import { itemArt } from '../data/itemArt';
import { EMOJI_FONT, drawArt } from '../game/engine';
import { binOf } from '../data/cities';
import { SKYLINES } from '../data/skylines';
import type { RoundResult } from '../game/session';
import type { Player } from '../storage';
import { strings } from '../app/i18n';

const FONT = '"Space Grotesk", "Inter", system-ui, sans-serif';

/** Draw a 1080×1350 result card and share it (or download as a fallback). */
export async function shareResult(player: Player, city: City, result: RoundResult, lang: Lang): Promise<'shared' | 'downloaded'> {
  const t = strings(lang);
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('Canvas unavailable');
  await document.fonts?.ready;

  const bg = g.createLinearGradient(0, 0, 0, 1350);
  bg.addColorStop(0, '#173252');
  bg.addColorStop(1, '#081426');
  g.fillStyle = bg;
  g.fillRect(0, 0, 1080, 1350);

  // Skyline
  g.save();
  g.translate(40, 1350 - 330);
  g.scale(2.5, 2.5);
  g.globalAlpha = 0.16;
  g.fillStyle = city.accent;
  g.fill(new Path2D(SKYLINES[city.id].fill));
  g.strokeStyle = city.accent;
  g.lineWidth = 2;
  g.stroke(new Path2D(SKYLINES[city.id].stroke));
  g.restore();

  g.strokeStyle = city.accent;
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(60, 60, 960, 1230, 44);
  g.stroke();

  g.fillStyle = city.accent;
  g.font = `700 34px ${FONT}`;
  g.fillText(`MÜLL RUSH · ${city.name[lang].toUpperCase()}`, 112, 150);
  g.fillStyle = '#f4f7ff';
  g.font = `700 60px ${FONT}`;
  g.fillText(`${player.avatar}  ${player.name}`.slice(0, 26), 112, 260);
  g.fillStyle = '#9aabc1';
  g.font = `600 30px ${FONT}`;
  g.fillText(t.modes[result.mode][0].toUpperCase(), 112, 320);

  g.fillStyle = city.accent;
  g.font = `700 210px ${FONT}`;
  g.fillText(String(result.score), 100, 590);
  g.fillStyle = '#9aabc1';
  g.font = `700 30px ${FONT}`;
  g.fillText(t.points.toUpperCase(), 112, 650);

  g.fillStyle = '#f4f7ff';
  g.font = `600 36px ${FONT}`;
  g.fillText(`${result.accuracy}% ${t.accuracy}`, 112, 770);
  g.fillText(`${result.longestStreak} ${t.longestStreak}`, 112, 830);

  const misses = [...new Map(result.mistakes.map((m) => [m.id, m])).values()].slice(0, 4);
  if (misses.length) {
    g.fillStyle = '#9aabc1';
    g.font = `700 26px ${FONT}`;
    g.fillText(t.reviewTitle.toUpperCase(), 112, 930);
    g.font = `500 28px ${FONT}`;
    misses.forEach((m, i) => {
      const item = itemById(m.id);
      const y = 980 + i * 52;
      // Same picture as in the game: the drawn icon, or the emoji.
      const art = itemArt(item.id);
      if (art) drawArt(g, art, 108, y - 32, 42);
      else {
        g.font = `34px ${EMOJI_FONT}`;
        g.fillText(item.emoji, 110, y + 2);
      }
      g.font = `500 28px ${FONT}`;
      g.fillStyle = '#f4f7ff';
      g.fillText(`${item.name[lang]} → ${binOf(city, m.bin).short[lang]}`.slice(0, 48), 166, y);
    });
  }

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not create image');
  const file = new File([blob], 'muell-rush.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file], title: 'Müll Rush', text: t.shareText(result.score, city.name[lang]) });
    return 'shared';
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'muell-rush.png';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'downloaded';
}

/** Share plain text (daily result grid) via the share sheet, or copy it as a fallback. */
export async function shareText(text: string): Promise<'shared' | 'copied'> {
  if (navigator.share) {
    await navigator.share({ text });
    return 'shared';
  }
  await navigator.clipboard.writeText(text);
  return 'copied';
}

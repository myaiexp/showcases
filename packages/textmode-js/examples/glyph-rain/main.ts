// Glyph rain: falling columns of flickering characters with fading green tails, from a seeded stream
import { textmode } from 'textmode.js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Drop {
  x: number;
  y: number;
  speed: number;
  length: number;
}

const GLYPHS = '0123456789ABCDEFXYZ:.=*+-<>|☺♦♠♣►◄↕▲▼αßΓπΣσΦΘΩδ∞';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The same seed always gives the same rain; a new seed reshuffles it.' });
  const t = stage.own(textmode.create({ ...stage.size, fontSize: stage.fontSize(stage.preview ? 8 : 14), seed: 'rain' }));

  // Two independent streams: changing how glyphs flicker never moves where drops fall.
  let layout = t.randomStream('layout');
  const flicker = t.randomStream('flicker');
  const glyphs = [...GLYPHS];
  let drops: Drop[] = [];

  function makeDrops(): void {
    const { cols, rows } = t.grid!;
    drops = [];
    for (let x = -Math.floor(cols / 2); x <= cols / 2; x++) {
      drops.push({
        x,
        y: layout.random(-rows, rows / 2),
        speed: layout.random(8, 22),
        length: Math.floor(layout.random(6, rows * 0.8)),
      });
    }
  }

  t.setup(makeDrops);

  t.draw(() => {
    t.background(0, 4, 2);
    const { rows } = t.grid!;
    const dt = t.deltaTime() / 1000;

    for (const d of drops) {
      d.y += d.speed * dt;
      if (d.y - d.length > rows / 2) {
        d.y = -rows / 2 - layout.random(0, rows / 2);
        d.speed = layout.random(8, 22);
      }
      const head = Math.floor(d.y);
      for (let i = 0; i < d.length; i++) {
        const fade = 1 - i / d.length;
        // The head is near-white; the tail goes green and dark.
        if (i === 0) t.charColor(220, 255, 230);
        else t.charColor(20, 80 + fade * 175, 40 + fade * 60);
        t.char(flicker.random(glyphs) ?? '0');
        t.push();
        t.translate(d.x, head - i);
        t.point();
        t.pop();
      }
    }
  });

  stage.button('New seed', {
    onClick: () => {
      layout = t.randomStream(`layout-${Math.floor(Math.random() * 1e6)}`);
      makeDrops();
    },
  });

  return stage.dispose;
};

export default mount;

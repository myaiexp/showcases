// Matrix rain: falling trails of characters, one nested flow of groups and points
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// Half-width katakana and digits: single-width characters, so the default single mode fits them.
const GLYPHS = Array.from({ length: 58 }, (_, i) => String.fromCharCode(0xff66 + i)).join('') + '0123456789';
const glyph = (): string => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!;

interface Drop {
  x: number;
  y: number;
  speed: number;
  length: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460 });
  const renderer = stage.own(
    cm.terminal({ width: stage.width, height: stage.height, fontSize: stage.preview ? 10 : 14 }),
  );
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());
  const { width: cols, height: rows } = renderer._props;

  const spawn = (x: number): Drop => ({
    x,
    y: -Math.random() * rows,
    speed: 0.3 + Math.random() * 0.7,
    length: 4 + Math.floor(Math.random() * rows * 0.6),
  });
  const drops = Array.from({ length: cols }, (_, x) => spawn(x));

  stage.loop(() => {
    for (const d of drops) {
      d.y += d.speed;
      if (d.y - d.length > rows) Object.assign(d, spawn(d.x));
    }
    root.append(cm.clear, { fill: 'black' });
    root
      .data(drops)
      // A group per drop moves its whole trail; the trail's cells count up from the head.
      .append(cm.group, { x: (d) => d.x, y: (d) => Math.floor(d.y) })
      .data((d) => Array.from({ length: d.length }, (_, k) => k / d.length))
      .append(cm.point, {
        x: 0,
        y: (_, k) => -k,
        stroke: (fade) => ({ ch: glyph(), fg: fade === 0 ? '#e8ffe8' : `hsl(135, 90%, ${58 - fade * 48}%)` }),
      });
    root.render();
  }, 20);

  return stage.dispose;
};

export default mount;

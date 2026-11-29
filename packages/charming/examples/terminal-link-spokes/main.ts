// Terminal links: straight lines in cells, stroked with a character
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const CHARS = ['*', '#', '+', 'o', '=', '~'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const renderer = stage.own(cm.terminal({ width: stage.width, height: stage.height, fontSize: stage.preview ? 9 : 14 }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());
  const { width: cols, height: rows } = renderer._props;
  const cx = cols / 2;
  const cy = rows / 2;
  const R = Math.min(cols / 2 - 1, (rows - 2) * 2);
  const spokes = Array.from({ length: 12 }, (_, i) => i);

  stage.loop((t) => {
    root.append(cm.clear, { fill: '#10131c' });
    // Spoke i has its own length; y is halved because cells are about twice as tall as wide.
    const reach = (i: number): number => R * (0.45 + 0.55 * ((i % 3) / 2));
    const angle = (i: number): number => t * 0.5 + (i / 12) * Math.PI * 2;
    root.data(spokes).append(cm.link, {
      x: cx,
      y: cy,
      x1: (i: number) => cx + Math.cos(angle(i)) * reach(i),
      y1: (i: number) => cy + (Math.sin(angle(i)) * reach(i)) / 2,
      stroke: (i: number) => ({ ch: CHARS[i % CHARS.length]!, fg: `hsl(${i * 30 + t * 40}, 90%, 65%)` }),
    });
    root.render();
  }, 15);

  return stage.dispose;
};

export default mount;

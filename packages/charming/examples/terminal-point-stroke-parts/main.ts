// Terminal points: the character, foreground and background as three separate options
import * as cm from 'charmingjs';
import { interpolateTurbo } from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const RAMP = ' .:-=+*#%@';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const renderer = stage.own(cm.terminal({ width: stage.width, height: stage.height, fontSize: stage.preview ? 9 : 14 }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());
  const { width: cols, height: rows } = renderer._props;
  const cells = Array.from({ length: cols * rows }, (_, i) => ({ x: i % cols, y: Math.floor(i / cols) }));

  stage.loop((t) => {
    // v in 0..1 travels across the grid.
    const v = (c: { x: number; y: number }): number =>
      0.5 + 0.5 * Math.sin(c.x * 0.22 + c.y * 0.35 - t * 2) * Math.cos(c.y * 0.2 + t * 0.7);
    root.append(cm.clear, { fill: '#000' });
    root.data(cells).append(cm.point, {
      x: (c: { x: number }) => c.x,
      y: (c: { y: number }) => c.y,
      stroke0: (c: { x: number; y: number }) => RAMP[Math.min(RAMP.length - 1, Math.floor(v(c) * RAMP.length))],
      stroke1: (c: { x: number; y: number }) => interpolateTurbo(v(c)),
      stroke2: (c: { x: number; y: number }) => `hsl(230, 40%, ${4 + v(c) * 14}%)`,
    });
    root.render();
  }, 15);

  return stage.dispose;
};

export default mount;

// Emoji clover: a spinning clover curve of emoji in the terminal's double-width mode
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const EMOJI = ['🌟', '💜', '🍀', '🔥', '🌊'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 480 });
  // In double mode every cell is two characters wide, so emoji (wide characters) line up.
  const renderer = stage.own(
    cm.terminal({ width: stage.width, height: stage.height, mode: 'double', fontSize: stage.preview ? 9 : 13 }),
  );
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());
  const { width: cols, height: rows } = renderer._props;
  const radius = Math.min(cols, rows) / 2 - 1;
  const theta = Array.from({ length: 240 }, (_, i) => (i / 240) * Math.PI * 2);

  stage.say('mode: "double" makes every cell two characters wide');
  stage.loop((t) => {
    root.append(cm.clear, { fill: '#05060a' });
    // The group sits in the middle and turns; the points trace a clover around it.
    root
      .data(theta)
      .append(cm.group, { x: cols / 2, y: rows / 2, rotate: t * 0.6 })
      .append(cm.point, {
        x: (a) => radius * Math.cos(a) * Math.cos(a * 3),
        y: (a) => radius * Math.sin(a) * Math.cos(a * 3),
        stroke: (a) => ({ ch: EMOJI[Math.floor((a / (Math.PI * 2)) * 6 + t) % EMOJI.length], wide: true }),
      });
    root.render();
  }, 12);

  return stage.dispose;
};

export default mount;

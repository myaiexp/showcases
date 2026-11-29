// Terminal double mode: one wide character per cell, for emoji and CJK
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const EMOJI = ['🌟', '🌸', '🍀', '🔥'];
const HELLO = Array.from('你好，世界！');

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460 });
  const cols = 28;
  const rows = 20;
  // Fit the grid to the pane: a cell is about 0.62 em wide and 1.3 em tall.
  const fontSize = Math.min(20, Math.floor(Math.min(stage.width / (cols * 1.24), stage.height / (rows * 1.3))));
  const renderer = stage.own(cm.terminal({ cols, rows, mode: 'double', fontSize }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const petals = Array.from({ length: 160 }, (_, i) => (i / 160) * Math.PI * 2);

  stage.loop((t) => {
    const emoji = EMOJI[Math.floor(t / 2) % EMOJI.length]!;
    root.append(cm.clear, { fill: '#10131c' });
    // A wide cell: the emoji fills both halves of the double-width cell.
    root
      .data(petals)
      .append(cm.group, { x: cols / 2, y: rows / 2 - 2 })
      .append(cm.point, {
        x: (a: number) => 11 * Math.cos(a) * Math.cos(a * 3 + t * 0.6),
        y: (a: number) => 7 * Math.sin(a) * Math.cos(a * 3 + t * 0.6),
        stroke: { ch: emoji, wide: true },
      });
    // CJK characters are wide too, one per cell, in the same grid.
    root.data(HELLO).append(cm.point, {
      x: (_: string, i: number) => (cols - HELLO.length) / 2 + i,
      y: rows - 2,
      stroke: (c: string, i: number) => ({ ch: c, wide: true, fg: `hsl(${(i * 50 + t * 80) % 360}, 90%, 70%)` }),
    });
    root.render();
  }, 12);

  return stage.dispose;
};

export default mount;

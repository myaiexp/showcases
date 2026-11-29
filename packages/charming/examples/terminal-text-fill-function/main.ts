// Terminal text: fill: () => (x, y, width, height) => colour, called for every character
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const cols = 30;
  const rows = 8;
  // Fit the grid to the pane: a cell is about 0.62 em wide and 1.3 em tall.
  const fontSize = Math.min(20, Math.floor(Math.min(stage.width / (cols * 0.62), stage.height / (rows * 1.3))));
  const renderer = stage.own(cm.terminal({ cols, rows, fontSize }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  stage.loop((t) => {
    root.append(cm.clear, { fill: '#10131c' });
    root.append(cm.text, {
      text: 'Every character\nis coloured on its own,\nfrom its column and row.',
      x: cols / 2,
      y: rows / 2,
      textAlign: 'center',
      textBaseline: 'middle',
      // The accessor runs per datum and returns the function that runs per character.
      fill: () => (x: number, y: number, width: number) => `hsl(${(x / width) * 240 + y * 40 + t * 120}, 90%, 65%)`,
    });
    root.render();
  }, 15);

  return stage.dispose;
};

export default mount;

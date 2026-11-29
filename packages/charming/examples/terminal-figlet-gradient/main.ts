// Figlet gradient: d3.interpolateSinebow picks a colour from each character's column
import * as cm from 'charmingjs';
import { interpolateSinebow } from 'd3';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  const cols = 60;
  const rows = 11;
  // Fit the grid to the pane: a cell is about 0.62 em wide and 1.3 em tall.
  const fontSize = Math.min(20, Math.floor(Math.min(stage.width / (cols * 0.62), stage.height / (rows * 1.3))));
  const renderer = stage.own(cm.terminal({ cols, rows, fontSize }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  stage.loop((t) => {
    root.append(cm.clear, { fill: '#0b0d12' });
    root.append(cm.figlet, {
      text: 'hello',
      x: cols / 2,
      y: rows / 2,
      textAlign: 'center',
      textBaseline: 'middle',
      fontFamily: 'ghost',
      fill: () => (x: number, _y: number, width: number) => interpolateSinebow(x / width + t * 0.15),
    });
    root.render();
  }, 15);

  return stage.dispose;
};

export default mount;

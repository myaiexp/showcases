// Figlet textAlign and textBaseline: which point of the banner lands on (x, y)
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const ALIGNS = ['start', 'center', 'end'] as const;
const BASES = ['top', 'middle', 'bottom'] as const;

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400 });
  const cols = 50;
  const rows = 22;
  // Fit the grid to the pane: a cell is about 0.62 em wide and 1.3 em tall.
  const fontSize = Math.min(20, Math.floor(Math.min(stage.width / (cols * 0.62), stage.height / (rows * 1.3))));
  const renderer = stage.own(cm.terminal({ cols, rows, fontSize }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  let step = 0;
  stage.every(stage.preview ? 700 : 900, () => step++);

  stage.loop(() => {
    const textAlign = ALIGNS[step % 3]!;
    const textBaseline = BASES[Math.floor(step / 3) % 3]!;
    stage.say(`textAlign: '${textAlign}', textBaseline: '${textBaseline}'`);
    root.append(cm.clear, { fill: '#10131c' });
    // Crosshair at the anchor (x, y) = the middle of the grid.
    root.append(cm.link, { x: 0, y: rows / 2, x1: cols - 1, y1: rows / 2, stroke: { ch: '-', fg: '#3a4150' } });
    root.append(cm.link, { x: cols / 2, y: 0, x1: cols / 2, y1: rows - 1, stroke: { ch: '|', fg: '#3a4150' } });
    root.append(cm.figlet, { text: 'OK', x: cols / 2, y: rows / 2, textAlign, textBaseline, fill: '#7fe7ff' });
    root.append(cm.point, { x: cols / 2, y: rows / 2, stroke: { ch: '+', fg: '#ff4d6d' } });
    root.render();
  }, 10);

  return stage.dispose;
};

export default mount;

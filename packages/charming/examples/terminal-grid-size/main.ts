// Terminal size: cols/rows give the grid directly, width/height are divided by the cell size
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const fontSize = stage.preview ? 8 : 13;
  stage.say('cols, rows  |  width, height');

  // Left: the grid is stated in cells. Right: it is however many cells fit in the pixels.
  const left = stage.own(cm.terminal({ cols: stage.preview ? 16 : 26, rows: stage.preview ? 11 : 14, fontSize }));
  const right = stage.own(
    cm.terminal({ width: stage.preview ? 110 : 240, height: stage.preview ? 110 : 220, fontSize }),
  );
  const rootL = cm.flow().renderer(left);
  const rootR = cm.flow().renderer(right);
  left.node().style.marginRight = '12px';
  stage.show(left.node());
  stage.show(right.node());

  const draw = (root: cm.Flow<unknown>, renderer: cm.TerminalRenderer, label: string, t: number): void => {
    const { width: cols, height: rows } = renderer._props; // the grid, in cells
    root.append(cm.clear, { fill: '#0d1b2a' });
    root.append(cm.rect, { x: 0, y: 0, width: cols, height: rows, stroke: { ch: '#', fg: '#4fc3f7' } });
    const mid = { x: cols / 2, textAlign: 'center', textBaseline: 'middle', fill: '#ffffff' };
    root.append(cm.text, { ...mid, y: rows / 2 - 1, text: label });
    root.append(cm.text, { ...mid, y: rows / 2 + 1, text: `${cols} x ${rows} cells`, fill: '#ffd166' });
    // One cell sweeps the interior row by row.
    const k = Math.floor(t * 14) % ((cols - 2) * (rows - 2));
    root.append(cm.point, { x: 1 + (k % (cols - 2)), y: 1 + Math.floor(k / (cols - 2)), stroke: { ch: ' ', bg: '#ef476f' } });
  };

  stage.loop((t) => {
    draw(rootL, left, 'cols, rows', t);
    draw(rootR, right, 'width, height', t);
    rootL.render();
    rootR.render();
  }, 20);

  return stage.dispose;
};

export default mount;

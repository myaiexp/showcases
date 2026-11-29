// Terminal cells: what ch, fg and bg each contribute, alone and combined
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const LETTERS = 'ABCDEFGH';
const COLORS = ['#ff6b6b', '#ffd166', '#06d6a0', '#4cc9f0', '#c77dff'];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const cols = 44;
  const rows = 14;
  // Fit the grid to the pane: a cell is about 0.62 em wide and 1.3 em tall.
  const fontSize = Math.min(20, Math.floor(Math.min(stage.width / (cols * 0.62), stage.height / (rows * 1.3))));
  const renderer = stage.own(cm.terminal({ cols, rows, fontSize }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  stage.loop((t) => {
    const n = Math.floor(t * 1.5);
    const ch = LETTERS[n % LETTERS.length]!;
    const color = COLORS[n % COLORS.length]!;
    // Each row: a description, then the cell it describes, drawn four times wide.
    const samples: [string, { ch?: string; fg?: string; bg?: string }][] = [
      ['{ ch }', { ch }],
      ['{ ch, fg }', { ch, fg: color }],
      ['{ ch, bg }', { ch, bg: color }],
      ['{ fg }  (ch is a space)', { fg: color }],
      ['{ bg }', { bg: color }],
      ['{ ch, fg, bg }', { ch, fg: '#10131c', bg: color }],
    ];
    root.append(cm.clear, { fill: '#10131c' });
    samples.forEach(([label, cell], i) => {
      const y = 1 + i * 2;
      root.append(cm.text, { text: label, x: 2, y, fill: '#9aa4b2' });
      root.append(cm.rect, { x: 30, y, width: 8, height: 1, fill: cell });
    });
    root.render();
  }, 10);

  return stage.dispose;
};

export default mount;

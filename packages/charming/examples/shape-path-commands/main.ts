// cm.path with command arrays: M, L, Z, Q, C, A, H, V, and relative l, h, v
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

type Cmd = [string, ...number[]];

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const cellW = width / 3;
  const cellH = height / 2;
  const s = Math.min(cellW, cellH) * 0.6;
  const names = ['M L Z', 'Q', 'C', 'A', 'H V', 'l h v'];
  const shapes = (w: number): Cmd[][] => [
    [['M', 0, s], ['L', s / 2, 0], ['L', s, s], ['Z']],
    [['M', 0, s], ['Q', s / 2, s * w, s, s]],
    [['M', 0, s / 2], ['C', s * 0.3, s * (0.5 + w), s * 0.7, s * (0.5 - w), s, s / 2]],
    [['M', 0, s * 0.7], ['A', s / 2, s * (0.3 + 0.3 * w), 0, 0, 1, s, s * 0.7]],
    [['M', 0, s], ['V', s * 0.6], ['H', s * 0.35], ['V', s * 0.3], ['H', s * 0.7], ['V', 0]],
    [['M', 0, s * 0.8], ['l', s * 0.3, -s * 0.4], ['h', s * 0.3], ['v', s * 0.5], ['h', s * 0.4]],
  ];

  stage.loop((t) => {
    const paths = shapes(0.8 * Math.sin(t * 1.4));
    root.append(cm.clear, { fill: INK });
    const cells = root.data(paths);
    cells.append(cm.path, {
      d: (d) => d,
      x: (_, i) => (i % 3) * cellW + (cellW - s) / 2,
      y: (_, i) => Math.floor(i / 3) * cellH + (cellH - s) / 2 - 8,
      stroke: (_, i) => `hsl(${170 + i * 35}, 80%, 66%)`,
      strokeWidth: 3,
      fill: (_, i) => (i === 0 ? 'rgba(94,234,212,0.3)' : 'transparent'),
    });
    cells.append(cm.text, { text: (_, i) => names[i]!, x: (_, i) => (i % 3) * cellW + cellW / 2, y: (_, i) => Math.floor(i / 3) * cellH + cellH - 12, fill: '#9aa4b2', fontSize: stage.preview ? 10 : 13, fontFamily: 'monospace', textAlign: 'center' });
    root.render();
  });

  return stage.dispose;
};

export default mount;

// Attribute kinds: constant, function, array and cm.constant on the same data
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const PALETTE = ['#5eead4', '#7dd3fc', '#c4b5fd', '#f9a8d4', '#fcd34d', '#fb923c', '#86efac'];

// A composite shape gets one array per option, but a cm.constant arrives as it was given.
const dot: cm.Composite = (flow, { x, y, r, palette }) => {
  const colors = palette as string[];
  flow.append(cm.circle, { x, y, r, fill: x.map((_: number, i: number) => colors[i % colors.length]) });
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 380 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  // Letters, not numbers: an array option is read by index unless the datum is a truthy number.
  const letters = 'abcdefg'.split('');
  const left = stage.preview ? 100 : 150;
  const step = (width - left - 24) / (letters.length - 1);
  const rowY = (k: number): number => (stage.preview ? 38 + k * 40 : 60 + k * 85);
  const px = (_: string, i: number): number => left + i * step;

  stage.loop((t) => {
    const pulse = 1 + 0.25 * Math.sin(t * 3);
    root.append(cm.clear, { fill: INK });
    const labels = ['constant', 'function', 'array', 'cm.constant'];
    root.data(labels).append(cm.text, {
      text: (d) => d,
      x: 12,
      y: (_, i) => rowY(i),
      fill: '#9aa4b2',
      fontSize: stage.preview ? 10 : 14,
      fontFamily: 'ui-monospace, monospace',
      textBaseline: 'middle',
    });
    const data = root.data(letters);
    data.append(cm.circle, { x: px, y: rowY(0), r: (stage.preview ? 9 : 11) * pulse, fill: '#7dd3fc' });
    data.append(cm.circle, { x: px, y: rowY(1), r: (_, i) => (5 + i * 2) * pulse, fill: '#c4b5fd' });
    data.append(cm.circle, { x: px, y: rowY(2), r: (stage.preview ? 9 : 11) * pulse, fill: PALETTE });
    data.append(dot, { x: px, y: rowY(3), r: (stage.preview ? 9 : 11) * pulse, palette: cm.constant(PALETTE) });
    root.render();
  });

  return stage.dispose;
};

export default mount;

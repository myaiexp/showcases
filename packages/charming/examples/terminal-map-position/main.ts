// cm.mapPosition: data coordinates scaled onto the terminal's columns and rows
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const renderer = stage.own(cm.terminal({ width: stage.width, height: stage.height, fontSize: stage.preview ? 9 : 14 }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const xs = Array.from({ length: 120 }, (_, i) => i / 119);

  stage.loop((t) => {
    // Data coordinates: x in 0..1, y in -1..1. mapPosition turns them into cells.
    const series = (phase: number, ch: string, fg: string) =>
      root
        .data(xs)
        .append(cm.point, { x: (x: number) => x, y: (x: number) => Math.sin(x * 9 + t * 2 + phase) * (1 - x * 0.5), stroke: { ch, fg } })
        .transform(cm.mapPosition, { padding: 2, reverseY: true, domainX: [0, 1], domainY: [-1, 1] });
    root.append(cm.clear, { fill: '#10131c' });
    series(0, '•', '#4cc9f0');
    series(2, '○', '#ffd166');
    root.render();
  }, 15);

  return stage.dispose;
};

export default mount;

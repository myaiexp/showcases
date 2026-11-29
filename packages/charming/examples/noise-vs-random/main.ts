// cm.noise vs Math.random: the same trace drawn from smooth and from independent samples
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const noise = cm.noise(0, 1, { seed: 3 });
  const N = 150;
  const rand: number[] = [];
  const smooth: number[] = [];
  let step = 0;
  const band = height / 2;

  stage.loop(() => {
    step++;
    rand.push(Math.random());
    smooth.push(noise(step * 0.03));
    if (rand.length > N) {
      rand.shift();
      smooth.shift();
    }
    root.append(cm.clear, { fill: INK });
    const traces = [
      { name: 'Math.random()', values: rand, color: '#f9a8d4', y0: 0 },
      { name: 'cm.noise(0, 1)(step * 0.03)', values: smooth, color: '#5eead4', y0: band },
    ];
    for (const tr of traces) {
      const y = (v: number): number => tr.y0 + 28 + (1 - v) * (band - 50);
      const x = (_: number, i: number): number => (i / (N - 1)) * width;
      root.data(tr.values).append(cm.line, { x, y: (v) => y(v), stroke: tr.color, strokeWidth: 2 });
      const last = tr.values.length - 1;
      root.data(tr.values.slice(-1)).append(cm.circle, { x: () => x(0, last), y: (v) => y(v), r: 5, fill: tr.color });
      root.append(cm.text, { text: tr.name, x: 6, y: tr.y0 + 16, fill: tr.color, fontSize: stage.preview ? 10 : 13, fontFamily: 'monospace' });
    }
    root.append(cm.link, { x: 0, y: band, x1: width, y1: band, stroke: '#2a3140' });
    root.render();
  });

  return stage.dispose;
};

export default mount;

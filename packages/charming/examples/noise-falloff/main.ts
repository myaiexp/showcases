// cm.noise falloff: low values calm the fine detail, values above 0.5 overshoot hi
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { slider } from '../../shared/controls.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  let falloff = 0.5;
  let manual = false;
  slider(stage, 'falloff', 0.2, 0.9, 0.01, falloff, (v) => {
    falloff = v;
    manual = true;
  }, (v) => v.toFixed(2));

  const N = stage.preview ? 120 : 260;
  const xs = Array.from({ length: N }, (_, i) => i);
  const top = height * 0.2;
  const bottom = height * 0.8;

  stage.loop((t) => {
    if (!manual) falloff = 0.55 + 0.35 * Math.sin(t * 0.5);
    const noise = cm.noise(0, 1, { octaves: 6, falloff, seed: 11 });
    const y = (v: number): number => bottom - v * (bottom - top);
    root.append(cm.clear, { fill: INK });
    root.append(cm.link, { x: 0, y: top, x1: width, y1: top, stroke: '#3a4352' });
    root.append(cm.link, { x: 0, y: bottom, x1: width, y1: bottom, stroke: '#3a4352' });
    root.append(cm.text, { text: 'hi', x: 6, y: top - 5, fill: '#6b7686', fontSize: 11, fontFamily: 'monospace' });
    root.append(cm.text, { text: 'lo', x: 6, y: bottom + 14, fill: '#6b7686', fontSize: 11, fontFamily: 'monospace' });
    root.data(xs).append(cm.line, { x: (i) => (i / (N - 1)) * width, y: (i) => y(noise(i * 0.05 + 2)), stroke: '#5eead4', strokeWidth: 2 });
    root.data(xs).process(cm.filter, (i) => noise(i * 0.05 + 2) > 1).append(cm.circle, { x: (i) => (i / (N - 1)) * width, y: (i) => y(noise(i * 0.05 + 2)), r: 3, fill: '#f87171' });
    root.render();
    stage.say(`falloff ${falloff.toFixed(2)}${falloff > 0.5 ? ': may exceed hi' : ''}`);
  });

  return stage.dispose;
};

export default mount;

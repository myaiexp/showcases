// cm.mapAttrs interpolate: a function from 0..1 to a colour, and scale: cm.scaleSqrt
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';
import { select } from '../../shared/controls.ts';

const RAMPS: Record<string, (t: number) => string> = {
  heat: (t) => `hsl(${(1 - t) * 60}, 95%, ${25 + t * 40}%)`,
  ocean: (t) => `hsl(${230 - t * 70}, 75%, ${15 + t * 55}%)`,
  candy: (t) => `hsl(${300 + t * 120}, 85%, ${35 + t * 35}%)`,
};
const NAMES = Object.keys(RAMPS);

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 400 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const cols = stage.preview ? 22 : 36;
  const rows = Math.floor((cols * height) / width);
  const cell = width / cols;
  const cells = Array.from({ length: cols * rows }, (_, i) => ({ c: i % cols, r: Math.floor(i / cols) }));

  let ramp = NAMES[0]!;
  let sqrt = false;
  select(stage, 'ramp', NAMES, (v) => (ramp = v));
  select(stage, 'scale', ['linear', 'sqrt'] as const, (v) => (sqrt = v === 'sqrt'));
  let n = 0;
  stage.every(1800, () => {
    if (!stage.preview) return;
    n++;
    ramp = NAMES[n % NAMES.length]!;
    sqrt = Math.floor(n / 3) % 2 === 1;
  });

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    root
      .data(cells)
      .append(cm.rect, {
        x: (d) => d.c * cell,
        y: (d) => d.r * cell,
        width: cell + 0.5,
        height: cell + 0.5,
        fill: (d) => 1 + Math.sin(d.c * 0.35 + t) * Math.cos(d.r * 0.3 - t * 0.7) + (d.c / cols) * 2,
      })
      .transform(cm.mapAttrs, { fill: { interpolate: RAMPS[ramp]!, ...(sqrt ? { scale: cm.scaleSqrt } : {}) } });
    root.render();
    stage.say(`interpolate: ${ramp}   scale: ${sqrt ? 'cm.scaleSqrt' : 'cm.scaleLinear (default)'}`);
  });

  return stage.dispose;
};

export default mount;

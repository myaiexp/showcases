// cm.constant: pass a palette, a flag and a centre to a composite without per-datum arrays
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const spokes: cm.Composite = (flow, { angle, length, center, colors, axis, reach }) => {
  const [cx, cy] = center as [number, number];
  const palette = colors as string[];
  const R = reach as number;
  if (axis) {
    const rings = flow.datum(0);
    for (const f of [0.5, 1]) rings.append(cm.circle, { x: cx, y: cy, r: R * f, fill: 'transparent', stroke: '#3a4352' });
  }
  flow.append(cm.link, {
    x: cx,
    y: cy,
    x1: angle.map((a: number, i: number) => cx + Math.cos(a) * length[i] * R),
    y1: angle.map((a: number, i: number) => cy + Math.sin(a) * length[i] * R),
    stroke: length.map((l: number) => palette[Math.min(palette.length - 1, Math.floor(l * palette.length))]),
    strokeWidth: 5,
    strokeCap: 'round',
  });
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  let axis = true;
  stage.every(1600, () => (axis = !axis));
  const N = 40;
  const idx = Array.from({ length: N }, (_, i) => i);
  const R = Math.min(width, height) * 0.44;

  stage.loop((t) => {
    root.append(cm.clear, { fill: INK });
    root.data(idx).append(spokes, {
      angle: (i) => (i / N) * Math.PI * 2,
      length: (i) => 0.5 + 0.45 * Math.sin(i * 0.6 + t * 2) * Math.cos(i * 0.17 - t),
      center: cm.constant([width / 2, height / 2]),
      colors: cm.constant(['#7dd3fc', '#5eead4', '#fcd34d', '#f9a8d4']),
      axis: cm.constant(axis),
      reach: cm.constant(R),
    });
    root.render();
    stage.say(`axis: cm.constant(${axis})`);
  });

  return stage.dispose;
};

export default mount;

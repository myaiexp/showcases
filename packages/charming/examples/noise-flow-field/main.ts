// Noise flow field: a composite arrow shape, rotated and coloured by drifting Perlin noise
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

// A composite shape: a function that appends built-in shapes. Every value it receives is an
// array with one entry per datum, except `angle`, which cm.constant passes through unchanged.
const arrow: cm.Composite = (flow, { length, angle, x, y, rotate, stroke }) => {
  const group = flow.append(cm.group, { x, y, rotate });
  const l1 = length.map((d: number) => d / 2);
  const l2 = length.map((d: number) => -d / 2);
  group.append(cm.link, { x: l2, y: 0, x1: l1, y1: 0, stroke, strokeWidth: 1.5, strokeCap: 'round' });
  group.append(cm.link, { x: 0, y: 0, x1: l1, y1: 0, rotate: angle, transformOrigin: 'end', stroke });
  group.append(cm.link, { x: 0, y: 0, x1: l1, y1: 0, rotate: -angle, transformOrigin: 'end', stroke });
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460 });
  const size = stage.preview ? 14 : 18;
  const cols = Math.floor(stage.width / size);
  const rows = Math.floor(stage.height / size);
  const noise = cm.noise(0, 1, { seed: 7 });

  const renderer = stage.own(cm.canvas({ width: stage.width, height: stage.height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const cells = Array.from({ length: cols * rows }, (_, i) => ({ x: i % cols, y: (i / cols) | 0 }));

  stage.loop((t) => {
    // Sampling a third noise dimension with time makes the whole field drift smoothly.
    const field = cells.map((c) => ({ ...c, value: noise(c.y * 0.14, c.x * 0.14, t * 0.2) }));
    root.append(cm.clear, { fill: '#0d0f14' });
    root
      .data(field)
      .append(arrow, {
        x: (d) => d.x * size + size / 2,
        y: (d) => d.y * size + size / 2,
        length: size * 0.8,
        angle: cm.constant(Math.PI / 6),
        rotate: (d) => d.value,
        stroke: (d) => d.value,
      })
      // One transform maps both: the noise value to an angle, and to a colour.
      .transform(cm.mapAttrs, {
        rotate: { domain: [0.2, 0.8], range: [0, Math.PI * 2] },
        stroke: { domain: [0.2, 0.8], interpolate: (v: number) => `hsl(${170 + v * 160}, 80%, 65%)` },
      });
    root.render();
  });

  return stage.dispose;
};

export default mount;

// cm.group rotate: write one arm along x, get a bloom from twelve rotated groups
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const arms = Array.from({ length: 12 }, (_, i) => i);
  const R = Math.min(width, height) * 0.42;

  stage.loop((t) => {
    const twist = Math.sin(t * 0.8) * 0.35;
    root.append(cm.clear, { fill: INK });
    const group = root.data(arms).append(cm.group, {
      x: width / 2,
      y: height / 2,
      rotate: (i) => (i / arms.length) * Math.PI * 2 + t * 0.25,
    });
    group.append(cm.link, { x: R * 0.15, y: 0, x1: R, y1: 0, stroke: '#3a4352', strokeWidth: 2, rotate: twist, transformOrigin: 'start' });
    group.append(cm.rect, { x: R * 0.55, y: 0, width: R * 0.3, height: R * 0.1, anchor: 'center', rotate: twist * 2, fill: (i) => `hsl(${170 + i * 14}, 80%, 62%)` });
    group.append(cm.circle, { x: R, y: 0, r: R * 0.06, fill: (i) => `hsl(${170 + i * 14}, 80%, 72%)` });
    root.render();
  });

  return stage.dispose;
};

export default mount;

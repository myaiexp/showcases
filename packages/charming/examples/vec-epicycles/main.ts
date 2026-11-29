// Epicycles: sums of vecFromAngle(angle).mult(radius) trace a curve
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 440 });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  stage.show(renderer.node());

  const R = Math.min(width, height) * 0.2;
  const arms = [
    { r: R, speed: 1 },
    { r: R * 0.6, speed: -3 },
    { r: R * 0.35, speed: 7 },
    { r: R * 0.18, speed: -13 },
  ];
  const trail: { x: number; y: number }[] = [];
  const centre = cm.vec(width / 2, height / 2);

  stage.loop((t) => {
    // Walk the chain: each arm starts where the previous one ended.
    const tip = centre.clone();
    const joints = [{ x: tip.x, y: tip.y }];
    for (const arm of arms) {
      tip.add(cm.vecFromAngle(t * 0.5 * arm.speed).mult(arm.r));
      joints.push({ x: tip.x, y: tip.y });
    }
    trail.push({ x: tip.x, y: tip.y });
    if (trail.length > 700) trail.shift();

    root.append(cm.clear, { fill: INK });
    if (trail.length > 1) root.data(trail).append(cm.line, { x: (d) => d.x, y: (d) => d.y, stroke: '#5eead4', strokeWidth: 2 });
    root
      .data(arms)
      .append(cm.link, { x: (_, i) => joints[i]!.x, y: (_, i) => joints[i]!.y, x1: (_, i) => joints[i + 1]!.x, y1: (_, i) => joints[i + 1]!.y, stroke: '#f9a8d4', strokeWidth: 2, strokeCap: 'round' });
    root.data(joints).append(cm.circle, { x: (d) => d.x, y: (d) => d.y, r: 3.5, fill: '#e6edf3' });
    root.render();
  });

  return stage.dispose;
};

export default mount;

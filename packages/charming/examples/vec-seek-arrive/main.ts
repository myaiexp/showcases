// Steering: steer = clamp(desired - velocity); arrive slows down inside a radius
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage, INK } from '../../shared/stage.ts';

interface Vehicle {
  p: cm.Vec;
  v: cm.Vec;
  arrive: boolean;
  color: string;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420, hint: 'Move the pointer. Pink only seeks, teal arrives.' });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  const pointer = stage.pointer(stage.show(renderer.node()));

  const vehicles: Vehicle[] = [
    { p: cm.vec(40, 40), v: cm.vec(2, 0), arrive: false, color: '#f9a8d4' },
    { p: cm.vec(width - 40, 40), v: cm.vec(-2, 0), arrive: true, color: '#5eead4' },
  ];
  const maxSpeed = 5;
  const maxForce = 0.2;
  const slow = 110;

  stage.loop(() => {
    const target = cm.vec(pointer.x, pointer.y);
    root.append(cm.clear, { fill: INK });
    root.append(cm.circle, { x: target.x, y: target.y, r: slow, fill: 'transparent', stroke: '#2a3140' });
    root.append(cm.circle, { x: target.x, y: target.y, r: 5, fill: '#fcd34d' });
    root
      .data(vehicles)
      .process(cm.each, (c) => {
        const toTarget = cm.vecSub(target, c.p);
        const d = toTarget.mag();
        const speed = c.arrive && d < slow ? (maxSpeed * d) / slow : maxSpeed;
        const steer = toTarget.mag(speed).sub(c.v).clamp(maxForce);
        c.v.add(steer);
        c.p.add(c.v);
      })
      .append(cm.group, { x: (c) => c.p.x, y: (c) => c.p.y, rotate: (c) => c.v.angle() })
      .append(cm.triangle, { x: 12, y: 0, x1: -8, y1: -7, x2: -8, y2: 7, fill: (c) => c.color });
    root.render();
  });

  return stage.dispose;
};

export default mount;

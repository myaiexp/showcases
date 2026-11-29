// Flocking boids: Charming vectors steer a flock; a flow updates and draws it every frame
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Boid {
  location: cm.Vec;
  velocity: cm.Vec;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 480, hint: 'Move the pointer into the flock to scatter it.' });
  const { width, height } = stage;
  const count = stage.preview ? 70 : 220;
  const maxSpeed = stage.preview ? 2.2 : 3;

  const boids: Boid[] = Array.from({ length: count }, () => ({
    location: cm.vec(Math.random() * width, Math.random() * height),
    velocity: cm.vecRandom().mult(maxSpeed),
  }));

  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  const pointer = stage.pointer(stage.show(renderer.node()));

  // Classic steering: stay apart, match heading, move to the centre of your neighbours.
  function steer(boid: Boid): cm.Vec {
    const separate = cm.vec();
    const align = cm.vec();
    const cohere = cm.vec();
    let n = 0;
    for (const other of boids) {
      const d = boid.location.dist(other.location);
      if (other === boid || d > 50) continue;
      n++;
      align.add(other.velocity);
      cohere.add(other.location);
      if (d < 22) separate.add(cm.vecSub(boid.location, other.location).div(d || 1));
    }
    const force = cm.vec();
    if (n > 0) {
      force.add(align.div(n).mag(maxSpeed).sub(boid.velocity).clamp(0.05));
      force.add(cohere.div(n).sub(boid.location).mag(maxSpeed).sub(boid.velocity).clamp(0.03));
      force.add(separate.mag(maxSpeed).sub(boid.velocity).clamp(0.09));
    }
    // Flee the pointer.
    const p = cm.vec(pointer.x, pointer.y);
    if (pointer.inside && boid.location.dist(p) < 90) force.add(cm.vecSub(boid.location, p).mag(0.6));
    return force;
  }

  stage.loop(() => {
    root.append(cm.clear, { fill: '#0d0f14' });
    root
      .data(boids)
      // cm.each runs a callback per datum and keeps the data: the physics step.
      .process(cm.each, (b) => {
        b.velocity.add(steer(b)).clamp(maxSpeed * 0.5, maxSpeed);
        b.location.add(b.velocity);
        b.location.set((b.location.x + width) % width, (b.location.y + height) % height);
      })
      .append(cm.group, { x: (b) => b.location.x, y: (b) => b.location.y, rotate: (b) => b.velocity.angle() })
      .append(cm.triangle, {
        x: 7, y: 0, x1: -5, y1: -4, x2: -5, y2: 4,
        fill: (b) => `hsl(${180 + (b.velocity.angle() * 180) / Math.PI / 3}, 75%, 65%)`,
      });
    root.render();
  });

  return stage.dispose;
};

export default mount;

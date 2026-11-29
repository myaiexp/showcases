// Particle fountain: cm.push emits, cm.each moves and cm.eachRight retires particles
import * as cm from 'charmingjs';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

interface Particle {
  location: cm.Vec;
  velocity: cm.Vec;
  lifespan: number;
  hue: number;
}

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 480, hint: 'Move the pointer: the fountain follows it.' });
  const { width, height } = stage;
  const renderer = stage.own(cm.canvas({ width, height, dpi: stage.dpi }));
  const root = cm.flow().renderer(renderer);
  const pointer = stage.pointer(stage.show(renderer.node()));
  const gravity = cm.vec(0, 0.12);
  const particles: Particle[] = [];

  function createParticle(t: number): Particle {
    const source = pointer.inside ? cm.vec(pointer.x, pointer.y) : cm.vec(width / 2, height * 0.85);
    return {
      location: source,
      velocity: cm.vecFromAngle(-Math.PI / 2 + (Math.random() - 0.5) * 0.9).mult(3 + Math.random() * 3),
      lifespan: 255,
      hue: (t * 40) % 360,
    };
  }

  stage.loop((t) => {
    root.append(cm.clear, { fill: 'rgba(13, 15, 20, 1)' });
    let flow = root.data(particles);
    // The data array is the particle system: processes add to it and remove from it in place.
    for (let i = 0; i < 4; i++) flow = flow.process(cm.push, () => createParticle(t));
    flow
      .process(cm.each, (d) => {
        d.velocity.add(gravity);
        d.location.add(d.velocity);
        d.lifespan -= 3;
      })
      .process(cm.eachRight, (d, i, data) => {
        if (d.lifespan < 0) data.splice(i, 1);
      })
      .append(cm.circle, {
        x: (d) => d.location.x,
        y: (d) => d.location.y,
        r: (d) => 2 + d.lifespan / 40,
        fill: (d) => `hsl(${d.hue}, 85%, 62%)`,
        fillOpacity: (d) => d.lifespan / 255,
      });
    root.render();
    stage.say(`${particles.length} particles`);
  });

  return stage.dispose;
};

export default mount;

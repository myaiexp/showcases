// Campfire: embers that rise, flicker and cool from yellow to dark red as they age
import { type Behavior, type Color, color, cone, createEffect, drag, emitFrom, fade, gradient, gravity, type Particle, range, scale } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, {
    height: 440,
    background: 'radial-gradient(ellipse 50% 30% at 50% 100%, #5a2008, #120806 70%)',
  });
  let heat = stage.preview ? 45 : 80; // embers per second

  // Cooling: each ember remembers the colour it spawned with and blends towards ash-red over
  // its life. Colours are Oklab objects, so a straight blend of l, a and b keeps the hue clean.
  function cool(to: string): Behavior {
    const ash: Color = color(to);
    const start = new WeakMap<Particle, Color>();
    return {
      init: (p) => void start.set(p, p.color),
      update: (p) => {
        const from = start.get(p)!;
        const t = (p.age / p.lifetime) ** 0.7;
        p.color = {
          l: from.l + (ash.l - from.l) * t,
          a: from.a + (ash.a - from.a) * t,
          b: from.b + (ash.b - from.b) * t,
          alpha: p.color.alpha, // fade() owns the opacity
        };
      },
    };
  }

  // Flicker: a random sideways kick every step, scaled by dt so it is the same at any frame rate.
  const flicker: Behavior = (p, c) => {
    p.velocity = { ...p.velocity, x: p.velocity.x + (c.rng() - 0.5) * 900 * c.dt };
  };

  stage.own(
    createEffect({
      canvas: stage.canvas,
      origin: { x: stage.width / 2, y: stage.height - 18 },
      schedule: { loops: Infinity, rate: () => heat },
      particleInit: {
        position: emitFrom({ type: 'rect', width: Math.min(160, stage.width * 0.5), height: 10 }),
        velocity: cone(90, 12, range(60, 150)),
        size: range(2, 5),
        // Stops weight the gradient: most embers start yellow-white, a few already orange.
        color: gradient([
          { offset: 0, color: '#fff3b0' },
          { offset: 0.6, color: '#ffc845' },
          { offset: 1, color: '#ff7a1a' },
        ]),
        shape: { type: 'circle' },
        lifetime: range(1.2, 3),
      },
      // Negative gravity is buoyancy; drag caps the climb at 160 / 1.6 = 100 px/s.
      behaviors: [gravity(-160), drag(1.6), flicker, cool('#6b1206'), scale(0, 0.8), fade(0.1, 0.6)],
      lighting: null,
    }),
  );

  slider(stage, 'embers/s', 0, 200, 5, heat, (v) => (heat = v));
  return stage.dispose;
};

export default mount;

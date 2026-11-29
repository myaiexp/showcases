// Galaxy: stars spawned on two spiral arms, kept in orbit by a custom behavior
import { type Behavior, color, createEffect, fade, pick, type SamplerFn, type Vec3 } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 460, background: '#04050b' });
  const radius = Math.min(stage.width, stage.height) * 0.46;
  let spin = 1; // orbit speed factor, changed by the slider

  // A position sampler: each star lands on one of two logarithmic spiral arms, scattered more
  // the further out it is. It uses ctx.rng, so a seed would reproduce the galaxy.
  const onArms: SamplerFn<Vec3> = (s) => {
    const t = s.rng() ** 0.8;
    const arm = s.index % 2;
    const angle = t * 3.2 * Math.PI + arm * Math.PI + (s.rng() - 0.5) * 0.7;
    const r = 6 + t * radius + (s.rng() - 0.5) * 14 * t;
    return { x: Math.cos(angle) * r, y: Math.sin(angle) * r, z: 0 };
  };

  // Orbit: inner stars turn faster than outer ones (angular speed falls with √r), which winds
  // the arms up over time. Velocity is set from the position on every step, a little inward.
  const orbit: Behavior = (p) => {
    const { x, y } = p.position;
    const r = Math.hypot(x, y) + 1;
    const w = (spin * 7) / Math.sqrt(r);
    p.velocity = { x: -y * w - x * 0.04, y: x * w - y * 0.04, z: 0 };
  };

  // Colour by distance, decided once when the star spawns: a warm core, blue-violet arms.
  const tint: Behavior = {
    init: (p) => {
      const t = Math.min(Math.hypot(p.position.x, p.position.y) / radius, 1);
      p.color = color(`oklch(${0.95 - t * 0.2} ${0.06 + t * 0.12} ${70 + t * 210})`);
    },
    update: () => {},
  };

  stage.own(
    createEffect({
      canvas: stage.canvas,
      origin: { x: stage.width / 2, y: stage.height / 2 },
      schedule: { loops: Infinity, bursts: [{ count: stage.preview ? 260 : 700 }], rate: stage.preview ? 40 : 110 },
      particleInit: {
        position: onArms,
        size: pick([1.5, 2, 2.5, 4], [4, 4, 2, 1]),
        color: '#ffffff', // replaced by tint on spawn
        shape: { type: 'circle' },
        lifetime: (s) => 5 + s.rng() * 5,
      },
      behaviors: [tint, orbit, fade(0.8, 1.5)],
      lighting: null,
    }),
  );

  slider(stage, 'spin', 0, 3, 0.1, spin, (v) => (spin = v), (v) => `${v.toFixed(1)}×`);
  return stage.dispose;
};

export default mount;

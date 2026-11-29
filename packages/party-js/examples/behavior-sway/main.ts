// A behavior with init: each particle gets its own phase from ctx.rng, kept in a WeakMap
import { createEffect, emitFrom, fade, type BehaviorObject, type Particle } from 'party-js';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const sway = (amplitude: number, randomPhase: boolean): BehaviorObject => {
  // One map per call, so two sways in one effect never share entries.
  const phases = new WeakMap<Particle, number>();
  return {
    init(particle, ctx) {
      phases.set(particle, randomPhase ? ctx.rng() * Math.PI * 2 : 0); // rng, not Math.random()
    },
    update(particle) {
      const phase = phases.get(particle) ?? 0;
      particle.velocity = { ...particle.velocity, x: Math.cos(particle.age * 3 + phase) * amplitude };
    },
  };
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'Same wave, with and without a random phase per bubble.' });
  const k = stage.height / 360;

  [false, true].forEach((randomPhase, i) => {
    const x = (stage.width * (2 * i + 1)) / 4;
    stage.label(randomPhase ? 'random phase from init' : 'all in step', x);
    stage.demo(600_000, () =>
      stage.own(
        createEffect({
          canvas: stage.canvas,
          origin: { x, y: stage.height + 10 },
          schedule: { rate: 6, loops: Infinity },
          particleInit: {
            position: emitFrom({ type: 'rect', width: 30, height: 0 }),
            velocity: { x: 0, y: 80 * k, z: 0 },
            size: 16,
            color: i ? '#34d399' : '#fb7185',
            shape: { type: 'circle' },
            lifetime: 4.4,
          },
          behaviors: [sway(50, randomPhase), fade(0.3, 0.8)],
        }),
      ),
    );
  });
  return stage.dispose;
};

export default mount;

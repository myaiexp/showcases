// createLighting({ ambient, peak }): lightness factor for edge-on and face-on particles
import { createEffect, createLighting, type Quat } from 'party-js';
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const COUNT = 7;
const aroundY = (degrees: number): Quat => {
  const half = (degrees * Math.PI) / 360;
  return { x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) };
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240, hint: 'Squares turning around the vertical axis. Edge-on gets the ambient factor, face-on the peak.' });
  const size = Math.min(stage.width / (COUNT + 1), 70);
  let ambient = 0.5;
  let peak = 1;
  let current: ReturnType<typeof createEffect> | undefined;

  const start = (): void => {
    current?.stop();
    stage.say(`createLighting({ ambient: ${ambient}, peak: ${peak} })`);
    current = stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { bursts: [{ count: COUNT }] },
        particleInit: {
          position: (c) => ({ x: (c.index - (COUNT - 1) / 2) * size * 1.25, y: 0, z: 0 }),
          orientation: (c) => aroundY(c.index * 25),
          angularVelocity: { x: 0, y: 100, z: 0 },
          size,
          color: '#ff5a5f',
          shape: { type: 'square', cornerRadius: 0.1 },
          lifetime: 3600,
        },
        lighting: createLighting({ ambient, peak }),
      }),
    );
  };
  let n = 0;
  stage.demo(2500, () => {
    if (stage.preview) [ambient, peak] = ([[0.5, 1], [0.1, 1], [0.8, 1.6], [1, 1]] as [number, number][])[n++ % 4]!;
    start();
  });
  slider(stage, 'ambient', 0, 1.5, 0.05, ambient, (v) => ((ambient = v), start()), (v) => v.toFixed(2));
  slider(stage, 'peak', 0, 2, 0.05, peak, (v) => ((peak = v), start()), (v) => v.toFixed(2));
  return stage.dispose;
};

export default mount;

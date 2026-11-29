// light is a live direction in particle space: the particles brighten as they face it
import { createEffect, type Quat, type Vec3 } from 'party-js';
import type { Mount } from '@/types.ts';
import { select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const COUNT = 7;
const LIGHTS: Record<string, Vec3> = {
  'front { 0, 0, 1 }': { x: 0, y: 0, z: 1 },
  'right { 1, 0, 0 }': { x: 1, y: 0, z: 0 },
  'left { -1, 0, 0 }': { x: -1, y: 0, z: 0 },
  'top left front { -1, 1, 1 }': { x: -1, y: 1, z: 1 },
};
const aroundY = (degrees: number): Quat => {
  const half = (degrees * Math.PI) / 360;
  return { x: 0, y: Math.sin(half), z: 0, w: Math.cos(half) };
};

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240, hint: '+x is right, +y up, +z towards you. The length of the vector does not matter.' });
  const size = Math.min(stage.width / (COUNT + 1), 70);
  const names = Object.keys(LIGHTS);
  let light: Vec3 = LIGHTS[names[0]!]!;

  stage.demo(600_000, () =>
    stage.own(
      createEffect({
        canvas: stage.canvas,
        origin: { x: stage.width / 2, y: stage.height / 2 },
        schedule: { bursts: [{ count: COUNT }] },
        particleInit: {
          position: (c) => ({ x: (c.index - (COUNT - 1) / 2) * size * 1.25, y: 0, z: 0 }),
          orientation: (c) => aroundY(c.index * 25),
          angularVelocity: { x: 0, y: 100, z: 0 },
          size,
          color: '#7dd3fc',
          shape: { type: 'square', cornerRadius: 0.1 },
          lifetime: 3600,
        },
        light: () => light, // read again every frame, so the select takes effect at once
      }),
    ),
  );
  const choose = (name: string): void => {
    light = LIGHTS[name]!;
    stage.say(`light: ${JSON.stringify(light)}`);
  };
  let n = 0;
  stage.every(2200, () => stage.preview && choose(names[++n % names.length]!));
  stage.after(0, () => choose(names[0]!));
  select(stage, 'light', names, choose);
  return stage.dispose;
};

export default mount;

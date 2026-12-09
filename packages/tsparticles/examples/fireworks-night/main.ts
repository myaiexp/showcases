// The fireworks bundle on a stage canvas: rockets that rise, burst and fall
import { fireworks } from '@tsparticles/fireworks';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { skyline } from './skyline.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  stage.root.style.background = 'linear-gradient(#03040a, #101a3a)';

  // fireworks.create() draws on the canvas it is given; instances are keyed by the canvas id,
  // so every mount needs its own.
  const canvas = document.createElement('canvas');
  canvas.id = `fireworks-${crypto.randomUUID()}`;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  stage.root.append(canvas);
  skyline(stage.root, stage.height * 0.22);

  stage.own(
    await fireworks.create(canvas, {
      // On by default, with explosion MP3s fetched from particles.js.org.
      sounds: false,
      // Launches per second, and how high (percent from the top) a rocket bursts.
      rate: stage.preview ? 2 : 3,
      minHeight: { min: 12, max: 40 },
      // How many sparks a burst splits into, and the rocket speed range.
      splitCount: stage.preview ? 40 : 90,
      speed: stage.preview ? { min: 12, max: 20 } : { min: 18, max: 32 },
      gravity: 20,
      colors: ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#f8f9fa'],
    }),
  );

  stage.say('fireworks.create(canvas, { rate, splitCount, colors })');
  return stage.dispose;
};

export default mount;

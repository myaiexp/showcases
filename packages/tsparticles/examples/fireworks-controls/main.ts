// Rate, gravity and minimum burst height of the fireworks bundle, live
import { fireworks } from '@tsparticles/fireworks';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Each change starts a new show with the new options.' });
  // The bundle draws on this canvas; its instances are keyed by the canvas id.
  const canvas = document.createElement('canvas');
  canvas.id = `fireworks-${crypto.randomUUID()}`;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  stage.root.append(canvas);

  const opts = { rate: 3, gravity: 30, minHeight: 25 };
  let show = stage.own(await fireworks.create(canvas, { ...opts, sounds: false }));

  // Options are read once, so a change means a fresh instance. Instances are keyed by the
  // canvas id, and destroy() frees it for the next create().
  const restart = async (): Promise<void> => {
    show.destroy();
    show = stage.own(
      await fireworks.create(canvas, {
        sounds: false,
        rate: opts.rate,
        gravity: opts.gravity,
        minHeight: { min: opts.minHeight, max: opts.minHeight + 15 },
      }),
    );
  };
  stage.slider('rate (launches/s)', {
    min: 0.5,
    max: 10,
    step: 0.5,
    value: opts.rate,
    onInput: (v) => ((opts.rate = v), void restart()),
  });
  stage.slider('gravity', {
    min: 5,
    max: 80,
    step: 5,
    value: opts.gravity,
    onInput: (v) => ((opts.gravity = v), void restart()),
  });
  stage.slider('minHeight (% from top)', {
    min: 5,
    max: 60,
    step: 5,
    value: opts.minHeight,
    onInput: (v) => ((opts.minHeight = v), void restart()),
  });

  stage.say('fireworks.create(canvas, { rate, gravity, minHeight })');
  return stage.dispose;
};

export default mount;

// Single-colour fireworks varied by the saturation and brightness ranges
import { fireworks } from '@tsparticles/fireworks';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The bundle draws on this canvas; its instances are keyed by the canvas id.
  const canvas = document.createElement('canvas');
  canvas.id = `fireworks-${crypto.randomUUID()}`;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  stage.root.append(canvas);

  stage.root.style.background = '#06040a';
  stage.own(
    await fireworks.create(canvas, {
      sounds: false,
      // One gold, and each spark's colour offset within these ranges: a family of golds.
      colors: '#ffb703',
      saturation: { min: -40, max: 10 },
      brightness: { min: -35, max: 35 },
      rate: stage.preview ? 1.5 : 2.5,
      splitCount: stage.preview ? 40 : 80,
      speed: stage.preview ? { min: 12, max: 20 } : { min: 18, max: 30 },
    }),
  );

  stage.say("colors: '#ffb703' with saturation and brightness ranges");
  return stage.dispose;
};

export default mount;

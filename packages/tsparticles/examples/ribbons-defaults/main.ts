// The ribbons bundle: ribbons that fall and wave from the top of a canvas
import { ribbons } from '@tsparticles/ribbons';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The bundle draws on this canvas; its instances are keyed by the canvas id.
  const canvas = document.createElement('canvas');
  canvas.id = `ribbons-${crypto.randomUUID()}`;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  stage.root.append(canvas);

  // create() fires once straight away with these options; later calls add more ribbons.
  const fire = await ribbons.create(canvas, {});
  stage.own(await fire({ count: 0 }));
  stage.demo(3500, () => void fire({}));
  stage.button('More ribbons', () => void fire({}));

  stage.say('ribbons.create(canvas) with default options');
  return stage.dispose;
};

export default mount;

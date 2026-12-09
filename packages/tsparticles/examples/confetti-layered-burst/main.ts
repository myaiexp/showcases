// Several fires with different spread and speed stack into one fuller burst
import { confetti } from '@tsparticles/confetti';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // confetti.create() draws on this canvas; its container is keyed by the canvas id.
  const canvas = document.createElement('canvas');
  canvas.id = `confetti-${crypto.randomUUID()}`;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  stage.root.append(canvas);
  // create() fires once at once with its defaults: count 0 makes that an empty burst.
  const fire = await confetti.create(canvas, { count: 0 });
  stage.own(await fire({ count: 0 }));
  const small = stage.preview ? 0.6 : 1;

  const burst = (): void => {
    const position = { x: 50, y: 75 };
    // A fast narrow core, a wide medium ring and a slow wide spray, all from one point.
    void fire({ position, count: 40, spread: 26, startVelocity: 55 * small, scalar: small });
    void fire({ position, count: 35, spread: 60, scalar: small });
    void fire({ position, count: 55, spread: 100, decay: 0.91, scalar: 0.8 * small });
    void fire({ position, count: 20, spread: 120, startVelocity: 25 * small, decay: 0.92, scalar: 1.2 * small });
  };
  stage.demo(2800, burst);
  stage.button('Fire', burst);

  stage.say('four fires: spread 26 / 60 / 100 / 120');
  return stage.dispose;
};

export default mount;

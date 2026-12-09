// The particles bundle's one-call background: linked dots from a few flat options
import { particles } from '@tsparticles/particles';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The bundle draws on this canvas; its instances are keyed by the canvas id.
  const canvas = document.createElement('canvas');
  canvas.id = `particles-${crypto.randomUUID()}`;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  stage.root.append(canvas);

  // The bundle's flat options map onto a full tsParticles configuration for you.
  stage.own(
    await particles.create(canvas, {
      count: stage.preview ? 45 : 100,
      color: '#9ad1ff',
      radius: { min: 1, max: 3 },
      speed: 1,
      links: true,
      linksColor: '#4dabf7',
      linksLength: stage.preview ? 70 : 130,
    }),
  );

  stage.say('particles.create(canvas, { count, links, linksColor, linksLength })');
  return stage.dispose;
};

export default mount;

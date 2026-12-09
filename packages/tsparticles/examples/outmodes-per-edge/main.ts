// outModes takes a mode per side, with default for the rest
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    particles: {
      number: { value: card ? 20 : 40 },
      paint: { fill: { enable: true, color: { value: '#fdba74' } } },
      size: { value: { min: 3, max: 6 } },
      move: {
        enable: true,
        speed: { min: 2, max: 4 },
        // Left and right wrap round; top and bottom bounce. 'default' covers any side not named.
        outModes: { default: 'bounce', left: 'out', right: 'out' },
      },
    },
  };
  stage.own(await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }));

  stage.say("outModes: { default: 'bounce', left: 'out', right: 'out' }");
  return stage.dispose;
};

export default mount;

// A palette registered with addPalette and picked by particles.palette
import type { Mount } from '@/types.ts';
import { freshEngine } from '../../shared/fresh-engine.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The page's engine closed registration on its first load, so this example gets its own.
  const engine = await freshEngine();
  // A palette carries a background, a blend mode and fill (and/or stroke) colours.
  await engine.pluginManager.register((e) => {
    e.pluginManager.addPalette('showcase-dusk', {
      name: 'Dusk',
      background: '#1b1030',
      blendMode: 'screen',
      colors: { fill: { enable: true, value: ['#ff9e7d', '#ffcf7d', '#c77dff', '#7db5ff'] } },
    });
  });
  stage.own(
    await engine.load({
      element: stage.root,
      options: {
        fullScreen: false,
        background: { color: '#1b1030' },
        particles: {
          // Imports the palette's colours and turns on blend with its mode.
          palette: 'showcase-dusk',
          number: { value: stage.preview ? 40 : 90 },
          size: { value: { min: 6, max: stage.preview ? 18 : 34 } },
          opacity: { value: 0.55 },
          move: { enable: true, speed: 0.7, outModes: 'bounce' },
        },
      },
    }),
  );

  stage.say("addPalette('showcase-dusk', …) + particles.palette");
  return stage.dispose;
};

export default mount;

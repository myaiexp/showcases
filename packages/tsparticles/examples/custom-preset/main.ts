// A preset registered with addPreset, used by name and partly overridden
import type { Mount } from '@/types.ts';
import { freshEngine } from '../../shared/fresh-engine.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The page's engine closed registration on its first load, so this example gets its own.
  const engine = await freshEngine();
  // A preset is a named options object; `preset: 'name'` merges it under the options you give.
  await engine.pluginManager.register((e) => {
    e.pluginManager.addPreset('showcase-embers', {
      background: { color: '#120302' },
      particles: {
        number: { value: 80 },
        paint: { fill: { enable: true, color: { value: ['#fdcf58', '#f27d0c', '#f07f13', '#800909'] } } },
        size: { value: { min: 1, max: 4 } },
        opacity: { value: { min: 0.3, max: 1 } },
        move: { enable: true, direction: 'top', speed: { min: 1, max: 3 }, outModes: 'out' },
      },
    });
  });
  stage.own(
    await engine.load({
      element: stage.root,
      options: {
        fullScreen: false,
        preset: 'showcase-embers',
        // Options given alongside the preset win: more, faster embers that drift right.
        particles: {
          number: { value: stage.preview ? 70 : 160 },
          move: { direction: 'top-right', speed: { min: 2, max: 5 } },
        },
      },
    }),
  );

  stage.say("addPreset('showcase-embers', …) then preset + overrides");
  return stage.dispose;
};

export default mount;

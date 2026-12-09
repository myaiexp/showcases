// A custom stepped easing registered with addEasing, driving the repulse mode
import type { Mount } from '@/types.ts';
import { freshEngine } from '../../shared/fresh-engine.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Move the pointer through the dots.' });
  // The page's engine closed registration on its first load, so this example gets its own.
  const engine = await freshEngine();
  // An easing maps progress 0..1 to 0..1; this one moves in four hard steps.
  await engine.pluginManager.register((e) => {
    e.pluginManager.addEasing('showcase-steps', (value: number) => Math.floor(value * 4) / 4);
  });
  stage.own(
    await engine.load({
      element: stage.root,
      options: {
        fullScreen: false,
        background: { color: '#0a1110' },
        particles: {
          number: { value: stage.preview ? 90 : 200 },
          paint: { fill: { enable: true, color: { value: '#63e6be' } } },
          size: { value: 2.5 },
          move: { enable: true, speed: 0.4 },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: { onHover: { enable: true, mode: 'repulse' } },
          // Repulse falls off with distance through the named easing.
          modes: { repulse: { distance: stage.preview ? 70 : 130, easing: 'showcase-steps', speed: 1 } },
        },
      },
    }),
  );
  if (stage.preview) stage.ghost.wander(0.7);
  stage.say("addEasing('showcase-steps', fn) + modes.repulse.easing");
  return stage.dispose;
};

export default mount;

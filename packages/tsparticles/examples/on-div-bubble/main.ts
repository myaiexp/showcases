// The onDiv event with per-element bubble options set under modes.bubble.divs
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, {
    hint: "Particles swell inside each element, with that element's own colour.",
  });
  // Two elements, each with its own bubble settings below.
  const place = (id: string, x: number, colour: string): void => {
    const size = stage.preview ? 70 : 110;
    const box = document.createElement('div');
    box.id = id;
    box.style.cssText = `position:absolute;left:${stage.width * x - size / 2}px;top:${(stage.height - size) / 2}px;width:${size}px;height:${size}px;
      border-radius:50%;border:2px dashed ${colour};z-index:2;pointer-events:none`;
    stage.root.append(box);
  };
  place('tsp-div-bubble-a', 0.27, '#7dd3fc');
  place('tsp-div-bubble-b', 0.73, '#f472b6');
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 90 : 200 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          opacity: { value: 0.5 },
          move: { enable: true, speed: 0.6, outModes: 'out' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: {
            onDiv: {
              enable: true,
              selectors: ['#tsp-div-bubble-a', '#tsp-div-bubble-b'],
              mode: 'bubble',
              type: 'circle',
            },
          },
          modes: {
            bubble: {
              distance: 60,
              duration: 0.5,
              size: 6,
              opacity: 1,
              divs: [
                {
                  selectors: '#tsp-div-bubble-a',
                  distance: 60,
                  duration: 0.5,
                  mix: false,
                  size: 9,
                  opacity: 1,
                  color: '#7dd3fc',
                },
                {
                  selectors: '#tsp-div-bubble-b',
                  distance: 60,
                  duration: 0.5,
                  mix: false,
                  size: 4,
                  opacity: 1,
                  color: '#f472b6',
                },
              ],
            },
          },
        },
      },
    }),
  );
  stage.say('modes.bubble.divs: one setting per selector');
  return stage.dispose;
};

export default mount;

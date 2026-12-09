// The onDiv event: particles are pushed away from an element on the page
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'The disc is a real element: the particles keep out of its area.' });
  // A real element inside the scene; its box is the area the mode works on.
  const size = stage.preview ? 80 : 130;
  const box = document.createElement('div');
  box.id = 'tsp-div-repulse';
  box.textContent = 'div';
  box.style.cssText = `position:absolute;left:${(stage.width - size) / 2}px;top:${(stage.height - size) / 2}px;width:${size}px;height:${size}px;
    border-radius:50%;border:2px solid #fde68a;display:flex;align-items:center;justify-content:center;color:#fde68a;
    font:13px ui-monospace,monospace;z-index:2;pointer-events:none`;
  stage.root.append(box);
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 60 : 120 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 4 } },
          opacity: { value: 0.8 },
          move: { enable: true, speed: 1.2, outModes: 'out' },
        },
        interactivity: {
          detectsOn: 'canvas',
          events: {
            // Always active: the area is the element, not the pointer.
            onDiv: { enable: true, selectors: '#tsp-div-repulse', mode: 'repulse', type: 'circle' },
          },
          modes: { repulse: { distance: 60, speed: 1.2, factor: 8 } },
        },
      },
    }),
  );
  stage.say("onDiv selectors: '#tsp-div-repulse', mode 'repulse'");
  return stage.dispose;
};

export default mount;

// Zoom plugin: the wheel zooms the whole scene between min and max
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: "Scroll the wheel over the scene, or use the slider." });
  const container = stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 50 : 110 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 5 } },
          move: { enable: true, speed: 0.6, outModes: 'out' },
        },
        zoom: { enable: true, min: 0.5, max: 4 },
      },
    }),
  );

  // Cards have no wheel: the zoom breathes in and out by itself. The full view has a slider too.
  const zoomTo = (z: number): void => container.canvas.setZoom(z, { x: stage.width / 2, y: stage.height / 2 });
  if (stage.preview) stage.frame((t) => zoomTo(1.6 + Math.sin(t / 1200)));
  stage.slider('zoom', { min: 0.5, max: 4, step: 0.1, value: 1, onInput: zoomTo });
  stage.say("zoom: { enable, min: 0.5, max: 4 }");
  return stage.dispose;
};

export default mount;

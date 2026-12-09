// A word drawn in particles by the canvas mask plugin, swelling near the pointer
import { tsParticles, type IRgba } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Move the pointer through the letters.' });
  // The text is drawn small and spread out: `scale` multiplies each pixel's position.
  const scale = stage.preview ? 2.6 : 4.5;

  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        // canvasMask draws the text on a hidden canvas and adds one particle per opaque pixel.
        canvasMask: {
          enable: true,
          scale,
          position: { x: 50, y: 50 },
          // Only solid pixels: the anti-aliased edge would blur the letters.
          pixels: { filter: (pixel: IRgba) => pixel.a > 0.6 },
          // Keep the particles' own colours rather than the text's white.
          override: { color: false, opacity: false },
          text: {
            text: 'particles',
            color: '#ffffff',
            font: { family: 'Georgia, serif', size: stage.preview ? 24 : 34, weight: '700' },
          },
        },
        particles: {
          // number.value is the total: the mask takes that many of its pixels (about 1060 at
          // 34px), and random particles make up any shortfall, so stay under the pixel count.
          number: { value: stage.preview ? 420 : 900 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: scale * 0.32 },
          opacity: { value: 0.85 },
          // No movement: the particles stay on their pixels and only the pointer changes them.
          move: { enable: false },
        },
        interactivity: {
          // The default, "window", would follow the pointer anywhere on the page.
          detectsOn: 'canvas',
          events: { onHover: { enable: true, mode: 'bubble' } },
          modes: { bubble: { distance: scale * 16, size: scale * 1.1, duration: 0.5, opacity: 1, color: '#ffffff' } },
        },
      },
    }),
  );

  // Cards have no pointer: the ghost glides through the letters.
  if (stage.preview) stage.ghost.wander(0.8);
  stage.say('canvasMask.text + hover bubble');
  return stage.dispose;
};

export default mount;

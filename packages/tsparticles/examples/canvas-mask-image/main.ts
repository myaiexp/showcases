// Canvas mask plugin: an image made in code and given as a data: URL
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // Draw a heart, then hand it over as a data: URL.
  const art = document.createElement('canvas');
  art.width = 40;
  art.height = 36;
  const g = art.getContext('2d');
  if (g) {
    g.fillStyle = '#f472b6';
    g.beginPath();
    g.moveTo(20, 34);
    g.lineTo(4, 18);
    g.arc(11, 11, 9, Math.PI * 0.75, Math.PI * 1.9);
    g.arc(29, 11, 9, Math.PI * 1.1, Math.PI * 0.25);
    g.closePath();
    g.fill();
  }
  const src = art.toDataURL('image/png');
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        canvasMask: {
          enable: true,
          image: { src },
          scale: stage.preview ? 2.6 : 5,
          position: { x: 50, y: 50 },
          pixels: { filter: (pixel: { a: number }) => pixel.a > 0.5 },
          override: { color: true, opacity: false },
        },
        particles: {
          number: { value: stage.preview ? 300 : 700 },
          size: { value: stage.preview ? 1.6 : 2.6 },
          // Standing still, so the particles hold their pixels.
          move: { enable: false },
        },
      },
    }),
  );
  stage.say('canvasMask.image: { src: data URL }');
  return stage.dispose;
};

export default mount;

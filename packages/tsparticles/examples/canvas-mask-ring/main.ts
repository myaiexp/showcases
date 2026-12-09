// Canvas mask plugin: particles take the colours of a gradient drawn in code
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // A 40x40 picture painted with the canvas API; the mask reads its pixels.
  const art = document.createElement('canvas');
  art.width = 40;
  art.height = 40;
  const g = art.getContext('2d');
  if (g) {
    const grad = g.createLinearGradient(0, 0, 40, 40);
    grad.addColorStop(0, '#7dd3fc');
    grad.addColorStop(1, '#f472b6');
    g.strokeStyle = grad;
    g.lineWidth = 6;
    g.beginPath();
    g.arc(20, 20, 15, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = '#fde68a';
    g.fillRect(16, 16, 8, 8);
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
          scale: stage.preview ? 2.4 : 5,
          position: { x: 50, y: 50 },
          pixels: { filter: (pixel: { a: number }) => pixel.a > 0.5 },
          // Keep each pixel's own colour.
          override: { color: true, opacity: false },
        },
        particles: {
          // Fewer than the mask's pixels (about 400 here).
          number: { value: stage.preview ? 250 : 360 },
          size: { value: stage.preview ? 1.6 : 2.6 },
          // Standing still, so the particles hold their pixels.
          move: { enable: false },
        },
        interactivity: {
          detectsOn: 'canvas',
          // Bubble only changes size near the pointer, so the ring keeps its shape.
          events: { onHover: { enable: true, mode: 'bubble' } },
          modes: { bubble: { distance: 50, size: stage.preview ? 4 : 6, duration: 0.4 } },
        },
      },
    }),
  );

  if (stage.preview) stage.ghost.wander(0.8);
  stage.say('canvasMask.override.color: pixel colours');
  return stage.dispose;
};

export default mount;

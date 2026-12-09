// The image shape with a picture drawn in code
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The picture is drawn on a canvas and passed as a data: URL, so nothing is fetched.
  const art = document.createElement('canvas');
  art.width = 64;
  art.height = 64;
  const g = art.getContext('2d');
  if (g) {
    g.fillStyle = '#fde68a';
    g.beginPath();
    g.arc(32, 32, 28, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#0b0e14';
    g.beginPath();
    g.arc(22, 26, 4, 0, Math.PI * 2);
    g.arc(42, 26, 4, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = '#0b0e14';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(32, 36, 14, 0.2, Math.PI - 0.2);
    g.stroke();
  }
  const src = art.toDataURL('image/png');
  stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 14 : 30 },
          paint: { fill: { enable: true, color: { value: ['#ffffff'] } } },
          shape: { type: 'image', options: { image: { src, width: 64, height: 64, replaceColor: false } } },
          size: { value: { min: 14, max: 26 } },
          rotate: { value: { min: 0, max: 360 }, direction: 'random', animation: { enable: true, speed: 8 } },
          move: { enable: true, speed: 1, outModes: 'bounce' },
          opacity: { value: 0.9 },
        },
      },
    }),
  );
  stage.say("image: { src: 'data:image/png...' }");
  return stage.dispose;
};

export default mount;

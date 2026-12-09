// container.export('image') returns the canvas as a PNG Blob, saved from a button
import { tsParticles, type ISourceOptions } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Press Save PNG to download the current frame.' });
  const card = stage.preview; // cards are 280x200: fewer, smaller particles

  const options: ISourceOptions = {
    background: { color: '#14213d' },
    particles: {
      number: { value: card ? 40 : 90 },
      paint: { fill: { enable: true, color: { value: ['#fca311', '#e5e5e5', '#ffffff'] } } },
      size: { value: { min: 1, max: 5 } },
      move: { enable: true, speed: 1.2 },
    },
  };
  const container = stage.own(
    await tsParticles.load({ element: stage.root, options: { fullScreen: false, ...options } }),
  );
  stage.button('Save PNG', () => {
    // Docs name exportImage(); in 4.6 it is export('image'), which resolves to a Blob.
    void container.export('image').then((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'particles.png';
      a.click();
      URL.revokeObjectURL(url);
    });
  });

  stage.say("await container.export('image')");
  return stage.dispose;
};

export default mount;

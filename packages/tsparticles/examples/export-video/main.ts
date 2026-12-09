// Export plugin video: save the scene from a full-view button
import { tsParticles } from '@tsparticles/engine';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Use the button under the scene to save a file.' });
  const container = stage.own(
    await tsParticles.load({
      element: stage.root,
      options: {
        fullScreen: false,
        particles: {
          number: { value: stage.preview ? 40 : 80 },
          paint: { fill: { enable: true, color: { value: ['#7dd3fc', '#c084fc', '#f472b6'] } } },
          size: { value: { min: 2, max: 5 } },
          move: { enable: true, speed: 1.5, outModes: 'bounce' },
        },
      },
    }),
  );

  // Downloads happen only from this full-view button; cards have no controls.
  stage.button('Record 3 s', () => {
    void container.export('video', { duration: 3000, fps: 30 }).then((blob) => {
      if (!blob) return;
      // A download link on a blob: URL, clicked once; the URL is freed a second later.
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'particles.webm';
      link.click();
      stage.after(1000, () => URL.revokeObjectURL(url));
    });
  });
  stage.say("container.export('video')");
  return stage.dispose;
};

export default mount;

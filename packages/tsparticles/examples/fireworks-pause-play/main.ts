// The FireworksInstance returned by create(): pause() freezes it, play() resumes it
import { fireworks } from '@tsparticles/fireworks';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The bundle draws on this canvas; its instances are keyed by the canvas id.
  const canvas = document.createElement('canvas');
  canvas.id = `fireworks-${crypto.randomUUID()}`;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  stage.root.append(canvas);

  const show = stage.own(await fireworks.create(canvas, { sounds: false, rate: 4, splitCount: stage.preview ? 40 : 90 }));

  let paused = false;
  const toggle = (): void => {
    paused = !paused;
    // pause() freezes every spark mid-air; play() carries on from the same frame.
    if (paused) show.pause();
    else show.play();
    stage.say(paused ? 'show.pause()' : 'show.play()');
  };
  stage.button('Pause / play', toggle);
  if (stage.preview) stage.every(1800, toggle);

  stage.say('show.play()');
  return stage.dispose;
};

export default mount;

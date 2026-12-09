// The ParticlesInstance: pause() freezes, play() resumes, stop() clears
import { particles } from '@tsparticles/particles';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  // The bundle draws on this canvas; its instances are keyed by the canvas id.
  const canvas = document.createElement('canvas');
  canvas.id = `particles-${crypto.randomUUID()}`;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
  stage.root.append(canvas);

  const instance = stage.own(
    await particles.create(canvas, {
      count: stage.preview ? 40 : 90,
      links: true,
      color: '#c3a6ff',
      linksColor: '#8f6bff',
    }),
  );

  stage.button('pause()', () => (instance.pause(), stage.say('instance.pause()')));
  stage.button('play()', () => (instance.play(), stage.say('instance.play()')));
  // stop() ends the animation.
  stage.button('stop()', () => (instance.stop(), stage.say('instance.stop()')));
  if (stage.preview) {
    let on = true;
    stage.every(1500, () => {
      on = !on;
      if (on) instance.play();
      else instance.pause();
      stage.say(on ? 'instance.play()' : 'instance.pause()');
    });
  }

  stage.say('instance.play()');
  return stage.dispose;
};

export default mount;

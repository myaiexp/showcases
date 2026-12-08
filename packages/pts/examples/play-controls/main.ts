// space.play, pause, resume, stop, replay and playOnce on a spinning wheel
import { CanvasSpace, Create, Pt } from 'pts';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The wheel advances only while the space plays. Pause freezes it, stop ends the loop, replay starts again.' });
  const space = stage.own(new CanvasSpace(stage.pane()).setup({ bgcolor: '#0e1220', retina: true }));
  const form = space.getForm();
  let angle = 0;
  let frames = 0;
  let state = 'playing';

  space.add((_time, ftime) => {
    frames++;
    angle += (ftime / 1000) * 1.6;
    const R = Math.min(space.width, space.height) * 0.34;
    const spokes = Create.radialPts(space.center, R, 12, angle);
    spokes.forEach((p, i) => {
      form.strokeOnly('rgba(255,255,255,0.15)', 1).line([space.center, p]);
      form.fillOnly(`hsl(${i * 30},75%,62%)`).point(p, 9, 'circle');
    });
    form.strokeOnly('rgba(255,255,255,0.3)', 1.5).polygon(spokes);
    form.fillOnly('#fff').font(13).text(new Pt(12, 20), `frames ${frames}`);
    stage.info(`space.isPlaying = ${space.isPlaying}   state: ${state}   frames drawn: ${frames}`);
  });

  space.play();
  const set = (s: string): void => void (state = s);
  stage.button('replay', { onClick: () => {
      if (!space.isPlaying) space.replay();
      set('playing');
    } });
  stage.button('pause / resume', { onClick: () => {
      space.pause(true);
      set('pause toggled');
    } });
  stage.button('stop', { onClick: () => {
      space.stop();
      set('stopped');
    } });
  stage.button('play once (1 s)', { onClick: () => {
      space.playOnce(1000);
      set('playing for 1 s, then stops');
    } });

  // cards have no buttons: pause and resume by themselves
  if (stage.preview) {
    stage.every(2400, (i) => {
      space.pause(i % 2 === 0);
      set(i % 2 === 0 ? 'paused' : 'playing');
    });
  }
  stage.say('space.play(), pause(), resume(), stop(), replay(), playOnce( ms )');
  return stage.dispose;
};

export default mount;

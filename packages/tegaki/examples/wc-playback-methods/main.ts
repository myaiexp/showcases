// el.play(), pause(), seek(), restart() and the read-only currentTime, duration, isPlaying, isComplete
import { registerTegakiElement, TegakiEngine, type TegakiElement } from 'tegaki/wc';
import caveat from 'tegaki/fonts/caveat';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

TegakiEngine.registerBundle(caveat);
registerTegakiElement();

const mount: Mount = (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The element is uncontrolled here: it runs its own clock until you pause or seek.' });
  const pane = stage.pane();
  pane.style.fontSize = stage.preview ? '46px' : '92px';

  const tag = document.createElement('tegaki-renderer') as TegakiElement;
  tag.setAttribute('font', 'Caveat');
  tag.setAttribute('text', 'Playback');
  tag.setAttribute('speed', '1');
  pane.append(tag);

  const state = (): string =>
    `currentTime ${tag.currentTime.toFixed(2)}  duration ${tag.duration.toFixed(2)}  isPlaying ${tag.isPlaying}  isComplete ${tag.isComplete}`;
  stage.every(100, () => stage.info(state()));

  stage.button('play()', { onClick: () => tag.play() });
  stage.button('pause()', { onClick: () => tag.pause() });
  stage.button('seek(duration / 2)', { onClick: () => tag.seek(tag.duration / 2) });
  stage.button('restart()', { onClick: () => tag.restart() });

  stage.say('el.restart(), el.pause(), el.play(), el.seek(seconds)');
  // The card has no buttons: it calls the same methods on a script.
  if (stage.preview) stage.play(async () => {
    for (;;) {
      stage.say('el.restart()');
      tag.restart();
      await stage.wait(1100);
      stage.say(`el.pause()  isPlaying ${tag.isPlaying}`);
      tag.pause();
      await stage.wait(1100);
      stage.say('el.play()');
      tag.play();
      await stage.wait(2600);
      stage.say(`isComplete ${tag.isComplete}`);
      await stage.wait(900);
    }
  });
  return stage.dispose;
};

export default mount;

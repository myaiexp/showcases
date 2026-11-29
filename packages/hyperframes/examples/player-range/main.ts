// Play a range: range-start and range-end loop one stretch of the film
import type { Mount } from '@/types.ts';
import { slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import composition from './composition.html?raw';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx);
  // [2, 4): seconds three and four only, looping, since the stage sets loop.
  const player = await stage.play(composition, { attrs: { 'range-start': '2', 'range-end': '4' } });
  const show = (): void => stage.say(`range [${player.rangeStart}, ${player.rangeEnd}) · loop ${player.loop}`);
  show();

  slider(stage, 'rangeStart', 0, 5, 0.5, 2, (v) => {
    player.rangeStart = v;
    show();
  });
  slider(stage, 'rangeEnd', 1, 8, 0.5, 4, (v) => {
    player.rangeEnd = v;
    show();
  });
  // A range past the film is cut to its end (or ignored when empty) and fires rangeclamped.
  stage.listen(player, 'rangeclamped', (e) => stage.say(`rangeclamped ${JSON.stringify(e.detail)}`, 'warn'));
  return stage.dispose;
};

export default mount;

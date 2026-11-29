// destroy(): the last event a player sends
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, eventLog } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const data = await lottieJson('geometric');
  const log = eventLog(stage, 8);
  const label = caption(stage, 'no player');
  let player: DotLottie | null = null;

  const create = (): void => {
    if (player) return;
    const mine = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
    player = mine;
    label.textContent = 'player created';
    for (const type of ['load', 'play', 'freeze', 'unfreeze', 'destroy'] as const) {
      mine.addEventListener(type, () => {
        log?.(`${type}   (isLoaded ${mine.isLoaded})`);
        label.textContent = type;
      });
    }
  };
  const kill = (): void => {
    player?.destroy();
    player = null;
  };
  button(stage, 'Create a player', create);
  button(stage, 'destroy()', kill);
  button(stage, 'freeze()', () => player?.freeze());
  button(stage, 'unfreeze()', () => player?.unfreeze());

  create();
  if (stage.preview) {
    stage.repeat(async () => {
      await stage.wait(2400);
      kill();
      await stage.wait(1000);
      create();
    }, 0);
  }
  return stage.dispose;
};

export default mount;

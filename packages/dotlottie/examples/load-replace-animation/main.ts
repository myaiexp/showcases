// load(): replace the animation and its configuration on a live player
import { DotLottie, type Data } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile, lottieJson, type JsonAsset } from '../../shared/assets.ts';
import { button, caption, checkbox, select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const NAMES = ['dragon', 'hourglass', 'celebrate', 'exploding-pigeon.lottie'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'load() takes a whole new config: whatever you leave out falls back to its default.' });
  const find = (name: string): Promise<Data> =>
    name.endsWith('.lottie') ? dotLottieFile('exploding-pigeon') : lottieJson(name as JsonAsset);

  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas })); // no animation yet
  const label = caption(stage, '');
  let loop = true;

  const show = async (name: string): Promise<void> => {
    const data = await find(name);
    if (stage.disposed) return;
    dotLottie.load({ data, loop, autoplay: true, speed: 1 });
    label.textContent = `load({ data: ${name} })`;
  };
  select(stage, 'animation', NAMES, (n) => void show(n));
  checkbox(stage, 'loop', loop, (v) => (loop = v));
  button(stage, 'Reload', () => void show(NAMES[0]));

  void show(NAMES[0]);
  if (stage.preview) {
    let n = 0;
    stage.repeat(async () => {
      await stage.wait(2600);
      await show(NAMES[++n % NAMES.length]!);
    }, 0);
  }
  return stage.dispose;
};

export default mount;

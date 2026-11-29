// data as a parsed object, edited before it is loaded
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360, hint: 'The frame rate is a field of the object. Change it and the whole object is loaded again.' });
  const parsed = JSON.parse(await lottieJson('snail')) as Record<string, unknown> & { fr: number };
  const original = parsed.fr;

  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: parsed, autoplay: true, loop: true }));
  const label = caption(stage, `fr ${parsed.fr}`);

  const setRate = (fr: number): void => {
    const edited = { ...parsed, fr }; // a plain object: copy it, change a field
    dotLottie.load({ data: edited, autoplay: true, loop: true });
    label.textContent = `fr ${fr}`;
  };
  slider(stage, 'fr', 6, 90, 1, original, setRate);

  if (stage.preview) {
    const rates = [original, original * 2, original / 2];
    let n = 0;
    stage.repeat(async () => {
      await stage.wait(2500);
      if (dotLottie.isLoaded) setRate(rates[++n % rates.length]!);
    }, 0);
  }
  return stage.dispose;
};

export default mount;

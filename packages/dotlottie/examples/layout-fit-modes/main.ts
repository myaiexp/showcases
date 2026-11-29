// layout.fit: all six fit modes on a canvas that is not the animation's shape
import { DotLottie, type Fit } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const FITS: readonly Fit[] = ['contain', 'cover', 'fill', 'fit-width', 'fit-height', 'none'];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, width: 520, hint: 'A square animation in a wide canvas.' });
  const data = await lottieJson('growup');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true, layout: { fit: 'contain', align: [0.5, 0.5] } }));
  const label = caption(stage, "fit: 'contain'");

  const pick = (fit: Fit): void => {
    dotLottie.setLayout({ ...dotLottie.layout, fit }); // spread first so align is kept
    label.textContent = `fit: '${fit}'`;
  };
  select(stage, 'fit', FITS, pick);

  if (stage.preview) {
    let n = 0;
    stage.repeat(async () => {
      pick(FITS[n++ % FITS.length]!);
      await stage.wait(1800);
    }, 0);
  }
  return stage.dispose;
};

export default mount;

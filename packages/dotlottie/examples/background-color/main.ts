// backgroundColor and setBackgroundColor(): 6- and 8-digit hex
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, color, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340, background: 'repeating-conic-gradient(#232933 0 25%, #1a1f27 0 50%) 0 0/20px 20px' });
  const data = await lottieJson('geometric');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true, backgroundColor: '#3b2a6b' }));
  const label = caption(stage, 'backgroundColor #3b2a6b');
  let rgb = '#3b2a6b';
  let alpha = 255;

  const apply = (): void => {
    const hex = alpha === 255 ? rgb : rgb + alpha.toString(16).padStart(2, '0');
    dotLottie.setBackgroundColor(hex);
    label.textContent = `setBackgroundColor('${hex}')`;
  };
  color(stage, 'colour', rgb, (v) => ((rgb = v), apply()));
  slider(stage, 'alpha', 0, 255, 1, alpha, (v) => ((alpha = v), apply()));

  if (stage.preview) {
    const tints = ['#3b2a6b', '#0f766e', '#9a3412', '#1e3a8a'];
    let n = 0;
    stage.repeat(async () => {
      rgb = tints[n++ % tints.length]!;
      alpha = n % 2 ? 255 : 128;
      apply();
      await stage.wait(1500);
    }, 0);
  }
  return stage.dispose;
};

export default mount;

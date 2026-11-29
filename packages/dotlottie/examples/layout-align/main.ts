// layout.align: where the animation sits in the spare room
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, width: 520 });
  const data = await lottieJson('hourglass');
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true, layout: { fit: 'contain', align: [0.5, 0.5] } }));
  const label = caption(stage, 'align [0.5, 0.5]');
  const at: [number, number] = [0.5, 0.5];

  const apply = (): void => {
    dotLottie.setLayout({ ...dotLottie.layout, align: [at[0], at[1]] });
    label.textContent = `align [${at[0].toFixed(2)}, ${at[1].toFixed(2)}]`;
  };
  slider(stage, 'x', 0, 1, 0.05, 0.5, (v) => ((at[0] = v), apply()), (v) => v.toFixed(2));
  slider(stage, 'y', 0, 1, 0.05, 0.5, (v) => ((at[1] = v), apply()), (v) => v.toFixed(2));

  if (stage.preview) {
    const spots: [number, number][] = [[0, 0.5], [0.5, 0.5], [1, 0.5], [0.5, 0.5]];
    let n = 0;
    stage.repeat(async () => {
      [at[0], at[1]] = spots[n++ % spots.length]!;
      apply();
      await stage.wait(1500);
    }, 0);
  }
  return stage.dispose;
};

export default mount;

// setSegment() and resetSegment(): play only a range of frames
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { button, caption, slider } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 340 });
  const data = await lottieJson('celebrate'); // 156 frames
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const label = caption(stage, 'all frames');
  let from = 0;
  let to = 155;

  const apply = (): void => {
    if (from >= to) return;
    dotLottie.setSegment(from, to);
    label.textContent = `segment [${dotLottie.segment?.join(', ')}]`;
  };
  slider(stage, 'start', 0, 154, 1, from, (v) => ((from = v), apply()));
  slider(stage, 'end', 1, 155, 1, to, (v) => ((to = v), apply()));
  button(stage, 'resetSegment()', () => {
    dotLottie.resetSegment();
    label.textContent = `all frames · segment ${JSON.stringify(dotLottie.segment)}`;
  });

  if (stage.preview) {
    const segments: [number, number][] = [[0, 40], [60, 100], [100, 155]];
    let n = 0;
    stage.repeat(async () => {
      [from, to] = segments[n++ % segments.length]!;
      apply();
      await stage.wait(2600);
    }, 0);
  }
  return stage.dispose;
};

export default mount;

// workerId: which worker thread a DotLottieWorker renders on
import { DotLottieWorker } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson, type JsonAsset } from '../../shared/assets.ts';
import { caption } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 240, canvases: 4, hint: 'Left pair: workerId "pair-a". Right pair: "pair-b".' });
  const names: JsonAsset[] = ['dragon', 'hourglass', 'snail', 'celebrate'];
  stage.canvases.forEach(async (canvas, i) => {
    const data = await lottieJson(names[i]!);
    if (stage.disposed) return;
    stage.own(new DotLottieWorker({ canvas, data, loop: true, autoplay: true, workerId: i < 2 ? 'pair-a' : 'pair-b' }));
  });
  caption(stage, 'pair-a | pair-b');
  return stage.dispose;
};

export default mount;

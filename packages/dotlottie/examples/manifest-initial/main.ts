// manifest.initial: the file picks its own first animation
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, codeBlock, select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import { zipDotLottie } from '../../shared/zip.ts';

const IDS = ['snail', 'hourglass', 'dragon'] as const;

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300 });
  const json = { snail: await lottieJson('snail'), hourglass: await lottieJson('hourglass'), dragon: await lottieJson('dragon') };
  const pack = (initial: string): ArrayBuffer =>
    zipDotLottie({
      'manifest.json': { version: '2', generator: 'showcases', initial: { animation: initial }, animations: IDS.map((id) => ({ id })) },
      ...Object.fromEntries(IDS.map((id) => [`a/${id}.json`, json[id]])),
    });

  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: pack('dragon'), loop: true, autoplay: true }));
  const label = caption(stage, '');
  const pre = codeBlock(stage, '');
  let initial: string = 'dragon';
  dotLottie.addEventListener('load', () => {
    label.textContent = `initial ${initial} → activeAnimationId ${dotLottie.activeAnimationId}`;
    if (pre) pre.textContent = JSON.stringify(dotLottie.manifest, null, 2);
  });
  const pick = (id: string): void => {
    initial = id;
    dotLottie.load({ data: pack(id), loop: true, autoplay: true });
  };
  select(stage, 'initial.animation', IDS, pick, 'dragon');

  if (stage.preview) {
    let n = 0;
    stage.repeat(async () => {
      await stage.wait(2200);
      pick(IDS[++n % IDS.length]!);
    }, 0);
  }
  return stage.dispose;
};

export default mount;

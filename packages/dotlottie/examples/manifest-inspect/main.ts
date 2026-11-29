// dotLottie.manifest: what manifest.json says about a loaded file
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile, type LottieAsset } from '../../shared/assets.ts';
import { caption, codeBlock, select } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const FILES = ['multi-themes', 'star-rating', 'shapes-sm', 'test'] as const satisfies readonly LottieAsset[];

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 280 });
  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: await dotLottieFile('multi-themes'), loop: true, autoplay: true }));
  const label = caption(stage, '');
  const pre = codeBlock(stage, '');

  dotLottie.addEventListener('load', () => {
    const m = dotLottie.manifest;
    label.textContent = `version ${m?.version} · ${m?.animations.length} anim · ${m?.themes?.length ?? 0} themes · ${m?.stateMachines?.length ?? 0} machines`;
    if (pre) pre.textContent = JSON.stringify(m, null, 2);
  });
  const open = async (name: LottieAsset): Promise<void> => {
    dotLottie.load({ data: await dotLottieFile(name), loop: true, autoplay: true });
  };
  select(stage, 'file', FILES, (n) => void open(n));

  if (stage.preview) {
    let n = 0;
    stage.repeat(async () => {
      await stage.wait(2400);
      await open(FILES[++n % FILES.length]!);
    }, 0);
  }
  return stage.dispose;
};

export default mount;

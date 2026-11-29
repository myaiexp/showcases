// A .lottie made in the page: manifest.json plus one a/<id>.json per animation
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { lottieJson } from '../../shared/assets.ts';
import { caption, codeBlock } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';
import { zipDotLottie } from '../../shared/zip.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 320 });
  const manifest = {
    version: '2',
    generator: 'showcases',
    animations: [{ id: 'snail' }, { id: 'hourglass' }, { id: 'star' }],
  };
  const data = zipDotLottie({
    'manifest.json': manifest,
    'a/snail.json': await lottieJson('snail'),
    'a/hourglass.json': await lottieJson('hourglass'),
    'a/star.json': await lottieJson('dancing-star'),
  });

  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data, loop: true, autoplay: true }));
  const label = caption(stage, `${data.byteLength} bytes`);
  dotLottie.addEventListener('load', () => {
    const ids = dotLottie.manifest?.animations.map((a) => a.id) ?? [];
    label.textContent = `animations: ${ids.join(', ')}`;
    codeBlock(stage, JSON.stringify(dotLottie.manifest, null, 2));
  });
  return stage.dispose;
};

export default mount;

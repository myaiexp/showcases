// i/badge.png inside the zip, referenced by the animation's asset
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption } from '../../shared/controls.ts';
import { badgePng, imageAnimation } from '../../shared/files-image.ts';
import { createStage } from '../../shared/stage.ts';
import { zipDotLottie } from '../../shared/zip.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, canvases: 2, hint: 'Left: the archive alone. Right: the same archive plus assetResolver.' });
  const [alone, withResolver] = stage.canvases as [HTMLCanvasElement, HTMLCanvasElement];
  const png = await badgePng();
  const archive = (): ArrayBuffer =>
    zipDotLottie({
      'manifest.json': { version: '2', generator: 'showcases', animations: [{ id: 'badge' }] },
      'a/badge.json': imageAnimation('', 'badge.png'),
      'i/badge.png': png,
    });

  stage.own(new DotLottie({ canvas: alone, data: archive(), loop: true, autoplay: true }));
  stage.own(
    new DotLottie({ canvas: withResolver, data: archive(), loop: true, autoplay: true, assetResolver: (src) => (src.endsWith('badge.png') ? png : null) }),
  );
  caption(stage, 'archive only | + assetResolver');
  return stage.dispose;
};

export default mount;

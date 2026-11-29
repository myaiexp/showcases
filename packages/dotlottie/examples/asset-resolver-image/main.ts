// assetResolver: bytes for an image the animation references but does not embed
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { caption, readout } from '../../shared/controls.ts';
import { badgePng, imageAnimation } from '../../shared/files-image.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 300, canvases: 2, hint: 'Left: no assetResolver. Right: assetResolver supplies the bytes.' });
  const [plain, resolved] = stage.canvases as [HTMLCanvasElement, HTMLCanvasElement];
  const png = await badgePng(); // the resolver is synchronous, so the bytes must exist already
  const data = imageAnimation('/images/', 'badge.png');
  const asked: string[] = [];
  const out = readout(stage);

  stage.own(new DotLottie({ canvas: plain, data, loop: true, autoplay: true }));
  stage.own(
    new DotLottie({
      canvas: resolved,
      data,
      loop: true,
      autoplay: true,
      assetResolver: (src) => {
        asked.push(src);
        if (out) out.textContent = `assetResolver called with ${JSON.stringify(src)} → ${png.byteLength} bytes`;
        return src.endsWith('badge.png') ? png : null; // null leaves a grey placeholder
      },
    }),
  );
  caption(stage, 'no resolver | assetResolver');
  return stage.dispose;
};

export default mount;

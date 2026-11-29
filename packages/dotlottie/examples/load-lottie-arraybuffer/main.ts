// data as the bytes of a .lottie archive
import { DotLottie } from '@lottiefiles/dotlottie-web';
import type { Mount } from '@/types.ts';
import { dotLottieFile } from '../../shared/assets.ts';
import { caption, codeBlock } from '../../shared/controls.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 360 });
  const bytes: ArrayBuffer = await dotLottieFile('exploding-pigeon');
  const magic = String.fromCharCode(...new Uint8Array(bytes, 0, 2)); // "PK": a ZIP

  const dotLottie = stage.own(new DotLottie({ canvas: stage.canvas, data: bytes, autoplay: true, loop: true }));
  caption(stage, `ArrayBuffer · ${bytes.byteLength} bytes · "${magic}"`);

  dotLottie.addEventListener('load', () => {
    // The manifest is only there after `load`.
    codeBlock(stage, JSON.stringify(dotLottie.manifest, null, 2));
  });
  return stage.dispose;
};

export default mount;

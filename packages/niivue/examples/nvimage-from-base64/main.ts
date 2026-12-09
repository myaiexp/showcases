// NVImage.loadFromBase64: turn a base64 string holding a NIfTI file into an image and add it
import { Niivue, NVImage, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { ballBytes } from './ball.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a slice to move the crosshair through the ball.' });
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
    }),
  );
  await nv.attachToCanvas(stage.canvas);

  // A base64 string, as it would arrive from JSON or a data attribute.
  let binary = '';
  for (const byte of ballBytes()) binary += String.fromCharCode(byte);
  const base64 = btoa(binary);

  const image = await NVImage.loadFromBase64({ base64, name: 'ball.nii', colormap: 'plasma' });
  nv.addVolume(image);

  stage.every(450, (i) => {
    if (stage.preview) nv.moveCrosshairInVox(i % 40 < 20 ? 1 : -1, i % 60 < 30 ? 1 : -1, 0);
  });

  stage.say(`${base64.length.toLocaleString()} characters of base64 decoded into a volume.`);
  return stage.dispose;
};

export default mount;

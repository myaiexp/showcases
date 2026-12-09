// Crosshair Location: onLocationChange hands over the crosshair position and the value under it
import { Niivue, type NiiVueLocation, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click or drag in any slice; the readout under the canvas follows the crosshair.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
    }),
  );
  await nv.attachToCanvas(stage.canvas);

  // Called after every crosshair move. `location.string` reads like "12×-30×44 = 98".
  nv.onLocationChange = (data) => {
    const location = data as NiiVueLocation;
    stage.say(location.string);
    stage.log(`vox ${Array.from(location.vox, Math.round).join(', ')}`);
  };
  await nv.loadVolumes([{ ...brain }]);

  // Cards have no pointer, so the crosshair walks on its own.
  stage.every(450, (i) => {
    if (stage.preview) nv.moveCrosshairInVox(i % 16 < 8 ? 4 : -4, 2, i % 10 < 5 ? 3 : -3);
  });

  return stage.dispose;
};

export default mount;

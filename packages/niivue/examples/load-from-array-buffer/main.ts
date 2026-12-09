// Load From an ArrayBuffer: loadFromArrayBuffer parses file bytes you already hold in memory
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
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

  // The bytes of a NIfTI file: made in code here, but a fetch or a FileReader gives the same thing.
  const buffer = ballBytes().buffer;

  // The name must carry an extension so Niivue knows the format.
  await nv.loadFromArrayBuffer(buffer, 'ball.nii');
  nv.setColormap(nv.volumes[0]!.id, 'viridis');

  stage.every(450, (i) => {
    if (stage.preview) nv.moveCrosshairInVox(i % 40 < 20 ? 1 : -1, 0, i % 60 < 30 ? 1 : -1);
  });

  stage.say('A 48-voxel test ball loaded from an ArrayBuffer and named ball.nii.');
  return stage.dispose;
};

export default mount;

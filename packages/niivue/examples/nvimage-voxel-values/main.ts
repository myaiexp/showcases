// Voxel Values With getValue: read one voxel and a small block of the image at the crosshair
import { Niivue, type NiiVueLocation, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a slice: the readout shows the voxel and the mean of the 5×5×5 block around it.' });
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

  nv.onLocationChange = (data) => {
    const brain = nv.volumes[0];
    if (!brain) return;
    const { mm } = data as NiiVueLocation;

    // getValue takes the image's own voxel indices; mm2vox converts from millimetres.
    const [i = 0, j = 0, k = 0] = brain.mm2vox([mm[0], mm[1], mm[2]]);
    const one = brain.getValue(i, j, k);

    // getVolumeData takes a corner pair in RAS voxel order, which frac2vox gives.
    const [x = 0, y = 0, z = 0] = nv.frac2vox(nv.scene.crosshairPos);
    const [block, dims] = brain.getVolumeData([x - 2, y - 2, z - 2], [x + 2, y + 2, z + 2]);
    let sum = 0;
    for (const v of block) sum += v;
    stage.say(`voxel (${i}, ${j}, ${k}) = ${one.toFixed(0)};  mean of the ${dims.join('×')} block = ${(sum / block.length).toFixed(1)}`);
  };
  await nv.loadVolumes([{ ...brain }]);

  stage.every(450, (i) => {
    if (stage.preview) nv.moveCrosshairInVox(i % 16 < 8 ? 4 : -4, 2, i % 10 < 5 ? 3 : -3);
  });

  return stage.dispose;
};

export default mount;

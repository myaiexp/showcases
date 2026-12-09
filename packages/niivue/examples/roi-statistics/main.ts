// Statistics of a Region: getDescriptives on a rectangle in one slice
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Slide the box size; the numbers describe the voxels inside it.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.createEmptyDrawing();
  nv.setDrawOpacity(0.35);

  const c = Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round) as [number, number, number];
  const box = (half: number): void => {
    const start = [c[0] - half, c[1] - half, c[2]];
    const end = [c[0] + half, c[1] + half, c[2]];
    nv.drawBitmap?.fill(0);
    nv.drawRectangleMask(start, end, 1); // show the box
    nv.refreshDrawing();
    // Statistics of layer 0 inside the rectangle between two voxel corners (one dimension must be constant: a slice).
    const d = nv.getDescriptives({ layer: 0, roiIsMask: true, startVox: start, endVox: end });
    stage.say(`${d.nvox} voxels, ${d.volumeML.toFixed(1)} mL, mean ${d.mean.toFixed(1)}, std ${d.stdev.toFixed(1)}, max ${d.max.toFixed(0)}.`);
  };
  stage.slider('Box half-size (voxels)', { min: 4, max: 50, step: 1, value: 20, onInput: box });
  box(20);

  if (stage.preview) stage.every(1500, (i) => box(10 + (i % 4) * 12));
  return stage.dispose;
};

export default mount;

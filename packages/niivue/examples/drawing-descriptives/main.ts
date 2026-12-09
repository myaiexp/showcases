// Statistics of a Drawing: getDescriptives({ drawingIsMask: true }) measures the voxels under the drawing
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Resize the ellipsoid, or draw your own and press Measure.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.setDrawingEnabled(true);
  nv.setPenValue(1);

  const [cx, cy, cz] = Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round) as [number, number, number];
  const measure = (): void => {
    // Only voxels where the drawing is non-zero count; layer 0 is the MNI152 scan.
    const d = nv.getDescriptives({ layer: 0, drawingIsMask: true });
    stage.say(`${d.nvox} voxels, ${d.volumeML.toFixed(1)} mL, mean brightness ${d.mean.toFixed(1)} (min ${d.min.toFixed(0)}, max ${d.max.toFixed(0)}).`);
  };
  const ellipsoid = (r: number): void => {
    nv.drawBitmap?.fill(0);
    nv.drawEllipseMask([cx - r, cy - r, cz - r], [cx + r, cy + r, cz + r], 1);
    nv.refreshDrawing();
    measure();
  };
  stage.slider('Radius (voxels)', { min: 5, max: 60, step: 1, value: 25, onInput: ellipsoid });
  stage.button('Measure', { onClick: measure });
  ellipsoid(25);

  if (stage.preview) stage.every(1500, (i) => ellipsoid(10 + Math.round(30 * (0.5 + 0.5 * Math.sin(i / 2)))));
  return stage.dispose;
};

export default mount;

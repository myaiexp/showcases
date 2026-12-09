// Save a Drawing: saveImage({ isSaveDrawing: true }) downloads the drawing layer as NIfTI
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw something, then press Save: a segmentation.nii file downloads.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.setDrawingEnabled(true);
  nv.setPenValue(1);

  // A starting shape, so there is something to save.
  const [cx, cy, cz] = Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round) as [number, number, number];
  nv.drawEllipseMask([cx - 35, cy - 20, cz - 10], [cx + 35, cy + 45, cz + 10], 1);
  nv.refreshDrawing();

  // Downloads only on a click; isSaveDrawing picks the drawing instead of volume 0.
  stage.button('Save drawing', {
    onClick: () => {
      void nv.saveImage({ filename: 'segmentation.nii', isSaveDrawing: true, volumeByIndex: 0 }).then((ok) => stage.say(ok ? 'Saved segmentation.nii.' : 'Nothing to save yet.'));
    },
  });

  if (stage.preview) stage.every(400, (i) => nv.setDrawOpacity(0.55 + 0.4 * Math.sin(i / 3)));
  stage.say('The drawing layer is its own NIfTI image, aligned with the scan, so it opens in any viewer.');
  return stage.dispose;
};

export default mount;

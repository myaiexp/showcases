// Interpolate Between Slices: interpolateMaskSlices fills the gap between two drawn slices
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Two axial outlines are drawn; press Interpolate and look at the sagittal slice.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.SAGITTAL, crosshairWidth: 0 }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.setDrawingEnabled(true);

  // A small flat ellipse on axial slice cz - 18 and a larger one on cz + 18.
  const [cx, cy, cz] = Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round) as [number, number, number];
  const outlines = (): void => {
    nv.drawBitmap?.fill(0);
    nv.drawEllipseMask([cx - 20, cy - 15, cz - 19], [cx + 20, cy + 25, cz - 17], 1);
    nv.drawEllipseMask([cx - 55, cy - 40, cz + 17], [cx + 55, cy + 60, cz + 19], 1);
    nv.refreshDrawing();
  };
  outlines();

  // Slice indices along the axial axis; the method fills every slice between them. The plain geometric
  // blend (no intensity guidance, no smoothing) is quick enough to run on a timer.
  const interpolate = (): void => {
    const range = nv.findDrawingBoundarySlices(SLICE_TYPE.AXIAL);
    if (range) nv.interpolateMaskSlices(range.first, range.last, { sliceType: SLICE_TYPE.AXIAL, useIntensityGuided: false, applySmoothingToSlices: false });
  };
  stage.button('Interpolate', { onClick: interpolate });
  stage.button('Reset', { onClick: outlines });

  if (stage.preview) {
    stage.every(3500, (i) => (i % 2 === 0 ? outlines() : interpolate()));
  }

  stage.say('Only two slices were drawn. The sagittal view shows the interpolated slices connecting them.');
  return stage.dispose;
};

export default mount;

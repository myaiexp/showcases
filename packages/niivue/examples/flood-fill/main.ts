// Flood Fill by Intensity: drawFloodFill grows a region from a seed through voxels in an intensity range
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a slice to place the seed, then press Fill (it fills on the axial slice).' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.setDrawingEnabled(true);

  // The seed is a voxel (white matter, left of the midline); intensity is read from the scan itself.
  const seed = (): number[] => Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round);
  if (stage.preview) {
    nv.scene.crosshairPos = nv.vox2frac([75, 150, 107]);
    nv.drawScene();
  }

  // fill(range, reach): voxels with intensity within `range` of the seed's, within `reach` mm of it.
  const fill = (range: number, reach: number): void => {
    const s = seed();
    // The fill compares raw voxel values, so undo the scan's scaling (scl_slope, scl_inter) first.
    const hdr = nv.back!.hdr!;
    const level = (nv.back!.getValue(s[0]!, s[1]!, s[2]!) - hdr.scl_inter) / hdr.scl_slope;
    // Arguments: seed, colour, grow direction (a non-zero value means "use the intensity range"),
    // intensity min, max, neighbours, distance in mm, 2D only. 2D keeps the search on one axial slice.
    nv.drawBitmap?.fill(0);
    nv.drawPenAxCorSag = SLICE_TYPE.AXIAL;
    nv.drawFloodFill(s, 1, Number.POSITIVE_INFINITY, level - range, level + range, 6, reach, true);
    nv.refreshDrawing();
  };

  let range = 12;
  let reach = 40;
  stage.slider('Intensity range', { min: 2, max: 60, step: 2, value: range, onInput: (v) => (range = v) });
  stage.slider('Reach (mm)', { min: 5, max: 120, step: 5, value: reach, onInput: (v) => (reach = v) });
  stage.button('Fill', { onClick: () => fill(range, reach) });
  stage.button('Clear', { onClick: () => nv.drawBitmap?.fill(0) && nv.refreshDrawing() });

  if (stage.preview) stage.every(2500, (i) => fill(12, 10 + (i % 6) * 14)); // each fill scans every voxel, so cards step slowly

  stage.say('The fill spreads from the seed through voxels of similar brightness, up to the chosen distance.');
  return stage.dispose;
};

export default mount;

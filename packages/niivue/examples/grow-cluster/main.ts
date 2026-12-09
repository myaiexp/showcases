// Grow a Cluster by Brightness: pen value Infinity grows a drawn region into similarly bright neighbours
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the drawn seed again and again: each click grows it.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.setDrawingEnabled(true);

  // A small seed in white matter; the crosshair (and so the shown slice) is moved onto it.
  const seed = [75, 150, 107];
  const reset = (): void => {
    nv.drawBitmap?.fill(0);
    nv.drawEllipseMask([seed[0]! - 4, seed[1]! - 4, seed[2]! - 2], [seed[0]! + 4, seed[1]! + 4, seed[2]! + 2], 1);
    nv.refreshDrawing();
  };
  nv.scene.crosshairPos = nv.vox2frac(seed);
  nv.drawScene();
  reset();

  // Infinity: grow into brighter voxels. -Infinity would grow into darker ones.
  nv.setPenValue(Number.POSITIVE_INFINITY);
  stage.select('Direction', {
    options: [
      { value: Number.POSITIVE_INFINITY, label: 'Brighter' },
      { value: Number.NEGATIVE_INFINITY, label: 'Darker' },
    ],
    onChange: (v) => nv.setPenValue(v),
  });
  stage.button('Reset', { onClick: reset });

  if (stage.preview) {
    // What a click does: drawFloodFill with the cluster tool flag set (kept to this slice and 18 mm).
    stage.every(1800, (i) => {
      if (i % 5 === 0) return reset();
      nv.drawPenAxCorSag = SLICE_TYPE.AXIAL;
      nv.drawFloodFill(seed, 1, Number.POSITIVE_INFINITY, NaN, NaN, 6, 18, true, nv.drawBitmap, true);
      nv.refreshDrawing();
    });
  }

  stage.say('Pen value Infinity grows the clicked region into neighbouring voxels as bright as its own.');
  return stage.dispose;
};

export default mount;

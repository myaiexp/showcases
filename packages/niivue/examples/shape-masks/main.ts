// Rectangle and Ellipse Tools: penType picks the shape a drag draws; drawRectangleMask and drawEllipseMask do it from code
import { Niivue, PEN_TYPE, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick a shape, then drag from one corner to the opposite one.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.setDrawingEnabled(true);
  nv.setPenValue(1);

  stage.select('Shape', {
    options: [
      { value: PEN_TYPE.PEN, label: 'Pen' },
      { value: PEN_TYPE.RECTANGLE, label: 'Rectangle' },
      { value: PEN_TYPE.ELLIPSE, label: 'Ellipse' },
    ],
    value: PEN_TYPE.RECTANGLE,
    onChange: (type) => (nv.opts.penType = type),
  });
  nv.opts.penType = PEN_TYPE.RECTANGLE;

  if (stage.preview) {
    // A rectangle and an ellipse, grown corner by corner on a timer: both take two opposite corners (voxels).
    const [cx, cy, cz] = Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round) as [number, number, number];
    stage.every(120, (i) => {
      const k = i % 30;
      if (k === 0) nv.drawBitmap?.fill(0);
      const s = 4 + k;
      nv.drawRectangleMask([cx - 85, cy - s, cz], [cx - 85 + s * 2, cy + s, cz], 1);
      nv.drawEllipseMask([cx + 85 - s * 2, cy - s, cz], [cx + 85, cy + s, cz], 2);
      nv.refreshDrawing();
    });
  }

  stage.say('Rectangle and ellipse tools fill the box (or the ellipsoid inside it) between two corners.');
  return stage.dispose;
};

export default mount;

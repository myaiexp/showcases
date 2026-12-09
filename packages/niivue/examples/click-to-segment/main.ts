// Click to Segment: the clickToSegment options turn a click into a magic-wand region grow
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a tissue to segment it; scroll up or down to widen or narrow the intensity range.' });
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR,
      clickToSegment: true, // a click segments instead of just moving the crosshair
      clickToSegmentIs2D: true, // stay on the clicked slice (false grows through 3D)
      clickToSegmentAutoIntensity: true, // pick the intensity range from the clicked voxel
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.setDrawingEnabled(true);
  nv.setPenValue(1);

  // The result of each click arrives as an event: volume in cubic millimetres and millilitres.
  nv.addEventListener('clickToSegment', (e) => stage.say(`Segmented ${e.detail.mL.toFixed(2)} mL (${Math.round(e.detail.mm3)} mm3).`), {
    signal: stage.signal,
  });
  stage.toggle('Only this slice', { checked: true, onChange: (on) => (nv.opts.clickToSegmentIs2D = on) });
  stage.toggle('Grow bright', { checked: true, onChange: (on) => (nv.opts.clickToSegmentBright = on) });

  if (stage.preview) {
    // Cards cannot be clicked, so the same fill a click runs is started from code at four seeds in turn.
    const spots = [[70, 120], [135, 120], [103, 175], [103, 85]];
    nv.drawPenAxCorSag = SLICE_TYPE.AXIAL;
    stage.every(2500, (i) => {
      if (i % spots.length === 0) nv.drawBitmap?.fill(0);
      const [vx, vy] = spots[i % spots.length]!;
      const hdr = nv.back!.hdr!;
      const raw = (nv.back!.getValue(vx!, vy!, 107) - hdr.scl_inter) / hdr.scl_slope;
      nv.drawFloodFill([vx!, vy!, 107], 1 + (i % 3), Number.POSITIVE_INFINITY, raw - 14, raw + 14, 6, 60, true);
      nv.refreshDrawing();
    });
  }

  stage.say('Click a tissue: the connected voxels of similar brightness are painted in one go.');
  return stage.dispose;
};

export default mount;

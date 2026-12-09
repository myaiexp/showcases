// Filled Pen: setPenValue(value, true) fills the outline you draw; drawPenFilled does it from a list of points
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw a closed outline on a slice; the inside fills when you release.' });
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.setSliceType(stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR);

  // The second argument turns the pen into a filled pen.
  nv.setDrawingEnabled(true);
  nv.setPenValue(1, true);
  stage.toggle('Fill overwrites', { checked: true, onChange: (on) => (nv.drawFillOverwrites = on) });
  stage.slider('Pen value', { min: 1, max: 6, step: 1, value: 1, onInput: (v) => nv.setPenValue(v, true) });

  if (stage.preview) {
    // An outline is a list of voxel points on one slice; drawPenFilled closes it and fills the inside.
    const [nx, ny] = [nv.back!.dims![1]!, nv.back!.dims![2]!];
    const z = Math.round(nv.frac2vox(nv.scene.crosshairPos)[2]!);
    nv.drawPenAxCorSag = SLICE_TYPE.AXIAL;
    let blob = 0;
    stage.every(500, () => {
      if (blob % 6 === 0) nv.drawBitmap?.fill(0);
      const [cx, cy] = [nx / 2 + Math.cos(blob * 2.4) * nx * 0.2, ny / 2 + Math.sin(blob * 2.4) * ny * 0.17];
      const r = 14 + (blob % 3) * 6;
      nv.setPenValue(1 + (blob % 4), true);
      nv.drawPenFillPts = Array.from({ length: 12 }, (_, i) => [
        Math.round(cx + Math.cos((i / 12) * Math.PI * 2) * r * (1 + 0.3 * Math.sin(i * 2))),
        Math.round(cy + Math.sin((i / 12) * Math.PI * 2) * r),
        z,
      ]);
      nv.drawPenFilled();
      blob++;
    });
  }

  stage.say('A filled pen: outline a region and its inside is painted in one go.');
  return stage.dispose;
};

export default mount;

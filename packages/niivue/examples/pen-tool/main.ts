// Draw With the Pen: setDrawingEnabled and setPenValue turn dragging into a drawing, drawPenLine strokes it from code
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag on a slice to draw; scroll to change slice.' });
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.setSliceType(stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR);

  // Dragging now paints into a drawing layer on top of the scan; pen value 1 is the first drawing colour.
  nv.setDrawingEnabled(true);
  nv.setPenValue(1);

  stage.slider('Pen value', { min: 1, max: 6, step: 1, value: 1, onInput: (v) => nv.setPenValue(v) });
  stage.slider('Pen size', { min: 1, max: 9, step: 2, value: 1, onInput: (v) => (nv.opts.penSize = v) });
  stage.button('Undo', { onClick: () => nv.drawUndo() });

  if (stage.preview) {
    // Cards cannot be dragged on, so a figure of eight is stroked voxel by voxel on the shown slice.
    nv.opts.penSize = 5;
    nv.drawPenAxCorSag = SLICE_TYPE.AXIAL;
    const [nx, ny] = [nv.back!.dims![1]!, nv.back!.dims![2]!];
    const z = Math.round(nv.frac2vox(nv.scene.crosshairPos)[2]!);
    const at = (t: number): number[] => [
      Math.round(nx / 2 + Math.sin(t) * nx * 0.22),
      Math.round(ny / 2 + Math.sin(2 * t) * ny * 0.14),
      z,
    ];
    const da = (Math.PI * 2) / 60;
    let step = 0;
    stage.every(100, () => {
      if (step % 180 === 0) nv.drawBitmap?.fill(0); // start over after three laps
      for (let k = 0; k < 3; k++, step++) {
        const t = (step % 60) * da;
        nv.drawPenLine(at(t), at(t + da), 1 + Math.floor(step / 60) % 3);
      }
      nv.refreshDrawing();
    });
  }

  stage.say('Drawing enabled with pen value 1: dragging paints voxels into a layer on top of the scan.');
  return stage.dispose;
};

export default mount;

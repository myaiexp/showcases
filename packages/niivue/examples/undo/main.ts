// Undo: drawUndo walks back through saved drawing states, drawAddUndoBitmap saves one after a code edit
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw a few strokes, then press Undo.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR, maxDrawUndoBitmaps: 8 }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.setDrawingEnabled(true);
  nv.setPenValue(1);
  nv.opts.penSize = 3;

  stage.button('Undo', { onClick: () => nv.drawUndo() });

  if (stage.preview) {
    // Five strokes, each saved as an undo step, and then five undos, over and over.
    const [cx, cy, cz] = Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round) as [number, number, number];
    nv.drawPenAxCorSag = SLICE_TYPE.AXIAL;
    stage.every(450, (i) => {
      const n = i % 11;
      if (n < 5) {
        const y = cy - 60 + n * 28;
        nv.drawPenLine([cx - 55, y, cz], [cx + 55, y + 14, cz], 1 + (n % 4));
        nv.drawAddUndoBitmap();
        nv.refreshDrawing();
      } else if (n < 10) {
        nv.drawUndo();
      }
    });
  }

  stage.say('Each stroke is one undo step; drawUndo restores the drawing as it was before the last one.');
  return stage.dispose;
};

export default mount;

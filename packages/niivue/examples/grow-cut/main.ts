// Grow Cut From Seeds: drawGrowCut dilates differently coloured seed strokes until they meet
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Draw seeds in two or more pen values (1 = brain, 2 = background), then press Grow cut.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.setDrawingEnabled(true);
  nv.setPenValue(1);
  nv.opts.penSize = 3;

  // Seeds: value 1 inside the brain, value 2 in the air around it, drawn on the shown slice.
  const [cx, cy, cz] = Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round) as [number, number, number];
  nv.drawPenAxCorSag = SLICE_TYPE.AXIAL;
  const seeds = (): void => {
    nv.drawBitmap?.fill(0);
    nv.drawPenLine([cx - 40, cy, cz], [cx + 40, cy, cz], 1);
    nv.drawPenLine([cx, cy - 60, cz], [cx, cy + 70, cz], 1);
    nv.drawPenLine([cx - 100, cy - 120, cz], [cx + 100, cy - 120, cz], 2);
    nv.drawPenLine([cx - 100, cy - 120, cz], [cx - 100, cy + 120, cz], 2);
    nv.drawPenLine([cx + 100, cy - 120, cz], [cx + 100, cy + 120, cz], 2);
    nv.refreshDrawing();
  };
  seeds();

  // The grow-cut shader runs on the GPU over the whole volume, then the result replaces the seeds.
  stage.button('Grow cut', { onClick: () => nv.drawGrowCut() });
  stage.button('Reset seeds', { onClick: seeds });

  if (stage.preview) {
    // Cards only play the seeding: the grow-cut shader needs several large 3D textures, which is
    // too much for a gallery card, so the Grow cut button is left to the full view.
    stage.every(500, (i) => {
      if (i % 12 === 0) nv.drawBitmap?.fill(0);
      const k = (i % 12) / 11;
      const lerp = (a: number, b: number): number => Math.round(a + (b - a) * k);
      nv.drawPenLine([cx - 40, cy, cz], [lerp(cx - 40, cx + 40), cy, cz], 1);
      nv.drawPenLine([cx, cy - 60, cz], [cx, lerp(cy - 60, cy + 70), cz], 1);
      nv.drawPenLine([cx - 100, cy - 120, cz], [lerp(cx - 100, cx + 100), cy - 120, cz], 2);
      nv.drawPenLine([cx - 100, cy - 120, cz], [cx - 100, lerp(cy - 120, cy + 120), cz], 2);
      nv.drawPenLine([cx + 100, cy - 120, cz], [cx + 100, lerp(cy - 120, cy + 120), cz], 2);
      nv.refreshDrawing();
    });
  }

  stage.say('Seeds in two colours grow into each other along image edges: a quick brain / background split.');
  return stage.dispose;
};

export default mount;

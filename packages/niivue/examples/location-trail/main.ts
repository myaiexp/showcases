// A Trail From locationChange: each crosshair position is painted into the drawing layer
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click or drag around: every stop leaves a dot.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);

  // A drawing layer that only code paints on: drawing mode itself stays off, so clicks still move the crosshair.
  nv.createEmptyDrawing();
  nv.opts.penSize = 5;
  nv.drawPenAxCorSag = SLICE_TYPE.AXIAL;
  let n = 0;
  nv.addEventListener(
    'locationChange',
    () => {
      const [x, y, z] = Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round) as [number, number, number];
      nv.drawPt(x, y, z, 1 + (n++ % 4));
      nv.refreshDrawing();
    },
    { signal: stage.signal },
  );
  stage.button('Clear trail', { onClick: () => (nv.drawBitmap?.fill(0), nv.refreshDrawing()) });

  if (stage.preview) {
    stage.every(300, (i) => {
      if (i % 60 === 0) nv.drawBitmap?.fill(0);
      nv.scene.crosshairPos = nv.mm2frac([Math.cos(i / 4) * 55, Math.sin(i / 4) * 65 - 10, 10]);
      nv.drawScene();
      nv.createOnLocationChange();
    });
  }

  stage.say('Each locationChange paints a dot at the crosshair, in turn red, green, blue and yellow.');
  return stage.dispose;
};

export default mount;

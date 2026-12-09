// A Listener That Runs Once: { once: true } makes a handler fire a single time
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click anywhere: only the first click leaves a marker.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.createEmptyDrawing();
  nv.opts.penSize = 9;
  nv.drawPenAxCorSag = SLICE_TYPE.AXIAL;

  let calls = 0;
  nv.addEventListener(
    'locationChange',
    () => {
      calls++;
      const [x, y, z] = Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round) as [number, number, number];
      nv.drawPt(x, y, z, 1);
      nv.refreshDrawing();
      stage.say(`The once-listener ran ${calls} time: it removed itself after the first location change.`);
    },
    { once: true, signal: stage.signal },
  );

  if (stage.preview) {
    stage.every(500, (i) => {
      nv.scene.crosshairPos = nv.mm2frac([Math.sin(i / 3) * 50, Math.cos(i / 3) * 60 - 10, 10]);
      nv.drawScene();
      nv.createOnLocationChange();
    });
  }

  stage.say('Waiting for the first location change.');
  return stage.dispose;
};

export default mount;

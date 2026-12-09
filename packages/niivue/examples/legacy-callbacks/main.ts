// Events and Legacy Callbacks: addEventListener and onLocationChange both fire, events first
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click around: red dots come from the event listener, green dots from the callback property.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.createEmptyDrawing();
  nv.opts.penSize = 5;
  nv.drawPenAxCorSag = SLICE_TYPE.AXIAL;

  const dot = (value: number, dx: number): void => {
    const [x, y, z] = Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round) as [number, number, number];
    nv.drawPt(x + dx, y, z, value);
    nv.refreshDrawing();
  };
  // The new style: any number of listeners.
  nv.addEventListener('locationChange', () => dot(1, -6), { signal: stage.signal });
  // The old style: one callback property. It runs after the listeners.
  nv.onLocationChange = () => dot(2, 6);
  stage.onDispose(() => (nv.onLocationChange = () => undefined));

  if (stage.preview) {
    stage.every(300, (i) => {
      if (i % 60 === 0) nv.drawBitmap?.fill(0);
      nv.scene.crosshairPos = nv.mm2frac([Math.cos(i / 5) * 45, Math.sin(i / 5) * 60 - 10, 10]);
      nv.drawScene();
      nv.createOnLocationChange();
    });
  }

  stage.say('Each position gets a red dot from the listener and a green one from the callback.');
  return stage.dispose;
};

export default mount;

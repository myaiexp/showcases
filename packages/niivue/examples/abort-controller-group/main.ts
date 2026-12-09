// Remove Listeners Together: one AbortController signal for a group of listeners
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click around, then press Stop: both trails stop growing at once.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }]);
  nv.createEmptyDrawing();
  nv.opts.penSize = 3;
  nv.drawPenAxCorSag = SLICE_TYPE.AXIAL;

  // The group: every listener passes group.signal, and abort() detaches them all.
  let group = new AbortController();
  stage.onDispose(() => group.abort());
  const paint = (value: number, dx: number) => (): void => {
    const [x, y, z] = Array.from(nv.frac2vox(nv.scene.crosshairPos), Math.round) as [number, number, number];
    nv.drawPt(x + dx, y, z, value);
    nv.refreshDrawing();
  };
  const listen = (): void => {
    group.abort();
    group = new AbortController();
    nv.addEventListener('locationChange', paint(1, -8), { signal: group.signal });
    nv.addEventListener('locationChange', paint(2, 8), { signal: group.signal });
  };
  listen();
  stage.button('Stop listening', {
    onClick: () => {
      group.abort();
      stage.say('Aborted: both listeners are gone.');
    },
  });
  stage.button('Listen again', { onClick: listen });

  if (stage.preview) {
    stage.every(300, (i) => {
      if (i % 80 === 0) {
        nv.drawBitmap?.fill(0);
        listen();
      }
      if (i % 80 === 40) group.abort(); // the card stops its own listeners partway through
      nv.scene.crosshairPos = nv.mm2frac([Math.cos(i / 5) * 45, Math.sin(i / 5) * 60 - 10, 10]);
      nv.drawScene();
      nv.createOnLocationChange();
    });
  }

  stage.say('Two listeners share one AbortController signal.');
  return stage.dispose;
};

export default mount;

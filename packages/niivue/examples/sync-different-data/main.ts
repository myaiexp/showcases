// Synced Viewers, Different Data: anatomy alone beside anatomy plus an overlay
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click either viewer: both move to the same point.' });
  const [canvasA, canvasB] = stage.canvases(2);
  const a = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.AXIAL }));
  const b = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.AXIAL }));
  await a.attachToCanvas(canvasA!);
  await b.attachToCanvas(canvasB!);

  // Anatomy only on the left; anatomy plus a t-map on the right.
  await a.loadVolumes([{ url: MNI152, colormap: 'gray' }]);
  const tstat = await statMap();
  await b.loadVolumes([
    { url: MNI152, colormap: 'gray' },
    { ...tstat, colormap: 'warm', cal_min: 3, cal_max: 7, opacity: 0.7 },
  ]);

  a.broadcastTo([b], { '2d': true, '3d': true });
  b.broadcastTo([a], { '2d': true, '3d': true });

  if (stage.preview) {
    const peaks: [number, number, number][] = [[-38, -22, 58], [-12, -92, 2], [-54, -22, 8], [0, -56, 30]];
    stage.every(1200, (i) => {
      canvasA!.focus();
      a.scene.crosshairPos = a.mm2frac(peaks[i % peaks.length]!);
      a.drawScene();
    });
  }

  stage.say('Same space, different layers: the crosshair visits the activation peaks in both viewers.');
  return stage.dispose;
};

export default mount;

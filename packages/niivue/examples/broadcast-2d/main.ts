// Two Viewers, One Crosshair: broadcastTo with { '2d': true } shares the crosshair between two viewers
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click in either viewer: the crosshair moves in both.' });
  const [canvasA, canvasB] = stage.canvases(2);

  // Two separate Niivue instances, each with its own canvas and its own copy of the scan.
  const a = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.AXIAL }));
  const b = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.SAGITTAL }));
  await a.attachToCanvas(canvasA!);
  await b.attachToCanvas(canvasB!);
  await a.loadVolumes([{ url: MNI152 }]);
  await b.loadVolumes([{ url: MNI152 }]);

  // Each viewer broadcasts to the other, so either one can be the driver.
  a.broadcastTo([b], { '2d': true, '3d': false });
  b.broadcastTo([a], { '2d': true, '3d': false });

  if (stage.preview) {
    // Cards have no mouse: move a's crosshair along a path and let the broadcast carry it to b.
    stage.every(250, (i) => {
      canvasA!.focus(); // sync only runs for the viewer whose canvas has focus
      const t = i / 8;
      a.scene.crosshairPos = a.mm2frac([Math.sin(t) * 40, Math.cos(t * 0.8) * 50 - 10, 10 + Math.sin(t * 1.3) * 30]);
      a.drawScene();
    });
  }

  stage.say('Left: axial. Right: sagittal. broadcastTo keeps both crosshairs on the same point.');
  return stage.dispose;
};

export default mount;

// Two Renders, One Camera: broadcastTo with { '3d': true } shares the 3D rotation and zoom
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag one render: the other turns with it.' });
  const [canvasA, canvasB] = stage.canvases(2);
  const a = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  const b = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await a.attachToCanvas(canvasA!);
  await b.attachToCanvas(canvasB!);
  await a.loadVolumes([{ url: MNI152, colormap: 'gray' }]);
  // The second viewer shows the same scan in another colormap, so the sync is easy to see.
  await b.loadVolumes([{ url: MNI152, colormap: 'inferno' }]);

  a.broadcastTo([b], { '2d': false, '3d': true });
  b.broadcastTo([a], { '2d': false, '3d': true });
  a.setRenderAzimuthElevation(40, 15);

  if (stage.preview) {
    stage.every(200, (i) => {
      canvasA!.focus();
      a.setRenderAzimuthElevation(40 + i * 5, 15 + Math.sin(i / 6) * 15);
    });
  }

  stage.say('Two renders of one scan in different colormaps share one camera.');
  return stage.dispose;
};

export default mount;

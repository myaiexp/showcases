// Three Synced Viewers: every viewer broadcasts to all the others
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click in any view: the crosshair follows in the other two.' });
  const canvases = stage.canvases(3);
  const types = [SLICE_TYPE.AXIAL, SLICE_TYPE.CORONAL, SLICE_TYPE.SAGITTAL];
  const viewers = canvases.map((_, i) => stage.own(new Niivue({ ...stage.options, sliceType: types[i]! })));
  for (const [i, nv] of viewers.entries()) {
    await nv.attachToCanvas(canvases[i]!);
    await nv.loadVolumes([{ url: MNI152 }]);
  }

  // Each viewer broadcasts to the other two.
  viewers.forEach((nv) => nv.broadcastTo(viewers.filter((other) => other !== nv), { '2d': true, '3d': true }));

  if (stage.preview) {
    stage.every(250, (i) => {
      canvases[0]!.focus();
      const t = i / 9;
      viewers[0]!.scene.crosshairPos = viewers[0]!.mm2frac([Math.sin(t) * 45, Math.cos(t) * 55 - 15, 15 + Math.sin(t * 1.7) * 30]);
      viewers[0]!.drawScene();
    });
  }

  stage.say('Axial, coronal and sagittal viewers, each its own Niivue, all locked to one crosshair.');
  return stage.dispose;
};

export default mount;

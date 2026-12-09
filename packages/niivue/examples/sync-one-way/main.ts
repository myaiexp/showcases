// One-Way Sync: a leader broadcasts to a follower that does not broadcast back
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click the left viewer (leader): the right one follows. Click the right: nothing happens on the left.' });
  const [canvasA, canvasB] = stage.canvases(2);
  const leader = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.CORONAL }));
  const follower = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.CORONAL }));
  await leader.attachToCanvas(canvasA!);
  await follower.attachToCanvas(canvasB!);
  await leader.loadVolumes([{ url: MNI152 }]);
  await follower.loadVolumes([{ url: MNI152, colormap: 'viridis' }]);

  // One call, one direction.
  leader.broadcastTo([follower], { '2d': true, '3d': true });

  if (stage.preview) {
    stage.every(250, (i) => {
      canvasA!.focus();
      leader.scene.crosshairPos = leader.mm2frac([Math.sin(i / 7) * 40, Math.cos(i / 9) * 50, Math.sin(i / 5) * 30 + 10]);
      leader.drawScene();
    });
  }

  stage.say('The leader (left) drives the follower (right); the follower has no broadcastTo of its own.');
  return stage.dispose;
};

export default mount;

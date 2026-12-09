// Two Instances, One Canvas: the bounds option splits a single canvas between Niivue instances
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Each half is its own Niivue; click and scroll in either.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };

  // Bounds are [[x1, y1], [x2, y2]] as fractions of the canvas, [0, 0] at the bottom left.
  const left = stage.own(new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      bounds: [[0, 0], [0.5, 1]],
    }));
  const right = stage.own(new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      bounds: [[0.5, 0], [1, 1]],
    }));
  await left.attachToCanvas(stage.canvas);
  await right.attachToCanvas(stage.canvas);

  await left.loadVolumes([{ ...brain, colormap: 'gray' }]);
  await right.loadVolumes([{ ...brain, colormap: 'hot' }]);
  // Loading one instance can clear the shared canvas, so draw both again.
  left.drawScene();
  right.drawScene();

  stage.every(450, (i) => {
    if (!stage.preview) return;
    left.moveCrosshairInVox(0, 0, i % 60 < 30 ? 1 : -1);
    right.moveCrosshairInVox(0, i % 60 < 30 ? 1 : -1, 0);
  });

  stage.say('Two Niivue instances share one canvas, one in each half.');
  return stage.dispose;
};

export default mount;

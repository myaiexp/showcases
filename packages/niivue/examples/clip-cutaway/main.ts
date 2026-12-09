// Cutaway Clip: opts.isClipPlanesCutaway inverts the clipped region
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Toggle between a normal clip and a cutaway.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(130, 20);
  nv.setClipPlanes([
    [0.1, 0, 0],
    [0.1, 90, 0],
    [0.1, 0, 90],
  ]);

  const apply = (cutaway: boolean): void => {
    nv.opts.isClipPlanesCutaway = cutaway;
    nv.drawScene();
    stage.say(`isClipPlanesCutaway = ${cutaway}`);
  };
  apply(true);
  stage.toggle('Cutaway', { checked: true, onChange: apply });
  stage.every(2000, (i) => {
    if (stage.preview) apply(i % 2 === 1);
  });

  return stage.dispose;
};

export default mount;

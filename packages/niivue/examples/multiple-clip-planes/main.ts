// Multiple Clip Planes: setClipPlanes sets up to six planes in one call
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to turn the active plane, scroll to move it, press p to switch plane.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(135, 20);

  // Two planes from different sides carve a notch out of one corner.
  const apply = (depth: number): void => {
    nv.setClipPlanes([
      [depth, 0, 0],
      [depth, 90, 0],
      [depth, 180, 90],
    ]);
    stage.say(`setClipPlanes: three planes at depth ${depth.toFixed(2)}`);
  };
  stage.slider('Depth of all planes', { min: -0.5, max: 1, step: 0.05, value: 0.2, onInput: apply });
  apply(0.2);
  stage.every(700, (i) => {
    if (stage.preview) apply(0.4 * Math.sin(i / 5));
  });

  return stage.dispose;
};

export default mount;

// Orientation Cube: opts.isOrientCube shows a labelled cube that follows the 3D view
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate; the cube tells you which way you are looking.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options, isOrientCube: true }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setRenderAzimuthElevation(30, 20);
  stage.spin(nv);

  stage.toggle('Orientation cube', {
    checked: true,
    onChange: (on) => {
      nv.opts.isOrientCube = on;
      nv.drawScene();
    },
  });

  stage.say('isOrientCube = true: the cube in the corner follows the render.');
  return stage.dispose;
};

export default mount;

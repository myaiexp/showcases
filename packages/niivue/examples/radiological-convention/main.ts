// Radiological Convention: setRadiologicalConvention flips left and right on screen
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The activations on the left of the brain swap sides on screen.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([
    { ...brain, colormap: 'gray' },
    { ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7 },
  ]);
  nv.setSliceType(SLICE_TYPE.AXIAL);
  nv.scene.crosshairPos = nv.mm2frac([0, -50, 7]);
  nv.drawScene();

  const apply = (radiological: boolean): void => {
    nv.setRadiologicalConvention(radiological);
    stage.say(radiological ? 'Radiological: patient left on screen right.' : 'Neurological: patient left on screen left.');
  };
  stage.toggle('Radiological', { checked: false, onChange: apply });
  stage.every(1800, (i) => {
    if (stage.preview) apply(i % 2 === 1);
  });

  return stage.dispose;
};

export default mount;

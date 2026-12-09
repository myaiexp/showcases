// Brain in 3D: a ray-cast volume render of the MNI152 brain with activations glowing through it
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate, scroll to zoom.' });
  const nv = stage.own(new Niivue({ ...stage.options, isOrientCube: !stage.preview }));
  await nv.attachToCanvas(stage.canvas);

  // A t-statistic map made in code: motor, visual and auditory activations.
  const tstat = await statMap();
  await nv.loadVolumes([
    { url: MNI152, colormap: 'gray' },
    { ...tstat, colormap: 'warm', cal_min: 3, cal_max: 7 },
  ]);

  // Render only, lit with a matcap so the folds read as a surface.
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setVolumeRenderIllumination(0.5);
  nv.setRenderAzimuthElevation(120, 15);
  stage.spin(nv);

  stage.say('Volume rendering casts rays through every voxel; the overlay shows activations deep inside the brain.');
  return stage.dispose;
};

export default mount;

// Hide Short Fibers: fiberLength drops every streamline shorter than the given length
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { tracts } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Raise the minimum length: the short arcuate tracts go first, then the callosal fibres.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadMeshes([{ ...(await tracts()) }]);
  nv.setRenderAzimuthElevation(30, 25);

  const minLength = (mm: number): void => {
    nv.setMeshProperty(0, 'fiberLength', mm);
    stage.say(`Showing streamlines of at least ${mm.toFixed(0)} mm.`);
  };
  stage.slider('Min length (mm)', { min: 0, max: 200, step: 5, value: 0, onInput: minLength });

  if (stage.preview) {
    stage.spin(nv, 20);
    // The bundles run 100–150 mm, so the card sweeps up to 130 mm and starts again.
    stage.every(600, (i) => minLength(((i % 14) / 14) * 130));
  }
  return stage.dispose;
};

export default mount;

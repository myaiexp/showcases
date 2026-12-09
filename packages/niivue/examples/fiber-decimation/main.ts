// Thin Out Streamlines: fiberDecimationStride keeps every Nth streamline
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { tracts } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Raise the stride to draw fewer streamlines.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadMeshes([{ ...(await tracts()) }]);
  nv.setRenderAzimuthElevation(30, 25);

  const stride = (n: number): void => {
    nv.setMeshProperty(0, 'fiberDecimationStride', n);
    stage.say(n === 1 ? 'Every streamline is drawn.' : `One streamline in every ${n} is drawn.`);
  };
  stage.slider('Stride', { min: 1, max: 20, step: 1, value: 1, onInput: stride });

  if (stage.preview) {
    stage.spin(nv, 20);
    stage.every(700, (i) => stride([1, 2, 4, 8, 16, 8, 4, 2][i % 8]!));
  }
  return stage.dispose;
};

export default mount;

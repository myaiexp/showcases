// Reverse Faces: reverseFaces flips the triangle winding, and with it which side is the front
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { cortex } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Press the button to flip the faces of the right hemisphere.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadMeshes([
    { ...(await cortex('lh')), rgba255: [230, 190, 170, 255] },
    { ...(await cortex('rh')), rgba255: [230, 190, 170, 255] },
  ]);
  nv.setRenderAzimuthElevation(0, 70);

  // The right hemisphere (mesh 1) swaps front and back faces each time.
  const flip = (): void => nv.reverseFaces(1);
  stage.button('Reverse right hemisphere', { onClick: flip });

  if (stage.preview) {
    stage.spin(nv, 12);
    stage.every(1500, flip);
  }

  stage.say('Same vertices, opposite winding: the flipped hemisphere is lit as if seen from inside.');
  return stage.dispose;
};

export default mount;

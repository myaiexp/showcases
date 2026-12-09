// Fiber Radius: fiberRadius turns one-pixel streamlines into cylinders
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { tracts } from '../../shared/meshes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag the radius from 0 (lines) to a few millimetres (tubes).' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadMeshes([{ ...(await tracts()) }]);
  nv.setRenderAzimuthElevation(30, 25);
  nv.setMeshProperty(0, 'fiberSides', 4);

  // Mesh 0 is the tract file; each call rebuilds its geometry.
  const radius = (mm: number): void => nv.setMeshProperty(0, 'fiberRadius', mm);
  stage.slider('Radius (mm)', { min: 0, max: 2, step: 0.1, value: 0, onInput: radius });
  stage.slider('Sides', { min: 3, max: 12, step: 1, value: 4, onInput: (n) => nv.setMeshProperty(0, 'fiberSides', n) });

  if (stage.preview) {
    stage.spin(nv, 20);
    // Rebuilding ~800 tubes is slow in software WebGL, so the card only toggles now and then.
    stage.every(4000, (i) => radius(i % 2 === 0 ? 0.8 : 0));
  }

  stage.say('fiberRadius 0 draws lines; above 0 every streamline becomes a tube.');
  return stage.dispose;
};

export default mount;

// CT Head Cutaway: a CT scan in Hounsfield units rendered with a bone colormap and a clip plane
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { ctHead } from '../../shared/phantoms.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drag to rotate; the clip plane follows the slider.' });
  // A negative clipPlaneColor alpha tints the cut face instead of drawing the plane over empty space.
  const nv = stage.own(new Niivue({ ...stage.options, clipPlaneColor: [1, 0.85, 0.7, -0.25] }));
  await nv.attachToCanvas(stage.canvas);

  // CT voxels are calibrated (air -1000, water 0, bone above +400 Hounsfield units), so the
  // CT colormaps carry their own window: ct_bones keeps only what is denser than 180 HU.
  const ct = await ctHead();
  await nv.loadVolumes([{ ...ct, colormap: 'ct_bones' }]);
  nv.setSliceType(SLICE_TYPE.RENDER);
  nv.setVolumeRenderIllumination(0.6);

  // A clip plane given as [depth, azimuth, elevation] cuts the head open from the side.
  let depth = 0.1;
  const cut = (): void => nv.setClipPlane([depth, 120, 10]);
  cut();
  nv.setRenderAzimuthElevation(300, 20);
  stage.slider('Clip depth', {
    min: -0.6,
    max: 0.6,
    step: 0.01,
    value: depth,
    onInput: (v) => {
      depth = v;
      cut();
    },
  });
  if (stage.preview) {
    stage.every(150, (i) => {
      depth = 0.35 * Math.sin(i / 8);
      cut();
    });
  }

  stage.say('Skull, sinuses, eyes, ventricles, a bleed and scalp electrodes, revealed by sliding the clip plane.');
  return stage.dispose;
};

export default mount;

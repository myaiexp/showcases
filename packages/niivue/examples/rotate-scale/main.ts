// Rotate and Scale an Overlay: rotation and scale of an AffineTransform, applied with applyVolumeTransform
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Rotation is about the world origin, in degrees.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([
    { ...brain, colormap: 'gray' },
    { ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7, opacity: 0.85 },
  ]);
  nv.setSliceType(SLICE_TYPE.AXIAL);
  nv.scene.crosshairPos = nv.mm2frac([0, -20, 6]);

  const state = { angle: 0, scale: 1 };
  const apply = (): void => {
    nv.resetVolumeAffine(1);
    nv.applyVolumeTransform(1, {
      translation: [0, 0, 0],
      rotation: [0, 0, state.angle],
      scale: [state.scale, state.scale, state.scale],
    });
    stage.say(`rotation [0, 0, ${state.angle.toFixed(0)}], scale ${state.scale.toFixed(2)}`);
  };
  stage.slider('Rotation (deg)', { min: -45, max: 45, step: 1, value: 0, onInput: (v) => { state.angle = v; apply(); } });
  stage.slider('Scale', { min: 0.7, max: 1.3, step: 0.01, value: 1, onInput: (v) => { state.scale = v; apply(); } });

  stage.every(1500, (i) => {
    if (!stage.preview) return;
    state.angle = 25 * Math.sin(i * 0.9);
    state.scale = 1 + 0.15 * Math.sin(i * 0.9);
    apply();
  });

  return stage.dispose;
};

export default mount;

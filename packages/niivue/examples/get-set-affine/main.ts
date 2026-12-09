// Get and Set the Affine: edit a copy of the 4x4 matrix, then write it back with setVolumeAffine
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Edit the overlay affine directly: x translation and x scale.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([
    { ...brain, colormap: 'gray' },
    { ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7, opacity: 0.85 },
  ]);
  nv.scene.crosshairPos = nv.mm2frac([-38, -22, 58]);
  nv.drawScene();

  // A deep copy, so the volume is not changed until setVolumeAffine.
  const original = nv.getVolumeAffine(1);
  const edit = (dx: number, sx: number): void => {
    const affine = nv.getVolumeAffine(1);
    affine[0]![3] = original[0]![3]! + dx;
    affine[0]![0] = original[0]![0]! * sx;
    nv.setVolumeAffine(1, affine);
    stage.say(`row 0 of the affine: [${affine[0]!.map((v) => v.toFixed(2)).join(', ')}]`);
  };
  let dx = 0;
  let sx = 1;
  stage.slider('X translation (mm)', { min: -30, max: 30, step: 1, value: 0, onInput: (v) => edit((dx = v), sx) });
  stage.slider('X scale', { min: 0.7, max: 1.3, step: 0.01, value: 1, onInput: (v) => edit(dx, (sx = v)) });
  stage.say(`row 0 of the affine: [${original[0]!.map((v) => v.toFixed(2)).join(', ')}]`);

  stage.every(1500, (i) => {
    if (stage.preview) edit(20 * Math.sin(i * 0.9), 1 + 0.2 * Math.sin(i * 0.9));
  });

  return stage.dispose;
};

export default mount;

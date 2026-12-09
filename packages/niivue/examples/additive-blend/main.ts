// Additive Overlay Blending: setAdditiveBlend adds overlapping overlay colours like light
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap, statMap2 } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Compare transmission and emission blending where the two overlays meet.' });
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
    { ...(await statMap()), colormap: 'red', cal_min: 2, cal_max: 6 },
    { ...(await statMap2()), colormap: 'green', cal_min: 2, cal_max: 5 },
  ]);
  nv.scene.crosshairPos = nv.mm2frac([-44, -12, 35]);
  nv.drawScene();

  const apply = (additive: boolean): void => {
    nv.setAdditiveBlend(additive);
    stage.say(`setAdditiveBlend(${additive})`);
  };
  stage.toggle('Additive blend', { checked: false, onChange: apply });
  stage.every(1600, (i) => {
    if (stage.preview) apply(i % 2 === 1);
  });

  return stage.dispose;
};

export default mount;

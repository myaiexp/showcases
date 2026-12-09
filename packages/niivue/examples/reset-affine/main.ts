// Reset the Affine: resetVolumeAffine restores the matrix a volume was loaded with
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Nudge the overlay a few times, then reset it.' });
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

  // Each nudge stacks on the one before.
  const nudge = (): void => {
    nv.applyVolumeTransform(1, { translation: [6, -4, 2], rotation: [0, 0, 6], scale: [1, 1, 1] });
    stage.say('applyVolumeTransform: the overlay moved again');
  };
  const reset = (): void => {
    nv.resetVolumeAffine(1);
    stage.say('resetVolumeAffine(1): back to where it was loaded');
  };
  stage.button('Nudge', { onClick: nudge });
  stage.button('Reset', { onClick: reset });

  stage.every(1500, (i) => {
    if (!stage.preview) return;
    if (i % 6 === 5) reset();
    else nudge();
  });

  return stage.dispose;
};

export default mount;

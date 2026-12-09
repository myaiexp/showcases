// Remove and Reorder Volumes: moveVolumeUp, moveVolumeDown, moveVolumeToTop and removeVolume
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap, statMap2 } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Three layers: brain, warm and winter overlays. Move the warm overlay or remove it.' });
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
    { ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7 },
    { ...(await statMap2()), colormap: 'winter', cal_min: 2, cal_max: 6 },
  ]);
  const warm = nv.volumes[1]!;
  const say = (): void => stage.say(`Layers, bottom to top: ${nv.volumes.map((v) => v.name.replace(/\.nii.*/, '')).join(', ')}`);

  // Later in the list draws on top. These calls take the NVImage itself.
  stage.button('Move up', { onClick: () => { nv.moveVolumeUp(warm); say(); } });
  stage.button('Move down', { onClick: () => { nv.moveVolumeDown(warm); say(); } });
  stage.button('To top', { onClick: () => { nv.moveVolumeToTop(warm); say(); } });
  stage.button('Remove', { onClick: () => { nv.removeVolume(warm); say(); } });

  // Cards shuffle the two overlays so the stacking order visibly changes.
  stage.every(1500, () => {
    if (!stage.preview) return;
    nv.moveVolumeToTop(nv.volumes[1]!);
    nv.moveCrosshairInVox(0, 0, 0);
  });

  say();
  return stage.dispose;
};

export default mount;

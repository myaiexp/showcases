// Drag and Drop Switch: nv.opts.dragAndDropEnabled turns file drops on the canvas on and off
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Drop a .nii or .nii.gz from your computer on the canvas while the switch is on.' });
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
  await nv.loadVolumes([{ ...brain }]);

  const setDrop = (enabled: boolean): void => {
    nv.opts.dragAndDropEnabled = enabled;
    stage.say(enabled ? 'dragAndDropEnabled = true: dropped files load.' : 'dragAndDropEnabled = false: drops are ignored.');
  };
  setDrop(!stage.preview);
  stage.toggle('Drag and drop', { checked: true, onChange: setDrop });

  // Cards flip the option so the caption shows both states.
  stage.every(1500, (i) => {
    if (!stage.preview) return;
    setDrop(i % 2 === 1);
    nv.moveCrosshairInVox(5, 3, 0);
  });

  return stage.dispose;
};

export default mount;

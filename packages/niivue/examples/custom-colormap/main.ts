// Custom Colormap: addColormap takes node arrays R, G, B, A and I and registers a new name
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The brain drawn with a three-node colormap: black, red, green.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      isColorbar: true,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  // Three nodes: transparent black, translucent red in the middle, translucent green at the top.
  // Colormap names are shared by the whole page, so this one carries a prefix of its own.
  nv.addColormap('nvg-black-red-green', {
    R: [0, 255, 0],
    G: [0, 0, 255],
    B: [0, 0, 0],
    A: [0, 64, 64],
    I: [0, 85, 255],
  });
  nv.setColormap(nv.volumes[0]!.id, 'nvg-black-red-green');

  stage.every(450, (i) => {
    if (stage.preview) nv.moveCrosshairInVox(i % 12 < 6 ? 4 : -4, 0, 0);
  });

  stage.say('A custom colormap with nodes at intensities 0, 85 and 255.');
  return stage.dispose;
};

export default mount;

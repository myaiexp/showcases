// Colormap Index Nodes: the I array puts colour nodes at intensities between 0 and 255
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Move the red node of a black, red, green colormap.' });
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

  const place = (middle: number): void => {
    nv.addColormap('nvg-moving-node', { R: [0, 255, 0], G: [0, 0, 255], B: [0, 0, 0], A: [0, 64, 64], I: [0, middle, 255] });
    // Registering the name again does not repaint; applying it does.
    nv.setColormap(nv.volumes[0]!.id, 'nvg-moving-node');
    stage.say(`I: [0, ${Math.round(middle)}, 255]`);
  };
  stage.slider('Red node', { min: 10, max: 245, step: 5, value: 85, onInput: place });
  place(85);
  stage.every(1500, (i) => {
    if (stage.preview) place(127 + 100 * Math.sin(i * 0.9));
  });

  return stage.dispose;
};

export default mount;

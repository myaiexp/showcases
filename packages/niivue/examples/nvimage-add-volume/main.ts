// NVImage.loadFromUrl and addVolume: load images without showing them, then add them to the scene
import { Niivue, NVImage, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The overlay is an NVImage object; the slider sets its opacity before the next draw.' });
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
    }),
  );
  await nv.attachToCanvas(stage.canvas);

  // loadFromUrl returns an NVImage and does not touch any viewer.
  const brain = await NVImage.loadFromUrl({ url: MNI152, colormap: 'gray' });
  const activations = await NVImage.loadFromUrl({ ...(await statMap()), colormap: 'warm', cal_min: 3, cal_max: 7 });

  // addVolume adds it to the scene: the first becomes the background, the rest overlays.
  nv.addVolume(brain);
  nv.addVolume(activations);

  stage.slider('Overlay opacity', {
    min: 0,
    max: 1,
    step: 0.05,
    value: 1,
    onInput: (v) => {
      activations.opacity = v;
      nv.updateGLVolume();
    },
  });
  stage.every(1500, (i) => {
    if (!stage.preview) return;
    activations.opacity = 0.5 + 0.5 * Math.sin(i * 0.9);
    nv.updateGLVolume();
  });

  stage.say('Two NVImage objects, read with NVImage.loadFromUrl and shown with addVolume.');
  return stage.dispose;
};

export default mount;

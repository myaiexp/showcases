// Atlas Opacity: setOpacity(layer, value) fades the atlas over the anatomy
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { LOBE_COLORMAP, lobeAtlas } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Slide the atlas from invisible to solid.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }, { ...(await lobeAtlas()), opacity: 0.5 }]);
  nv.volumes[1]!.setColormapLabel(LOBE_COLORMAP);
  nv.updateGLVolume();

  // Volume 0 is the scan, volume 1 the atlas.
  stage.slider('Atlas opacity', { min: 0, max: 1, step: 0.05, value: 0.5, onInput: (v) => nv.setOpacity(1, v) });
  if (stage.preview) stage.every(100, (i) => nv.setOpacity(1, 0.5 + 0.5 * Math.sin(i / 7)));

  stage.say('The same atlas at different opacities: from anatomy only to solid regions.');
  return stage.dispose;
};

export default mount;

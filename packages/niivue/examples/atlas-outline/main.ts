// Atlas Outlines: setAtlasOutline shows region borders instead of filled regions
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { LOBE_COLORMAP, lobeAtlas } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Slide the outline from 0 (filled regions) towards 1 (borders only).' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: stage.preview ? SLICE_TYPE.AXIAL : SLICE_TYPE.MULTIPLANAR }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ url: MNI152 }, { ...(await lobeAtlas()), opacity: 0.8 }]);
  nv.volumes[1]!.setColormapLabel(LOBE_COLORMAP);
  nv.updateGLVolume();

  nv.setAtlasOutline(1);
  stage.slider('Outline', { min: 0, max: 1, step: 0.05, value: 1, onInput: (v) => nv.setAtlasOutline(v) });
  if (stage.preview) stage.every(500, (i) => nv.setAtlasOutline(i % 2 === 0 ? 1 : 0));

  stage.say('Outline mode draws just the borders between lobes on top of the anatomy.');
  return stage.dispose;
};

export default mount;

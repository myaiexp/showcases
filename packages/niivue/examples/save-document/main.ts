// Save a Document: saveDocument downloads the current scene as an .nvd file
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Arrange the scene, then save: scene.nvd downloads.' });
  const nv = stage.own(new Niivue({ ...stage.options, sliceType: SLICE_TYPE.RENDER }));
  await nv.attachToCanvas(stage.canvas);
  // A 2 mm MNI152 under the t-map keeps the document a few megabytes.
  await nv.loadVolumes([{ ...(await mniLowRes()) }, { ...(await statMap()), colormap: 'warm', cal_min: 2, cal_max: 7 }]);
  nv.setRenderAzimuthElevation(40, 20);
  stage.spin(nv);

  // Downloads only on a click. The options leave the images out, which makes the file tiny.
  stage.button('Save with images', {
    onClick: () => void nv.saveDocument('scene.nvd', true).then(() => stage.say('Saved scene.nvd (images embedded).')),
  });
  stage.button('Save without images', {
    onClick: () =>
      void nv.saveDocument('scene-light.nvd', true, { embedImages: false, embedPreview: false }).then(() => stage.say('Saved scene-light.nvd (settings only).')),
  });

  stage.say('A document keeps everything needed to rebuild this view.');
  return stage.dispose;
};

export default mount;

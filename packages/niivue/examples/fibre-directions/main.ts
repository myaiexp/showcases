// Fibre Directions: a DTI colour map (V1) dimmed by fractional anisotropy, beside line glyphs
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { dtiMaps } from '../../shared/phantoms.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click to move through the slices.' });
  const nv = stage.own(new Niivue({ ...stage.options, multiplanarShowRender: SHOW_RENDER.NEVER }));
  await nv.attachToCanvas(stage.canvas);

  // Fractional anisotropy (how directional diffusion is) and V1, the principal direction (3 frames).
  const { fa, v1 } = await dtiMaps();
  await nv.loadVolumes([{ ...fa, opacity: 1 }, { ...v1, opacity: 1 }]);

  // The generated V1 carries no vector intent code, so turn its three frames into direction colours.
  nv.volumes[1]!.loadImgV1();
  // V1 is drawn as red (left-right), green (front-back) and blue (up-down), weighted by FA.
  nv.setModulationImage(nv.volumes[1]!.id, nv.volumes[0]!.id);
  nv.volumes[0]!.cal_min = 0.2;
  nv.volumes[0]!.cal_max = 0.8;
  nv.updateGLVolume();
  nv.setSliceType(nv.sliceTypeMultiplanar);
  nv.scene.crosshairPos = nv.mm2frac([0, -12, 20]);

  stage.toggle('Line glyphs', {
    checked: false,
    onChange: (on) => {
      nv.opts.isV1SliceShader = on;
      nv.updateGLVolume();
    },
  });
  if (stage.preview) {
    stage.every(1200, (i) => {
      nv.opts.isV1SliceShader = i % 2 === 1;
      nv.updateGLVolume();
    });
  }

  stage.say('Corpus callosum red, corticospinal tracts blue, cingulum and longitudinal fasciculi green.');
  return stage.dispose;
};

export default mount;

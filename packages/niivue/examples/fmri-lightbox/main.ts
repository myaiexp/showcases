// fMRI Lightbox: a mosaic of axial slices with a thresholded t-map over the MNI152 template
import { Niivue } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { createStage } from '../../shared/stage.ts';
import { statMap } from '../../shared/volumes.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { height: 420 });
  const nv = stage.own(new Niivue({ ...stage.options, isColorbar: true }));
  await nv.attachToCanvas(stage.canvas);

  const tstat = await statMap();
  await nv.loadVolumes([
    { url: MNI152, colormap: 'gray' },
    // Positive t above 3 in warm colours, negative below -3 in cool ones.
    { ...tstat, colormap: 'warm', colormapNegative: 'winter', cal_min: 3, cal_max: 7, cal_minNeg: -7, cal_maxNeg: -3 },
  ]);
  nv.volumes[0]!.colorbarVisible = false;
  nv.updateGLVolume();

  // A mosaic string: 'A' for axial, then slice positions in millimetres; ';' starts a new row.
  const rows = ['A -12 0 12 24 36', 'A 48 60 C -90 -20 S 44'];
  const fullRows = ['A -24 -12 0 12 24', 'A 36 48 60 68 76', 'C -90 -56 -20 S -40 44'];
  nv.setSliceMosaicString((stage.preview ? rows : fullRows).join(';'));
  if (stage.preview) {
    // Cards step the threshold so clusters grow and shrink.
    stage.every(700, (i) => {
      const t = [2.5, 3, 4, 5, 4, 3][i % 6]!;
      nv.volumes[1]!.cal_min = t;
      nv.volumes[1]!.cal_maxNeg = -t;
      nv.updateGLVolume();
    });
  }
  stage.slider('Threshold |t|', {
    min: 1,
    max: 6,
    step: 0.1,
    value: 3,
    onInput: (t) => {
      nv.volumes[1]!.cal_min = t;
      nv.volumes[1]!.cal_maxNeg = -t;
      nv.updateGLVolume();
    },
  });

  stage.say('Motor, visual and auditory activations (warm) and default-mode deactivations (cool) across a lightbox.');
  return stage.dispose;
};

export default mount;

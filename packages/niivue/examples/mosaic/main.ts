// Slice Mosaic: setSliceMosaicString builds a lightbox from a short text description
import { Niivue } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'A mosaic string lists orientation letters and slice positions in mm.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  const presets = [
    { value: 'A -24 -8 8 24 40 56', label: 'Axial row' },
    { value: 'A L -30 -10 10 30 ; C L -60 -20 20 ; S L -40 0 40', label: 'Three orientations, labelled' },
    { value: 'A X -20 0 20 40 ; C X -70 -30 10 ; S X -30 0 30', label: 'With cross lines' },
    { value: 'A -40 -20 0 ; 20 40 60', label: 'Axial, two rows' },
  ];
  const apply = (text: string): void => {
    nv.setSliceMosaicString(text);
    stage.say(`setSliceMosaicString('${text}')`);
  };
  stage.select('Mosaic', { options: presets, value: presets[0]!.value, onChange: apply });
  apply(presets[0]!.value);
  stage.every(2000, (i) => {
    if (stage.preview) apply(presets[i % presets.length]!.value);
  });

  return stage.dispose;
};

export default mount;

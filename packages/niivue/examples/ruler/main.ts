// Ruler: opts.isRuler draws a scale bar; rulerWidth and rulerColor restyle it
import { Niivue, SLICE_TYPE } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switch the ruler and change its thickness.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options, isRuler: true }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);
  nv.setSliceType(SLICE_TYPE.AXIAL);

  const set = (ruler: boolean, width: number): void => {
    nv.opts.isRuler = ruler;
    nv.opts.rulerWidth = width;
    nv.opts.rulerColor = [1, 0.8, 0.1, 0.9];
    nv.drawScene();
    stage.say(`isRuler = ${ruler}, rulerWidth = ${width}`);
  };
  let ruler = true;
  let width = 4;
  stage.toggle('Ruler', { checked: ruler, onChange: (v) => set((ruler = v), width) });
  stage.slider('rulerWidth', { min: 1, max: 12, step: 1, value: width, onInput: (v) => set(ruler, (width = v)) });
  set(ruler, width);
  stage.every(1000, (i) => {
    if (stage.preview) set(true, [2, 4, 8, 4][i % 4]!);
  });

  return stage.dispose;
};

export default mount;

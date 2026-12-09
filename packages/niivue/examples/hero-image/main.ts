// Hero Image: setHeroImage makes one tile, the render by default, take a bigger share
import { Niivue } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Slide the hero fraction.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  const apply = (fraction: number): void => {
    nv.setHeroImage(fraction);
    stage.say(`setHeroImage(${fraction.toFixed(2)})`);
  };
  stage.slider('Hero fraction', { min: 0, max: 0.9, step: 0.05, value: 0.5, onInput: apply });
  apply(0.5);
  stage.every(1000, (i) => {
    if (stage.preview) apply([0, 0.3, 0.5, 0.7, 0.5, 0.3][i % 6]!);
  });

  return stage.dispose;
};

export default mount;

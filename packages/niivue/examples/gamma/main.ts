// Gamma: setGamma changes brightness curve of the colormap and redraws at once
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Gamma above 1 brightens, below 1 darkens.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  const apply = (gamma: number): void => {
    nv.setGamma(gamma);
    stage.say(`setGamma(${gamma.toFixed(2)})`);
  };
  stage.slider('Gamma', { min: 0.3, max: 3, step: 0.05, value: 1, onInput: apply });
  stage.every(1500, (i) => {
    if (stage.preview) apply(1.2 + 0.9 * Math.sin(i * 0.9));
  });

  // The gamma lives in a table every viewer on the page shares, so leave it at 1.
  stage.onDispose(() => nv.setGamma(1));
  return stage.dispose;
};

export default mount;

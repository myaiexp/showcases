// Font Size and Scaling: opts.fontMinPx and opts.fontSizeScaling set the size of all on-screen text
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Orientation letters, colorbar numbers and the ruler all scale together.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      isColorbar: true,
      isRuler: true,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  const apply = (px: number, scaling: number): void => {
    nv.opts.fontMinPx = px;
    nv.opts.fontSizeScaling = scaling;
    // The size is worked out on resize, so run that step by hand.
    nv.resizeListener();
    stage.say(`fontMinPx = ${Math.round(px)}, fontSizeScaling = ${scaling.toFixed(2)}`);
  };
  let px = 13;
  let scaling = 0.4;
  stage.slider('fontMinPx', { min: 8, max: 40, step: 1, value: px, onInput: (v) => apply((px = v), scaling) });
  stage.slider('fontSizeScaling', { min: 0, max: 1, step: 0.05, value: scaling, onInput: (v) => apply(px, (scaling = v)) });

  stage.every(1500, (i) => {
    if (stage.preview) apply(10 + 14 * (0.5 + 0.5 * Math.sin(i * 0.9)), 0.4);
  });

  return stage.dispose;
};

export default mount;

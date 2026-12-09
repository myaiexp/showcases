// Set Bounds Live: setBounds moves a viewer's rectangle within the canvas
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'The white border is the bounds rectangle; slide its edges.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      showBoundsBorder: true,
    }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  const box = { x1: 0.1, y1: 0.1, x2: 0.9, y2: 0.9 };
  const apply = (): void => {
    nv.setBounds([box.x1, box.y1, box.x2, box.y2]);
    stage.say(`setBounds([${Object.values(box).map((v) => v.toFixed(2)).join(', ')}])`);
  };
  stage.slider('Left', { min: 0, max: 0.45, step: 0.05, value: box.x1, onInput: (v) => { box.x1 = v; apply(); } });
  stage.slider('Bottom', { min: 0, max: 0.45, step: 0.05, value: box.y1, onInput: (v) => { box.y1 = v; apply(); } });
  stage.slider('Right', { min: 0.55, max: 1, step: 0.05, value: box.x2, onInput: (v) => { box.x2 = v; apply(); } });
  stage.slider('Top', { min: 0.55, max: 1, step: 0.05, value: box.y2, onInput: (v) => { box.y2 = v; apply(); } });
  apply();

  stage.every(450, (i) => {
    if (!stage.preview) return;
    const s = 0.5 + 0.4 * Math.sin(i / 6);
    box.x1 = 0.5 - 0.5 * s;
    box.x2 = 0.5 + 0.5 * s;
    box.y1 = 0.5 - 0.45 * s;
    box.y2 = 0.5 + 0.45 * s;
    apply();
  });

  return stage.dispose;
};

export default mount;

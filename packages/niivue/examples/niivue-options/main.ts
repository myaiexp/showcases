// Constructor Options: the options object of new Niivue sets the look before anything loads
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Click a slice to move the crosshair. The sliders change the same options after construction.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };

  // Every field of the options object is optional; whatever is left out keeps its default.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      backColor: [0.96, 0.95, 0.92, 1],
      fontColor: [0.15, 0.15, 0.2, 1],
      crosshairColor: [0.1, 0.5, 1, 1],
      crosshairWidth: 2,
      show3Dcrosshair: true,
      isColorbar: true,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain, colormap: 'gray' }]);

  // The same fields live on nv.opts, and setters redraw for you.
  stage.slider('Crosshair width', { min: 1, max: 6, step: 1, value: 2, onInput: (w) => nv.setCrosshairWidth(w) });
  stage.toggle('3D crosshair', {
    checked: true,
    onChange: (on) => {
      nv.opts.show3Dcrosshair = on;
      nv.drawScene();
    },
  });

  // Cards cycle the crosshair colour and walk it through the brain.
  const colors = [
    [0.1, 0.5, 1, 1],
    [1, 0.2, 0.3, 1],
    [0.1, 0.7, 0.3, 1],
    [0.9, 0.5, 0, 1],
  ];
  stage.every(500, (i) => {
    if (!stage.preview) return;
    nv.setCrosshairColor(colors[i % colors.length]!);
    nv.moveCrosshairInVox(i % 2 ? 6 : -6, 3, 2);
  });

  stage.say('A light theme made only from constructor options: backColor, fontColor, crosshairColor, crosshairWidth, show3Dcrosshair and isColorbar.');
  return stage.dispose;
};

export default mount;

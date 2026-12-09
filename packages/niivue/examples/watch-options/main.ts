// Watch Option Changes: watchOptsChanges reports every change made to nv.opts
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Change an option; the log under the canvas records each change.' });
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

  // One callback for every option: name, new value, old value.
  nv.watchOptsChanges((name, value, old) => {
    const line = `${String(name)}: ${JSON.stringify(old)} → ${JSON.stringify(value)}`;
    stage.log(line);
    stage.say(line);
  });

  stage.slider('crosshairWidth', { min: 1, max: 8, step: 1, value: 1, onInput: (v) => { nv.opts.crosshairWidth = v; nv.drawScene(); } });
  stage.toggle('isColorbar', { checked: false, onChange: (v) => { nv.opts.isColorbar = v; nv.drawScene(); } });
  stage.toggle('isRuler', { checked: false, onChange: (v) => { nv.opts.isRuler = v; nv.drawScene(); } });
  stage.toggle('show3Dcrosshair', { checked: false, onChange: (v) => { nv.opts.show3Dcrosshair = v; nv.drawScene(); } });

  // Cards change options by themselves.
  stage.every(900, (i) => {
    if (!stage.preview) return;
    if (i % 3 === 0) nv.opts.crosshairWidth = 1 + (i % 4);
    else if (i % 3 === 1) nv.opts.isColorbar = i % 2 === 0;
    else nv.opts.isRuler = i % 2 === 0;
    nv.drawScene();
  });

  return stage.dispose;
};

export default mount;

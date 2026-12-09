// Show the Volume Render: opts.multiplanarShowRender sets whether the 3D tile joins the slices
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Choose when the 3D render joins the three slices.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  const modes = [
    { value: SHOW_RENDER.ALWAYS, label: 'ALWAYS' },
    { value: SHOW_RENDER.NEVER, label: 'NEVER' },
    { value: SHOW_RENDER.AUTO, label: 'AUTO' },
  ];
  const apply = (mode: SHOW_RENDER): void => {
    nv.opts.multiplanarShowRender = mode;
    // Options are plain properties, so ask for a redraw.
    nv.drawScene();
    stage.say(`multiplanarShowRender = SHOW_RENDER.${modes.find((m) => m.value === mode)?.label}`);
  };
  stage.select('Show render', { options: modes, value: SHOW_RENDER.AUTO, onChange: apply });
  stage.every(1800, (i) => {
    if (stage.preview) apply(modes[i % modes.length]!.value);
  });

  return stage.dispose;
};

export default mount;

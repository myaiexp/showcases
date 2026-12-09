// Font Color: opts.fontColor and backColor restyle the text and the page behind it
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Choose a theme for the labels and the background.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  // Cards leave out the 3D tile, the slow part of a multiplanar draw.
  const nv = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      isColorbar: true,
    }),
  );
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  const themes = [
    { value: 'dark', label: 'Grey on dark', text: [0.5, 0.5, 0.5, 1], back: [0.06, 0.06, 0.08, 1] },
    { value: 'light', label: 'Dark on cream', text: [0.15, 0.15, 0.2, 1], back: [0.96, 0.94, 0.88, 1] },
    { value: 'amber', label: 'Amber on black', text: [1, 0.75, 0.1, 1], back: [0, 0, 0, 1] },
    { value: 'mint', label: 'Mint on navy', text: [0.5, 1, 0.8, 1], back: [0.05, 0.1, 0.25, 1] },
  ];
  const apply = (name: string): void => {
    const theme = themes.find((t) => t.value === name)!;
    nv.opts.fontColor = new Float32Array(theme.text);
    nv.opts.backColor = theme.back;
    nv.drawScene();
    stage.say(`fontColor = [${theme.text.join(', ')}]`);
  };
  stage.select('Theme', { options: themes, value: 'dark', onChange: apply });
  stage.every(1500, (i) => {
    if (stage.preview) apply(themes[i % themes.length]!.value);
  });

  return stage.dispose;
};

export default mount;

// Bounds Border: showBoundsBorder and boundsBorderColor outline each instance's region
import { Niivue, SHOW_RENDER } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Pick the border colour of the right-hand viewer.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const left = stage.own(new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      bounds: [[0, 0], [0.5, 1]],
      showBoundsBorder: true,
    }));
  const right = stage.own(
    new Niivue({
      ...stage.options,
      multiplanarShowRender: stage.preview ? SHOW_RENDER.NEVER : SHOW_RENDER.AUTO,
      bounds: [[0.5, 0], [1, 1]],
      showBoundsBorder: true,
      boundsBorderColor: [1, 0.3, 0.2, 1],
    }),
  );
  await left.attachToCanvas(stage.canvas);
  await right.attachToCanvas(stage.canvas);
  await left.loadVolumes([{ ...brain }]);
  await right.loadVolumes([{ ...brain, colormap: 'viridis' }]);
  // Loading one instance can clear the shared canvas, so draw both again.
  left.drawScene();
  right.drawScene();

  const colors = [
    { value: '1,0.3,0.2,1', label: 'Red' },
    { value: '0.2,0.9,0.4,1', label: 'Green' },
    { value: '0.3,0.6,1,1', label: 'Blue' },
    { value: '1,1,1,1', label: 'White' },
  ];
  const apply = (rgba: string): void => {
    right.opts.boundsBorderColor = rgba.split(',').map(Number);
    right.drawScene();
    stage.say(`boundsBorderColor = [${rgba}]`);
  };
  stage.select('Border colour', { options: colors, value: colors[0]!.value, onChange: apply });
  stage.every(1200, (i) => {
    if (stage.preview) apply(colors[i % colors.length]!.value);
  });

  return stage.dispose;
};

export default mount;

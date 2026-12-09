// Equal Size Tiles: opts.multiplanarEqualSize gives every multiplanar tile the same space
import { Niivue } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Toggle equal-size tiles.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  const apply = (equal: boolean): void => {
    nv.opts.multiplanarEqualSize = equal;
    nv.drawScene();
    stage.say(`multiplanarEqualSize = ${equal}`);
  };
  stage.toggle('Equal size', { checked: false, onChange: apply });
  stage.every(1800, (i) => {
    if (stage.preview) apply(i % 2 === 0);
  });

  return stage.dispose;
};

export default mount;

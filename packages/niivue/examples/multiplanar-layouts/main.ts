// Multiplanar Layouts: setMultiplanarLayout chooses AUTO, GRID, ROW or COLUMN tiling
import { MULTIPLANAR_TYPE, Niivue } from '@niivue/niivue';
import type { Mount } from '@/types.ts';
import { MNI152 } from '../../shared/data.ts';
import { mniLowRes } from '../../shared/lowres.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = createStage(el, ctx, { hint: 'Switch how the axial, coronal, sagittal and render tiles are laid out.' });
  // Cards load a 2 mm copy of the brain, which keeps software WebGL quick.
  const brain = stage.preview ? await mniLowRes() : { url: MNI152 };
  const nv = stage.own(new Niivue({ ...stage.options }));
  await nv.attachToCanvas(stage.canvas);
  await nv.loadVolumes([{ ...brain }]);

  const layouts = [
    { value: MULTIPLANAR_TYPE.AUTO, label: 'AUTO' },
    { value: MULTIPLANAR_TYPE.GRID, label: 'GRID' },
    { value: MULTIPLANAR_TYPE.ROW, label: 'ROW' },
    { value: MULTIPLANAR_TYPE.COLUMN, label: 'COLUMN' },
  ];
  const apply = (layout: number): void => {
    nv.setMultiplanarLayout(layout);
    stage.say(`setMultiplanarLayout(MULTIPLANAR_TYPE.${layouts.find((l) => l.value === layout)?.label})`);
  };
  stage.select('Layout', { options: layouts, value: MULTIPLANAR_TYPE.AUTO, onChange: apply });
  stage.every(1800, (i) => {
    if (stage.preview) apply(layouts[(i + 1) % layouts.length]!.value);
  });

  return stage.dispose;
};

export default mount;

// column(param): the menu chooses which column the y channel reads
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 300, hint: 'Choose the y column' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const yColumn = vg.Param.value('bill_depth');
  const menu = vg.menu({ label: 'y', as: yColumn, value: 'bill_depth', options: ['bill_depth', 'flipper_length', 'body_mass'] });
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: vg.column(yColumn), fill: 'species', r: 3 }),
    vg.grid(true),
    vg.width(stage.width),
    vg.height(stage.preview ? 150 : stage.height),
  );
  stage.show(vg.vconcat(menu, plot));

  if (stage.preview) {
    let i = 0;
    await stage.wait(700);
    stage.every(1200, () => stage.ghost.pick(menu, ++i % 3));
  }
  return stage.dispose;
};

export default mount;

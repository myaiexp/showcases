// menu({ from, column, as }): options come from the database and filter a plot
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 300, hint: 'Choose a species' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const query = vg.Selection.single();
  const menu = vg.menu({ label: 'Species', from: 'penguins', column: 'species', as: query });
  const plot = vg.plot(
    vg.dot(vg.from('penguins', { filterBy: query }), { x: 'bill_length', y: 'bill_depth', fill: 'species', r: 3 }),
    vg.xDomain([30, 62]),
    vg.yDomain([12, 23]),
    vg.grid(true),
    vg.width(stage.width),
    vg.height(stage.preview ? 150 : stage.height),
  );
  stage.show(vg.vconcat(menu, plot));

  if (stage.preview) {
    let i = 0;
    await stage.wait(900);
    stage.every(1100, () => stage.ghost.pick(menu, ++i % 4));
  }
  return stage.dispose;
};

export default mount;

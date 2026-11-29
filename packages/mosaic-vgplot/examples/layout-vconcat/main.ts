// vconcat(menu, histogram, scatterplot): three views in a column
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Choose an island: both plots below follow' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const island = vg.Selection.single();
  const menu = vg.menu({ label: 'Island', from: 'penguins', column: 'island', as: island });
  const histogram = vg.plot(
    vg.rectY(vg.from('penguins', { filterBy: island }), { x: vg.bin('body_mass'), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
    vg.xDomain([2500, 6500]),
    vg.yDomain([0, 40]),
    vg.width(stage.width),
    vg.height(stage.preview ? 70 : 140),
  );
  const scatter = vg.plot(
    vg.dot(vg.from('penguins', { filterBy: island }), { x: 'bill_length', y: 'bill_depth', fill: 'species', r: 3 }),
    vg.xDomain([30, 62]),
    vg.yDomain([12, 23]),
    vg.width(stage.width),
    vg.height(stage.preview ? 90 : 220),
  );
  stage.show(vg.vconcat(menu, histogram, scatter));

  if (stage.preview) {
    let i = 0;
    await stage.wait(900);
    stage.every(1100, () => stage.ghost.pick(menu, ++i % 4));
  }
  return stage.dispose;
};

export default mount;

// menu + menu + search + table writing to and reading from one Selection
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Every widget narrows every other' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const query = vg.Selection.intersect();
  const sport = vg.menu({ label: 'Sport', as: query, from: 'athletes', column: 'sport' });
  const sex = vg.menu({ label: 'Sex', as: query, from: 'athletes', column: 'sex' });
  const name = vg.search({ label: 'Name', as: query, from: 'athletes', column: 'name', type: 'contains' });
  const heights = vg.plot(
    vg.rectY(vg.from('athletes', { filterBy: query }), { x: vg.bin('height'), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
    vg.width(stage.width),
    vg.height(stage.preview ? 70 : 120),
  );
  const table = vg.table({
    from: 'athletes',
    filterBy: query,
    columns: ['name', 'nationality', 'sex', 'height', 'weight', 'sport'],
    width: { name: 180, nationality: 100, sex: 50, height: 50, weight: 50, sport: 100 },
    height: stage.preview ? 80 : 250,
  });
  stage.show(vg.vconcat(vg.hconcat(sport, sex, name), heights, table));

  if (stage.preview) {
    let i = 0;
    await stage.wait(1500);
    stage.every(1500, () => {
      i += 1;
      stage.ghost.pick(sport, 1 + (i % 6));
      stage.ghost.pick(sex, i % 3);
    });
  }
  return stage.dispose;
};

export default mount;

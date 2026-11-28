// Olympic athletes: menus, a search box, a brushable scatter and a live table
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick a sport, search a name, brush the plot, hover table rows' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  // Menus write `category`; `query` includes those clauses and adds the search and the brush.
  const category = vg.Selection.intersect();
  const query = vg.Selection.intersect({ include: category });
  // A table row hovered or clicked selects that athlete; empty means "nobody" until then.
  const hover = vg.Selection.intersect({ empty: true });

  const sport = vg.menu({ label: 'Sport', as: category, from: 'athletes', column: 'sport' });
  const sex = vg.menu({ label: 'Sex', as: category, from: 'athletes', column: 'sex' });
  const name = vg.search({ label: 'Name', as: query, from: 'athletes', column: 'name', type: 'contains' });

  const scatter = vg.plot(
    vg.dot(vg.from('athletes', { filterBy: query }), { x: 'weight', y: 'height', fill: 'sex', r: 2, opacity: 0.3 }),
    vg.regressionY(vg.from('athletes', { filterBy: query }), { x: 'weight', y: 'height', stroke: 'sex' }),
    vg.intervalXY({ as: query, brush: { fillOpacity: 0, stroke: 'currentColor' } }),
    vg.dot(vg.from('athletes', { filterBy: hover }), { x: 'weight', y: 'height', fill: 'sex', stroke: 'currentColor', strokeWidth: 1.5, r: 4 }),
    vg.xDomain(vg.Fixed),
    vg.yDomain(vg.Fixed),
    vg.colorDomain(vg.Fixed),
    vg.xLabel('Weight (kg)'),
    vg.yLabel('Height (m)'),
    vg.width(stage.width),
    vg.height(stage.preview ? 150 : 320),
  );

  const table = vg.table({
    from: 'athletes',
    filterBy: query,
    as: hover,
    columns: ['name', 'nationality', 'sex', 'height', 'weight', 'sport'],
    width: { name: 180, nationality: 100, sex: 50, height: 60, weight: 60, sport: 120 },
    height: 240,
  });

  // A card shows the sport menu and the plot; the full view adds the other inputs and the table.
  if (stage.preview) stage.show(vg.vconcat(sport, scatter));
  else stage.show(vg.vconcat(vg.hconcat(sport, sex, name), scatter, vg.vspace(10), table));

  if (stage.preview) {
    await stage.ghost.drawn(scatter);
    const sports = ['basketball', 'gymnastics', 'rowing', 'weightlifting', 'judo'];
    let i = 0;
    stage.repeat(async () => {
      stage.ghost.pick(sport, sports[i++ % sports.length]!);
      await stage.wait(2600);
    }, 0);
  }
  return stage.dispose;
};

export default mount;

// search({ from, column, as }): typing filters a table of athletes
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Type part of a name' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const query = vg.Selection.intersect();
  const box = vg.search({ label: 'Name', from: 'athletes', column: 'name', as: query, type: 'contains' });
  const table = vg.table({
    from: 'athletes',
    filterBy: query,
    columns: ['name', 'nationality', 'sport'],
    width: { name: 190, nationality: 100, sport: 120 },
    height: stage.preview ? 120 : 260,
  });
  stage.show(vg.vconcat(box, table));

  if (stage.preview) {
    const words = ['ma', 'mar', 'maria', 'jo', 'joh', ''];
    let i = 0;
    await stage.wait(900);
    stage.every(900, () => stage.ghost.pick(box, words[i++ % words.length]!));
  }
  return stage.dispose;
};

export default mount;

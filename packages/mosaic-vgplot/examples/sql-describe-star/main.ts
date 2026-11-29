// describe, star(exclude / replace / rename) and columns(regex)
import { Query, columns, mul, star } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Each query reshapes the penguins columns' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  await showQueries(stage, [
    { label: 'describe', query: String(Query.describe(Query.from('penguins').select(star()))) },
    {
      label: 'star with modifiers',
      query: Query.from('penguins')
        .select(star(null, { exclude: ['island', 'sex', 'bill_depth', 'flipper_length'], replace: { body_mass: mul('body_mass', 0.001) }, rename: { bill_length: 'bill_mm' } }))
        .limit(10),
    },
    { label: 'columns("^bill")', query: Query.from('penguins').select('species', columns('^bill')).limit(10) },
  ]);
  return stage.dispose;
};

export default mount;

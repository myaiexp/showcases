// literal(): quoting, dates, null and booleans, and why eq('sex', 'female') is a bug
import { Query, count, eq, literal } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Each query selects literals of one kind' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  await showQueries(stage, [
    {
      label: 'values',
      query: Query.select({
        text: literal("it's quoted"),
        number: literal(42.5),
        flag: literal(true),
        nothing: literal(null),
        day: literal(new Date(Date.UTC(2024, 1, 29))),
        moment: literal(new Date(Date.UTC(2024, 1, 29, 13, 45))),
      }),
    },
    {
      label: 'literal in a filter',
      query: Query.from('penguins').select('species', { n: count().where(eq('sex', literal('female'))) }).groupby('species').orderby('species'),
    },
  ]);
  return stage.dispose;
};

export default mount;

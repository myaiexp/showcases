// body_mass > ALL (subquery) versus body_mass > ANY (subquery)
import { Query, compareAll, compareAny, count, eq, literal } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Compared with every Chinstrap penguin' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const chinstrap = () => Query.from('penguins').select('body_mass').where(eq('species', literal('Chinstrap')), vg.isNotNull('body_mass'));
  const per = (where: unknown) => Query.from('penguins').select('species', { n: count() }).where(where as never).groupby('species').orderby('species');
  await showQueries(stage, [
    { label: "body_mass > ALL (Chinstrap)", query: per(compareAll('body_mass', '>', chinstrap())) },
    { label: "body_mass > ANY (Chinstrap)", query: per(compareAny('body_mass', '>', chinstrap())) },
    { label: "body_mass = ANY (Chinstrap)", query: per(compareAny('body_mass', '=', chinstrap())) },
  ]);
  return stage.dispose;
};

export default mount;

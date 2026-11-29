// isBetween, isNotBetween and isIn as WHERE predicates
import { Query, count, isBetween, isIn, isInDistinct, isNotBetween, literal } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Penguins per species passing each predicate' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const counts = (where: unknown) =>
    Query.from('penguins').select('species', { n: count() }).where(where as never).groupby('species').orderby('species');
  await showQueries(stage, [
    { label: 'isBetween(body_mass, [3500, 4500])', query: counts(isBetween('body_mass', [3500, 4500])) },
    { label: 'isNotBetween(body_mass, [3500, 4500])', query: counts(isNotBetween('body_mass', [3500, 4500])) },
    { label: "isIn(island, ['Dream', 'Torgersen'])", query: counts(isIn('island', [literal('Dream'), literal('Torgersen')])) },
    { label: 'isInDistinct(sex, [null])', query: counts(isInDistinct('sex', [literal(null)])) },
  ]);
  return stage.dispose;
};

export default mount;

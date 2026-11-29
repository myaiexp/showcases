// Counting NULL sexes with isNull, neq versus isDistinct, and coalesce / nullif
import { Query, coalesce, count, isDistinct, isNotNull, isNull, literal, neq, nullif } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Some penguins have no recorded sex' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  await showQueries(stage, [
    {
      label: 'isNull, isNotNull',
      query: Query.from('penguins').select('species', { missing: count().where(isNull('sex')), present: count().where(isNotNull('sex')) }).groupby('species').orderby('species'),
    },
    {
      label: 'neq versus isDistinct',
      query: Query.from('penguins')
        .select('species', { neq_male: count().where(neq('sex', literal('male'))), distinct_from_male: count().where(isDistinct('sex', literal('male'))) })
        .groupby('species')
        .orderby('species'),
    },
    {
      label: 'coalesce, nullif',
      query: Query.from('penguins')
        .select('species', { sex: 'sex', sex_or_unknown: coalesce('sex', literal('unknown')), no_gentoo: nullif('species', literal('Gentoo')) })
        .where(isNull('sex'))
        .limit(10),
    },
  ]);
  return stage.dispose;
};

export default mount;

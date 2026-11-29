// percent_rank, cume_dist and ntile over body mass, overall and partitioned
import { Query, cume_dist, ntile, percent_rank } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Position within the distribution' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const sample = () => Query.from('penguins').where(vg.isNotNull('body_mass'));
  await showQueries(stage, [
    {
      label: 'percent_rank, cume_dist',
      query: sample()
        .select('species', 'body_mass', { percent_rank: percent_rank().orderby('body_mass'), cume_dist: cume_dist().orderby('body_mass') })
        .orderby('body_mass')
        .limit(14),
    },
    {
      label: 'ntile(4) overall',
      query: sample().select('species', 'body_mass', { quartile: ntile(4).orderby('body_mass') }).orderby('body_mass').limit(14),
    },
    {
      label: 'ntile(4) per species',
      query: sample().select('species', 'body_mass', { quartile: ntile(4).partitionby('species').orderby('body_mass') }).orderby('species', 'body_mass').limit(14),
    },
  ]);
  return stage.dispose;
};

export default mount;

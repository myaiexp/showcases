// count().where(...): several filtered aggregates in a single scan
import { Query, avg, count, div, eq, gt, literal } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'One pass over the table, several counts' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const share = Query.from('penguins')
    .select('species', { female_share: div(count().where(eq('sex', literal('female'))), count('sex')) })
    .groupby('species')
    .orderby('species');
  await showQueries(stage, [
    {
      label: 'counts by sex',
      query: Query.from('penguins')
        .select('species', { all: count(), female: count().where(eq('sex', literal('female'))), male: count().where(eq('sex', literal('male'))) })
        .groupby('species')
        .orderby('species'),
    },
    {
      label: 'mean mass, long bills only',
      query: Query.from('penguins')
        .select('species', { mean_mass: avg('body_mass'), mean_mass_long_bill: avg('body_mass').where(gt('bill_length', 45)) })
        .groupby('species')
        .orderby('species'),
    },
    {
      label: 'female share (chart)',
      query: share,
      chart: (t) =>
        vg.plot(
          vg.barY(vg.from(t), { x: 'species', y: 'female_share', fill: 'species' }),
          vg.ruleY([0.5]),
          vg.yDomain([0, 1]),
          vg.width(stage.width),
          vg.height(stage.preview ? 150 : 300),
        ),
    },
  ]);
  return stage.dispose;
};

export default mount;

// Descriptive aggregates per species: five numbers, centre, spread and shape
import { Query, avg, entropy, geomean, kurtosis, mad, max, median, min, mode, quantile, skewness, stddev, stddevPop, varPop, variance } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Penguin body mass, summarised four ways' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const bySpecies = (aggregates: Record<string, unknown>) =>
    Query.from('penguins').select('species', aggregates as never).groupby('species').orderby('species');
  await showQueries(stage, [
    {
      label: 'five numbers',
      query: bySpecies({
        min: min('body_mass'),
        q25: quantile('body_mass', 0.25),
        median: quantile('body_mass', 0.5),
        q75: quantile('body_mass', 0.75),
        max: max('body_mass'),
      }),
    },
    { label: 'centre', query: bySpecies({ mean: avg('body_mass'), median: median('body_mass'), mode: mode('body_mass'), geomean: geomean('body_mass') }) },
    {
      label: 'spread',
      query: bySpecies({ stddev: stddev('body_mass'), stddevPop: stddevPop('body_mass'), variance: variance('body_mass'), varPop: varPop('body_mass'), mad: mad('body_mass') }),
    },
    { label: 'shape', query: bySpecies({ skewness: skewness('body_mass'), kurtosis: kurtosis('body_mass'), entropy: entropy('body_mass') }) },
  ]);
  return stage.dispose;
};

export default mount;

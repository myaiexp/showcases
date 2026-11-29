// Cumulative precipitation, one partition per year, plotted on a shared calendar
import { Query, dateMonthDay, frameRows, max, sql, sum } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Four years of rain, each its own partition' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const year = sql`year(date)`;
  const running = (title: string, agg: 'sum' | 'max') =>
    Query.from('weather').select({
      day: dateMonthDay('date'),
      year: sql`CAST(${year} AS VARCHAR)`,
      [title]: (agg === 'sum' ? sum('precipitation') : max('temp_max')).partitionby(year).orderby('date').frame(frameRows([null, 0])),
    });
  const chart = (field: string) => (t: string) =>
    vg.plot(
      vg.lineY(vg.from(t), { x: 'day', y: field, stroke: 'year', z: 'year', strokeWidth: 1.5 }),
      vg.yGrid(true),
      // Years are strings that look like numbers; ordinal keeps one colour per year, no warning.
      vg.colorScale('ordinal'),
      vg.width(stage.width),
      vg.height(stage.preview ? 150 : 320),
    );
  await showQueries(stage, [
    { label: 'cumulative precipitation', query: running('total', 'sum'), chart: chart('total') },
    { label: 'running maximum temperature', query: running('hottest', 'max'), chart: chart('hottest') },
  ]);
  return stage.dispose;
};

export default mount;

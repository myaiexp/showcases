// Overlaying years with dateMonth, dateMonthDay and dateDay
import { Query, avg, dateDay, dateMonth, dateMonthDay, sql } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'All three share the same fake year, 2012' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const year = sql`CAST(year(date) AS VARCHAR)`;
  const frame = (mark: unknown) => vg.plot(mark as never, vg.yGrid(true), vg.colorScale('ordinal'), vg.width(stage.width), vg.height(stage.preview ? 150 : 300));
  await showQueries(stage, [
    {
      label: 'dateMonth: monthly mean per year',
      query: Query.from('weather').select({ month: dateMonth('date'), year, high: avg('temp_max') }).groupby('month', 'year').orderby('month'),
      chart: (t) => frame(vg.lineY(vg.from(t), { x: 'month', y: 'high', stroke: 'year', z: 'year', marker: 'dot' })),
    },
    {
      label: 'dateMonthDay: every day, years overlaid',
      query: Query.from('weather').select({ day: dateMonthDay('date'), year, high: 'temp_max' }).orderby('day'),
      chart: (t) => frame(vg.dot(vg.from(t), { x: 'day', y: 'high', fill: 'year', r: 1.8, fillOpacity: 0.7 })),
    },
    {
      label: 'dateDay: rain by day of the month',
      query: Query.from('weather').select({ day: dateDay('date'), rain: avg('precipitation') }).groupby('day').orderby('day'),
      chart: (t) => frame(vg.barY(vg.from(t), { x: 'day', y: 'rain', fill: 'steelblue', inset: 0.5 })),
    },
  ]);
  return stage.dispose;
};

export default mount;

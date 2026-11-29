// dateBin(date, 'week' | 'month', steps): mean temperature per bin
import { Query, avg, dateBin } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';
import { showQueries } from './queries.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Wider bins, smoother line' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const binned = (unit: string, steps: number) =>
    Query.from('weather').select({ bin: dateBin('date', unit, steps), high: avg('temp_max') }).groupby('bin').orderby('bin');
  const chart = (t: string) =>
    vg.plot(
      vg.lineY(vg.from(t), { x: 'bin', y: 'high', stroke: 'steelblue', marker: 'circle' }),
      vg.yGrid(true),
      vg.yDomain([0, 35]),
      vg.width(stage.width),
      vg.height(stage.preview ? 150 : 300),
    );
  await showQueries(stage, [
    { label: "dateBin('date', 'week')", query: binned('week', 1), chart },
    { label: "dateBin('date', 'month')", query: binned('month', 1), chart },
    { label: "dateBin('date', 'month', 3)", query: binned('month', 3), chart },
  ]);
  return stage.dispose;
};

export default mount;

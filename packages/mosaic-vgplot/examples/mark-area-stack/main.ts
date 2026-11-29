// areaY stacked by a categorical fill, grouped by month in SQL
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const plot = vg.plot(
    vg.areaY(vg.from('weather'), { x: vg.dateMonth('date'), y: vg.count(), fill: 'weather' }),
    vg.xScale('utc'),
    vg.xLabel(null),
    vg.yLabel('days'),
    vg.colorDomain(['sun', 'fog', 'drizzle', 'rain', 'snow']),
    vg.colorRange(['#e8b339', '#9aa0a6', '#6fa8dc', '#3d6fb8', '#e8f1fa']),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;

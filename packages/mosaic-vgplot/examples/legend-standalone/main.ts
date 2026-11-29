// A named plot and a detached colorLegend({ for })
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const plot = vg.plot(
    vg.name('weather-plot'),
    vg.dot(vg.from('weather'), { x: 'temp_min', y: 'temp_max', fill: 'weather', r: 2.5, fillOpacity: 0.7 }),
    vg.colorDomain(['sun', 'fog', 'drizzle', 'rain', 'snow']),
    vg.width(stage.width),
    vg.height(stage.preview ? 160 : stage.height),
  );
  stage.show(vg.vconcat(plot, vg.colorLegend({ for: 'weather-plot' })));
  return stage.dispose;
};

export default mount;

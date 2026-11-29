// cell marks on two ordinal axes with an averaged fill
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const plot = vg.plot(
    vg.cell(vg.from('weather'), {
      x: vg.sql`year(${vg.column('date')})`,
      y: vg.sql`month(${vg.column('date')})`,
      fill: vg.avg('temp_max'),
      inset: 0.5,
    }),
    vg.colorScheme('spectral'),
    vg.colorReverse(true),
    vg.name('main'),
    vg.xLabel('year'),
    vg.yLabel('month'),
    vg.yTickFormat('d'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(plot, vg.colorLegend({ for: 'main', label: 'avg max temp (°C)' })));
  return stage.dispose;
};

export default mount;

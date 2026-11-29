// A utc x scale whose tick interval and format follow a menu
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Choose a tick interval' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const steps = [
    { label: 'every month', value: 'month' },
    { label: 'every 3 months', value: '3 months' },
    { label: 'every year', value: 'year' },
  ];
  const every = vg.Param.value('3 months');
  const format = vg.Param.value('%b %Y');
  every.addEventListener('value', (v: string) => format.update(v === 'year' ? '%Y' : v === 'month' ? '%b' : '%b %Y'));

  const plot = vg.plot(
    vg.lineY(vg.from('weather'), { x: 'date', y: 'temp_max', stroke: 'orange', strokeWidth: 1 }),
    vg.xScale('utc'),
    vg.xTicks(every),
    vg.xTickFormat(format),
    vg.xGrid(true),
    vg.yLabel('max temp (°C)'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.menu({ label: 'ticks', as: every, options: steps }), plot));

  if (stage.preview) {
    let i = 0;
    stage.every(1500, () => every.update(steps[++i % steps.length]!.value));
  }
  return stage.dispose;
};

export default mount;

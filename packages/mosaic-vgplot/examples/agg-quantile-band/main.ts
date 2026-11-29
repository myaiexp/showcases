// quantile(column, p) with Param levels draws a seasonal temperature band
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 300, hint: 'Widen the band to see the extremes' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const spread = vg.Param.value(0.4); // the band is the median +- spread
  const low = vg.sql`quantile(temp_max, ${vg.sql`0.5 - ${spread}`})`;
  const high = vg.sql`quantile(temp_max, ${vg.sql`0.5 + ${spread}`})`;

  const plot = vg.plot(
    vg.areaY(vg.from('weather'), { x: vg.dateMonth('date'), y1: low, y2: high, fill: 'steelblue', fillOpacity: 0.35 }),
    vg.lineY(vg.from('weather'), { x: vg.dateMonth('date'), y: vg.median('temp_max'), stroke: 'steelblue', strokeWidth: 2 }),
    vg.yLabel('temp_max'),
    vg.yGrid(true),
    vg.width(stage.width),
    vg.height(stage.preview ? 170 : stage.height),
  );
  const readout = stage.readout();
  const show = (v: unknown): void => {
    readout.textContent = `quantiles ${(0.5 - +(v as number)).toFixed(2)} to ${(0.5 + +(v as number)).toFixed(2)}`;
  };
  show(spread.value);
  spread.addEventListener('value', show);
  stage.onDispose(() => spread.removeEventListener('value', show));

  if (stage.preview) {
    stage.show(plot);
    let t = 0;
    stage.every(700, () => spread.update(+(0.25 + 0.2 * (1 + Math.sin((t += 0.6)))).toFixed(2)));
  } else {
    stage.show(vg.vconcat(vg.slider({ label: 'Spread', min: 0.05, max: 0.49, step: 0.01, as: spread, width: 240 }), plot));
  }
  return stage.dispose;
};

export default mount;

// A Param inside a sql template: the mark re-queries when it changes
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 320, hint: 'Slide from 0 (Celsius) to 1 (Fahrenheit)' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const mix = vg.Param.value(0);
  // temp_max * (1 + 0.8 * mix) + 32 * mix
  const blended = vg.sql`${vg.column('temp_max')} * (1 + 0.8 * ${mix}) + 32 * ${mix}`;

  const plot = vg.plot(
    vg.dot(vg.from('weather'), { x: 'date', y: blended, r: 1.8, fill: 'steelblue', fillOpacity: 0.6 }),
    vg.yDomain([-5, 120]),
    vg.yLabel('temp_max'),
    vg.width(stage.width),
    vg.height(stage.preview ? 170 : stage.height),
  );
  const readout = stage.readout();
  const show = (v: unknown): void => {
    readout.textContent = `mix = ${(+(v as number)).toFixed(2)}`;
  };
  show(mix.value);
  mix.addEventListener('value', show);
  stage.onDispose(() => mix.removeEventListener('value', show));

  if (stage.preview) {
    stage.show(plot);
    let t = 0;
    stage.every(300, () => mix.update(0.5 + 0.5 * Math.sin((t += 0.4))));
  } else {
    stage.show(vg.vconcat(vg.slider({ label: 'Mix', min: 0, max: 1, step: 0.01, as: mix, width: 260 }), plot));
  }
  return stage.dispose;
};

export default mount;

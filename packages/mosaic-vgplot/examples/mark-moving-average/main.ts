// avg(...).orderby(...).frame(frameRows([-k, k])) as a line channel
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Pick a window size' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const sizes = [3, 7, 14, 30, 60];
  const build = (k: number) =>
    vg.plot(
      vg.lineY(vg.from('weather'), { x: 'date', y: 'temp_max', stroke: '#888', strokeOpacity: 0.5, strokeWidth: 0.6 }),
      vg.lineY(vg.from('weather'), {
        x: 'date',
        y: vg.avg('temp_max').orderby('date').frame(vg.frameRows([-k, k])),
        stroke: 'orange',
        strokeWidth: 2,
      }),
      vg.yLabel(`max temp (°C), ±${k} days`),
      vg.width(stage.width),
      vg.height(stage.height),
    );

  const holder = document.createElement('div');
  const show = (k: number): void => holder.replaceChildren(build(k));
  show(14);
  if (stage.preview) {
    stage.show(holder);
    let i = 2;
    stage.every(1400, () => show(sizes[++i % sizes.length]!));
  } else {
    const choice = vg.Param.value(14);
    choice.addEventListener('value', (v: number) => show(v));
    stage.show(vg.vconcat(vg.menu({ label: 'days either side', as: choice, options: sizes }), holder));
  }
  return stage.dispose;
};

export default mount;

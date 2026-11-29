// Menus place or hide each axis with xAxis and yAxis
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Move or hide the axes' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const xa = vg.Param.value('bottom');
  const ya = vg.Param.value('left');
  const plot = vg.plot(
    vg.dot(vg.from('weather'), { x: 'temp_min', y: 'temp_max', fill: 'weather', r: 2, fillOpacity: 0.6 }),
    vg.xAxis(xa),
    vg.yAxis(ya),
    vg.xLine(true),
    vg.yLine(true),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  const xs = ['bottom', 'top', { label: 'hidden', value: null }];
  const ys = ['left', 'right', { label: 'hidden', value: null }];
  stage.show(
    stage.preview
      ? plot
      : vg.vconcat(vg.hconcat(vg.menu({ label: 'xAxis', as: xa, options: xs }), vg.menu({ label: 'yAxis', as: ya, options: ys })), plot),
  );

  if (stage.preview) {
    const steps: [string | null, string | null][] = [['top', 'left'], ['top', 'right'], ['bottom', 'right'], [null, null], ['bottom', 'left']];
    let i = 0;
    stage.every(1200, () => {
      const [x, y] = steps[++i % steps.length]!;
      xa.update(x);
      ya.update(y);
    });
  }
  return stage.dispose;
};

export default mount;

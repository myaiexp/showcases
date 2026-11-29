// densityY with a slider-driven bandwidth: smoothing happens in the browser
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Bandwidth changes redraw without a query' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('flights', 'data/flights-200k.parquet'));

  const bandwidth = vg.Param.value(20);
  const plot = vg.plot(
    vg.densityY(vg.from('flights'), { x: 'delay', fill: 'steelblue', fillOpacity: 0.6, stroke: 'steelblue', bandwidth }),
    vg.xDomain([-60, 180]),
    vg.xLabel('arrival delay (min)'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'bandwidth', as: bandwidth, min: 0.1, max: 80, step: 0.1 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(80, () => bandwidth.update(Math.round((15.5 + 14.5 * Math.sin((t += 0.1))) * 10) / 10));
  }
  return stage.dispose;
};

export default mount;

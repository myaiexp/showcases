// raster with a categorical fill: one density layer per sex
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the bandwidth' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const bandwidth = vg.Param.value(8);
  const plot = vg.plot(
    vg.raster(vg.from('athletes'), { x: 'height', y: 'weight', fill: 'sex', fillOpacity: 'density', bandwidth, interpolate: 'linear', pixelSize: 2 }),
    vg.xDomain([1.4, 2.1]),
    vg.yDomain([30, 130]),
    vg.xLabel('height (m)'),
    vg.yLabel('weight (kg)'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'bandwidth', as: bandwidth, min: 1, max: 30, step: 0.5 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(100, () => bandwidth.update(Math.round((8 + 6 * Math.sin((t += 0.1))) * 2) / 2));
  }
  return stage.dispose;
};

export default mount;

// 2D density dots filled by the density column
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the bandwidth' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('quakes', 'data/earthquakes.parquet'));

  const bandwidth = vg.Param.value(10);
  const plot = vg.plot(
    vg.density(vg.from('quakes'), { x: 'longitude', y: 'latitude', fill: 'density', bandwidth, pixelSize: 3 }),
    vg.colorScheme('inferno'),
    vg.aspectRatio(1),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'bandwidth', as: bandwidth, min: 1, max: 40, step: 0.5 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(100, () => bandwidth.update(Math.round((12 + 10 * Math.sin((t += 0.1))) * 2) / 2));
  }
  return stage.dispose;
};

export default mount;

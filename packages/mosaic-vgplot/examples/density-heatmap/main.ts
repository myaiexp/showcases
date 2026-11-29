// heatmap of store locations with a bandwidth slider
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the bandwidth' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('walmarts', 'data/walmarts.parquet'));

  const bandwidth = vg.Param.value(12);
  const plot = vg.plot(
    vg.heatmap(vg.from('walmarts'), { x: 'longitude', y: 'latitude', fill: 'density', bandwidth }),
    vg.colorScheme('turbo'),
    vg.xDomain([-125, -66]),
    vg.yDomain([24, 50]),
    vg.aspectRatio(1.3),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'bandwidth', as: bandwidth, min: 0, max: 40, step: 0.5 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(100, () => bandwidth.update(Math.round((10 + 8 * Math.sin((t += 0.1))) * 2) / 2));
  }
  return stage.dispose;
};

export default mount;

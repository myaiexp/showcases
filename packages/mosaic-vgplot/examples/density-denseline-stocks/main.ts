// denseLine of stock closes per Symbol with a bandwidth slider
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the bandwidth' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('stocks', 'data/stocks.parquet'));

  const bandwidth = vg.Param.value(0);
  const plot = vg.plot(
    vg.denseLine(vg.from('stocks'), { x: 'Date', y: 'Close', z: 'Symbol', fill: 'density', bandwidth }),
    vg.colorScheme('turbo'),
    vg.yScale('log'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'bandwidth', as: bandwidth, min: 0, max: 10, step: 0.1 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(120, () => bandwidth.update(Math.round((3 + 3 * Math.sin((t += 0.1))) * 10) / 10));
  }
  return stage.dispose;
};

export default mount;

// One lineY, one series per Symbol via the stroke channel
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('stocks', 'data/stocks.parquet'));

  const plot = vg.plot(
    vg.lineY(vg.from('stocks'), { x: 'Date', y: 'Close', stroke: 'Symbol' }),
    vg.yScale('log'),
    vg.yLabel('close ($)'),
    vg.yGrid(true),
    vg.name('main'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(plot, vg.colorLegend({ for: 'main' })));
  return stage.dispose;
};

export default mount;

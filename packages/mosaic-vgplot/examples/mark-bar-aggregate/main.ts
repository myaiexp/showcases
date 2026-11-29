// barX with a sum aggregate, grouped by sport and sorted by value
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const plot = vg.plot(
    vg.barX(vg.from('athletes'), { y: 'sport', x: vg.sum('gold'), fill: 'steelblue', sort: { y: '-x', limit: stage.preview ? 8 : 15 } }),
    vg.yLabel(null),
    vg.xLabel('gold medals'),
    vg.marginLeft(100),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;

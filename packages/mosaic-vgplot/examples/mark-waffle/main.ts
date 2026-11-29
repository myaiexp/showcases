// waffleY: unit squares stacked per sport from a sum aggregate
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const plot = vg.plot(
    vg.waffleY(vg.from('athletes'), {
      x: 'sport',
      y: vg.sum('gold'),
      fill: 'gold',
      unit: 10,
      sort: { x: '-y', limit: stage.preview ? 6 : 10 },
    }),
    vg.colorScheme('YlOrBr'),
    vg.xLabel(null),
    vg.yLabel('gold medals'),
    vg.xTickRotate(-25),
    vg.marginBottom(stage.preview ? 40 : 60),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;

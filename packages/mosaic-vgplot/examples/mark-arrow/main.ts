// arrow marks from the 1980 position to the 2015 position of each metro
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('metros', 'data/metros.parquet'));

  const plot = vg.plot(
    vg.arrow(vg.from('metros'), {
      x1: 'POP_1980',
      y1: 'R90_10_1980',
      x2: 'POP_2015',
      y2: 'R90_10_2015',
      stroke: vg.sql`${vg.column('R90_10_2015')} - ${vg.column('R90_10_1980')}`,
      bend: true,
      strokeWidth: 1.2,
    }),
    vg.xScale('log'),
    vg.xTickFormat('~s'),
    vg.xLabel('population'),
    vg.yLabel('R90/10 ratio'),
    vg.colorScheme('rdbu'),
    vg.colorPivot(0),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;

// link segments between 1980 and 2015 values inside a frame
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('metros', 'data/metros.parquet'));

  const rise = vg.sql`${vg.column('R90_10_2015')} > ${vg.column('R90_10_1980')}`;
  const plot = vg.plot(
    vg.frame({ stroke: '#555' }),
    vg.link(vg.from('metros'), { x1: 'POP_1980', y1: 'R90_10_1980', x2: 'POP_2015', y2: 'R90_10_2015', stroke: rise, strokeOpacity: 0.7 }),
    vg.dot(vg.from('metros'), { x: 'POP_2015', y: 'R90_10_2015', r: 2, fill: 'white' }),
    vg.xScale('log'),
    vg.xTickFormat('~s'),
    vg.colorDomain([false, true]),
    vg.colorRange(['#6fa8dc', '#e06666']),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;

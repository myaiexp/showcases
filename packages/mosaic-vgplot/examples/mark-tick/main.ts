// tickX rug rows: a quantitative x per ordinal y
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const plot = vg.plot(
    vg.tickX(vg.from('athletes', {}), { x: 'height', y: 'sex', stroke: 'sex', strokeOpacity: 0.15 }),
    vg.xDomain([1.4, 2.2]),
    vg.xLabel('height (m)'),
    vg.yLabel(null),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;

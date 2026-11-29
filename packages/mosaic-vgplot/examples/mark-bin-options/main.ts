// vg.bin with an explicit extent and a step, stacked by a categorical fill
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const plot = vg.plot(
    vg.rectY(vg.from('athletes'), { x: vg.bin('height', { extent: [1.4, 2.2], step: 0.05 }), y: vg.count(), fill: 'sex', inset: 0.5 }),
    vg.xLabel('height (m)'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;

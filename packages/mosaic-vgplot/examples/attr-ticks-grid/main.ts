// A slider sets how many ticks and grid lines the axes aim for
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the tick count' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const ticks = vg.Param.value(6);
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', fill: 'species', r: 3 }),
    vg.xTicks(ticks),
    vg.yTicks(ticks),
    vg.xGrid(true),
    vg.yGrid(true),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'ticks', as: ticks, min: 2, max: 24, step: 1 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(250, () => ticks.update(Math.round(10 + 8 * Math.sin((t += 0.25)))));
  }
  return stage.dispose;
};

export default mount;

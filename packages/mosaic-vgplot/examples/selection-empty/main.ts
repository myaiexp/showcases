// Selection.intersect({ empty: true }): no brush, no records
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 170, hint: 'The lower chart is empty until you brush the upper one' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const brush = vg.Selection.intersect({ empty: true });
  const all = vg.plot(
    vg.rectY(vg.from('penguins'), { x: vg.bin('flipper_length'), y: vg.count(), fill: '#667', inset: 0.5 }),
    vg.intervalX({ as: brush }),
    vg.xLabel('flipper_length (brush here)'),
    vg.width(stage.width),
    vg.height(stage.preview ? 95 : stage.height),
  );
  const picked = vg.plot(
    vg.rectY(vg.from('penguins', { filterBy: brush }), { x: vg.bin('body_mass'), y: vg.count(), fill: 'orchid', inset: 0.5 }),
    vg.xDomain([2500, 6500]),
    vg.yDomain([0, 40]),
    vg.xLabel('body_mass of the brushed penguins'),
    vg.width(stage.width),
    vg.height(stage.preview ? 95 : stage.height),
  );
  stage.show(vg.vconcat(all, picked));

  if (stage.preview) {
    await stage.ghost.drawn(all);
    stage.repeat(async () => {
      await stage.wait(900);
      await stage.ghost.sweep(all, [0.1, 0.25], [0.4, 0.75], 1400);
      await stage.wait(1000);
      stage.ghost.brush(all, null);
    });
  }
  return stage.dispose;
};

export default mount;

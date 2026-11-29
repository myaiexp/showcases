// hconcat(scatterplot, histogram): a brush on the left filters the histogram on the right
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 300, hint: 'Brush the scatterplot' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const brush = vg.Selection.intersect();
  const half = Math.floor(stage.width / 2);
  const scatter = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', fill: 'species', r: 3 }),
    vg.intervalXY({ as: brush }),
    vg.xDomain([30, 62]),
    vg.yDomain([12, 23]),
    vg.width(half),
    vg.height(stage.preview ? 170 : stage.height),
  );
  const histogram = vg.plot(
    vg.rectY(vg.from('penguins', { filterBy: brush }), { x: vg.bin('body_mass'), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
    vg.xDomain([2500, 6500]),
    vg.yDomain([0, 45]),
    vg.width(half),
    vg.height(stage.preview ? 170 : stage.height),
  );
  stage.show(vg.hconcat(scatter, histogram));

  if (stage.preview) {
    await stage.ghost.drawn(scatter);
    stage.repeat(async () => {
      await stage.ghost.sweep(scatter, [[0.05, 0.1], [0.3, 0.4]], [[0.5, 0.5], [0.95, 0.95]], 1800);
      await stage.wait(800);
      stage.ghost.brush(scatter, null);
    });
  }
  return stage.dispose;
};

export default mount;

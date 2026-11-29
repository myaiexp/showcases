// intervalXY box brush on a scatter drives a histogram
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag a box on the scatter', height: 250 });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const brush = vg.Selection.crossfilter();
  const h = stage.preview ? 105 : stage.height;
  const scatter = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', fill: 'species', r: 2.5 }),
    vg.intervalXY({ as: brush }),
    vg.width(stage.width),
    vg.height(h),
    vg.marginBottom(stage.preview ? 22 : 30),
  );
  const hist = vg.plot(
    vg.rectY(vg.from('penguins', { filterBy: brush }), { x: vg.bin('flipper_length'), y: vg.count(), fill: 'steelblue', inset: 0.5 }),
    vg.xDomain([170, 235]),
    vg.yDomain(vg.Fixed),
    vg.width(stage.width),
    vg.height(h),
    vg.marginBottom(stage.preview ? 22 : 30),
  );
  stage.show(vg.vconcat(scatter, hist));

  if (stage.preview) {
    await stage.ghost.drawn(scatter);
    stage.repeat(async () => {
      await stage.ghost.sweep(scatter, [[0.05, 0.1], [0.3, 0.45]], [[0.5, 0.45], [0.95, 0.9]], 2200);
      await stage.wait(900);
      stage.ghost.brush(scatter, null);
      await stage.wait(500);
    });
  }
  return stage.dispose;
};

export default mount;

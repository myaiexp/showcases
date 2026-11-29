// The same selection as a query filter (filterBy) and as a highlight
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 240, hint: 'Brush the histogram: left filters, right highlights' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const brush = vg.Selection.single();
  const w = Math.floor(stage.width / 2);
  const hist = vg.plot(
    vg.rectY(vg.from('penguins'), { x: vg.bin('body_mass'), y: vg.count(), fill: '#667', inset: 0.5 }),
    vg.intervalX({ as: brush }),
    vg.width(stage.width),
    vg.height(stage.preview ? 70 : 110),
  );
  const dots = { x: 'bill_length', y: 'bill_depth', r: 3, fill: 'species' };
  const filtered = vg.plot(
    vg.dot(vg.from('penguins', { filterBy: brush }), dots),
    vg.xDomain([30, 62]),
    vg.yDomain([12, 23]),
    vg.xLabel('filterBy'),
    vg.width(w),
    vg.height(stage.preview ? 120 : 240),
  );
  const highlighted = vg.plot(
    vg.dot(vg.from('penguins'), dots),
    vg.highlight({ by: brush }),
    vg.xDomain([30, 62]),
    vg.yDomain([12, 23]),
    vg.xLabel('highlight'),
    vg.width(w),
    vg.height(stage.preview ? 120 : 240),
  );
  stage.show(vg.vconcat(hist, vg.hconcat(filtered, highlighted)));

  if (stage.preview) {
    await stage.ghost.drawn(hist);
    stage.repeat(async () => {
      await stage.ghost.sweep(hist, [0.05, 0.2], [0.3, 0.55], 1400);
      await stage.wait(900);
      await stage.ghost.sweep(hist, [0.3, 0.55], [0.6, 0.95], 1400);
      await stage.wait(900);
      stage.ghost.brush(hist, null);
    });
  }
  return stage.dispose;
};

export default mount;

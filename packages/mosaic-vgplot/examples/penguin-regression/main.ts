// Simpson's paradox in penguins: brush and the in-database regressions refit
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 400, hint: 'Brush to refit the regressions on just those penguins' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const brush = vg.Selection.intersect();

  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', fill: 'species', r: 3, fillOpacity: 0.8 }),
    vg.intervalXY({ as: brush }),
    vg.highlight({ by: brush, fill: '#666', fillOpacity: 0.3 }),
    // One fit across all species slopes down; the per-species fits all slope up.
    vg.regressionY(vg.from('penguins', { filterBy: brush }), { x: 'bill_length', y: 'bill_depth', stroke: 'currentColor', strokeDasharray: '4,3' }),
    vg.regressionY(vg.from('penguins', { filterBy: brush }), { x: 'bill_length', y: 'bill_depth', stroke: 'species', ci: 0.95 }),
    vg.colorLegend(),
    vg.xDomain(vg.Fixed),
    vg.yDomain(vg.Fixed),
    vg.xLabel('Bill length (mm)'),
    vg.yLabel('Bill depth (mm)'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      await stage.ghost.sweep(plot, [[0.0, 0.0], [0.25, 0.3]], [[0.0, 0.0], [0.55, 1.0]], 2400);
      await stage.wait(900);
      await stage.ghost.sweep(plot, [[0.0, 0.0], [0.55, 1.0]], [[0.45, 0.0], [1.0, 1.0]], 2400);
      await stage.wait(900);
      stage.ghost.brush(plot, null);
      await stage.wait(1400);
    });
  }
  return stage.dispose;
};

export default mount;

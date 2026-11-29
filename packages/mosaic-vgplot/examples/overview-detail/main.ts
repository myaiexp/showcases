// 50,000 points of a random walk: brush the overview to zoom the detail
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag along the top chart' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('walk', 'data/random-walk.parquet'));

  const brush = vg.Selection.intersect();

  // areaY applies M4: per pixel column it keeps only the first, last, min and max samples.
  const overview = vg.plot(
    vg.areaY(vg.from('walk'), { x: 't', y: 'v', fill: 'steelblue' }),
    vg.intervalX({ as: brush }),
    vg.yAxis(null),
    vg.xLabel(null),
    vg.width(stage.width),
    vg.height(stage.preview ? 70 : 100),
  );

  // Filtered by the brush and without a fixed x domain, so the detail zooms to the range.
  const detail = vg.plot(
    vg.areaY(vg.from('walk', { filterBy: brush }), { x: 't', y: 'v', fill: 'steelblue' }),
    vg.yDomain(vg.Fixed),
    vg.xLabel(null),
    vg.width(stage.width),
    vg.height(stage.preview ? 120 : 260),
  );

  stage.show(vg.vconcat(overview, detail));

  if (stage.preview) {
    await stage.ghost.drawn(overview);
    stage.repeat(() => stage.ghost.sweep(overview, [0.02, 0.12], [0.86, 0.96], 7000), 300);
  }
  return stage.dispose;
};

export default mount;

// intervalY brushes a y range of a scatter and filters a bar chart
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag vertically on the scatter', height: 280 });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const brush = vg.Selection.crossfilter();
  const scatter = vg.plot(
    vg.dot(vg.from('athletes'), { x: 'height', y: 'weight', fill: 'sex', r: 1.5, fillOpacity: 0.35 }),
    vg.intervalY({ as: brush }),
    vg.xDomain([1.4, 2.2]),
    vg.width(stage.preview ? Math.floor(stage.width * 0.62) : Math.floor(stage.width * 0.65)),
    vg.height(stage.height),
  );
  const bars = vg.plot(
    vg.barY(vg.from('athletes', { filterBy: brush }), { x: 'sex', y: vg.count(), fill: 'sex' }),
    vg.yDomain(vg.Fixed),
    vg.xLabel(null),
    vg.width(stage.preview ? Math.floor(stage.width * 0.36) : Math.floor(stage.width * 0.33)),
    vg.height(stage.height),
  );
  stage.show(vg.hconcat(scatter, bars));

  if (stage.preview) {
    await stage.ghost.drawn(scatter);
    stage.repeat(async () => {
      await stage.ghost.sweep(scatter, [0.7, 0.9], [0.1, 0.35], 2200);
      await stage.wait(900);
      stage.ghost.brush(scatter, null);
      await stage.wait(500);
    });
  }
  return stage.dispose;
};

export default mount;

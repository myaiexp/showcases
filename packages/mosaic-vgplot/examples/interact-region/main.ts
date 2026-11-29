// region selects the points under a rectangle; a bar chart reacts
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag a rectangle over the points', height: 280 });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));
  await vg.coordinator().exec('CREATE TEMP TABLE pen AS SELECT row_number() OVER () AS id, * FROM penguins');

  const sel = vg.Selection.crossfilter();
  const scatter = vg.plot(
    vg.dot(vg.from('pen', { filterBy: sel }), { x: 'bill_length', y: 'body_mass', fill: 'species', r: 3, channels: { id: 'id' } }),
    vg.region({ as: sel, channels: ['id'], brush: { fill: 'orange', fillOpacity: 0.15, stroke: 'orange', strokeDasharray: '4,2' } }),
    vg.width(stage.preview ? Math.floor(stage.width * 0.62) : Math.floor(stage.width * 0.65)),
    vg.height(stage.height),
  );
  const bars = vg.plot(
    vg.barX(vg.from('pen', { filterBy: sel }), { y: 'species', x: vg.count(), fill: 'species' }),
    vg.yLabel(null),
    vg.yAxis('right'),
    vg.marginLeft(4),
    vg.marginRight(64),
    vg.width(stage.preview ? Math.floor(stage.width * 0.36) : Math.floor(stage.width * 0.33)),
    vg.height(stage.height),
  );
  stage.show(vg.hconcat(scatter, bars));

  if (stage.preview) {
    await stage.ghost.drawn(scatter);
    stage.repeat(async () => {
      await stage.ghost.sweep(scatter, [[0.0, 0.3], [0.35, 0.8]], [[0.45, 0.2], [0.95, 0.75]], 2200);
      await stage.wait(1000);
      stage.ghost.brush(scatter, null);
      await stage.wait(600);
    });
  }
  return stage.dispose;
};

export default mount;

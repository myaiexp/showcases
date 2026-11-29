// ruleY at a per-group average computed in DuckDB
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'body_mass', fill: 'species', r: 2.5, fillOpacity: 0.6 }),
    vg.ruleY(vg.from('penguins'), { y: vg.avg('body_mass'), stroke: 'species', strokeWidth: 2 }),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;

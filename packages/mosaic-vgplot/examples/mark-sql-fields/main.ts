// vg.sql expressions as channel fields, grouped by DuckDB
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const bmi = vg.sql`round(${vg.column('weight')} / (${vg.column('height')} * ${vg.column('height')}))`;
  const plot = vg.plot(
    vg.barY(vg.from('athletes'), { x: bmi, y: vg.count(), fill: 'sex', inset: 0.3 }),
    vg.xLabel('BMI (rounded)'),
    vg.xDomain(Array.from({ length: 26 }, (_, i) => 14 + i)),
    vg.xTickFormat('d'),
    vg.xTickSpacing(40),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;

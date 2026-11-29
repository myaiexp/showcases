// A table generated entirely in SQL with range(), animated through a Param
import { Query, createTable, sql } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 280, hint: 'Slide the phase, or let it run' });
  const { vg } = stage;

  await vg.coordinator().exec(
    createTable('wave', Query.from(sql`range(400)`).select({ i: 'range', base: sql`sin(range / 25.0)` }), { temp: true, replace: true }),
  );

  const phase = vg.Param.value(0);
  const plot = vg.plot(
    vg.lineY(vg.from('wave'), { x: 'i', y: sql`base + 0.5 * sin(i / 6.0 + ${phase})`, stroke: 'tomato', strokeWidth: 2 }),
    vg.yDomain([-1.6, 1.6]),
    vg.yGrid(true),
    vg.width(stage.width),
    vg.height(stage.preview ? 170 : stage.height),
  );
  const readout = stage.readout();
  readout.textContent = 'CREATE TEMP TABLE wave AS SELECT range AS i, sin(range / 25.0) AS base FROM range(400)';
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'Phase', min: 0, max: 6.28, step: 0.02, as: phase, width: 260 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(120, () => phase.update(+((t += 0.35) % 6.28).toFixed(2)));
  }
  return stage.dispose;
};

export default mount;

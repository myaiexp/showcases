// sql`${column} / ${param}` and the dependencies collectColumns / collectParams find in it
import { collectColumns, collectParams, column, sql } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 300, hint: 'The slider changes the divisor' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const divisor = vg.Param.value(1000);
  const expr = sql`${column('body_mass')} / ${divisor} - ${column('bill_length')}`;

  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'flipper_length', y: expr, fill: 'species', r: 2.5 }),
    vg.yLabel('body_mass / divisor - bill_length'),
    vg.grid(true),
    vg.width(stage.width),
    vg.height(stage.preview ? 140 : stage.height),
  );
  const readout = stage.readout();
  const show = (): void => {
    const cols = collectColumns(expr).map(String).join(', ');
    const lines = [`SQL: ${expr}`, `collectColumns: ${cols}`, `collectParams: ${collectParams(expr).length} param, value ${divisor.value}`];
    readout.textContent = stage.preview ? lines[0]! : lines.join('\n');
  };
  show();
  divisor.addEventListener('value', show);
  stage.onDispose(() => divisor.removeEventListener('value', show));

  if (stage.preview) {
    stage.show(plot);
    let t = 0;
    stage.every(800, () => divisor.update([1000, 500, 250, 2000][t++ % 4]!));
  } else {
    stage.show(vg.vconcat(vg.slider({ label: 'Divisor', min: 250, max: 2000, step: 50, as: divisor }), plot));
  }
  return stage.dispose;
};

export default mount;

// Boolean Params flip the x range and force a zero baseline on y
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Toggle reverse and zero' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('driving', 'data/driving.parquet'));

  const rev = vg.Param.value(false);
  const zero = vg.Param.value(false);
  const plot = vg.plot(
    vg.lineY(vg.from('driving'), { x: 'miles', y: 'gas', curve: 'catmull-rom', marker: true, stroke: 'orange' }),
    vg.textY(vg.from('driving'), { x: 'miles', y: 'gas', text: vg.sql`CAST(${vg.column('year')} AS VARCHAR)`, filter: vg.sql`${vg.column('year')} % 10 = 0`, dy: -8, textAnchor: 'middle' }),
    vg.xReverse(rev),
    vg.yZero(zero),
    vg.xLabel('miles driven per person per year'),
    vg.yLabel('price of gas per gallon'),
    vg.grid(true),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  const yn = (label: string): { label: string; value: boolean }[] => [
    { label: `${label}: off`, value: false },
    { label: `${label}: on`, value: true },
  ];
  stage.show(
    stage.preview
      ? plot
      : vg.vconcat(vg.hconcat(vg.menu({ label: 'xReverse', as: rev, options: yn('reverse') }), vg.menu({ label: 'yZero', as: zero, options: yn('zero') })), plot),
  );

  if (stage.preview) {
    let i = 0;
    stage.every(1400, () => {
      i++;
      rev.update(i % 4 >= 2);
      zero.update(i % 2 === 1);
    });
  }
  return stage.dispose;
};

export default mount;

// ruleX, ruleY and text from literal arrays over a queried scatter
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'body_mass', fill: 'species', r: 2.5 }),
    vg.ruleY([{ y: 4000 }, { y: 5000 }], { y: 'y', stroke: '#fff', strokeOpacity: 0.4, strokeDasharray: '4 3' }),
    vg.ruleX([{ x: 45 }], { x: 'x', stroke: 'tomato' }),
    vg.text([{ x: 59, y: 4000, t: 'light' }, { x: 59, y: 5000, t: 'heavy' }], { x: 'x', y: 'y', text: 't', textAnchor: 'end', dy: -6, fill: '#fff' }),
    vg.xLabel('bill length (mm)'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;

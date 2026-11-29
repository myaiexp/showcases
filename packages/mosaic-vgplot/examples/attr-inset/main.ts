// A slider sets scale insets so edge points are not cut by the frame
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the inset' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const inset = vg.Param.value(0);
  const plot = vg.plot(
    vg.frame({ stroke: '#888' }),
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', fill: 'species', r: 7, fillOpacity: 0.8 }),
    vg.xInset(inset),
    vg.yInset(inset),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(stage.preview ? plot : vg.vconcat(vg.slider({ label: 'inset', as: inset, min: 0, max: 40, step: 1 }), plot));

  if (stage.preview) {
    let t = 0;
    stage.every(80, () => inset.update(Math.round(14 - 14 * Math.cos((t += 0.1)))));
  }
  return stage.dispose;
};

export default mount;

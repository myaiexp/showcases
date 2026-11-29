// A manually configured slider drives a threshold inside gt()
import { gt } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 300, hint: 'Penguins heavier than the threshold turn orange' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const threshold = vg.Param.value(4200);
  const slider = vg.slider({ label: 'Threshold (g)', min: 2700, max: 6300, step: 100, value: 4200, as: threshold, width: 300 });
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'flipper_length', fill: gt('body_mass', threshold), r: 3 }),
    vg.colorDomain([true, false]),
    vg.colorRange(['darkorange', '#4e79a7']),
    vg.grid(true),
    vg.width(stage.width),
    vg.height(stage.preview ? 150 : stage.height),
  );
  stage.show(vg.vconcat(slider, plot));

  if (stage.preview) {
    let t = 0;
    await stage.wait(600);
    stage.every(300, () => stage.ghost.pick(slider, 2700 + 100 * Math.round(18 * (1 + Math.sin((t += 0.3))))));
  }
  return stage.dispose;
};

export default mount;

// A nested cond() labels penguins light, medium or heavy against a Param threshold
import { cond, gt, literal } from '@uwdata/mosaic-sql';
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 300, hint: 'Move the heavy threshold' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const heavy = vg.Param.value(5000);
  const sizeClass = cond(gt('body_mass', heavy), literal('heavy'), cond(gt('body_mass', 3800), literal('medium'), literal('light')));

  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'flipper_length', y: 'bill_length', fill: sizeClass, r: 3 }),
    vg.colorDomain(['light', 'medium', 'heavy']),
    vg.colorRange(['#59a14f', '#edc948', '#e15759']),
    vg.grid(true),
    vg.width(stage.width),
    vg.height(stage.preview ? 170 : stage.height),
  );
  const readout = stage.readout();
  const show = (v: unknown): void => {
    readout.textContent = `heavy above ${v} g`;
  };
  show(heavy.value);
  heavy.addEventListener('value', show);
  stage.onDispose(() => heavy.removeEventListener('value', show));

  if (stage.preview) {
    stage.show(plot);
    let t = 0;
    stage.every(500, () => heavy.update(4000 + Math.round(1000 * (1 + Math.sin((t += 0.5))) / 50) * 50));
  } else {
    stage.show(vg.vconcat(vg.slider({ label: 'Heavy above', min: 3900, max: 6300, step: 50, as: heavy, width: 260 }), plot));
  }
  return stage.dispose;
};

export default mount;

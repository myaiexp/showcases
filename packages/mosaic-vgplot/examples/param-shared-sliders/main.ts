// Two sliders with different ranges bound to a single Param stay in sync
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 300, hint: 'Drag either slider: the other follows' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const param = vg.Param.value(5);
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'flipper_length', y: 'body_mass', r: param, fill: 'island', fillOpacity: 0.65 }),
    vg.grid(true),
    vg.width(stage.width),
    vg.height(stage.preview ? 150 : stage.height),
  );
  const readout = stage.readout();
  const show = (v: unknown): void => {
    readout.textContent = `param.value = ${v}`;
  };
  show(param.value);
  param.addEventListener('value', show);
  stage.onDispose(() => param.removeEventListener('value', show));

  // The docs' pair: ranges 0-10 and 0-15 over the same param.
  const sliders = vg.hconcat(
    vg.slider({ label: 'Param', min: 0, max: 10, step: 1, as: param }),
    vg.slider({ min: 0, max: 15, step: 1, as: param }),
  );
  stage.show(vg.vconcat(sliders, plot));

  if (stage.preview) {
    let t = 0;
    stage.every(300, () => param.update(Math.round(5 + 5 * Math.sin((t += 0.5)))));
  }
  return stage.dispose;
};

export default mount;

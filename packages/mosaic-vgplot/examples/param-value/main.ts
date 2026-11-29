// A Param holds one value: a slider writes it, the dots' radius reads it
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 320, hint: 'Drag the slider: the Param updates and the dots resize' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const radius = vg.Param.value(3);
  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'bill_depth', r: radius, fill: 'species', fillOpacity: 0.7 }),
    vg.grid(true),
    vg.width(stage.width),
    vg.height(stage.preview ? 170 : stage.height),
  );
  const readout = stage.readout();
  const show = (v: unknown): void => {
    readout.textContent = `radius.value = ${v}`;
  };
  show(radius.value);
  radius.addEventListener('value', show);
  stage.onDispose(() => radius.removeEventListener('value', show));

  if (stage.preview) {
    stage.show(plot);
    let t = 0;
    stage.every(160, () => radius.update(1 + Math.round(5 + 5 * Math.sin((t += 0.25)))));
  } else {
    stage.show(vg.vconcat(vg.slider({ label: 'Radius', min: 1, max: 14, step: 1, as: radius }), plot));
  }
  return stage.dispose;
};

export default mount;

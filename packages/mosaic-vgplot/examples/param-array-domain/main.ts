// Param.array of two Params sets the x domain of a scatterplot
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 320, hint: 'Move either end of the range' });
  const { vg } = stage;

  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const lo = vg.Param.value(32);
  const hi = vg.Param.value(60);
  const domain = vg.Param.array([lo, hi]);

  const plot = vg.plot(
    vg.dot(vg.from('penguins'), { x: 'bill_length', y: 'body_mass', fill: 'species', r: 3, fillOpacity: 0.75 }),
    vg.xDomain(domain),
    vg.xLabel('bill_length'),
    vg.grid(true),
    vg.width(stage.width),
    vg.height(stage.preview ? 170 : stage.height),
  );
  const readout = stage.readout();
  const show = (v: unknown): void => {
    readout.textContent = `domain.value = ${JSON.stringify(v)}`;
  };
  show(domain.value);
  domain.addEventListener('value', show);
  stage.onDispose(() => domain.removeEventListener('value', show));

  if (stage.preview) {
    stage.show(plot);
    let t = 0;
    stage.every(220, () => {
      t += 0.2;
      lo.update(Math.round(32 + 8 * (1 + Math.sin(t))));
      hi.update(Math.round(48 + 6 * (1 + Math.sin(t * 0.7))));
    });
  } else {
    stage.show(
      vg.vconcat(
        vg.hconcat(
          vg.slider({ label: 'From', min: 30, max: 48, step: 1, as: lo }),
          vg.slider({ label: 'To', min: 45, max: 62, step: 1, as: hi }),
        ),
        plot,
      ),
    );
  }
  return stage.dispose;
};

export default mount;

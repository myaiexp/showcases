// Sliders drive the inner and outer padding of a band scale
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag the padding sliders' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('weather', 'data/seattle-weather.parquet'));

  const inner = vg.Param.value(0.2);
  const outer = vg.Param.value(0.1);
  const plot = vg.plot(
    vg.barY(vg.from('weather'), { x: 'weather', y: vg.count(), fill: 'weather' }),
    vg.xPaddingInner(inner),
    vg.xPaddingOuter(outer),
    vg.xLabel(null),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(
    stage.preview
      ? plot
      : vg.vconcat(
          vg.hconcat(
            vg.slider({ label: 'inner', as: inner, min: 0, max: 0.9, step: 0.02 }),
            vg.slider({ label: 'outer', as: outer, min: 0, max: 0.9, step: 0.02 }),
          ),
          plot,
        ),
  );

  if (stage.preview) {
    let t = 0;
    stage.every(80, () => {
      t += 0.1;
      inner.update(Math.round((0.4 + 0.35 * Math.sin(t)) * 100) / 100);
      outer.update(Math.round((0.3 + 0.25 * Math.cos(t)) * 100) / 100);
    });
  }
  return stage.dispose;
};

export default mount;

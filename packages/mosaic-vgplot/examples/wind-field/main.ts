// A wind field as thousands of vectors: direction and speed computed in SQL
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { height: 440 });
  const { vg } = stage;

  // 4,800 grid points with eastward (u) and northward (v) wind components.
  await vg.coordinator().exec(vg.loadParquet('wind', 'data/wind.parquet'));

  const length = vg.Param.value(2);
  const speed = vg.sql`sqrt(u * u + v * v)`;

  const field = vg.plot(
    vg.vector(vg.from('wind'), {
      x: 'longitude',
      y: 'latitude',
      rotate: vg.sql`degrees(atan2(u, v))`,
      // The arrow length reads the Param, so moving the slider re-runs this query.
      length: vg.sql`${length} * ${speed}`,
      stroke: speed,
      anchor: 'middle',
    }),
    vg.lengthScale('identity'),
    vg.colorScale('quantize'),
    vg.colorScheme('viridis'),
    vg.colorLegend({ label: 'Speed (m/s)' }),
    vg.aspectRatio(1),
    vg.xLabel(null),
    vg.yLabel(null),
    vg.inset(10),
    vg.width(stage.width),
    vg.height(stage.height),
  );

  if (stage.preview) {
    stage.show(field);
    // Each step re-runs the query and redraws 4,800 arrows, so a card steps slowly.
    const lengths = [1, 1.6, 2.4, 3.2, 2.4, 1.6];
    let i = 0;
    stage.every(700, () => length.update(lengths[++i % lengths.length]!));
  } else {
    stage.show(vg.vconcat(vg.slider({ label: 'Length', as: length, min: 0.5, max: 5, step: 0.1 }), field));
  }
  return stage.dispose;
};

export default mount;

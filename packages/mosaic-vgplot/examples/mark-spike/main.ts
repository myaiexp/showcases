// spike marks scaled by wind magnitude
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('wind', 'data/wind.parquet'));

  const mag = vg.sql`sqrt(${vg.column('u')} * ${vg.column('u')} + ${vg.column('v')} * ${vg.column('v')})`;
  const plot = vg.plot(
    vg.spike(vg.from('wind'), { x: 'longitude', y: 'latitude', length: mag, stroke: mag, strokeWidth: 1 }),
    vg.lengthRange([0, 20]),
    vg.colorScheme('magma'),
    vg.aspectRatio(1),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;

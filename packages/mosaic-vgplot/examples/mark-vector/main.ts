// vector marks with rotate and length from the u and v wind components
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('wind', 'data/wind.parquet'));

  const mag = vg.sql`sqrt(${vg.column('u')} * ${vg.column('u')} + ${vg.column('v')} * ${vg.column('v')})`;
  const ang = vg.sql`atan2(${vg.column('u')}, ${vg.column('v')}) * 180 / pi()`;
  const plot = vg.plot(
    vg.vector(vg.from('wind'), { x: 'longitude', y: 'latitude', rotate: ang, length: mag, stroke: mag, anchor: 'middle' }),
    vg.lengthRange([0, 14]),
    vg.colorScheme('turbo'),
    vg.aspectRatio(1),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;

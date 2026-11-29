// textX labels placed at the end of aggregate bars
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx);
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const sort = { y: '-x', limit: stage.preview ? 8 : 12 };
  const plot = vg.plot(
    vg.barX(vg.from('athletes'), { y: 'nationality', x: vg.sum('gold'), fill: '#3d6fb8', sort }),
    vg.textX(vg.from('athletes'), { y: 'nationality', x: vg.sum('gold'), text: vg.sum('gold'), dx: 12, fill: '#fff', sort }),
    vg.yLabel(null),
    vg.xLabel('gold medals'),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  return stage.dispose;
};

export default mount;

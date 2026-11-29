// panX over a selection we own; a timer writes to it like a drag would
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Drag to pan sideways' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('walk', 'data/random-walk.parquet'));

  const x = vg.Selection.intersect();
  const plot = vg.plot(
    vg.lineY(vg.from('walk'), { x: 't', y: 'v', stroke: 'orange', strokeWidth: 1 }),
    vg.panX({ x }),
    vg.xDomain([10000, 20000]),
    vg.yDomain(vg.Fixed),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);

  if (stage.preview) {
    const source = {};
    let a = 0;
    stage.every(120, () => {
      a += 0.06;
      const start = Math.round(20000 + 18000 * Math.sin(a));
      x.update({ source, value: [start, start + 10000], predicate: vg.isBetween('t', [start, start + 10000]) });
    });
  }
  return stage.dispose;
};

export default mount;

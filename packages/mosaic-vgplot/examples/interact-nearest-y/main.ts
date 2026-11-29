// nearestY into a selection, with its value shown in a readout
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Move the pointer up and down the bars' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('athletes', 'data/athletes.parquet'));

  const near = vg.Selection.single({ empty: true });
  const plot = vg.plot(
    vg.barX(vg.from('athletes'), { y: 'sport', x: vg.count(), fill: '#3d6fb8', sort: { y: '-x', limit: stage.preview ? 8 : 14 } }),
    vg.nearestY({ as: near }),
    vg.ruleY(vg.from('athletes', { filterBy: near }), { y: 'sport', stroke: 'orange', strokeWidth: 2 }),
    vg.yLabel(null),
    vg.marginLeft(100),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);
  const out = stage.readout();
  const render = (): void => {
    const v = near.value as unknown;
    out.textContent = v == null || (Array.isArray(v) && !v.length) ? 'nearest sport: (none)' : `nearest sport: ${JSON.stringify(v)}`;
  };
  near.addEventListener('value', render);
  render();

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      await stage.ghost.glide(plot, [0.4, 0.05], [0.4, 0.95], 3000);
      stage.ghost.leave(plot);
    });
  }
  return stage.dispose;
};

export default mount;

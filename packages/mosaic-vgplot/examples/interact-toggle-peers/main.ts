// toggleX with peers:false so the selection also filters its own plot
import type { Mount } from '@/types.ts';
import { createStage } from '../../shared/stage.ts';

const mount: Mount = async (el, ctx) => {
  const stage = await createStage(el, ctx, { hint: 'Click an island on the left bars' });
  const { vg } = stage;
  await vg.coordinator().exec(vg.loadParquet('penguins', 'data/penguins.parquet'));

  const sel = vg.Selection.crossfilter();
  const plot = vg.plot(
    vg.barY(vg.from('penguins', { filterBy: sel }), { x: 'island', y: vg.count(), fill: 'species' }),
    vg.toggleX({ as: sel, peers: false }),
    vg.xLabel(null),
    vg.width(stage.width),
    vg.height(stage.height),
  );
  stage.show(plot);

  if (stage.preview) {
    await stage.ghost.drawn(plot);
    stage.repeat(async () => {
      const items = stage.ghost.items(plot, 0);
      const seen = new Map<string, Element>();
      for (const it of items) seen.set(it.getAttribute('fill') + '|' + Math.round(it.getBoundingClientRect().left), it);
      const targets = [...seen.values()];
      for (const t of targets.slice(0, 3)) {
        stage.ghost.tap(t);
        await stage.wait(1300);
      }
    });
  }
  return stage.dispose;
};

export default mount;
